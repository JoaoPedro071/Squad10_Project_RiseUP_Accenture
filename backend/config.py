import os


def _split(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]


# --- ambiente ---
# "development" (padrao) ou "production".
APP_ENV: str = os.getenv("APP_ENV", "development").strip().lower()


# --- CORS: quais sites (front-ends) podem chamar esta API pelo navegador ---
# A "origem" e o endereco do SITE (dashboard e player), nao o IP de cada TV:
# todas as telas abrem o player do mesmo endereco, entao a lista e curta.
DEFAULT_CORS_ORIGINS = "http://localhost:3000,http://localhost:3001"


def load_cors_origins(raw: str | None, app_env: str) -> list[str]:
    """Le a lista de origens. Vazio = padrao de desenvolvimento.

    "*" (qualquer site) so e aceito fora de producao.
    """
    if raw is None or not raw.strip():
        raw = DEFAULT_CORS_ORIGINS
    origins = _split(raw)
    if "*" in origins and app_env == "production":
        raise RuntimeError(
            "CORS_ORIGINS='*' não é permitido em produção. "
            "Informe os endereços do dashboard e do player."
        )
    return origins


CORS_ORIGINS: list[str] = load_cors_origins(os.getenv("CORS_ORIGINS"), APP_ENV)


# Sinal de vida: a tela avisa a cada ~5 s. Sem aviso por mais que este tempo,
# ela passa a ser considerada desligada (3 avisos perdidos).
HEARTBEAT_TIMEOUT_SECONDS: float = float(os.getenv("HEARTBEAT_TIMEOUT_SECONDS", "15"))


# Banco de dados. Padrao: arquivo SQLite na pasta backend (criado sozinho).
# Para Postgres no futuro, basta trocar a URL.
DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./experience-manager.db")


# --- login do dashboard ---
# Horas ate a sessao expirar (depois disso, a pessoa entra de novo).
SESSION_HOURS: float = float(os.getenv("SESSION_HOURS", "12"))
# Cookie so por HTTPS. Ligado sempre em producao; em desenvolvimento (http://localhost) fica desligado.
COOKIE_SECURE: bool = APP_ENV == "production" or os.getenv("COOKIE_SECURE", "").lower() == "true"

# --- assistente de IA (Gemini, camada gratuita) ---
# A chave NUNCA vai para o repositorio: fica so no ambiente do servidor (.env).
# Sem chave, o assistente fica desligado e o resto do sistema segue normal.
GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "").strip()
GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-4-hydrogen").strip()
# Quanto o modelo "pensa" antes de responder: LOW, MEDIUM, HIGH ou XHIGH. O padrao do
# Gemini 4 Hydrogen e HIGH (lento e gasta mais tokens); para escolher uma funcao,
# LOW basta. Vazio = nao envia o parametro (usa o padrao do modelo).
GEMINI_THINKING_LEVEL: str = os.getenv("GEMINI_THINKING_LEVEL", "LOW").strip().upper()
# Tempo maximo esperando a IA responder (depois disso o painel segue sem ela).
AI_TIMEOUT_SECONDS: float = float(os.getenv("AI_TIMEOUT_SECONDS", "10"))
# Limite por pessoa, para nao gastar a cota gratuita com repeticoes.
AI_REQUESTS_PER_MINUTE: int = int(os.getenv("AI_REQUESTS_PER_MINUTE", "10"))
# Quanto tempo uma proposta da IA espera pela confirmacao.
AI_PROPOSAL_TTL_SECONDS: float = float(os.getenv("AI_PROPOSAL_TTL_SECONDS", "300"))
