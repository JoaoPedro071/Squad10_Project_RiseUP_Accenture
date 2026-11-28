"use client";

import { Check, Lock, LockOpen, Monitor, Move, TriangleAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { useBoard } from "@/hooks/useBoard";
import { usePlanZoom } from "@/hooks/usePlanZoom";
import { contentLabel } from "@/lib/content";
import type { Catalog } from "@/lib/content";
import { clampPosition, FALLBACK_LIMITS, limits } from "@/lib/planBounds";
import type { Size } from "@/lib/planBounds";
import { statusConfig } from "@/lib/status";
import { ui } from "@/lib/ui";
import type { Client, Experience, FocusState, Image } from "@/types/api";
import BoardToolbar from "./BoardToolbar";
import FocusBanner from "./FocusBanner";
import FocusModal from "./FocusModal";
import LockModal from "./LockModal";
import ScreenModal from "./ScreenModal";
import StatusDot from "./StatusDot";
import ZoomControls from "./ZoomControls";

const KEY_STEP = 2; // % por seta; com Shift anda 10
const LOCKED_MESSAGE =
  "Esta tela está travada. Use o botão de trava no card para destravar.";

// Pin do protótipo: ~176 px de largura (entre 160 e 208 px) e 64 px de altura.
const PIN_WIDTH = "clamp(10rem, 13vw, 13rem)";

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

const round = (value: number) => Math.round(value * 10) / 10;

const arrows: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

type FloorPlanProps = {
  initialClients: Client[];
  initialFocus: FocusState | null;
  experiences: Experience[];
  images: Image[];
  // Coordenação (canManage da página): mover e travar telas e, nos detalhes,
  // copiar endereço, renomear e remover.
  canEditPositions: boolean;
};

export default function FloorPlan({
  initialClients,
  initialFocus,
  experiences,
  images,
  canEditPositions,
}: FloorPlanProps) {
  const board = useBoard(initialClients, initialFocus);
  const { clients, focus } = board;

  // planRef = a "janela" da planta (com borda, overflow-hidden);
  // stageRef = o "palco" dentro dela, que recebe o zoom e onde ficam os pins.
  const planRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  // Evita abrir o modal quando o clique vem de soltar um arrasto.
  const suppressClick = useRef(false);
  // Toque em tela travada: avisa se a pessoa tentar arrastar.
  const pressed = useRef<{ id: string; x: number; y: number } | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusTargetId, setFocusTargetId] = useState<string | null>(null);
  const [lockTargetId, setLockTargetId] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number } | null>(
    null,
  );

  const selected = clients.find((c) => c.id === selectedId);
  const focusTarget = clients.find((c) => c.id === focusTargetId);
  const lockTarget = clients.find((c) => c.id === lockTargetId);

  // --- limites: o pin inteiro dentro da planta ---
  // Todos os pins têm o mesmo tamanho (mesma largura e altura; no modo de
  // edição, todos ganham a linha da trava). Por isso basta medir o primeiro.
  const [planSize, setPlanSize] = useState<Size | null>(null);
  const [pinSize, setPinSize] = useState<Size | null>(null);
  const [firstPin, setFirstPin] = useState<HTMLDivElement | null>(null);

  // A planta muda de tamanho com a janela. O ResizeObserver já avisa uma vez
  // ao começar a observar, então não é preciso medir à mão.
  useEffect(() => {
    const plan = planRef.current;
    if (!plan) return;
    const observer = new ResizeObserver(() =>
      // clientWidth/Height: a área onde os pins se posicionam (sem a borda).
      setPlanSize({ width: plan.clientWidth, height: plan.clientHeight }),
    );
    observer.observe(plan);
    return () => observer.disconnect();
  }, []);

  // O pin muda com a janela (largura em clamp) e com o modo de edição (trava).
  useEffect(() => {
    if (!firstPin) return;
    const observer = new ResizeObserver(() =>
      // offsetWidth/Height: tamanho real, com borda e sem o translate.
      setPinSize({ width: firstPin.offsetWidth, height: firstPin.offsetHeight }),
    );
    observer.observe(firstPin);
    return () => observer.disconnect();
  }, [firstPin]);

  // Sem medida ainda: usa a reserva de antes (5 a 95%). Os limites são
  // calculados SEM zoom (palco e pin crescem juntos), então valem com zoom.
  const bounds =
    planSize && pinSize ? limits(planSize, pinSize) : FALLBACK_LIMITS;

  // Zoom: a pinça cancela o arraste de um pin que tenha começado.
  const zoom = usePlanZoom(planRef, planSize, () => {
    pressed.current = null;
    setDrag(null);
  });

  // Onde o pin aparece: durante o arraste, a posição do arraste; senão, a
  // salva "puxada" para dentro (só na tela; nada é salvo sem a pessoa mover).
  function positionOf(client: Client) {
    return drag?.id === client.id ? drag : clampPosition(client.x, client.y, bounds);
  }

  function handleSelect(client: Client) {
    // No modo edição o clique não abre o modal. Depois de arrastar a vista
    // ou de uma pinça (andou mais de 5 px), também não.
    if (editMode || suppressClick.current || zoom.wasDrag()) return;
    setSelectedId(client.id);
  }

  function handlePointerDown(
    event: PointerEvent<HTMLButtonElement>,
    client: Client,
  ) {
    if (!editMode) return;
    if (client.locked) {
      pressed.current = { id: client.id, x: event.clientX, y: event.clientY };
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    // Começa de onde o pin aparece (um simples clique não o faz pular).
    setDrag({ id: client.id, ...positionOf(client) });
  }

  function handlePointerMove(
    event: PointerEvent<HTMLButtonElement>,
    client: Client,
  ) {
    const press = pressed.current;
    if (press?.id === client.id) {
      if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > 8) {
        pressed.current = null;
        board.notify(LOCKED_MESSAGE);
      }
      return;
    }

    if (drag?.id !== client.id) return;
    // O retângulo do PALCO já inclui o zoom e o deslocamento.
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const position = clampPosition(
      ((event.clientX - rect.left) / rect.width) * 100,
      ((event.clientY - rect.top) / rect.height) * 100,
      bounds,
    );
    setDrag({ id: client.id, ...position });
  }

  function handlePointerUp(client: Client) {
    pressed.current = null;
    if (drag?.id !== client.id) return;
    const { x, y } = drag;
    const shown = clampPosition(client.x, client.y, bounds);
    setDrag(null);
    // Só salva se realmente mexeu (evita salvar em um simples clique).
    if (Math.abs(x - shown.x) > 0.5 || Math.abs(y - shown.y) > 0.5) {
      suppressClick.current = true;
      setTimeout(() => {
        suppressClick.current = false;
      }, 0);
      board.move(client.id, round(x), round(y));
    }
  }

  function handlePointerCancel() {
    pressed.current = null;
    setDrag(null);
  }

  // Alternativa por teclado ao arrastar: setas (Shift anda mais).
  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    client: Client,
  ) {
    if (!editMode) return;
    const direction = arrows[event.key];
    if (!direction) return;
    event.preventDefault();
    if (client.locked) {
      board.notify(LOCKED_MESSAGE);
      return;
    }
    const step = event.shiftKey ? 10 : KEY_STEP;
    // Parte de onde o pin aparece e não sai dos limites.
    const shown = clampPosition(client.x, client.y, bounds);
    const next = clampPosition(
      shown.x + direction[0] * step,
      shown.y + direction[1] * step,
      bounds,
    );
    board.move(client.id, round(next.x), round(next.y));
  }

  function handleConfirmFocus() {
    const clientId = focusTargetId;
    setFocusTargetId(null);
    setSelectedId(null);
    if (clientId) board.startFocusFor(clientId);
  }

  function handleConfirmLock() {
    const target = lockTarget;
    setLockTargetId(null);
    if (target) board.lock(target.id, !target.locked);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {focus && (
        <FocusBanner
          focus={focus}
          clients={clients}
          busy={board.focusBusy}
          onExit={board.exitFocus}
        />
      )}

      <BoardToolbar
        message={board.message}
        live={board.live}
        onIdentify={board.identify}
      >
        {canEditPositions && (
          <button
            type="button"
            onClick={() => setEditMode((current) => !current)}
            aria-pressed={editMode}
            className={editMode ? ui.buttonPrimary : ui.buttonGhost}
          >
            {editMode ? (
              <Check aria-hidden="true" className="h-4 w-4" />
            ) : (
              <Move aria-hidden="true" className="h-4 w-4" />
            )}
            {editMode ? "Concluir edição" : "Editar posições"}
          </button>
        )}
      </BoardToolbar>

      {editMode && (
        <p className="mb-2 text-xs text-muted">
          Arraste os monitores ou use as setas do teclado (Shift anda mais). A
          posição é salva ao soltar. Monitores travados não se movem, e o menu
          de opções só abre depois de concluir a edição.
        </p>
      )}

      {/* Janela da planta (overflow-hidden): roda, pinça, arrastar e teclas
          + − 0 (hooks/usePlanZoom). touch-none: os gestos de toque ficam com a planta. */}
      <div
        ref={planRef}
        role="group"
        aria-label="Planta do escritório"
        {...zoom.handlers}
        className={`relative min-h-72 w-full flex-1 touch-none overflow-hidden rounded-lg border ${
          editMode
            ? "border-dashed border-accent-light/60 bg-accent/5"
            : "border-border bg-surface"
        } ${zoom.view.scale > 1 ? (zoom.panning ? "cursor-grabbing" : "cursor-grab") : ""}`}
      >
        {/* Palco: mesmo tamanho da janela; os pins ficam em % dele e crescem com o zoom. */}
        <div
          ref={stageRef}
          data-plan-stage
          style={{
            transform: `translate(${zoom.view.x}px, ${zoom.view.y}px) scale(${zoom.view.scale})`,
          }}
          className={`absolute inset-0 origin-top-left ${
            zoom.animate ? "transition-transform duration-250 ease-[var(--ease-out)]" : ""
          }`}
        >
          {clients.map((client, index) => {
            const position = positionOf(client);
            const draggable = editMode && !client.locked;
            const dragging = drag?.id === client.id;
            const number = board.numbers?.[client.id];
            const inFocus = focus?.clientId === client.id;
            const catalog = { experiences, images };

            return (
              <div
                key={client.id}
                // O primeiro pin é medido (com a trava, no modo de edição).
                ref={index === 0 ? setFirstPin : undefined}
                style={{
                  left: `${position.x}%`,
                  top: `${position.y}%`,
                  width: PIN_WIDTH,
                }}
                className={`absolute flex max-w-[40%] -translate-x-1/2 -translate-y-1/2 flex-col ${
                  dragging ? "z-10" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelect(client)}
                  onPointerDown={(e) => handlePointerDown(e, client)}
                  onPointerMove={(e) => handlePointerMove(e, client)}
                  onPointerUp={() => handlePointerUp(client)}
                  onPointerCancel={handlePointerCancel}
                  onKeyDown={(e) => handleKeyDown(e, client)}
                  aria-haspopup={editMode ? undefined : "dialog"}
                  aria-label={pinLabel(client, catalog, inFocus, number)}
                  // Transição própria: "interactive" não anima o translate (subir 2 px).
                  // No modo de edição a trava fica colada embaixo e o pin não sobe.
                  className={`relative flex h-16 w-full items-center gap-2.5 rounded-md border bg-card px-3 text-left transition-[translate,border-color,box-shadow] duration-150 ease-[var(--ease-out)] hover:border-accent hover:shadow-lg hover:shadow-accent/30 focus-visible:border-accent focus-visible:shadow-lg focus-visible:shadow-accent/30 ${
                    inFocus || dragging ? "border-accent" : "border-border"
                  } ${
                    dragging ? "shadow-lg shadow-accent/30" : "shadow-md shadow-black/40"
                  } ${
                    editMode
                      ? "rounded-b-none"
                      : "hover:-translate-y-0.5 focus-visible:-translate-y-0.5"
                  } ${draggable ? "cursor-grab touch-none select-none" : ""}`}
                >
                  <StatusDot status={client.status} pulse />
                  <Monitor
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className="h-[22px] w-[22px] shrink-0 text-foreground"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm leading-tight font-bold">
                      {client.name}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-muted">
                      {pinSubtitle(client, catalog)}
                    </span>
                  </span>
                  {client.orientationMismatch && (
                    <TriangleAlert
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-status-error"
                    />
                  )}
                  {number !== undefined && (
                    // Modo de identificação (o número também está no aria-label).
                    <span
                      aria-hidden="true"
                      className="absolute -top-2.5 -right-2.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-white"
                    >
                      {number}
                    </span>
                  )}
                </button>

                {editMode && (
                  <button
                    type="button"
                    onClick={() => setLockTargetId(client.id)}
                    disabled={board.busyId === client.id}
                    className="interactive flex min-h-11 w-full items-center gap-1.5 rounded-b-md border border-t-0 border-border bg-card px-3 text-left text-xs hover:bg-accent/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {client.locked ? (
                      <Lock
                        aria-hidden="true"
                        className="h-3.5 w-3.5 text-accent-light"
                      />
                    ) : (
                      <LockOpen
                        aria-hidden="true"
                        className="h-3.5 w-3.5 text-muted"
                      />
                    )}
                    {client.locked ? "Travada" : "Livre"}
                    <span className="sr-only">
                      {" "}
                      — {client.locked ? "destravar" : "travar"} posição de{" "}
                      {client.name}
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <ZoomControls
          scale={zoom.view.scale}
          canZoomIn={zoom.canZoomIn}
          canZoomOut={zoom.canZoomOut}
          onZoomIn={zoom.zoomIn}
          onZoomOut={zoom.zoomOut}
          onReset={zoom.reset}
        />
      </div>

      {selected && (
        <ScreenModal
          key={`screen-${selected.id}`}
          client={selected}
          experiences={experiences}
          images={images}
          busy={board.busyId === selected.id}
          focusActive={focus !== null || board.focusBusy}
          canManage={canEditPositions}
          onClose={() => setSelectedId(null)}
          onUpdate={(update) => {
            board.updateContent(selected.id, update);
            setSelectedId(null);
          }}
          onFocus={() => setFocusTargetId(selected.id)}
        />
      )}

      {focusTarget && (
        <FocusModal
          key={`focus-${focusTarget.id}`}
          client={focusTarget}
          clients={clients}
          onClose={() => setFocusTargetId(null)}
          onConfirm={handleConfirmFocus}
        />
      )}

      {lockTarget && (
        <LockModal
          key={`lock-${lockTarget.id}`}
          client={lockTarget}
          onClose={() => setLockTargetId(null)}
          onConfirm={handleConfirmLock}
        />
      )}
    </div>
  );
}