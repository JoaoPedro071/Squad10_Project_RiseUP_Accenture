# Player: Experience Manager

Página exibida em cada tela (Next.js, porta 3001). Mostra o que o backend manda e avisa que a tela está ligada.

## Rodar

Com o backend rodando (`backend/`, porta 8000):

```bash
cp .env.example .env.local      # Windows (PowerShell): Copy-Item .env.example .env.local
npm install
npm run dev                     # http://localhost:3001/?client=cli-1
npm run build && npm start      # versão de produção, também na porta 3001
```

| Variável (`.env.local`) | Padrão | Para que serve |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Endereço do backend |

Cada tela abre o player com o seu id: `http://<player>/?client=<id da tela>`. Em produção, use o navegador em tela cheia (modo quiosque) com um perfil persistente.

## Como funciona

- Conecta ao WebSocket `/ws/player/{id}` e exibe na hora o que receber: experiência, imagem, stand-by (imagem global ou preto) ou pausa (preto).
- Envia o sinal de vida com a orientação e a resolução da tela **ao conectar** (e reconectar), **a cada 5 s** e **logo depois de girar ou redimensionar** (espera 500 ms a tela parar de mudar e só envia se algo mudou). Sem aviso por 15 s, o dashboard mostra a tela como *Desligada*.
  - Resolução = tamanho da tela × `devicePixelRatio`, ex.: `"1920x1080"`. Orientação: `"landscape"` se a largura for maior ou igual à altura, senão `"portrait"`. Quando o monitor é girado, o sistema gira a imagem e o navegador vê as novas medidas.
- Confirma cada mudança depois de exibi-la; é isso que faz o dashboard mostrar "Concluído".
- Modo de identificação: mostra o número e o nome da tela por cima do conteúdo por 10 s.
- Sem conexão, mantém o que está na tela, mostra "Reconectando..." no canto e tenta de novo com espera crescente (1 s até 30 s). Avisos próprios: "Conectando...", "Tela não identificada" (sem `?client=`) e "Tela não cadastrada" (id desconhecido, ou tela removida no painel enquanto o player estava aberto).
- Sem elementos interativos e sem cursor.
- Visual da marca Accenture: fundo preto, símbolo ">" oficial nas telas de aviso (`public/brand/`) e fonte Graphik (`app/fonts/`, carregada em `app/layout.tsx`). Os tokens de cor e texto ficam em `app/globals.css`, iguais aos do dashboard.

## Animações

- **Princípios:** só `opacity` e `transform`, até 300 ms, sem biblioteca.
- **Movimento reduzido:** com "reduzir movimento" no sistema, a troca é direta e o símbolo das telas de aviso não pulsa.
- **Troca de conteúdo:** experiência, imagem, stand-by e telas de aviso trocam com crossfade de 300 ms: o novo aparece por cima do antigo, e o antigo é removido ao fim (`components/Crossfade.tsx`).
- **Experiências e imagens:** o conteúdo antigo só sai quando o novo carrega, ou após 3 s, para não piscar preto.
- **Mesmo conteúdo:** uma atualização do mesmo conteúdo (ex.: título editado) não troca nem recarrega.
- **Onde ficam:** a classe `animate-crossfade-in` fica em `app/globals.css`.

## Verificar

```bash
npm run lint
npm run build
```