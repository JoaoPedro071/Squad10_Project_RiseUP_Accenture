// Dados da página /design: os tokens de app/globals.css com o valor de cada
// um nos temas escuro (hex) e claro (light). Ao mudar um token em
// globals.css, atualize aqui também.
// As classes ficam escritas por extenso (ex.: "bg-acn-purple-600") para o
// Tailwind encontrá-las e gerar o CSS.

export type ColorToken = {
  token: string; // nome do token (sem --color-)
  swatch: string; // classe de fundo da amostra
  hex: string;
  use?: string; // para que serve (semânticos)
  ref?: string; // primitivo para o qual aponta (tema escuro)
  light?: string; // valor no tema claro (semânticos)
  lightRef?: string; // primitivo no tema claro
};

export type ColorGroup = { title: string; description: string; tokens: ColorToken[] };

export const colorGroups: ColorGroup[] = [
  {
    title: "Semânticos: superfícies e bordas",
    description: "Use estes nos componentes.",
    tokens: [
      { token: "background", swatch: "bg-background", hex: "#000000", light: "#FFFFFF", lightRef: "acn-white", ref: "acn-black", use: "Fundo da página" },
      { token: "surface", swatch: "bg-surface", hex: "#0C0C0A", light: "#F5F5F0", lightRef: "acn-gray-75", ref: "acn-gray-950", use: "Cabeçalho, menu, modais" },
      { token: "surface-elevated", swatch: "bg-surface-elevated", hex: "#161613", light: "#FAFAF7", lightRef: "acn-gray-50", ref: "acn-gray-900", use: "Cards" },
      { token: "surface-hover", swatch: "bg-surface-hover", hex: "#20201C", light: "#EDEDE5", lightRef: "acn-gray-150", ref: "acn-gray-850", use: "Hover sobre card" },
      { token: "border", swatch: "bg-border", hex: "#2E2E29", light: "#DCDCD0", lightRef: "acn-gray-200", ref: "acn-gray-800", use: "Borda decorativa" },
      { token: "border-strong", swatch: "bg-border-strong", hex: "#6B6B62", light: "#7C7C73", lightRef: "acn-gray-550", ref: "acn-gray-600", use: "Borda de campo (3:1)" },
    ],
  },
  {
    title: "Semânticos: texto, ação e foco",
    description: "Todo texto tem contraste AA (4,5:1 ou mais) sobre as superfícies, nos dois temas.",
    tokens: [
      { token: "foreground", swatch: "bg-foreground", hex: "#FFFFFF", light: "#000000", lightRef: "acn-black", ref: "acn-white", use: "Texto principal" },
      { token: "foreground-soft", swatch: "bg-foreground-soft", hex: "#B4B4AA", light: "#3D3D37", lightRef: "acn-gray-750", ref: "acn-gray-300", use: "Descrições" },
      { token: "foreground-secondary", swatch: "bg-foreground-secondary", hex: "#96968C", light: "#5C5C54", lightRef: "acn-gray-650", ref: "acn-gray", use: "Texto secundário" },
      { token: "action", swatch: "bg-action", hex: "#A100FF", light: "#A100FF", lightRef: "acn-purple-600", ref: "acn-purple-600", use: "Botão principal (fundo)" },
      { token: "action-hover", swatch: "bg-action-hover", hex: "#7500C0", light: "#7500C0", lightRef: "acn-purple-800", ref: "acn-purple-800", use: "Hover do botão principal" },
      { token: "action-foreground", swatch: "bg-action-foreground", hex: "#FFFFFF", light: "#FFFFFF", lightRef: "acn-white", ref: "acn-white", use: "Texto sobre o roxo" },
      { token: "action-text", swatch: "bg-action-text", hex: "#BE82FF", light: "#7500C0", lightRef: "acn-purple-800", ref: "acn-purple-400", use: "Texto e ícone roxos" },
      { token: "focus", swatch: "bg-focus", hex: "#BE82FF", light: "#A100FF", lightRef: "acn-purple-600", ref: "acn-purple-400", use: "Contorno de foco" },
    ],
  },
  {
    title: "Semânticos: estados e avisos",
    description: "Sempre com ícone e texto: a cor nunca aparece sozinha.",
    tokens: [
      { token: "status-busy", swatch: "bg-status-busy", hex: "#BE82FF", light: "#7500C0", lightRef: "acn-purple-800", use: "Em uso" },
      { token: "status-available", swatch: "bg-status-available", hex: "#4ADE80", light: "#166534", use: "Disponível" },
      { token: "status-paused", swatch: "bg-status-paused", hex: "#E6DCFF", light: "#460073", lightRef: "acn-purple-950", use: "Em pausa" },
      { token: "status-error", swatch: "bg-status-error", hex: "#FB923C", light: "#9A3412", use: "Erro" },
      { token: "status-off", swatch: "bg-status-off", hex: "#96968C", light: "#5C5C54", lightRef: "acn-gray-650", use: "Desligada" },
      { token: "info", swatch: "bg-info", hex: "#E6DCFF", light: "#460073", lightRef: "acn-purple-950", use: "Aviso informativo" },
      { token: "warning", swatch: "bg-warning", hex: "#FACC15", light: "#854D0E", use: "Atenção" },
      { token: "danger", swatch: "bg-danger", hex: "#F87171", light: "#B91C1C", use: "Erro e ações que removem" },
    ],
  },
  {
    title: "Só do dashboard: sombras, camadas e tela",
    description: "Sombra e camada são pretas no escuro e translúcidas (mais suaves) no claro. A tela física é preta nos dois.",
    tokens: [
      { token: "shade", swatch: "bg-shade", hex: "#000000", ref: "acn-black", light: "preto 35%", use: "Sombras (shadow-shade/40)" },
      { token: "scrim", swatch: "bg-scrim", hex: "#000000", ref: "acn-black", light: "preto 60%", use: "Atrás de modal e menu (/60, /70)" },
      { token: "screen", swatch: "bg-screen", hex: "#000000", ref: "acn-black", light: "#000000", lightRef: "acn-black", use: "Prévias da tela (imagens, tela preta)" },
      { token: "screen-foreground", swatch: "bg-screen-foreground", hex: "#96968C", ref: "acn-gray", light: "#96968C", lightRef: "acn-gray", use: "Ícone sobre a tela preta" },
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
  {
    title: "Primitivos: neutros do tema claro",
    description: "Derivados de #E6E6DC e #96968C para fundo branco (só no dashboard).",
    tokens: [
      { token: "acn-gray-50", swatch: "bg-acn-gray-50", hex: "#FAFAF7" },
      { token: "acn-gray-75", swatch: "bg-acn-gray-75", hex: "#F5F5F0" },
      { token: "acn-gray-150", swatch: "bg-acn-gray-150", hex: "#EDEDE5" },
      { token: "acn-gray-200", swatch: "bg-acn-gray-200", hex: "#DCDCD0" },
      { token: "acn-gray-550", swatch: "bg-acn-gray-550", hex: "#7C7C73" },
      { token: "acn-gray-650", swatch: "bg-acn-gray-650", hex: "#5C5C54" },
      { token: "acn-gray-750", swatch: "bg-acn-gray-750", hex: "#3D3D37" },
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
