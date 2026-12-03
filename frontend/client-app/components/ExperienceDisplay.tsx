"use client";

import { useState } from "react";
import StatusScreen from "@/components/StatusScreen";
import type { DisplayState } from "@/types/api";

type ExperienceDisplayProps = {
  state: DisplayState;
  /** O conteúdo terminou de carregar (iframe ou imagem; na imagem, também
   * quando falha). O Crossfade espera isso para tirar o conteúdo antigo. */
  onReady?: () => void;
};

/** Identifica o CONTEÚDO na tela: muda quando é preciso trocar (crossfade).
 * Mesmo conteúdo com outra versão (ex.: título editado) não troca. */
export function displayKey(state: DisplayState): string {
  if (state.kind === "paused") return "paused";
  if (state.kind === "experience") return `experience:${state.experience.id}:${state.experience.url}`;
  // Imagem atribuída e stand-by com a mesma imagem: o mesmo <img>, como antes.
  return state.image ? `image:${state.image.url}` : "standby";
}

/** Conteúdo que carrega de fora (iframe, imagem): o antigo só sai depois que
 * ele carregar (ou após o tempo limite), para não piscar preto. */
export function waitsForLoad(state: DisplayState): boolean {
  return state.kind === "experience" || ((state.kind === "image" || state.kind === "standby") && state.image !== null);
}

function BlackScreen({ label }: { label: string }) {
  return <div role="img" aria-label={label} className="h-screen w-screen bg-background" />;
}

export default function ExperienceDisplay({ state, onReady }: ExperienceDisplayProps) {
  // Endereço da última imagem que falhou ao carregar (estado local do player).
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  // Modo foco ativo e esta não é a tela em foco.
  if (state.kind === "paused") {
    return <BlackScreen label="Tela em pausa" />;
  }

  if (state.kind === "experience") {
    const { experience } = state;
    return (
      <iframe
        src={experience.url}
        title={experience.title}
        onLoad={onReady}
        className="h-screen w-screen border-0"
      />
    );
  }

  // "image" (atribuída) ou "standby" (imagem global, ou nenhuma = preto).
  const { image } = state;
  const isStandby = state.kind === "standby";

  if (!image) {
    return <BlackScreen label="Stand-by" />;
  }

  if (failedUrl === image.url) {
    // No stand-by, uma falha fica discreta (preto); na imagem atribuída, avisa.
    return isStandby ? (
      <BlackScreen label="Stand-by" />
    ) : (
      <StatusScreen
        title="Não foi possível carregar o conteúdo."
        detail="Verifique o endereço da imagem ou escolha outro conteúdo no painel."
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image.url}
      alt={image.title}
      onLoad={onReady}
      onError={() => {
        setFailedUrl(image.url);
        onReady?.();
      }}
      className="h-screen w-screen bg-background object-contain"
    />
  );
}