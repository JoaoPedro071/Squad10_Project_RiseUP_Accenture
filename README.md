# Experience Manager: Innovation Center Accenture

Sistema web para gerenciar, de forma centralizada, o conteúdo exibido nas telas do Innovation Center da Accenture. Projeto da Squad 10, Rise-Up 2026.2 (Porto Digital).

## O problema

Hoje cada tela é configurada na mão, uma por uma. O Experience Manager permite escolher uma experiência e enviá-la para uma ou várias telas a partir de um painel. A evolução prevista é configurar as telas com comandos em linguagem natural (IA), sempre com confirmação do usuário antes de qualquer ação.

## Como funciona

```mermaid
flowchart LR
    D["Dashboard (Next.js)"] <-->|"REST + WebSocket"| A["API (FastAPI)"]
    P["Player (Next.js, um por tela)"] <-->|"WebSocket"| A
    A -.->|"planejado"| G["Gemini Flash (IA)"]
```

- **Dashboard:** com login e dois perfis (Coordenação e Apoio), o operador navega pelo menu lateral (☰), vê a planta do espaço em tela cheia (com zoom), escolhe o que cada tela exibe (experiência, imagem ou stand-by), trava a posição e usa o Modo foco (uma tela apresenta e as outras ficam em pausa).
- **API:** guarda o estado, valida cada ação e informa ao player o que exibir.
- **Player:** página aberta em cada tela. Conectado à API por WebSocket: recebe na hora o que exibir, envia o sinal de vida com a orientação e a resolução da tela (ao conectar, a cada 5 s e logo depois de girar) e confirma cada mudança.

## Estrutura do repositório

```
backend/               API em FastAPI (Python)
frontend/dashboard/    painel de gerenciamento (Next.js, porta 3000)
frontend/client-app/   player exibido em cada tela (Next.js, porta 3001)
```

## Como rodar

### Back-end (uv)

Instale o [uv](https://docs.astral.sh/uv/) uma vez; ele cuida do Python (3.12) e das dependências.

```bash
cd backend
uv sync
uv run python manage.py create-user --email voce@exemplo.com --name "Seu Nome" --role coordination
uv run uvicorn main:app --reload --port 8000
uv run pytest                    # 134 testes
```

O `create-user` cria o seu usuário do dashboard (só na primeira vez). A senha é pedida no terminal.

Documentação interativa da API: http://localhost:8000/docs

### Front-end (Node 20 ou superior)

Em cada app, copie `.env.example` para `.env.local` (PowerShell: `Copy-Item .env.example .env.local`).

```bash
cd frontend/dashboard
npm install
npm run dev                      # http://localhost:3000
```

```bash
cd frontend/client-app
npm install
npm run dev                      # http://localhost:3001/?client=cli-1
```

Para testar a versão de produção: `npm run build` e depois `npm start` (dashboard na porta 3000, player na 3001).

Os dois apps usam o backend em `http://localhost:8000`; suba-o primeiro. O dashboard pede login; o player não. Detalhes em [`frontend/dashboard/README.md`](frontend/dashboard/README.md) e [`frontend/client-app/README.md`](frontend/client-app/README.md).

## API em resumo

| Rota | O que faz |
|---|---|
| `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | login do dashboard (cookie de sessão) |
| `GET /api/experiences` | lista o catálogo |
| `POST /api/experiences` | cria uma experiência (com validação) |
| `PUT /api/experiences/{id}` | edita uma experiência |
| `PUT /api/experiences/{id}/active` | ativa ou inativa uma experiência |
| `GET/POST /api/images` | lista e cadastra imagens |
| `PUT /api/images/{id}` | edita uma imagem |
| `PUT /api/images/{id}/active` | ativa ou inativa uma imagem |
| `GET/PUT /api/settings` | consulta e escolhe a imagem de stand-by |
| `GET /api/clients` | lista as telas |
| `POST /api/clients` | cadastra uma tela (nome único, até 60 caracteres) |
| `PUT /api/clients/{id}` | renomeia uma tela |
| `DELETE /api/clients/{id}` | remove uma tela (não pode estar no Modo foco) |
| `PUT /api/clients/{id}/content` | define o que a tela exibe: experiência, imagem ou nada |
| `POST /api/clients/{id}/heartbeat` | sinal de vida da tela, com orientação e resolução |
| `POST /api/clients/identify` | modo de identificação: cada tela mostra o seu número |
| `WS /ws/player/{id}` e `WS /ws/dashboard` | tempo real: conteúdo, estado das telas, sinal de vida e confirmação |
| `GET /api/clients/{id}/display` | o que o player deve exibir agora |
| `PUT /api/clients/{id}/position` | move a tela na planta |
| `PUT /api/clients/{id}/lock` | trava ou destrava a posição |
| `GET/POST/DELETE /api/focus` | consulta, inicia e encerra o Modo foco |

Todas as rotas do dashboard exigem login; catálogo, stand-by, posições e cadastro de telas exigem o perfil Coordenação. As rotas do player ficam abertas até o pareamento. Detalhes e formatos de erro em [`backend/README.md`](backend/README.md).

## Status

- [x] Dashboard com planta, trava de posição e Modo foco
- [x] Back-end, fatia 1: contrato do front e 24 testes
- [x] Back-end: novo modelo de tela, catálogo de imagens, stand-by global e atribuição de conteúdo
- [x] Back-end: sinal de vida, 5 estados, aviso de orientação, Modo foco como camada e CORS restrito (70 testes)
- [x] Integração entre front-end e back-end (dashboard e player usam a API; páginas de Imagens e Configurações)
- [x] Persistência em banco de dados (SQLite; Postgres no deploy)
- [x] CI no GitHub Actions (testes, lint e build)
- [x] Catálogo completo: editar e inativar experiências, editar imagens
- [x] Tempo real com WebSocket, confirmação de recebimento e modo de identificação
- [x] Login no dashboard com perfis Coordenação e Apoio
- [x] Marca Accenture no dashboard e no player (cores, Graphik, ícones lucide, logo e símbolo ">" oficiais)
- [x] Cadastro de telas e página Telas como no protótipo (métricas e busca)
- [x] Planta e menu como no protótipo: menu lateral, planta em tela cheia, pins com estado e cadeado, zoom, busca com botão de criar nas listas e orientação da tela atualizada na hora
- [x] Animações no dashboard e no player
- [ ] Pareamento das telas (código e token por tela)
- [ ] Planta real do espaço (aguardando o design)
- [ ] Assistente de IA com confirmação do usuário
- [ ] Deploy na AWS com custo zero

## Decisões de projeto

- **Custo zero:** IA com Gemini Flash (free tier) e hospedagem no free tier da AWS.
- **IA só propõe:** o usuário confirma e o back-end valida antes de executar qualquer ação.
- **Telas:** hipótese de uma máquina Linux leve por tela abrindo o player em modo quiosque, em validação com os mentores.

## Fluxo de trabalho

- `main` é a branch estável e padrão.
- O trabalho acontece em branches `feat/...`, `fix/...` ou `docs/...`.
- Toda mudança entra na `main` por Pull Request, com pelo menos uma revisão.
- Mensagens de commit no padrão `feat`, `fix`, `chore` e `docs`.