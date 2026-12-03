import { Maximize, Minus, Move, Plus, ScanEye } from "lucide-react";

type ZoomControlsProps = {
  scale: number;
  canZoomIn: boolean;
  canZoomOut: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onIdentify: () => void;
  editMode: boolean;
  onToggleEdit?: () => void; // sem permissão de editar posições: não passa
};

// Todos os botões iguais (44 px). Editar ativo: fundo roxo (#A100FF).
const button =
  "interactive flex h-11 w-11 items-center justify-center rounded-md disabled:cursor-not-allowed disabled:opacity-40";
const idle = `${button} text-foreground hover:bg-action/10`;
const active = `${button} bg-action text-action-foreground hover:bg-action-hover`;

// Coluna única de controles da planta, flutuando no canto inferior esquerdo
// (protótipo): Identificar e Editar em cima, uma linha, e o zoom (+, −,
// centralizar) embaixo. Fica FORA do palco, então não cresce com o zoom.
// Fundo sólido, sem desfoque de fundo (pesa a cada quadro).
// role="group" (e não "toolbar"): toolbar promete navegar com as setas
// entre os botões, e aqui cada botão recebe foco pelo Tab, como antes.
// data-zoom-controls: tocar aqui não arrasta a planta.
export default function ZoomControls({
  scale,
  canZoomIn,
  canZoomOut,
  onZoomIn,
  onZoomOut,
  onReset,
  onIdentify,
  editMode,
  onToggleEdit,
}: ZoomControlsProps) {
  return (
    <div
      data-zoom-controls
      role="group"
      aria-label="Controles da planta"
      className="absolute bottom-4 left-4 z-20 flex flex-col gap-1 rounded-lg border border-border bg-surface-elevated p-1 shadow-lg shadow-acn-black/40"
    >
      <button
        type="button"
        onClick={onIdentify}
        aria-label="Identificar telas"
        title="Identificar telas"
        className={idle}
      >
        <ScanEye aria-hidden="true" className="h-5 w-5" />
      </button>
      {onToggleEdit && (
        <button
          type="button"
          onClick={onToggleEdit}
          aria-pressed={editMode}
          aria-label="Editar posições"
          title={editMode ? "Concluir edição de posições" : "Editar posições"}
          className={editMode ? active : idle}
        >
          <Move aria-hidden="true" className="h-5 w-5" />
        </button>
      )}

      {/* Separa as ações das telas do zoom (decorativa). */}
      <div aria-hidden="true" className="mx-1 my-1 h-px bg-border" />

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
        className={idle}
      >
        <Plus aria-hidden="true" className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={onZoomOut}
        disabled={!canZoomOut}
        aria-label="Afastar"
        title="Afastar"
        className={idle}
      >
        <Minus aria-hidden="true" className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={onReset}
        disabled={!canZoomOut}
        aria-label="Voltar ao zoom padrão"
        title="Voltar ao zoom padrão"
        className={idle}
      >
        <Maximize aria-hidden="true" className="h-5 w-5" />
      </button>
    </div>
  );
}
