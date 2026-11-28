// Estilos compartilhados do dashboard (marca Accenture, modo escuro).
// Use estes nomes nos componentes, em vez de repetir as classes.

const buttonBase =
  "interactive inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50";
// Mesma altura (44 px), com menos recuo e texto menor; nunca quebra linha.
const buttonCompactBase =
  "interactive inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-bold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50";
const primaryColors = "bg-accent text-white hover:bg-accent-hover";
const secondaryColors =
  "border border-border bg-card text-foreground hover:border-accent-light/60 hover:bg-accent/10";
const dangerColors = "border border-danger/50 text-danger hover:bg-danger/10";
const ghostColors = "text-muted hover:bg-accent/10 hover:text-foreground";
// Botão compacto vertical: ícone em cima e texto curto embaixo (até 2 linhas).
// Alinhado ao TOPO, com o mesmo padding em todos: o ícone fica sempre na
// mesma altura, e o texto vai numa área fixa de 2 linhas (ui.tileLabel),
// centralizado nela, então todos os botões têm a mesma altura.
const tileBase =
  "interactive flex w-full flex-col items-center justify-start gap-1 rounded-md px-2 py-2.5 text-center text-xs leading-tight font-bold disabled:cursor-not-allowed disabled:opacity-50";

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
  buttonCreate: `interactive inline-flex h-11 w-11 shrink-0 items-center justify-center gap-2 rounded-md text-sm font-bold whitespace-nowrap sm:w-52 ${primaryColors}`,
  /** Ações secundárias (Cancelar, Editar...). */
  buttonSecondary: `${buttonBase} ${secondaryColors}`,
  /** Ações discretas em barras e menus. */
  buttonGhost: `${buttonBase} ${ghostColors}`,
  /** Versão compacta do buttonGhost (rodapé dos cards). */
  buttonGhostCompact: `${buttonCompactBase} ${ghostColors}`,
  /** buttonGhost pequeno para cabeçalhos de seção (36 px visíveis). O
   * ::after estende a área de toque para 44 px sem mudar o visual. */
  buttonGhostSmall: `interactive relative inline-flex h-9 shrink-0 items-center justify-center rounded-md px-2 text-xs font-bold whitespace-nowrap after:absolute after:inset-x-0 after:-inset-y-1 after:content-[''] disabled:cursor-not-allowed disabled:opacity-50 ${ghostColors}`,
  /** Ações que removem algo. */
  buttonDanger: `${buttonBase} ${dangerColors}`,
  /** Botões compactos verticais (ícone em cima, texto embaixo), em grade de
   * colunas iguais (ex.: ações do modal da tela). */
  tileSecondary: `${tileBase} ${secondaryColors}`,
  tileDanger: `${tileBase} ${dangerColors}`,
  /** Texto dos botões verticais: área fixa de 2 linhas, com o texto no MEIO
   * dela (1 linha fica centralizada na altura de 2). */
  tileLabel: "flex min-h-[2lh] w-full items-center justify-center",

  card: "rounded-lg border border-border bg-card p-4",
  /** Card com rodapé: o corpo (p-4, flex-1) fica em cima e o cardFooter
   * colado embaixo, na mesma altura em todos os cards da linha. */
  cardFrame: "flex h-full flex-col rounded-lg border border-border bg-card",
  cardFooter: "mt-auto flex flex-wrap items-center gap-2 border-t border-border px-4 py-3",
  label: "mb-1 block text-sm font-bold",
  hint: "mt-1 text-xs text-muted",
  /** Etiqueta pequena ("Inativa", "Stand-by atual"...). */
  chip: "inline-flex items-center rounded-full border border-border px-2 py-0.5 text-xs",
  chipAccent:
    "inline-flex items-center rounded-full border border-accent-light/50 px-2 py-0.5 text-xs text-accent-light",
  /** Fundo e caixa dos modais (<dialog>). */
  dialog:
    "m-auto max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg border border-border bg-surface p-6 text-foreground backdrop:bg-black/70",
};

/** Campo de texto, lista ou área de texto; com borda vermelha quando há erro. */
export function inputClass(hasError = false): string {
  return `min-h-11 w-full rounded-md border bg-background px-3 text-sm text-foreground placeholder:text-muted ${
    hasError ? "border-danger" : "border-border hover:border-muted"
  }`;
}