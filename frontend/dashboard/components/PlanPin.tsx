"use client";

import { Lock, LockOpen, Monitor, TriangleAlert } from "lucide-react";
import { memo } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { contentLabel } from "@/lib/content";
import type { Catalog } from "@/lib/content";
import { statusConfig } from "@/lib/status";
import type { Client } from "@/types/api";
import StatusDot from "./StatusDot";

// Pin do protótipo: ~176 px de largura (entre 160 e 208 px) e 64 px de altura.
const PIN_WIDTH = "clamp(10rem, 13vw, 13rem)";

/** Ações do pin. Quem usa passa um objeto ESTÁVEL (o mesmo a cada render),
 * para o memo funcionar. */
export type PinActions = {
  select: (client: Client) => void;
  pointerDown: (event: PointerEvent<HTMLButtonElement>, client: Client) => void;
  pointerMove: (event: PointerEvent<HTMLButtonElement>, client: Client) => void;
  pointerUp: (client: Client) => void;
  pointerCancel: () => void;
  keyDown: (event: KeyboardEvent<HTMLButtonElement>, client: Client) => void;
  /** Clique no cadeado. fromKeyboard: Enter/Espaço (não houve arraste). */
  lock: (client: Client, fromKeyboard: boolean) => void;
};

type PlanPinProps = {
  client: Client;
  x: number; // centro, em % do palco
  y: number;
  catalog: Catalog;
  editMode: boolean;
  dragging: boolean;
  inFocus: boolean;
  number?: number; // modo de identificação
  busy: boolean;
  measureRef?: (element: HTMLDivElement | null) => void; // o primeiro pin é medido
  /** Entrada em cascata (ms de atraso), só ao abrir a planta; null = sem
   * animação. Número, não objeto de estilo: mantém o memo funcionando. */
  introDelay?: number | null;
  actions: PinActions;
};

// Linha de baixo do pin: o conteúdo quando Em uso; senão, o nome do estado.
function pinSubtitle(client: Client, catalog: Catalog): string {
  if (client.status === "busy") return contentLabel(client, catalog);
  if (client.status === "error") return "Erro de orientação";
  return statusConfig[client.status].label;
}

// Tudo o que o pin mostra, em texto (para o leitor de tela).
function pinLabel(
  client: Client,
  catalog: Catalog,
  inFocus: boolean,
  number: number | undefined,
): string {
  const parts = [client.name];
  if (client.status === "busy") parts.push(contentLabel(client, catalog));
  parts.push(client.status === "error" ? "Erro de orientação" : statusConfig[client.status].label);
  if (inFocus) parts.push("em foco");
  // Desligada ou em pausa vencem o erro no estado, mas o aviso continua.
  if (client.orientationMismatch && client.status !== "error") {
    parts.push("orientação incorreta");
  }
  if (number !== undefined) parts.push(`número ${number}`);
  return parts.join(", ");
}

// memo: o pin só é redesenhado quando as próprias props mudam (não a cada
// quadro do zoom nem quando outro pin é arrastado).
function PlanPin({
  client,
  x,
  y,
  catalog,
  editMode,
  dragging,
  inFocus,
  number,
  busy,
  measureRef,
  introDelay = null,
  actions,
}: PlanPinProps) {
  const draggable = editMode && !client.locked;
  // Texto fixo: o estado fica no aria-pressed (true = travada). O title
  // acrescenta o estado para quem usa mouse.
  const lockLabel = `Trava de posição de ${client.name}`;
  const lockTitle = `${lockLabel} (${client.locked ? "travada" : "livre"})`;

  return (
    // Contêiner relativo (já é absolute): o card e o cadeado são IRMÃOS, sem
    // botão dentro de botão. O cadeado fica por cima do card, à direita.
    <div
      ref={measureRef}
      style={{ left: `${x}%`, top: `${y}%`, width: PIN_WIDTH }}
      className={`absolute max-w-[40%] -translate-x-1/2 -translate-y-1/2 ${
        dragging ? "z-10" : ""
      }`}
    >
      {/* Entrada (fade + scale 0,9 → 1) neste elemento INTERNO: o externo usa
          translate para se posicionar (e o arraste o move), e a animação não
          pode mexer nisso. relative: o cadeado continua se posicionando pelo
          mesmo retângulo do pin. */}
      <div
        className={`relative ${introDelay === null ? "" : "animate-pin-in"}`}
        style={
          introDelay === null ? undefined : ({ "--anim-delay": `${introDelay}ms` } as CSSProperties)
        }
      >
        <button
          type="button"
          onClick={() => actions.select(client)}
          onPointerDown={(e) => actions.pointerDown(e, client)}
          onPointerMove={(e) => actions.pointerMove(e, client)}
          onPointerUp={() => actions.pointerUp(client)}
          onPointerCancel={actions.pointerCancel}
          onKeyDown={(e) => actions.keyDown(e, client)}
          aria-haspopup={editMode ? undefined : "dialog"}
          aria-label={pinLabel(client, catalog, inFocus, number)}
          // Anima só translate (subir 2 px) e a cor da borda; a sombra fixa não
          // anima. No modo de edição o pin não sobe (o cadeado por cima ficaria
          // desalinhado) e pr-10 (40 px) reserva o lugar do cadeado: 8 px da
          // borda + 28 px do quadrado + folga (o nome trunca antes).
          className={`group relative flex h-16 w-full items-center gap-2.5 rounded-md border bg-surface-elevated px-3 text-left shadow-md shadow-shade/40 transition-[translate,border-color] duration-150 ease-[var(--ease-out)] hover:border-action focus-visible:border-action ${
            inFocus || dragging ? "border-action" : "border-border"
          } ${
            editMode ? "pr-10" : "hover:-translate-y-0.5 focus-visible:-translate-y-0.5"
          } ${draggable ? "cursor-grab touch-none select-none" : ""}`}
        >
          {/* Brilho roxo: a sombra já vem pronta e só a opacidade anima (barato,
              sem repintar a sombra a cada quadro). rounded-[inherit] segue o
              canto do pin (reto embaixo no modo de edição). */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 rounded-[inherit] shadow-lg shadow-action/30 transition-opacity duration-150 ease-[var(--ease-out)] group-hover:opacity-100 group-focus-visible:opacity-100 ${
              dragging ? "opacity-100" : "opacity-0"
            }`}
          />
          <StatusDot status={client.status} pulse bump />
          <Monitor
            aria-hidden="true"
            strokeWidth={1.5}
            className="h-[22px] w-[22px] shrink-0 text-foreground"
          />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-body-sm leading-tight font-semibold">{client.name}</span>
            <span className="mt-0.5 block truncate text-caption text-foreground-secondary">
              {pinSubtitle(client, catalog)}
            </span>
          </span>
          {client.orientationMismatch && (
            <TriangleAlert aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-status-error" />
          )}
          {number !== undefined && (
            // Modo de identificação (o número também está no aria-label).
            <span
              aria-hidden="true"
              className="absolute -top-2.5 -right-2.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-action px-1.5 text-caption font-semibold text-action-foreground"
            >
              {number}
            </span>
          )}
        </button>

        {editMode && (
          // Cadeado: quadrado de 28x28 (todo ele é a área de clique), ícone de
          // 14 px. Hover e travado mudam só cores. Apertar aqui também começa o
          // arraste do pin, como em qualquer ponto do card; só conta como
          // clique se o ponteiro não andou além do limite de arraste (quem
          // decide é actions.lock). aria-disabled em vez de disabled: botão
          // desabilitado não recebe os eventos de ponteiro do arraste.
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!busy) actions.lock(client, e.detail === 0);
            }}
            onPointerDown={(e) => actions.pointerDown(e, client)}
            onPointerMove={(e) => actions.pointerMove(e, client)}
            onPointerUp={() => actions.pointerUp(client)}
            onPointerCancel={actions.pointerCancel}
            aria-label={lockLabel}
            aria-pressed={client.locked}
            aria-disabled={busy || undefined}
            title={lockTitle}
            className={`absolute top-1/2 right-2 flex size-7 -translate-y-1/2 touch-none items-center justify-center rounded-md border bg-surface-hover transition-colors duration-150 select-none hover:border-action/70 hover:bg-action/10 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 ${
              client.locked ? "border-border-strong text-foreground" : "border-border text-foreground-secondary"
            }`}
          >
            {client.locked ? (
              <Lock aria-hidden="true" className="size-3.5" />
            ) : (
              <LockOpen aria-hidden="true" className="size-3.5" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}

export default memo(PlanPin);
