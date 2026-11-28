// Limites de posição dos pins na planta. A posição (x, y) é o CENTRO do pin,
// em % da planta (0 a 100). Funções puras: recebem os tamanhos medidos (em
// px, na mesma escala) e servem também para o zoom.

export type Size = { width: number; height: number };
export type Limits = { minX: number; maxX: number; minY: number; maxY: number };
export type Position = { x: number; y: number };

/** Folga, em px, entre o pin e a borda da planta. */
export const PIN_MARGIN = 8;

/** Reserva enquanto a planta e o pin ainda não foram medidos. */
export const FALLBACK_LIMITS: Limits = { minX: 5, maxX: 95, minY: 5, maxY: 95 };

// Um eixo: o centro fica a (metade do pin + margem) de cada borda. Se a planta
// não comporta o pin com as margens, o pin fica no meio (50%).
function axis(plan: number, pin: number, margin: number): [number, number] {
  const half = pin / 2 + margin;
  if (plan <= 0 || plan < half * 2) return [50, 50];
  const min = (half / plan) * 100;
  return [min, 100 - min];
}

/** Limites (em %) para o pin inteiro caber na planta, com a margem de cada lado. */
export function limits(plan: Size, pin: Size, margin = PIN_MARGIN): Limits {
  const [minX, maxX] = axis(plan.width, pin.width, margin);
  const [minY, maxY] = axis(plan.height, pin.height, margin);
  return { minX, maxX, minY, maxY };
}

// --- zoom da planta ---
// O palco (onde ficam os pins) recebe translate(x, y) scale(scale), com
// origem no canto superior esquerdo. Os limites dos pins acima continuam no
// tamanho SEM zoom: palco e pin crescem juntos.

export type View = { scale: number; x: number; y: number };

export const MIN_SCALE = 1;
export const MAX_SCALE = 3;
export const DEFAULT_VIEW: View = { scale: 1, x: 0, y: 0 };

export function clampScale(scale: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
}

/** Deslocamento sem espaço vazio fora da planta: x entre (w − w·s) e 0. */
export function clampView(view: View, size: Size): View {
  const scale = clampScale(view.scale);
  const minX = size.width - size.width * scale;
  const minY = size.height - size.height * scale;
  return {
    scale,
    x: Math.min(0, Math.max(minX, view.x)),
    y: Math.min(0, Math.max(minY, view.y)),
  };
}

/** Muda a escala mantendo parado o ponto (px, py) da janela (cursor, centro
 * ou meio da pinça), em px a partir do canto da janela. */
export function zoomAt(view: View, scale: number, px: number, py: number, size: Size): View {
  const next = clampScale(scale);
  // Ponto do palco (sem zoom) que está debaixo de (px, py).
  const cx = (px - view.x) / view.scale;
  const cy = (py - view.y) / view.scale;
  return clampView({ scale: next, x: px - cx * next, y: py - cy * next }, size);
}

/** Traz a posição para dentro dos limites. */
export function clampPosition(x: number, y: number, bounds: Limits): Position {
  return {
    x: Math.min(bounds.maxX, Math.max(bounds.minX, x)),
    y: Math.min(bounds.maxY, Math.max(bounds.minY, y)),
  };
}
