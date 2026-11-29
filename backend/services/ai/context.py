"""Monta os DADOS ATUAIS que o modelo enxerga: telas, experiencias, imagens e foco.

Tudo que vem do cadastro (nomes, titulos, tags) passa por limpeza: sao DADOS,
nunca instrucoes. Quebras de linha e simbolos de formatacao sao removidos para
dificultar texto malicioso escondido num titulo.
"""

from models.store import store

STATUS_LABEL = {
    "busy": "em uso",
    "standby": "stand-by",
    "paused": "em pausa (Modo foco)",
    "error": "erro de orientação",
    "off": "desligada (sem sinal)",
}
ORIENTATION_LABEL = {"landscape": "paisagem", "portrait": "retrato", "any": "qualquer"}
SECTOR_LABEL = {
    "finance": "Financeiro",
    "retail": "Varejo",
    "emerging_tech": "Tecnologias Emergentes",
    "other": "Outro",
}


def clean(text: object, limit: int = 80) -> str:
    value = " ".join(str(text).split())  # tira quebras de linha e espacos duplos
    value = value.replace("`", "'").replace("|", "/").replace("<", "(").replace(">", ")")
    return value[:limit]


def build_context() -> str:
    experiences = {e.id: e for e in store.list_experiences()}
    images = {i.id: i for i in store.list_images()}
    focus = store.get_focus()

    lines = ["TELAS (id | nome | estado | orientação informada | conteúdo atual)"]
    for c in store.list_clients():
        if c.display_img and c.img_id and c.img_id in images:
            content = f"imagem {c.img_id}: {clean(images[c.img_id].title)}"
        elif c.current_experience_id and c.current_experience_id in experiences:
            exp = experiences[c.current_experience_id]
            content = f"experiência {exp.id}: {clean(exp.title)}"
        else:
            content = "nenhum"
        lines.append(
            f"{c.id} | {clean(c.name)} | {STATUS_LABEL.get(c.status, c.status)} | "
            f"{ORIENTATION_LABEL.get(c.reported_orientation or '', 'desconhecida')} | {content}"
        )

    lines.append("")
    lines.append("EXPERIÊNCIAS ATIVAS (id | título | setores | tags | orientação)")
    for e in experiences.values():
        if not e.active:
            continue
        sectors = ", ".join(SECTOR_LABEL.get(s, s) for s in e.sectors) or "-"
        tags = ", ".join(clean(t, 30) for t in e.tags) or "-"
        lines.append(
            f"{e.id} | {clean(e.title)} | {sectors} | {tags} | "
            f"{ORIENTATION_LABEL.get(e.orientation, e.orientation)}"
        )

    lines.append("")
    lines.append("IMAGENS ATIVAS (id | título | orientação)")
    for i in images.values():
        if i.active:
            lines.append(
                f"{i.id} | {clean(i.title)} | {ORIENTATION_LABEL.get(i.orientation, i.orientation)}"
            )

    lines.append("")
    lines.append(
        f"MODO FOCO: ativo, apresentando na tela {focus.client_id}" if focus else "MODO FOCO: inativo"
    )
    return "\n".join(lines)
