"""Formatos de erro que o front ja espera (services/api.ts e os componentes).

- Validacao de campos (POST /api/experiences): 400 {"fieldErrors": {campo: mensagem}}
- Demais erros: {"error": "mensagem"} com 404 ou 422
"""

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from services.ai.provider import AIError
from services.validation import validate_client, validate_experience, validate_image

# Rotas de cadastro que respondem com erro por campo mesmo quando o corpo
# chega vazio ou com JSON invalido.
FORM_ROUTES = {
    "/api/experiences": validate_experience,
    "/api/images": validate_image,
    "/api/clients": validate_client,
}


class ApiError(Exception):
    def __init__(
        self, status_code: int, message: str, headers: dict[str, str] | None = None
    ):
        self.status_code = status_code
        self.message = message
        self.headers = headers


class FieldValidationError(Exception):
    def __init__(self, field_errors: dict[str, str]):
        self.field_errors = field_errors


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(ApiError)
    async def api_error_handler(_: Request, exc: ApiError):
        return JSONResponse(
            {"error": exc.message}, status_code=exc.status_code, headers=exc.headers
        )

    @app.exception_handler(AIError)
    async def ai_error_handler(_: Request, exc: AIError):
        # Cota gratuita estourada: 429. Qualquer outra falha da IA: 503 (o painel segue funcionando).
        status = 429 if exc.kind == "quota" else 503
        return JSONResponse({"error": exc.message}, status_code=status)

    @app.exception_handler(FieldValidationError)
    async def field_error_handler(_: Request, exc: FieldValidationError):
        return JSONResponse({"fieldErrors": exc.field_errors}, status_code=400)

    @app.exception_handler(RequestValidationError)
    async def body_error_handler(request: Request, _: RequestValidationError):
        # Corpo ausente ou JSON invalido.
        validator = FORM_ROUTES.get(request.url.path)
        if request.method == "POST" and validator is not None:
            return JSONResponse({"fieldErrors": validator({})}, status_code=400)
        return JSONResponse({"error": "Requisição inválida"}, status_code=422)
