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

// Botões de zoom no canto inferior direito da planta (por cima dela).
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
      className="absolute right-3 bottom-3 z-20 flex items-center gap-1 rounded-lg border border-border bg-card p-1 shadow-lg shadow-black/40"
    >
      <span
        aria-live="polite"
        className="min-w-12 px-1 text-center text-xs font-bold text-muted tabular-nums"
      >
        <span className="sr-only">Zoom </span>
        {Math.round(scale * 100)}%
      </span>
      <button type="button" onClick={onZoomOut} disabled={!canZoomOut} aria-label="Afastar" className={button}>
        <Minus aria-hidden="true" className="h-5 w-5" />
      </button>
      <button type="button" onClick={onZoomIn} disabled={!canZoomIn} aria-label="Aproximar" className={button}>
        <Plus aria-hidden="true" className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={onReset}
        disabled={!canZoomOut}
        aria-label="Voltar ao zoom padrão"
        className={button}
      >
        <Maximize aria-hidden="true" className="h-5 w-5" />
      </button>
    </div>
  );
}
