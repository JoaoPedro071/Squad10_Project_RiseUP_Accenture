// Estilos compartilhados do dashboard (marca Accenture, temas claro e escuro:
// os tokens mudam com o data-theme do <html>; as classes são as mesmas).
// Use estes nomes nos componentes, em vez de repetir as classes.

const buttonBase =
  "interactive inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-body-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50";
// Mesma altura (44 px), com menos recuo e texto menor; nunca quebra linha.
const buttonCompactBase =
  "interactive inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-md px-3 text-caption font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50";
const primaryColors = "bg-action text-action-foreground hover:bg-action-hover";
const secondaryColors =
  "border border-border bg-surface-elevated text-foreground hover:border-action-text/60 hover:bg-action/10";
const dangerColors = "border border-danger/50 text-danger hover:bg-danger/10";
const ghostColors = "text-foreground-secondary hover:bg-action/10 hover:text-foreground";
// Botão compacto vertical: ícone em cima e texto curto embaixo (até 2 linhas).
// Alinhado ao TOPO, com o mesmo padding em todos: o ícone fica sempre na
// mesma altura, e o texto vai numa área fixa de 2 linhas (ui.tileLabel),
// centralizado nela, então todos os botões têm a mesma altura.
const tileBase =
  "interactive flex w-full flex-col items-center justify-start gap-1 rounded-md px-2 py-2.5 text-center text-caption leading-tight font-semibold disabled:cursor-not-allowed disabled:opacity-50";

// Entrada dos modais (<dialog>): roda quando o showModal() o mostra. Sem
// saída: hoje fechar desmonta o modal na hora (ver ScreenModal).
const modalMotion = "animate-zoom-in backdrop:animate-fade-in";

export const ui = {
  /** Coluna da página: a mesma no cabeçalho e no conteúdo (alinha logo e títulos). */
  container: "mx-auto w-full max-w-7xl px-4 md:px-8",
  /** Grade de cards das listas (Telas, Experiências, Imagens). */
  cardGrid: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",

  /** Ação principal da tela (uma por área). */
  buttonPrimary: `${buttonBase} ${primaryColors}`,
  /** Botão de criar da linha de ferramentas: 44 px de altura (igual à busca).
   * No celular é um quadrado só com o "+"; a partir de sm mostra o texto,
   * com a MESMA largura em todas as páginas (208 px: cabe "Nova experiência"
   * com folga), conteúdo centralizado. */
  buttonCreate: `interactive inline-flex h-11 w-11 shrink-0 items-center justify-center gap-2 rounded-md text-body-sm font-semibold whitespace-nowrap sm:w-52 ${primaryColors}`,
  /** Ações secundárias (Cancelar, Editar...). */
  buttonSecondary: `${buttonBase} ${secondaryColors}`,
  /** Ações discretas em barras e menus. */
  buttonGhost: `${buttonBase} ${ghostColors}`,
  /** Versão compacta do buttonGhost (rodapé dos cards). */
  buttonGhostCompact: `${buttonCompactBase} ${ghostColors}`,
  /** buttonGhost pequeno para cabeçalhos de seção (36 px visíveis). O
   * ::after estende a área de toque para 44 px sem mudar o visual. */
  buttonGhostSmall: `interactive relative inline-flex h-9 shrink-0 items-center justify-center rounded-md px-2 text-caption font-semibold whitespace-nowrap after:absolute after:inset-x-0 after:-inset-y-1 after:content-[''] disabled:cursor-not-allowed disabled:opacity-50 ${ghostColors}`,
  /** Ações que removem algo. */
  buttonDanger: `${buttonBase} ${dangerColors}`,
  /** Botões compactos verticais (ícone em cima, texto embaixo), em grade de
   * colunas iguais (ex.: ações do modal da tela). */
  tileSecondary: `${tileBase} ${secondaryColors}`,
  tileDanger: `${tileBase} ${dangerColors}`,
  /** Texto dos botões verticais: área fixa de 2 linhas, com o texto no MEIO
   * dela (1 linha fica centralizada na altura de 2). */
  tileLabel: "flex min-h-[2lh] w-full items-center justify-center",

  /** Título da página (h1): 32 px Semibold. */
  pageTitle: "text-title",
  /** Título de modal, card ou seção (h2): 20 px Semibold. */
  sectionTitle: "text-subtitle",
  /** Rótulo de grupo em CAIXA ALTA (ex.: "ESCOLHER EXPERIÊNCIA"): 12 px
   * Semibold, espaçado e em cinza. É estilo de rótulo, não de título. */
  overline: "text-caption font-semibold tracking-wide text-foreground-secondary uppercase",
  /** Lista vazia (borda tracejada). */
  emptyState: "rounded-lg border border-dashed border-border p-8 text-foreground-secondary",
  /** Entrada dos modais com tamanho próprio (ex.: ScreenModal). */
  modalMotion,
  /** Ícone roxo em quadrado (cabeçalho dos modais e cards). */
  iconTile:
    "flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-action/15 text-action-text",

  card: "rounded-lg border border-border bg-surface-elevated p-4",
  /** Card com rodapé: o corpo (p-4, flex-1) fica em cima e o cardFooter
   * colado embaixo, na mesma altura em todos os cards da linha. */
  cardFrame: "flex h-full flex-col rounded-lg border border-border bg-surface-elevated",
  cardFooter: "mt-auto flex flex-wrap items-center gap-2 border-t border-border px-4 py-3",
  label: "mb-1 block text-body-sm font-semibold",
  hint: "mt-1 text-caption text-foreground-secondary",
  /** Etiqueta pequena ("Inativa", "Stand-by atual"...). */
  chip: "inline-flex items-center rounded-full border border-border px-2 py-0.5 text-caption",
  chipAccent:
    "inline-flex items-center rounded-full border border-action-text/50 px-2 py-0.5 text-caption text-action-text",
  /** Fundo e caixa dos modais (<dialog>). Entrada: o fundo com fade e a
   * caixa com zoom-in (modalMotion). */
  dialog: `m-auto max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg border border-border bg-surface p-6 text-foreground backdrop:bg-scrim/70 ${modalMotion}`,
};

/** Campo de texto, lista ou área de texto; com borda vermelha quando há erro. */
export function inputClass(hasError = false): string {
  return `min-h-11 w-full rounded-md border bg-background px-3 text-body-sm text-foreground placeholder:text-foreground-secondary ${
    hasError ? "border-danger" : "border-border-strong hover:border-foreground-secondary"
  }`;
}