"use client";

import { useSearchParams } from "next/navigation";
import Crossfade from "@/components/Crossfade";
import type { SceneRender } from "@/components/Crossfade";
import ExperienceDisplay, { displayKey, waitsForLoad } from "@/components/ExperienceDisplay";
import IdentifyOverlay from "@/components/IdentifyOverlay";
import StatusScreen from "@/components/StatusScreen";
import { usePlayerSocket } from "@/hooks/usePlayerSocket";

type Scene = { key: string; waitForLoad: boolean; render: SceneRender };

export default function DisplayController() {
  const clientId = useSearchParams().get("client");
  const { status, display, identify } = usePlayerSocket(clientId);

  // O que a tela mostra agora. Toda troca (experiência, imagem, stand-by,
  // telas de estado) passa pelo Crossfade: sem corte seco.
  let scene: Scene;
  let showingContent = false; // os avisos por cima só aparecem com conteúdo
  if (!clientId) {
    scene = {
      key: "no-client",
      waitForLoad: false,
      render: () => (
        <StatusScreen
          title="Tela não identificada"
          detail="Abra o player com ?client=<id da tela>, por exemplo ?client=cli-1."
        />
      ),
    };
  } else if (status === "unknown-screen") {
    scene = {
      key: "unknown-screen",
      waitForLoad: false,
      render: () => (
        <StatusScreen
          title="Tela não cadastrada"
          detail={`Nenhuma tela com o id "${clientId}" no sistema.`}
        />
      ),
    };
  } else if (!display) {
    // Conectando e Reconectando: a mesma cena (o texto muda no lugar).
    scene = {
      key: "connecting",
      waitForLoad: false,
      render: () => (
        <StatusScreen
          title={status === "reconnecting" ? "Reconectando..." : "Conectando..."}
          detail={status === "reconnecting" ? "Sem conexão com o servidor." : undefined}
          waiting
        />
      ),
    };
  } else {
    const { state } = display;
    showingContent = true;
    scene = {
      key: displayKey(state),
      waitForLoad: waitsForLoad(state),
      render: (onReady) => <ExperienceDisplay state={state} onReady={onReady} />,
    };
  }

  return (
    <div className="cursor-none">
      <Crossfade sceneKey={scene.key} waitForLoad={scene.waitForLoad} render={scene.render} />
      {showingContent && status === "reconnecting" && (
        // Discreto: o conteúdo continua na tela enquanto reconecta. Texto em
        // branco: o fundo é translúcido e o conteúdo atrás pode ser claro.
        <p
          role="status"
          className="fixed right-3 bottom-3 flex items-center gap-2 rounded-full bg-acn-black/70 px-3 py-1 text-caption text-foreground"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-action motion-safe:animate-pulse"
          />
          Reconectando...
        </p>
      )}
      {showingContent && identify && <IdentifyOverlay number={identify.number} name={identify.name} />}
    </div>
  );
}
