"use client";

import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";

const FADE_MS = 300; // mesmo valor da animação crossfade-in (globals.css)
const LOAD_TIMEOUT_MS = 3000; // iframe ou imagem que não avisa que carregou

/** Desenha o conteúdo. onReady: chame quando o conteúdo terminar de carregar
 * (só conta se a cena foi criada com waitForLoad). */
export type SceneRender = (onReady: () => void) => ReactNode;

type Phase = "waiting" | "fading" | "shown";
// waiting: carregando por baixo, invisível (opacity 0), com o antigo na tela.
// fading:  aparecendo por cima do antigo (opacity 0 → 1, 300 ms).
// shown:   visível; as camadas de baixo já foram removidas.
type Layer = { id: number; key: string; render: SceneRender; phase: Phase };
type Stack = { nextId: number; layers: Layer[] };

type CrossfadeProps = {
  /** Muda quando o CONTEÚDO muda (outra experiência, outra imagem...). Com a
   * mesma key, o conteúdo só é atualizado no lugar, sem troca. */
  sceneKey: string;
  /** O antigo só sai depois que o novo carregar (onReady) ou após 3 s. */
  waitForLoad: boolean;
  render: SceneRender;
};

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Troca de conteúdo do player com crossfade: o novo aparece POR CIMA do
 * antigo, com opacidade, e o antigo é removido ao fim. Sem corte seco e sem
 * piscar preto entre um e outro. Só opacity anima.
 * Menos movimento: troca direta (o novo aparece de uma vez e o antigo sai).
 */
export default function Crossfade({ sceneKey, waitForLoad, render }: CrossfadeProps) {
  const [stack, setStack] = useState<Stack>(() => ({
    nextId: 1,
    // O primeiro conteúdo aparece direto (não há nada para trocar).
    layers: [{ id: 0, key: sceneKey, render, phase: "shown" }],
  }));

  // Conteúdo novo: empilha uma camada por cima. Ajuste durante o render, sem
  // efeito: https://react.dev/learn/you-might-not-need-an-effect
  const top = stack.layers[stack.layers.length - 1];
  if (top.key !== sceneKey) {
    setStack({
      nextId: stack.nextId + 1,
      layers: [
        ...stack.layers,
        { id: stack.nextId, key: sceneKey, render, phase: waitForLoad ? "waiting" : "fading" },
      ],
    });
  }

  // Carregou (ou o tempo limite passou): começa a aparecer. Só vale para a
  // camada de cima; uma camada que já foi passada para trás é ignorada.
  const reveal = useCallback((id: number) => {
    setStack((current) => {
      const last = current.layers[current.layers.length - 1];
      if (last.id !== id || last.phase !== "waiting") return current;
      return {
        ...current,
        layers: current.layers.map((layer) =>
          layer.id === id ? { ...layer, phase: "fading" } : layer,
        ),
      };
    });
  }, []);

  // Terminou de aparecer: as camadas de baixo saem.
  const finish = useCallback((id: number) => {
    setStack((current) => {
      const index = current.layers.findIndex((layer) => layer.id === id);
      if (index < 0) return current;
      return {
        ...current,
        layers: [{ ...current.layers[index], phase: "shown" }, ...current.layers.slice(index + 1)],
      };
    });
  }, []);

  // Tempos da camada de cima. Se outra chegar antes, a limpeza cancela estes.
  const topId = top.id;
  const topPhase = top.phase;
  useEffect(() => {
    if (topPhase === "shown") return;
    const timer =
      topPhase === "waiting"
        ? window.setTimeout(() => reveal(topId), LOAD_TIMEOUT_MS)
        : // Folga de 50 ms: a animação começa na pintura, um pouco antes deste efeito.
          window.setTimeout(() => finish(topId), prefersReducedMotion() ? 0 : FADE_MS + 50);
    return () => window.clearTimeout(timer);
  }, [topId, topPhase, reveal, finish]);

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      {stack.layers.map((layer, index) => {
        const isTop = index === stack.layers.length - 1;
        // A de cima desenha com as props atuais; as de baixo, como estavam.
        const draw = isTop && layer.key === sceneKey ? render : layer.render;
        return (
          <div
            key={layer.id}
            // Só a de cima conta para o leitor de tela.
            aria-hidden={isTop ? undefined : true}
            className={`absolute inset-0 ${
              layer.phase === "waiting" ? "opacity-0" : layer.phase === "fading" ? "animate-crossfade-in" : ""
            }`}
          >
            {draw(() => reveal(layer.id))}
          </div>
        );
      })}
    </div>
  );
}
