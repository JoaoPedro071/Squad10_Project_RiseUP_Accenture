"""Ferramentas que a IA pode PEDIR e a validacao de cada pedido.

Regra de ouro: a IA nunca executa nada. Ela devolve pedidos; este modulo
confere cada um contra os dados reais (telas, experiencias e imagens que
existem e estao ativas) e monta o texto que a pessoa vai ler antes de
confirmar. O que nao passa na conferencia e recusado.
"""

from models.store import store
from schemas.ai import ProposedAction
from services.ai.context import ORIENTATION_LABEL, clean
from services.ai.provider import ToolCall

MAX_SCREENS = 20  # telas por acao
MAX_ACTIONS = 6  # acoes por proposta

_SCREEN_IDS = {
    "type": "array",
    "items": {"type": "string"},
    "description": "Ids das telas (ex.: cli-1). Use apenas ids dos DADOS ATUAIS.",
}

# Declaracao das funcoes no formato do Gemini (function calling).
TOOLS: list[dict] = [
    {
        "name": "show_experience",
        "description": "Propõe exibir uma experiência em uma ou mais telas.",
        "parameters": {
            "type": "object",
            "properties": {
                "screen_ids": _SCREEN_IDS,
                "experience_id": {
                    "type": "string",
                    "description": "Id da experiência (ex.: exp-1).",
                },
            },
            "required": ["screen_ids", "experience_id"],
        },
    },
    {
        "name": "show_image",
        "description": "Propõe exibir uma imagem em uma ou mais telas.",
        "parameters": {
            "type": "object",
            "properties": {
                "screen_ids": _SCREEN_IDS,
                "image_id": {"type": "string", "description": "Id da imagem (ex.: img-1)."},
            },
            "required": ["screen_ids", "image_id"],
        },
    },
    {
        "name": "clear_content",
        "description": "Propõe remover o conteúdo de uma ou mais telas (ficam em stand-by).",
        "parameters": {
            "type": "object",
            "properties": {"screen_ids": _SCREEN_IDS},
            "required": ["screen_ids"],
        },
    },
    {
        "name": "start_focus",
        "description": (
            "Propõe ativar o Modo foco: uma tela apresenta e as demais ligadas "
            "ficam em pausa."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "screen_id": {"type": "string", "description": "Id da tela que vai apresentar."}
            },
            "required": ["screen_id"],
        },
    },
    {
        "name": "end_focus",
        "description": "Propõe encerrar o Modo foco: as telas voltam ao que tinham.",
    },
]
TOOL_KINDS = {tool["name"]: tool["name"] for tool in TOOLS}  # nome da funcao = tipo da acao


def _join(names: list[str]) -> str:
    if len(names) <= 1:
        return "".join(names)
    return ", ".join(names[:-1]) + " e " + names[-1]


def _ids(raw: object) -> list[str] | None:
    """Lista de ids sem repeticao. Aceita uma string solta (modelos as vezes erram)."""
    if isinstance(raw, str):
        raw = [raw]
    if not isinstance(raw, list):
        return None
    ids: list[str] = []
    for item in raw:
        if isinstance(item, str) and item.strip() and item.strip() not in ids:
            ids.append(item.strip())
    return ids


def make_action(
    kind: str,
    screen_ids: list[str],
    experience_id: str | None = None,
    image_id: str | None = None,
) -> tuple[ProposedAction | None, str | None]:
    """Confere um pedido contra os dados atuais.

    Devolve (acao, None) se estiver tudo certo ou (None, motivo da recusa).
    Tambem e usado na hora de confirmar, para revalidar.
    """
    if kind == "end_focus":
        if store.get_focus() is None:
            return None, "O Modo foco não está ativo."
        return (
            ProposedAction(
                kind="end_focus",
                summary="Encerrar o Modo foco: as telas voltam ao que tinham.",
            ),
            None,
        )

    if not screen_ids:
        return None, "Nenhuma tela foi indicada."
    if len(screen_ids) > MAX_SCREENS:
        return None, f"Telas demais em um só pedido (máximo {MAX_SCREENS})."
    clients = [store.find_client(i) for i in screen_ids]
    missing = [i for i, c in zip(screen_ids, clients) if c is None]
    if missing:
        return None, "Telas inexistentes: " + ", ".join(clean(i, 30) for i in missing) + "."
    found = [c for c in clients if c is not None]
    names = _join([clean(c.name) for c in found])

    if kind == "start_focus":
        if len(found) != 1:
            return None, "O Modo foco precisa de exatamente uma tela."
        if store.get_focus() is not None:
            return None, "O Modo foco já está ativo."
        client = found[0]
        if not store.is_alive(client):
            return None, f"{clean(client.name)} está desligada e não pode apresentar."
        return (
            ProposedAction(
                kind="start_focus",
                screen_ids=screen_ids,
                summary=(
                    f"Ativar o Modo foco: {clean(client.name)} apresenta e as demais "
                    "telas ligadas ficam em pausa."
                ),
            ),
            None,
        )

    if kind == "clear_content":
        return (
            ProposedAction(
                kind="clear_content",
                screen_ids=screen_ids,
                summary=f"Remover o conteúdo de {names}.",
            ),
            None,
        )

    if kind == "show_experience":
        item = store.find_experience(experience_id) if experience_id else None
        if item is None or not item.active:
            return None, f"Experiência indisponível ou inexistente: {clean(experience_id or '', 30)}."
        label, title, orientation = "experience", clean(item.title), item.orientation
        summary = f"Exibir a experiência “{title}” em {names}."
    elif kind == "show_image":
        item = store.find_image(image_id) if image_id else None
        if item is None or not item.active:
            return None, f"Imagem indisponível ou inexistente: {clean(image_id or '', 30)}."
        label, title, orientation = "image", clean(item.title), item.orientation
        summary = f"Exibir a imagem “{title}” em {names}."
    else:
        return None, "Tipo de ação desconhecido."

    warnings: list[str] = []
    for client in found:
        name = clean(client.name)
        if client.status == "off":
            warnings.append(f"{name} está desligada: o conteúdo aparece quando ela reconectar.")
        elif client.status == "paused":
            warnings.append(
                f"{name} está em pausa pelo Modo foco: a troca aparece quando o foco terminar."
            )
        elif (
            orientation != "any"
            and client.reported_orientation
            and client.reported_orientation != orientation
        ):
            warnings.append(
                f"{name} está em {ORIENTATION_LABEL[client.reported_orientation]}, "
                f"mas este conteúdo é para {ORIENTATION_LABEL[orientation]}."
            )
    return (
        ProposedAction(
            kind=kind,  # type: ignore[arg-type]
            screen_ids=screen_ids,
            experience_id=item.id if label == "experience" else None,
            image_id=item.id if label == "image" else None,
            summary=summary,
            warnings=warnings,
        ),
        None,
    )


def build_actions(calls: list[ToolCall]) -> tuple[list[ProposedAction], list[str]]:
    """Transforma os pedidos da IA em acoes validadas. Devolve (acoes, recusas)."""
    actions: list[ProposedAction] = []
    rejected: list[str] = []
    for call in calls[:MAX_ACTIONS]:
        kind = TOOL_KINDS.get(call.name)
        if kind is None:
            rejected.append(f"Função desconhecida: {clean(call.name, 40)}.")
            continue
        args = call.args
        if kind == "start_focus":
            screen_ids = _ids(args.get("screen_id")) or []
        elif kind == "end_focus":
            screen_ids = []
        else:
            screen_ids = _ids(args.get("screen_ids")) or []
        exp_id = args.get("experience_id")
        img_id = args.get("image_id")
        action, error = make_action(
            kind,
            screen_ids,
            exp_id if isinstance(exp_id, str) else None,
            img_id if isinstance(img_id, str) else None,
        )
        if action is not None:
            actions.append(action)
        else:
            rejected.append(error or "Pedido recusado.")
    if len(calls) > MAX_ACTIONS:
        rejected.append(f"Pedidos demais de uma vez (máximo {MAX_ACTIONS}).")
    return actions, rejected
