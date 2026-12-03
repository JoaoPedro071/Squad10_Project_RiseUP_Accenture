// Tema do dashboard: Sistema (padrão), Claro ou Escuro.
// A escolha fica no localStorage ("theme"); o tema APLICADO é o atributo
// data-theme ("light" | "dark") no <html>, que troca os tokens (globals.css).
// Quem aplica: o script do <head> (antes da 1ª pintura, sem piscar) e o
// ThemeSync (depois da hidratação, e quando a escolha ou o sistema mudam).

export type ThemeChoice = "system" | "light" | "dark";
export type AppliedTheme = "light" | "dark";

export const THEME_KEY = "theme";
/** Evento disparado na janela quando a escolha muda nesta aba. */
export const THEME_EVENT = "themechange";
const LIGHT_QUERY = "(prefers-color-scheme: light)";

function isChoice(value: unknown): value is ThemeChoice {
  return value === "system" || value === "light" || value === "dark";
}

/** Escolha salva; sem valor (ou sem acesso ao localStorage), Sistema. */
export function readThemeChoice(): ThemeChoice {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return isChoice(value) ? value : "system";
  } catch {
    return "system";
  }
}

export function resolveTheme(choice: ThemeChoice): AppliedTheme {
  if (choice !== "system") return choice;
  return window.matchMedia(LIGHT_QUERY).matches ? "light" : "dark";
}

/** Aplica no <html> o tema da escolha salva. */
export function applySavedTheme(): void {
  document.documentElement.setAttribute("data-theme", resolveTheme(readThemeChoice()));
}

/** Salva a escolha e avisa quem acompanha (ThemeSync, seletor). */
export function saveThemeChoice(choice: ThemeChoice): void {
  try {
    localStorage.setItem(THEME_KEY, choice);
  } catch {
    // Sem localStorage (ex.: bloqueado): vale só até recarregar.
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

/** Avisa quando o tema pode ter mudado: escolha nesta aba, em outra aba
 * (evento storage) ou no sistema (prefers-color-scheme). Devolve o "parar". */
export function subscribeTheme(onChange: () => void): () => void {
  const media = window.matchMedia(LIGHT_QUERY);
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_KEY || event.key === null) onChange();
  };
  window.addEventListener(THEME_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  media.addEventListener("change", onChange);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
    media.removeEventListener("change", onChange);
  };
}

/** Script do <head>: a mesma regra de readThemeChoice + resolveTheme, em JS
 * puro e pequeno, rodando antes da 1ª pintura. */
export const themeScript = `(function(){var c;try{c=localStorage.getItem("${THEME_KEY}")}catch(e){}var t=c==="light"||c==="dark"?c:(window.matchMedia&&window.matchMedia("${LIGHT_QUERY}").matches?"light":"dark");document.documentElement.setAttribute("data-theme",t)})()`;
