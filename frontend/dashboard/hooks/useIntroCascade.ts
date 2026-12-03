import { useEffect, useState } from "react";
import type { CSSProperties } from "react";

// Cascata de entrada dos cards (fade-up, 30 ms entre um e outro), só na
// PRIMEIRA carga da página. Os 12 primeiros animam; os demais aparecem direto.
const MAX_ANIMATED = 12;
const STAGGER_MS = 30; // mesmo valor de --anim-stagger (globals.css)
const DURATION_MS = 200; // mesmo valor de --anim-duration
// Depois disso todos já terminaram; a cascata se desliga.
const INTRO_MS = (MAX_ANIMATED - 1) * STAGGER_MS + DURATION_MS + 50;

export type IntroProps = { className?: string; style?: CSSProperties };

/** Devolve, para a posição de cada card, a classe e o atraso da entrada.
 * Passado o tempo da cascata, devolve {} para todos: cards que aparecem
 * depois (busca filtrando, aviso em tempo real) entram sem animar. Tirar a
 * classe de um card que já terminou de animar não muda nada na tela. */
export function useIntroCascade(): (index: number) => IntroProps {
  const [intro, setIntro] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setIntro(false), INTRO_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (index) =>
    intro && index < MAX_ANIMATED
      ? {
          className: "animate-fade-up",
          style: { "--anim-delay": `${index * STAGGER_MS}ms` } as CSSProperties,
        }
      : {};
}
