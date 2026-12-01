"""Assistente de IA: a IA propoe, a pessoa confirma, o back-end valida e executa.

Fluxo:
  1. chat():    mensagem -> IA -> pedidos -> conferencia -> PROPOSTA (nada muda)
  2. confirm(): revalida tudo -> executa -> avisa as telas em tempo real
  3. cancel():  descarta a proposta
Tudo fica registrado em ai_events (auditoria).
"""

import asyncio
import logging
import re
import time
from datetime import datetime, timezone
from functools import lru_cache
from pathlib import Path

from config import AI_REQUESTS_PER_MINUTE
from errors import ApiError
from models.store import store
from schemas.ai import (
    ActionResult,
    ChatRequest,
    ChatResponse,
    ConfirmResponse,
    ProposedAction,
    Proposal,
)
from schemas.client import ContentUpdate
from schemas.user import User
from services.ai.context import build_context
from services.ai.proposals import book
from services.ai.provider import AIError, AIProvider, ChatMessage
from services.ai.tools import TOOLS, build_actions, make_action
from services.content import change_content
from services.realtime import hub

logger = logging.getLogger(__name__)

PROMPT_FILE = Path(__file__).resolve().parents[2] / "prompts" / "assistente.system.md"
MAX_MESSAGE = 500
MAX_HISTORY = 6

FOCUS_ERRORS = {
    "not_found": "Tela não encontrada.",
    "offline": "A tela está desligada.",
    "already_active": "O Modo foco já está ativo.",
}


class RateLimiter:
    """Janela deslizante em memoria: no maximo 'limit' pedidos por minuto por pessoa."""

    def __init__(self, limit: int, window: float = 60.0, clock=time.monotonic) -> None:
        self.limit = limit
        self.window = window
        self.clock = clock
        self._hits: dict[str, list[float]] = {}

    def reset(self) -> None:
        self._hits.clear()

    def allow(self, key: str) -> bool:
        now = self.clock()
        hits = [t for t in self._hits.get(key, []) if now - t < self.window]
        if len(hits) >= self.limit:
            self._hits[key] = hits
            return False
        hits.append(now)
        self._hits[key] = hits
        return True


limiter = RateLimiter(AI_REQUESTS_PER_MINUTE)


@lru_cache(maxsize=1)
def load_system_prompt() -> tuple[str, str]:
    """(texto, versao). O prompt mora em backend/prompts/ e e versionado no Git."""
    text = PROMPT_FILE.read_text(encoding="utf-8")
    match = re.search(r"versao:\s*([\w.\-]+)", text)
    return text, match.group(1) if match else "?"


def parse_chat_input(payload: ChatRequest) -> tuple[str, list[ChatMessage]]:
    message = payload.message
    if not isinstance(message, str) or not message.strip():
        raise ApiError(422, "Escreva uma mensagem para o assistente.")
    message = message.strip()
    if len(message) > MAX_MESSAGE:
        raise ApiError(422, f"A mensagem pode ter no máximo {MAX_MESSAGE} caracteres.")

    history: list[ChatMessage] = []
    raw = payload.history
    if raw is not None:
        if not isinstance(raw, list):
            raise ApiError(422, "Histórico inválido.")
        for turn in raw[-MAX_HISTORY:]:
            if (
                isinstance(turn, dict)
                and turn.get("role") in ("user", "assistant")
                and isinstance(turn.get("text"), str)
                and turn["text"].strip()
            ):
                history.append(ChatMessage(turn["role"], turn["text"].strip()[:MAX_MESSAGE]))
    # A conversa enviada ao modelo precisa comecar por uma mensagem da pessoa.
    while history and history[0].role != "user":
        history.pop(0)
    return message, history


async def chat(user: User, payload: ChatRequest, provider: AIProvider) -> ChatResponse:
    message, history = parse_chat_input(payload)
    if not limiter.allow(user.id):
        raise ApiError(429, "Muitos pedidos ao assistente. Aguarde um minuto e tente de novo.")

    prompt, version = load_system_prompt()
    system = f"{prompt}\n\n## DADOS ATUAIS\n{build_context()}"
    messages = history + [ChatMessage("user", message)]

    started = time.perf_counter()
    try:
        reply = await asyncio.to_thread(provider.generate, system, messages, TOOLS)
    except AIError as error:
        store.add_ai_event(
            user.id,
            "error",
            {
                "message": message,
                "kind": error.kind,
                "detail": error.detail,
                "model": getattr(provider, "model", "?"),
                "prompt_version": version,
            },
        )
        raise
    latency_ms = int((time.perf_counter() - started) * 1000)

    actions, rejected = build_actions(reply.calls)
    proposal = None
    if actions:
        stored = book.add(user.id, actions)
        proposal = Proposal(
            id=stored.id,
            actions=actions,
            expires_at=datetime.fromtimestamp(stored.expires_at, timezone.utc),
        )

    text = reply.text
    if proposal and not text:
        text = "Confira a proposta abaixo e confirme para aplicar."
    elif not proposal:
        # Sem proposta: explica por que nada sera feito (a IA pode ter "prometido" algo).
        if rejected:
            text = (text + "\n\n" if text else "") + " ".join(rejected) + " Nada foi alterado."
        elif not text:
            text = "Não entendi o pedido. Pode reformular?"

    store.add_ai_event(
        user.id,
        "chat",
        {
            "message": message,
            "reply": text,
            "proposal_id": proposal.id if proposal else None,
            "actions": [a.model_dump(by_alias=True) for a in actions],
            "rejected": rejected,
            "model": reply.model,
            "prompt_version": version,
            "latency_ms": latency_ms,
            "usage": reply.usage,
        },
    )
    return ChatResponse(reply=text, proposal=proposal, rejected=rejected)


def _run(action: ProposedAction) -> ActionResult:
    try:
        if action.kind == "show_experience":
            for screen_id in action.screen_ids:
                change_content(screen_id, ContentUpdate(experience_id=action.experience_id))
        elif action.kind == "show_image":
            for screen_id in action.screen_ids:
                change_content(screen_id, ContentUpdate(img_id=action.image_id))
        elif action.kind == "clear_content":
            for screen_id in action.screen_ids:
                change_content(screen_id, ContentUpdate(experience_id=None, img_id=None))
        elif action.kind == "start_focus":
            result = store.start_focus(action.screen_ids[0])
            if isinstance(result, str):
                return ActionResult(
                    summary=action.summary, ok=False, error=FOCUS_ERRORS.get(result, result)
                )
        elif action.kind == "end_focus":
            store.end_focus()
        return ActionResult(summary=action.summary, ok=True)
    except ApiError as error:
        return ActionResult(summary=action.summary, ok=False, error=error.message)


async def confirm(user: User, proposal_id: str) -> ConfirmResponse:
    stored = book.take(proposal_id, user.id)
    if stored is None:
        raise ApiError(404, "Esta proposta expirou ou foi substituída. Peça de novo ao assistente.")

    # Revalida tudo ANTES de gravar qualquer coisa: o estado pode ter mudado.
    problems = []
    for action in stored.actions:
        _, error = make_action(
            action.kind, action.screen_ids, action.experience_id, action.image_id
        )
        if error:
            problems.append(error)
    if problems:
        store.add_ai_event(
            user.id, "proposal_blocked", {"proposal_id": proposal_id, "problems": problems}
        )
        raise ApiError(409, "A situação mudou e nada foi aplicado. " + " ".join(problems))

    results = [_run(action) for action in stored.actions]

    # Avisa as telas (a tela alterada sempre recebe, para confirmar o recebimento).
    touched = list(dict.fromkeys(i for a in stored.actions for i in a.screen_ids))
    try:
        if touched:
            for screen_id in touched:
                await hub.refresh(force_client=screen_id)
        else:
            await hub.refresh()
    except Exception:  # noqa: BLE001
        logger.exception("Falha ao avisar as telas")

    store.add_ai_event(
        user.id,
        "proposal_confirmed",
        {"proposal_id": proposal_id, "results": [r.model_dump(by_alias=True) for r in results]},
    )
    return ConfirmResponse(
        results=results, clients=store.list_clients(), focus=store.get_focus()
    )


def cancel(user: User, proposal_id: str) -> None:
    stored = book.take(proposal_id, user.id)
    if stored is not None:
        store.add_ai_event(user.id, "proposal_cancelled", {"proposal_id": proposal_id})
