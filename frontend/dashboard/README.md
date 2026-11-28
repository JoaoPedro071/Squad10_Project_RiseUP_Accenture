# Dashboard: Experience Manager

Painel do operador (Next.js, porta 3000). Lê e altera tudo pelo backend FastAPI. Exige login.

## Rodar

Com o backend rodando (`backend/`, porta 8000) e um usuário criado (`uv run python manage.py create-user ...` no `backend/`):

```bash
cp .env.example .env.local      # Windows (PowerShell): Copy-Item .env.example .env.local
npm install
npm run dev                     # http://localhost:3000
```

| Variável (`.env.local`) | Padrão | Para que serve |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Endereço do backend |
| `NEXT_PUBLIC_CLIENT_APP_URL` | `http://localhost:3001` | Endereço do player (links "Abrir tela") |

Se o dashboard for aberto por outro endereço, inclua-o em `CORS_ORIGINS` no backend.

## Login e perfis

- Sem sessão, qualquer página leva a `/login` (`proxy.ts`) e, depois de entrar, volta para a página pedida.
- O backend grava um cookie `HttpOnly`; o dashboard nunca lê o token. As páginas do servidor repassam o cookie ao backend (`services/session.ts`), e as chamadas do navegador usam `credentials: "include"`.
- Sessão expirada no meio do uso (401 ou WebSocket fechado com 4401): volta para o login.
- O cabeçalho tem o botão ☰ e o logo, colados à esquerda. O ☰ abre o menu lateral (painel de 288 px, igual em todas as larguras; fecha com X, Esc, clique fora ou ao escolher uma página). No rodapé do menu ficam o nome e o perfil, com **Sair** ao lado.
- **Apoio** não vê Configurações, Editar posições, Nova experiência/imagem, Editar/Inativar, Nova tela nem a seção "Gerenciar tela"; se abrir essas páginas pelo endereço, vê "Sem permissão". O backend recusa de qualquer forma (403).

## Páginas

| Rota | O que faz |
|---|---|
| `/login` | Entrar (e-mail e senha) |
| `/` | Planta em tela cheia: estado das telas, troca de conteúdo, Modo foco, mover e travar posição, zoom |
| `/clients` | Telas em lista: métricas em tempo real (cadastradas, conectadas, em uso, com erro), busca por nome e cards que abrem os detalhes. Coordenação: "Nova tela" ao lado da busca (mostra o endereço do player com "Copiar") |
| `/experiences`, `/experiences/new`, `/experiences/[id]/edit` | Catálogo de experiências: busca por título e descrição (ignora acentos) com "Nova experiência" ao lado, abas Ativas/Inativas embaixo, editar (com confirmação se estiver em uso) e inativar |
| `/images`, `/images/new`, `/images/[id]/edit` | Catálogo de imagens: busca por título e descrição com "Nova imagem" ao lado, cadastrar (sugere a orientação pela proporção), editar e inativar |
| `/settings` | Imagem de stand-by (só Coordenação) |

Nas listas, a linha de ferramentas é a mesma (`ListToolbar`): busca larga e o botão de criar à direita (só para quem pode criar; no celular, só o ícone "+"), com as abas, quando existem, na linha de baixo.

### Planta (`/`)

- Ocupa toda a altura abaixo do cabeçalho, sem rolar a página. No computador mantém a proporção 16:9, centralizada; no celular ocupa a área toda. A legenda dos estados fica no cabeçalho, à direita (a partir de md).
- **Pins:** bolinha de estado (com anel pulsando em Em uso e Erro), ícone do monitor, nome e subtítulo (o conteúdo, ou o nome do estado). Ficam sempre inteiros dentro da planta, inclusive ao redimensionar a janela.
- **Controles** numa coluna no canto inferior esquerdo: Identificar telas, Editar posições (só Coordenação; roxo quando ativo), uma linha e o zoom (+, −, voltar ao padrão). Fora do conteúdo que recebe zoom.
- **Zoom:** botões, roda do mouse (em torno do cursor), pinça, arrastar a área vazia com zoom e as teclas + − 0 (com o foco na planta ou nos controles).
- **Editar posições:** arraste o pin (ele acompanha o ponto onde foi pego) ou use as setas (Shift anda mais). A posição é salva ao soltar. O cadeado aparece dentro do card, só nesse modo, e abre a confirmação para travar ou destravar; pin travado não se move.
- **Avisos flutuantes** no topo, centralizados, sem empurrar a planta: faixa do Modo foco, "Sem conexão em tempo real", a mensagem da última ação e a dica do modo de edição.

Planta e lista recebem as mudanças em tempo real (WebSocket `/ws/dashboard`). Sem conexão, aparece "Sem conexão em tempo real" e o dashboard tenta reconectar sozinho. Ao trocar o conteúdo de uma tela, "Concluído" só aparece quando a tela confirma; sem confirmação em 5 s, um aviso pede para conferir a tela. "Identificar telas" mostra o número de cada tela por 10 s.

### Detalhes da tela (modal)

- Tamanho fixo (não muda com avisos ou botões que aparecem em tempo real); cada coluna rola por dentro, com barra fina, se precisar.
- **Esquerda:** estado, o que está exibindo, orientação ("Paisagem"/"Retrato") e resolução ("1920 × 1080") informadas pela tela ("Não informada" até ela se comunicar) e último contato. Um aviso para cada item atribuído (experiência ou imagem) com orientação diferente da tela, com a dica "Gire a tela na máquina ou escolha outro conteúdo.".
- **Botões em linhas de três** (ícone em cima, texto embaixo): Exibir imagem/experiência (só com as duas atribuídas), Modo foco e Abrir tela; e, só para Coordenação, "Gerenciar tela": Copiar endereço, Renomear e Remover (com confirmação; a tela em Modo foco não pode ser removida).
- **Direita:** escolher a experiência e a imagem; opções com orientação diferente da tela são marcadas, sem bloquear.

Criar, renomear e remover telas aparecem na hora para todos, pelo WebSocket.

Com o backend fora do ar ao abrir a página, aparece uma tela de erro com "Tentar novamente".

## Marca Accenture

- **Cores e fonte:** todas em `app/globals.css` (paleta oficial, modo escuro, sem azul). A fonte é Arial; para trocar pela Graphik, mude só `--font-brand`.
- **Estilos compartilhados:** `lib/ui.ts` (botões, campos, cards, etiquetas, modais). Use esses nomes em vez de repetir classes.
- **Layout:** o cabeçalho ocupa a largura toda (☰ e logo à esquerda); as páginas usam a coluna centralizada (`ui.container`), menos a planta, que ocupa a tela. Toda página usa o `PageHeader` (só título e subtítulo); o botão de criar fica na linha da busca (`ListToolbar`, `CreateAction` e `ui.buttonCreate`, com a mesma largura em todas as páginas). Nos cards com botões, o rodapé fica colado embaixo (`ui.cardFrame` e `ui.cardFooter`), na mesma altura em toda a linha.
- **Desempenho:** sem desfoque de fundo (pesa a cada quadro) e animações só de `transform` e `opacity`. Na planta, cada pin só é redesenhado quando muda (`React.memo`), o zoom aplica no máximo uma mudança por quadro (`requestAnimationFrame`) e o `will-change` vale só durante os gestos.
- **Ícones:** [lucide](https://lucide.dev). Os dos estados ficam em `lib/status.ts`.
- **Estados das telas:** sempre ícone + texto + cor (`StatusBadge`, `StatusLegend`): Em uso, Disponível, Em pausa, Erro e Desligada.
- **Logo provisório:** símbolo ">" oficial + "Experience Manager" (`components/BrandMark.tsx`). O logo completo entra quando houver a versão para fundo escuro.
- **Acessibilidade:** contraste AA em todos os textos, foco visível, alvos de toque com 44 px e animações desligadas para quem prefere menos movimento.

## Estrutura

```
app/            páginas (carregam os dados do backend no servidor)
components/     telas, modais e peças reutilizáveis (Notice, FieldError, StatePage, BackLink, PageHeader,
                MetricCard, ClientFormModal, ConfirmModal, PlayerAddress, ListToolbar, SearchField,
                CreateAction...). Planta: FloorPlan, PlanPin, ZoomControls, StatusDot. Menu: navbar e NavDrawer
hooks/useBoard  estado e ações das telas (planta e lista) e conexão WebSocket
hooks/usePlanZoom  zoom e navegação da planta (botões, roda, pinça, arrastar, teclas)
hooks/useCopy   copiar texto ("Copiado" por 2 s; se o navegador bloquear, seleciona para Ctrl+C)
services/api.ts todas as chamadas ao backend
services/session.ts  sessão nas páginas do servidor (cookie, usuário logado)
proxy.ts        manda para o login quem não tem sessão
lib/            config, permissões, estilos (ui.ts), estados e orientação, validação dos formulários,
                busca sem acentos (search.ts), limites dos pins e do zoom (planBounds.ts)
types/api.ts    contrato do backend
```

## Verificar

```bash
npm run lint
npm run build
```