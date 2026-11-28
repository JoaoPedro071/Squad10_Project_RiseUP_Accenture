"use client";

import { Move, ScanEye } from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { useBoard } from "@/hooks/useBoard";
import { usePlanZoom } from "@/hooks/usePlanZoom";
import { clampPosition, FALLBACK_LIMITS, limits } from "@/lib/planBounds";
import type { Size } from "@/lib/planBounds";
import type { Client, Experience, FocusState, Image } from "@/types/api";
import FocusBanner from "./FocusBanner";
import FocusModal from "./FocusModal";
import LockModal from "./LockModal";
import Notice from "./Notice";
import PlanPin from "./PlanPin";
import type { PinActions } from "./PlanPin";
import ScreenModal from "./ScreenModal";
import ZoomControls from "./ZoomControls";

const KEY_STEP = 2; // % por seta; com Shift anda 10
const LOCKED_MESSAGE =
  "Esta tela está travada. Use o cadeado no card para destravar.";

const round = (value: number) => Math.round(value * 10) / 10;

// Botão flutuante só com ícone (44 px). Fundo sólido, sem desfoque.
const floatingButton =
  "interactive flex h-11 w-11 items-center justify-center rounded-md border shadow-lg shadow-black/40";
const floatingIdle = `${floatingButton} border-border bg-card text-foreground hover:border-accent-light/60 hover:text-accent-light`;
const floatingActive = `${floatingButton} border-accent bg-accent text-white hover:bg-accent-hover`;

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
  // Onde o pin foi pego: distância (em % do palco) entre o ponteiro e o
  // centro do pin. Sem isso, o centro "pulava" para debaixo do cursor.
  const grabOffset = useRef({ x: 0, y: 0 });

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
  // Todos os pins têm o mesmo tamanho (mesma largura e altura; o cadeado do
  // modo de edição fica dentro do card). Por isso basta medir o primeiro.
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

  // O pin muda com a janela (largura em clamp).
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

  // Ponteiro em % do palco (a mesma unidade da posição salva). O retângulo do
  // PALCO já inclui o zoom e o deslocamento, e % não muda com a escala, então
  // vale em qualquer nível de zoom.
  function pointerOnStage(event: PointerEvent<HTMLButtonElement>) {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    };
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
    // Começa de onde o pin aparece e guarda onde ele foi pego (no card ou no
    // cadeado), para ele andar preso a esse ponto, sem pulo.
    const start = positionOf(client);
    const pointer = pointerOnStage(event);
    grabOffset.current = pointer
      ? { x: pointer.x - start.x, y: pointer.y - start.y }
      : { x: 0, y: 0 };
    setDrag({ id: client.id, ...start });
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
    const pointer = pointerOnStage(event);
    if (!pointer) return;
    // Centro novo = ponteiro − onde foi pego; só depois os limites.
    const position = clampPosition(
      pointer.x - grabOffset.current.x,
      pointer.y - grabOffset.current.y,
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

  // Cadeado: abre a confirmação (LockModal), como o botão de trava antigo.
  // Se o toque virou arraste (do pin, ou andou mais que o limite de 5 px do
  // zoom), não conta como clique. Pelo teclado não há arraste.
  function handleLock(client: Client, fromKeyboard: boolean) {
    if (!fromKeyboard && (suppressClick.current || zoom.wasDrag())) return;
    setLockTargetId(client.id);
  }

  // Ações dos pins com identidade ESTÁVEL (o mesmo objeto a cada render), para
  // o memo do PlanPin funcionar. Cada uma chama a versão mais recente da
  // função (guardada no ref logo após cada render), então nada fica velho.
  const latest = useRef<PinActions | null>(null);
  useLayoutEffect(() => {
    latest.current = {
      select: handleSelect,
      pointerDown: handlePointerDown,
      pointerMove: handlePointerMove,
      pointerUp: handlePointerUp,
      pointerCancel: handlePointerCancel,
      keyDown: handleKeyDown,
      lock: handleLock,
    };
  });
  const pinActions = useMemo<PinActions>(
    () => ({
      select: (client) => latest.current?.select(client),
      pointerDown: (event, client) => latest.current?.pointerDown(event, client),
      pointerMove: (event, client) => latest.current?.pointerMove(event, client),
      pointerUp: (client) => latest.current?.pointerUp(client),
      pointerCancel: () => latest.current?.pointerCancel(),
      keyDown: (event, client) => latest.current?.keyDown(event, client),
      lock: (client, fromKeyboard) => latest.current?.lock(client, fromKeyboard),
    }),
    [],
  );
  const catalog = useMemo(() => ({ experiences, images }), [experiences, images]);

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

  // As teclas + − 0 valem em toda a área (planta e botões flutuantes); os
  // gestos de ponteiro, só na janela da planta.
  const { onKeyDown: onZoomKey, ...pointerHandlers } = zoom.handlers;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Área da planta: toda a altura abaixo do cabeçalho. container-type: size
          deixa a planta usar as medidas da área (unidades cqw/cqh) no "contain".
          Os controles ficam por cima, FORA do palco (não crescem com o zoom). */}
      <div
        onKeyDown={onZoomKey}
        style={{ containerType: "size" }}
        className="relative flex min-h-0 flex-1 items-center justify-center"
      >
        {/* Avisos flutuantes no topo, centralizados, sem empurrar a planta.
            No celular ficam abaixo dos botões do canto; a partir de md, entre
            as margens que deixam os botões livres. pointer-events-none no
            contêiner: o espaço vazio entre os avisos não bloqueia a planta. */}
        <div className="pointer-events-none absolute inset-x-3 top-16 z-20 flex flex-col items-center gap-2 md:inset-x-28 md:top-3">
          {focus && (
            <div className="pointer-events-auto w-full max-w-xl rounded-lg bg-surface shadow-lg shadow-black/40">
              <FocusBanner
                focus={focus}
                clients={clients}
                busy={board.focusBusy}
                onExit={board.exitFocus}
                className="p-3"
              />
            </div>
          )}
          {!board.live && (
            <div className="pointer-events-auto max-w-full rounded-md bg-surface shadow-lg shadow-black/40">
              <Notice variant="warning">
                Sem conexão em tempo real. Tentando reconectar...
              </Notice>
            </div>
          )}
          {/* Sempre no HTML (o leitor de tela anuncia quando a mensagem
              aparece); vazia, sr-only a esconde e ela não ocupa espaço. */}
          <p
            role="status"
            aria-live="polite"
            className="pointer-events-auto max-w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-accent-soft shadow-lg shadow-black/40 empty:sr-only"
          >
            {board.message}
          </p>
          {editMode && (
            <p className="pointer-events-auto max-w-xl rounded-md border border-border bg-card px-3 py-2 text-xs text-muted shadow-lg shadow-black/40">
              Arraste os monitores ou use as setas do teclado (Shift anda mais). A
              posição é salva ao soltar. Monitores travados não se movem, e o menu
              de opções só abre depois de concluir a edição.
            </p>
          )}
        </div>

        {/* Ações no canto superior direito, só ícone (aria-label + title). */}
        <div className="absolute top-3 right-3 z-20 flex gap-2">
          <button
            type="button"
            onClick={board.identify}
            aria-label="Identificar telas"
            title="Identificar telas"
            className={floatingIdle}
          >
            <ScanEye aria-hidden="true" className="h-5 w-5" />
          </button>
          {canEditPositions && (
            <button
              type="button"
              onClick={() => setEditMode((current) => !current)}
              aria-pressed={editMode}
              aria-label="Editar posições"
              title={editMode ? "Concluir edição de posições" : "Editar posições"}
              className={editMode ? floatingActive : floatingIdle}
            >
              <Move aria-hidden="true" className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Janela da planta (overflow-hidden): roda, pinça, arrastar e teclas
            + − 0 (hooks/usePlanZoom). touch-none: os gestos de toque ficam com
            a planta. No celular ocupa a área toda; a partir de md mantém a
            proporção 16:9 e fica centralizada ("contain": o maior retângulo
            16:9 que cabe na área). O ResizeObserver acima mede o novo tamanho,
            então os limites dos pins e do zoom acompanham. */}
        <div
          ref={planRef}
          role="group"
          aria-label="Planta do escritório"
          {...pointerHandlers}
          className={`relative h-full w-full touch-none overflow-hidden rounded-lg border md:aspect-video md:h-auto md:w-[min(100cqw,calc(100cqh*16/9))] ${
            editMode
              ? "border-dashed border-accent-light/60 bg-accent/5"
              : "border-border bg-surface"
          } ${zoom.view.scale > 1 ? (zoom.panning ? "cursor-grabbing" : "cursor-grab") : ""}`}
        >
          {/* Palco: mesmo tamanho da janela; os pins ficam em % dele e crescem com o
              zoom. Anima só transform. will-change só durante gestos: parado, a
              camada é redesenhada nítida na escala atual (com will-change fixo
              o navegador reaproveitaria a imagem ampliada, que fica borrada). */}
          <div
            ref={stageRef}
            data-plan-stage
            style={{
              transform: `translate(${zoom.view.x}px, ${zoom.view.y}px) scale(${zoom.view.scale})`,
            }}
            className={`absolute inset-0 origin-top-left ${
              zoom.animate ? "transition-transform duration-250 ease-[var(--ease-out)]" : ""
            } ${zoom.gesturing ? "will-change-transform" : ""}`}
          >
            {clients.map((client, index) => {
              const position = positionOf(client);
              return (
                <PlanPin
                  key={client.id}
                  client={client}
                  x={position.x}
                  y={position.y}
                  catalog={catalog}
                  editMode={editMode}
                  dragging={drag?.id === client.id}
                  inFocus={focus?.clientId === client.id}
                  number={board.numbers?.[client.id]}
                  busy={board.busyId === client.id}
                  // O primeiro pin é medido (vale para todos).
                  measureRef={index === 0 ? setFirstPin : undefined}
                  actions={pinActions}
                />
              );
            })}
          </div>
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

      {/* Modais FORA da área: as teclas + − 0 da área não podem pegar o que
          se digita neles. */}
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