"""Comandos de administracao, rodados no terminal (dentro de backend/).

Criar usuario do dashboard (a senha e pedida sem aparecer na tela):
    uv run python manage.py create-user --email ana@exemplo.com --name "Ana" --role coordination

Perfis: coordination (Coordenacao, pode tudo) ou support (Apoio).

Conferir a chave e o modelo do Gemini (faz 2 chamadas reais, usa um pouco da cota gratuita):
    uv run --env-file .env python manage.py ai-check
"""

import argparse
import getpass
import sys
import time

from models.store import store
from services.auth import hash_password, validate_new_user


def create_user(args: argparse.Namespace) -> int:
    password = getpass.getpass("Senha: ")
    if getpass.getpass("Repita a senha: ") != password:
        print("As senhas não conferem.")
        return 1
    problems = validate_new_user(args.email, args.name, password, args.role)
    if problems:
        print("\n".join(problems))
        return 1
    try:
        user = store.create_user(args.email, args.name, hash_password(password), args.role)
    except ValueError as error:
        print(error)
        return 1
    print(f"Usuário criado: {user.name} <{user.email}> ({user.role})")
    return 0


def ai_check(_: argparse.Namespace) -> int:
    """Teste rapido da IA: texto simples e chamada de funcao (o que o assistente usa)."""
    from config import (
        AI_TIMEOUT_SECONDS,
        GEMINI_API_KEY,
        GEMINI_MODEL,
        GEMINI_THINKING_LEVEL,
    )
    from services.ai.provider import AIError, ChatMessage, GeminiProvider
    from services.ai.tools import TOOLS

    if not GEMINI_API_KEY:
        print("GEMINI_API_KEY não definida. Coloque no .env e rode com --env-file .env")
        return 1
    provider = GeminiProvider(
        GEMINI_API_KEY, GEMINI_MODEL, AI_TIMEOUT_SECONDS, GEMINI_THINKING_LEVEL
    )
    print(f"Modelo: {GEMINI_MODEL} | raciocínio: {GEMINI_THINKING_LEVEL or 'padrão do modelo'}")
    tests = [
        ("1/2 texto simples", "Responda apenas: ok", []),
        ("2/2 chamada de função", "Exiba a experiência exp-1 na tela cli-1.", TOOLS),
    ]
    for label, message, tools in tests:
        started = time.perf_counter()
        try:
            reply = provider.generate(
                "Você testa a conexão. Se houver funções, use-as.",
                [ChatMessage("user", message)],
                tools,
            )
        except AIError as error:
            print(f"{label}: FALHOU ({error.kind}) {error.message}")
            print(f"   detalhe: {error.detail}")
            return 1
        seconds = time.perf_counter() - started
        print(f"{label}: OK em {seconds:.1f}s | texto={reply.text[:60]!r}")
        print(f"   funções={[(c.name, c.args) for c in reply.calls]} | tokens={reply.usage}")
    print("Tudo certo: o assistente pode usar esta chave e este modelo.")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Comandos do Experience Manager")
    commands = parser.add_subparsers(dest="command", required=True)
    create = commands.add_parser("create-user", help="cria um usuário do dashboard")
    create.add_argument("--email", required=True)
    create.add_argument("--name", required=True)
    create.add_argument("--role", required=True, choices=["coordination", "support"])
    create.set_defaults(handler=create_user)
    check = commands.add_parser("ai-check", help="testa a chave e o modelo do Gemini")
    check.set_defaults(handler=ai_check)
    args = parser.parse_args()
    return args.handler(args)


if __name__ == "__main__":
    sys.exit(main())