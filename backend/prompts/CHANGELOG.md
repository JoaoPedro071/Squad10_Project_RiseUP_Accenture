# Histórico dos prompts

Todo prompt que sustenta o assistente de IA vive nesta pasta e é carregado pelo
back-end em tempo de execução: o que está aqui é exatamente o que roda.
A rastreabilidade vem de duas fontes: o histórico do Git (cada mudança é um
commit com autor e data) e as entradas abaixo (o motivo da mudança).

Cada resposta do assistente fica registrada em `ai_events` com a versão do
prompt usada (`prompt_version`), então dá para ligar uma resposta ao prompt que a gerou.

## assistente.system.md

### 1.1 (29/11/2026)
- Setores e tags saíram do modelo de dados das experiências (refatoração do
  back-end). O prompt deixou de citá-los e a escolha por tema passou a usar
  título e descrição; em caso de empate, a IA pergunta em vez de escolher.

### 1.0 (28/11/2026)
- Versão inicial: escopo (responder e propor), regras de ids, ambiguidade,
  setores e orientação, e seção de segurança (dados não são instruções).

<!-- Modelo para novas entradas:
### X.Y (data)
- O que mudou e POR QUÊ (qual falha ou necessidade motivou).
-->
