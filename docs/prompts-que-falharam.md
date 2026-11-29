# Prompts que falharam

Documento 1.5 da Entrega Final (máximo 1 página, pelo menos 2 exemplos).

> Como preencher: registre aqui falhas REAIS encontradas ao testar o assistente com o Gemini (resposta errada, função inventada, ação ambígua executada, texto que ignorou uma regra). Não escreva exemplos hipotéticos. Para cada falha, anote o que aconteceu, o ajuste e como validamos. O ajuste também vira uma entrada em `backend/prompts/CHANGELOG.md`.

## Falha 1
- **Pedido:** (frase exata digitada)
- **O que a IA fez de errado:** (resposta ou função devolvida; use `GET /api/ai/events` para copiar o registro)
- **Causa provável:**
- **Ajuste feito:** (mudança no prompt, na função ou na validação) e versão do prompt (ex.: 1.1)
- **Como validamos o novo resultado:** (repetimos o pedido, teste automatizado novo, etc.)

## Falha 2
- **Pedido:**
- **O que a IA fez de errado:**
- **Causa provável:**
- **Ajuste feito:**
- **Como validamos o novo resultado:**

## Como a equipe valida a saída da IA (resumo)
A IA nunca executa. Cada pedido é conferido contra os dados reais, a pessoa confirma um texto gerado pelo servidor, a confirmação é revalidada e tudo é registrado. Detalhes em `docs/ia-integracao.md`.
