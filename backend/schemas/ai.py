"""Formatos da API do assistente de IA."""

from datetime import datetime
from typing import Any, Literal

from schemas.base import CamelModel
from schemas.client import Client
from schemas.focus import FocusState

ActionKind = Literal[
    "show_experience", "show_image", "clear_content", "start_focus", "end_focus"
]


class ChatRequest(CamelModel):
    """Corpo do POST /api/ai/chat. Campos Any: a validacao e manual (mensagens em portugues)."""

    message: Any = None
    # Conversa anterior: [{"role": "user" | "assistant", "text": "..."}]
    history: Any = None


class ProposedAction(CamelModel):
    """Uma acao proposta. O texto (summary) e gerado pelo servidor a partir dos
    dados reais, nunca pelo modelo: e o que a pessoa le antes de confirmar."""

    kind: ActionKind
    screen_ids: list[str] = []
    experience_id: str | None = None
    image_id: str | None = None
    summary: str
    warnings: list[str] = []


class Proposal(CamelModel):
    id: str
    actions: list[ProposedAction]
    expires_at: datetime


class ChatResponse(CamelModel):
    reply: str
    proposal: Proposal | None = None
    # Pedidos da IA que o servidor recusou (ex.: tela que nao existe).
    rejected: list[str] = []


class ActionResult(CamelModel):
    summary: str
    ok: bool
    error: str | None = None


class ConfirmResponse(CamelModel):
    results: list[ActionResult]
    clients: list[Client]
    focus: FocusState | None = None


class AiStatus(CamelModel):
    enabled: bool
    model: str


class AiEvent(CamelModel):
    id: str
    created_at: datetime
    user_id: str | None = None
    kind: str
    data: dict[str, Any]
