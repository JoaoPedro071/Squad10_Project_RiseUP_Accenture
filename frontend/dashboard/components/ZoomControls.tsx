import { Maximize, Minus, Plus } from "lucide-react";

type ZoomControlsProps = {
  scale: number;
  canZoomIn: boolean;
  canZoomOut: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
};

const button =
  "interactive flex h-11 w-11 items-center justify-center rounded-md text-foreground hover:bg-accent/10 disabled:cursor-not-allowed disabled:opacity-40";

// Zoom empilhado na vertical (+, −, centralizar), flutuando no canto inferior
// esquerdo da área da planta (protótipo). Fica FORA do palco, então não cresce
// com o zoom. Fundo sólido, sem desfoque de fundo (pesa a cada quadro).
// data-zoom-controls: tocar aqui não arrasta a planta.
export default function ZoomControls({
  scale,
  canZoomIn,
  canZoomOut,
  onZoomIn,
  onZoomOut,
  onReset,
}: ZoomControlsProps) {
  return (
    <div
      data-zoom-controls
      className="absolute bottom-4 left-4 z-20 flex flex-col gap-1 rounded-lg border border-border bg-card p-1 shadow-lg shadow-black/40"
    >
      {/* O nível do zoom continua anunciado ao leitor de tela. */}
      <span aria-live="polite" className="sr-only">
        Zoom {Math.round(scale * 100)}%
      </span>
      <button
        type="button"
        onClick={onZoomIn}
        disabled={!canZoomIn}
        aria-label="Aproximar"
        title="Aproximar"
        className={button}
      >
        <Plus aria-hidden="true" className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={onZoomOut}
        disabled={!canZoomOut}
        aria-label="Afastar"
        title="Afastar"
        className={button}
      >
        <Minus aria-hidden="true" className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={onReset}
        disabled={!canZoomOut}
        aria-label="Voltar ao zoom padrão"
        title="Voltar ao zoom padrão"
        className={button}
      >
        <Maximize aria-hidden="true" className="h-5 w-5" />
      </button>
    </div>
  );
}
