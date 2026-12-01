"""Assistente de IA do dashboard (login obrigatorio, Coordenacao ou Apoio)."""

from typing import Annotated

from fastapi import APIRouter, Depends, Response

from config import (
    AI_TIMEOUT_SECONDS,
    GEMINI_API_KEY,
    GEMINI_MODEL,
    GEMINI_THINKING_LEVEL,
)
from dependencies import COORDINATION, LOGGED, CurrentUser
from models.store import store
from schemas.ai import AiEvent, AiStatus, ChatRequest, ChatResponse, ConfirmResponse
from services.ai import assistant
from services.ai.provider import AIError, AIProvider, GeminiProvider

router = APIRouter(prefix="/api/ai", tags=["ai"], dependencies=LOGGED)


def get_provider() -> AIProvider:
    """Provedor de IA. Os testes trocam este por um falso (dependency_overrides)."""
    if not GEMINI_API_KEY:
        raise AIError(
            "O assistente de IA não está configurado neste servidor.", kind="disabled"
        )
    return GeminiProvider(
        GEMINI_API_KEY, GEMINI_MODEL, AI_TIMEOUT_SECONDS, GEMINI_THINKING_LEVEL
    )


@router.get("/status", response_model=AiStatus)
async def status():
    """O front usa isto para mostrar ou esconder o assistente."""
    return AiStatus(enabled=bool(GEMINI_API_KEY), model=GEMINI_MODEL)


@router.post("/chat", response_model=ChatResponse)
async def chat(
    payload: ChatRequest,
    user: CurrentUser,
    provider: Annotated[AIProvider, Depends(get_provider)],
):
    """Pede algo ao assistente. Responde com texto e, se houver acao, uma PROPOSTA.
    Nada muda ate a pessoa confirmar."""
    return await assistant.chat(user, payload, provider)


@router.post("/proposals/{proposal_id}/confirm", response_model=ConfirmResponse)
async def confirm(proposal_id: str, user: CurrentUser):
    return await assistant.confirm(user, proposal_id)


@router.post("/proposals/{proposal_id}/cancel", status_code=204)
async def cancel(proposal_id: str, user: CurrentUser):
    assistant.cancel(user, proposal_id)
    return Response(status_code=204)


@router.get("/events", response_model=list[AiEvent], dependencies=COORDINATION)
async def events(limit: int = 50):
    """Registro do que o assistente fez (rastreabilidade). So Coordenacao."""
    return store.list_ai_events(max(1, min(limit, 200)))
