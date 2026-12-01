"""Conversa com o modelo de IA.

SO este arquivo conhece o Gemini. O resto do sistema usa a interface
AIProvider: trocar de modelo (ou de empresa) e escrever outra classe aqui.

Sem dependencia nova: usa a biblioteca padrao (urllib).
"""

import json
import socket
import urllib.error
import urllib.request
from dataclasses import dataclass, field
from typing import Protocol

GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta"


class AIError(Exception):
    """Falha ao falar com a IA. 'message' e segura para mostrar a pessoa;
    'detail' e tecnico e so vai para o registro de auditoria."""

    def __init__(self, message: str, *, kind: str = "provider", detail: str = ""):
        super().__init__(message)
        self.message = message
        self.kind = kind  # disabled, quota, timeout, blocked, provider
        self.detail = detail


@dataclass
class ChatMessage:
    role: str  # "user" ou "assistant"
    text: str


@dataclass
class ToolCall:
    name: str
    args: dict


@dataclass
class AIReply:
    text: str
    calls: list[ToolCall] = field(default_factory=list)
    usage: dict = field(default_factory=dict)  # tokens, para a analise de custo
    model: str = ""


class AIProvider(Protocol):
    model: str

    def generate(
        self, system: str, messages: list[ChatMessage], tools: list[dict]
    ) -> AIReply: ...


class GeminiProvider:
    """Gemini via API REST (camada gratuita do Google AI Studio)."""

    def __init__(
        self, api_key: str, model: str, timeout: float, thinking_level: str = ""
    ) -> None:
        self._api_key = api_key
        self.model = model
        self._timeout = timeout
        self._thinking_level = thinking_level

    @staticmethod
    def build_request(
        system: str,
        messages: list[ChatMessage],
        tools: list[dict],
        thinking_level: str = "",
    ) -> dict:
        body: dict = {
            "system_instruction": {"parts": [{"text": system}]},
            "contents": [
                {
                    "role": "user" if m.role == "user" else "model",
                    "parts": [{"text": m.text}],
                }
                for m in messages
            ],
            "generationConfig": {"maxOutputTokens": 1024},
        }
        if thinking_level:
            body["generationConfig"]["thinkingConfig"] = {"thinkingLevel": thinking_level}
        if tools:
            body["tools"] = [{"function_declarations": tools}]
            body["tool_config"] = {"function_calling_config": {"mode": "AUTO"}}
        return body

    @staticmethod
    def parse_response(data: dict, model: str) -> AIReply:
        candidates = data.get("candidates") or []
        if not candidates:
            raise AIError(
                "A IA não respondeu a este pedido. Tente reformular a frase.",
                kind="blocked",
                detail=json.dumps(data.get("promptFeedback") or {}),
            )
        parts = (candidates[0].get("content") or {}).get("parts") or []
        texts: list[str] = []
        calls: list[ToolCall] = []
        for part in parts:
            if part.get("thought"):
                continue
            if "text" in part:
                texts.append(str(part["text"]))
            elif "functionCall" in part:
                call = part["functionCall"] or {}
                args = call.get("args")
                calls.append(
                    ToolCall(str(call.get("name", "")), args if isinstance(args, dict) else {})
                )
        meta = data.get("usageMetadata") or {}
        usage = {
            "input_tokens": meta.get("promptTokenCount"),
            "output_tokens": meta.get("candidatesTokenCount"),
            "thinking_tokens": meta.get("thoughtsTokenCount"),
            "total_tokens": meta.get("totalTokenCount"),
        }
        return AIReply(text="\n".join(texts).strip(), calls=calls, usage=usage, model=model)

    def generate(
        self, system: str, messages: list[ChatMessage], tools: list[dict]
    ) -> AIReply:
        url = f"{GEMINI_BASE_URL}/models/{self.model}:generateContent"
        body = self.build_request(system, messages, tools, self._thinking_level)
        request = urllib.request.Request(
            url,
            data=json.dumps(body).encode("utf-8"),
            headers={"Content-Type": "application/json", "x-goog-api-key": self._api_key},
            method="POST",
        )
        try:
            with urllib.request.urlopen(request, timeout=self._timeout) as response:
                data = json.load(response)
        except urllib.error.HTTPError as error:
            detail = f"HTTP {error.code}"
            try:
                detail += ": " + error.read().decode("utf-8", "replace")[:300]
            except Exception:  # noqa: BLE001
                pass
            if error.code == 429:
                raise AIError(
                    "O limite gratuito da IA foi atingido. Tente de novo em alguns minutos.",
                    kind="quota",
                    detail=detail,
                ) from error
            if error.code == 404:
                raise AIError(
                    "O modelo de IA configurado não foi encontrado.",
                    kind="provider",
                    detail=detail,
                ) from error
            raise AIError(
                "A IA recusou o pedido. Confira a chave e o modelo configurados.",
                kind="provider",
                detail=detail,
            ) from error
        except (TimeoutError, socket.timeout) as error:
            raise AIError(
                "A IA demorou demais para responder.", kind="timeout", detail="timeout"
            ) from error
        except urllib.error.URLError as error:
            if isinstance(error.reason, (TimeoutError, socket.timeout)):
                raise AIError(
                    "A IA demorou demais para responder.", kind="timeout", detail="timeout"
                ) from error
            raise AIError(
                "Não foi possível falar com a IA agora.",
                kind="provider",
                detail=str(error.reason),
            ) from error
        except (json.JSONDecodeError, ValueError) as error:
            raise AIError(
                "A resposta da IA veio num formato inesperado.",
                kind="provider",
                detail=str(error),
            ) from error
        return self.parse_response(data, self.model)
