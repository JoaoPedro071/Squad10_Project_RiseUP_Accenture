import type { ScreenInfo } from "@/types/api";

/** Lê do sistema operacional a orientação e a resolução da tela onde o
 * navegador está (já considerando a rotação configurada na máquina: quando o
 * monitor é girado, o sistema gira a imagem e o navegador vê as novas
 * dimensões). Pixels reais = tamanho da tela × devicePixelRatio. */
export function readScreen(): ScreenInfo {
  const ratio = window.devicePixelRatio || 1;
  const width = Math.round(window.screen.width * ratio);
  const height = Math.round(window.screen.height * ratio);
  return {
    orientation: width >= height ? "landscape" : "portrait",
    resolution: `${width}x${height}`,
  };
}
