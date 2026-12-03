// Dados da página /design: os tokens de app/globals.css com o valor de cada
// um. Ao mudar um token em globals.css, atualize aqui também.
// As classes ficam escritas por extenso (ex.: "bg-acn-purple-600") para o
// Tailwind encontrá-las e gerar o CSS.

export type ColorToken = {
  token: string; // nome do token (sem --color-)
  swatch: string; // classe de fundo da amostra
  hex: string;
  use?: string; // para que serve (semânticos)
  ref?: string; // primitivo para o qual aponta
};

export type ColorGroup = { title: string; description: string; tokens: ColorToken[] };

export const colorGroups: ColorGroup[] = [
  {
    title: "Semânticos: superfícies e bordas",
    description: "Use estes nos componentes.",
    tokens: [
      { token: "background", swatch: "bg-background", hex: "#000000", ref: "acn-black", use: "Fundo da página" },
      { token: "surface", swatch: "bg-surface", hex: "#0C0C0A", ref: "acn-gray-950", use: "Cabeçalho, menu, modais" },
      { token: "surface-elevated", swatch: "bg-surface-elevated", hex: "#161613", ref: "acn-gray-900", use: "Cards" },
      { token: "surface-hover", swatch: "bg-surface-hover", hex: "#20201C", ref: "acn-gray-850", use: "Hover sobre card" },
      { token: "border", swatch: "bg-border", hex: "#2E2E29", ref: "acn-gray-800", use: "Borda decorativa" },
      { token: "border-strong", swatch: "bg-border-strong", hex: "#6B6B62", ref: "acn-gray-600", use: "Borda de campo (3:1)" },
    ],
  },
  {
    title: "Semânticos: texto, ação e foco",
    description: "Todo texto tem contraste AA (4,5:1 ou mais) sobre as superfícies.",
    tokens: [
      { token: "foreground", swatch: "bg-foreground", hex: "#FFFFFF", ref: "acn-white", use: "Texto principal" },
      { token: "foreground-soft", swatch: "bg-foreground-soft", hex: "#B4B4AA", ref: "acn-gray-300", use: "Descrições" },
      { token: "foreground-secondary", swatch: "bg-foreground-secondary", hex: "#96968C", ref: "acn-gray", use: "Texto secundário" },
      { token: "action", swatch: "bg-action", hex: "#A100FF", ref: "acn-purple-600", use: "Botão principal (fundo)" },
      { token: "action-hover", swatch: "bg-action-hover", hex: "#7500C0", ref: "acn-purple-800", use: "Hover do botão principal" },
      { token: "action-foreground", swatch: "bg-action-foreground", hex: "#FFFFFF", ref: "acn-white", use: "Texto sobre o roxo" },
      { token: "action-text", swatch: "bg-action-text", hex: "#BE82FF", ref: "acn-purple-400", use: "Texto e ícone roxos" },
      { token: "focus", swatch: "bg-focus", hex: "#BE82FF", ref: "acn-purple-400", use: "Contorno de foco" },
    ],
  },
  {
    title: "Semânticos: estados e avisos",
    description: "Sempre com ícone e texto: a cor nunca aparece sozinha.",
    tokens: [
      { token: "status-busy", swatch: "bg-status-busy", hex: "#BE82FF", use: "Em uso" },
      { token: "status-available", swatch: "bg-status-available", hex: "#4ADE80", use: "Disponível" },
      { token: "status-paused", swatch: "bg-status-paused", hex: "#E6DCFF", use: "Em pausa" },
      { token: "status-error", swatch: "bg-status-error", hex: "#FB923C", use: "Erro" },
      { token: "status-off", swatch: "bg-status-off", hex: "#96968C", use: "Desligada" },
      { token: "info", swatch: "bg-info", hex: "#E6DCFF", use: "Aviso informativo" },
      { token: "warning", swatch: "bg-warning", hex: "#FACC15", use: "Atenção" },
      { token: "danger", swatch: "bg-danger", hex: "#F87171", use: "Erro e ações que removem" },
    ],
  },
  {
    title: "Primitivos: roxos oficiais",
    description: "Use só quando nenhum token semântico servir. #A100FF não serve para texto no escuro.",
    tokens: [
      { token: "acn-purple-950", swatch: "bg-acn-purple-950", hex: "#460073" },
      { token: "acn-purple-800", swatch: "bg-acn-purple-800", hex: "#7500C0" },
      { token: "acn-purple-600", swatch: "bg-acn-purple-600", hex: "#A100FF" },
      { token: "acn-purple-500", swatch: "bg-acn-purple-500", hex: "#A055F5" },
      { token: "acn-purple-400", swatch: "bg-acn-purple-400", hex: "#BE82FF" },
      { token: "acn-purple-200", swatch: "bg-acn-purple-200", hex: "#DCAFFF" },
      { token: "acn-purple-100", swatch: "bg-acn-purple-100", hex: "#E6DCFF" },
    ],
  },
  {
    title: "Primitivos: neutros",
    description: "Oficiais (preto, branco, cinza e cinza claro) e os tons quentes derivados.",
    tokens: [
      { token: "acn-black", swatch: "bg-acn-black", hex: "#000000" },
      { token: "acn-gray-950", swatch: "bg-acn-gray-950", hex: "#0C0C0A" },
      { token: "acn-gray-900", swatch: "bg-acn-gray-900", hex: "#161613" },
      { token: "acn-gray-850", swatch: "bg-acn-gray-850", hex: "#20201C" },
      { token: "acn-gray-800", swatch: "bg-acn-gray-800", hex: "#2E2E29" },
      { token: "acn-gray-600", swatch: "bg-acn-gray-600", hex: "#6B6B62" },
      { token: "acn-gray (500)", swatch: "bg-acn-gray", hex: "#96968C" },
      { token: "acn-gray-300", swatch: "bg-acn-gray-300", hex: "#B4B4AA" },
      { token: "acn-gray-light (100)", swatch: "bg-acn-gray-light", hex: "#E6E6DC" },
      { token: "acn-white", swatch: "bg-acn-white", hex: "#FFFFFF" },
    ],
  },
];

export type TypeLevel = { name: string; className: string; size: string; weight: string; use: string };

export const typeScale: TypeLevel[] = [
  { name: "text-display", className: "text-display", size: "51 px / 1,1", weight: "Semibold 600", use: "Destaques grandes (telas)" },
  { name: "text-title", className: "text-title", size: "32 px / 40 px", weight: "Semibold 600", use: "Título da página (ui.pageTitle)" },
  { name: "text-subtitle", className: "text-subtitle", size: "20 px / 28 px", weight: "Semibold 600", use: "Título de modal, card e seção (ui.sectionTitle)" },
  { name: "text-body", className: "text-body", size: "16 px / 24 px", weight: "Regular 400 (herda)", use: "Corpo" },
  { name: "text-body-sm", className: "text-body-sm", size: "14 px / 20 px", weight: "Regular 400 (herda)", use: "Corpo compacto, botões, campos" },
  { name: "text-caption", className: "text-caption", size: "12 px / 16 px", weight: "Regular 400 (herda)", use: "Legendas e dicas" },
  { name: "text-micro", className: "text-micro", size: "11 px / 16 px", weight: "Medium 500", use: "Rótulos curtos (abaixo de 12 px)" },
];
