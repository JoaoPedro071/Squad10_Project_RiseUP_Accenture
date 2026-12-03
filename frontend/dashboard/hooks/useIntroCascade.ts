import { useEffect, useState } from "react";
import type { CSSProperties } from "react";

// Cascata de entrada (um item depois do outro), só na PRIMEIRA carga da
// página. Os primeiros `max` itens animam; os demais aparecem direto.
// Padrão dos cards: fade-up, 30 ms entre um e outro, no máximo 12.
const DURATION_MS = 200; // mesmo valor de --anim-duration (globals.css)

type IntroOptions = {
  max?: number;
  stagger?: number; // ms entre um item e o próximo (cards: --anim-stagger)
  className?: string; // classe da animação (globals.css)
};

export type IntroProps = { className?: string; style?: CSSProperties };

/** Atraso (ms) de cada posição enquanto a cascata está ligada; null quando
 * a posição não anima. Passado o tempo da cascata, null para todos: itens
 * que aparecem depois (busca filtrando, aviso em tempo real) entram sem
 * animar. Tirar a classe de um item que já terminou de animar não muda nada
 * na tela. Devolve número (não objeto) para não quebrar o React.memo. */
export function useIntroDelay({ max = 12, stagger = 30 }: IntroOptions = {}) {
  const [intro, setIntro] = useState(true);

  useEffect(() => {
    // Depois disso todos já terminaram; a cascata se desliga.
    const total = (max - 1) * stagger + DURATION_MS + 50;
    const timer = window.setTimeout(() => setIntro(false), total);
    return () => window.clearTimeout(timer);
  }, [max, stagger]);

  return (index: number): number | null =>
    intro && index < max ? index * stagger : null;
}

/** Atraso em forma de props (classe + --anim-delay) para espalhar no item. */
export function introProps(className: string, delay: number | null): IntroProps {
  return delay === null
    ? {}
    : { className, style: { "--anim-delay": `${delay}ms` } as CSSProperties };
}

/** Cards: devolve, para a posição de cada card, a classe e o atraso. */
export function useIntroCascade(options: IntroOptions = {}): (index: number) => IntroProps {
  const delayOf = useIntroDelay(options);
  const className = options.className ?? "animate-fade-up";
  return (index) => introProps(className, delayOf(index));
}
