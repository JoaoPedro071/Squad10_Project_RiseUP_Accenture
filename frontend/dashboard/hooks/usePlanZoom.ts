"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent, RefObject } from "react";
import {
  clampScale,
  clampView,
  DEFAULT_VIEW,
  MAX_SCALE,
  MIN_SCALE,
  zoomAt,
} from "@/lib/planBounds";
import type { Size, View } from "@/lib/planBounds";

const STEP = 1.25; // fator dos botões e das teclas + e −
const WHEEL_SPEED = 0.0015; // quanto cada "px" da roda aproxima
const MAX_WHEEL_DELTA = 100; // evita pulos grandes (roda rápida, touchpad)
const CLICK_TOLERANCE = 5; // px: andou mais que isso = arraste, não clique

type Point = { x: number; y: number };
type Gesture =
  | { type: "pan"; start: Point; startView: View }
  | { type: "pinch"; startDist: number; startMid: Point; startView: View };

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const middle = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

/**
 * Zoom e navegação da planta: botões, roda do mouse (em torno do cursor),
 * pinça (em torno do meio dos dedos), arrastar a área vazia com zoom e as
 * teclas + − 0. viewportRef = a "janela" (overflow-hidden); size = tamanho
 * dela, medido fora daqui.
 */
export function usePlanZoom(
  viewportRef: RefObject<HTMLDivElement | null>,
  size: Size | null,
  onPinchStart?: () => void, // ex.: cancelar o arraste de um pin
) {
  const [view, setView] = useState<View>(DEFAULT_VIEW);
  const [animate, setAnimate] = useState(false); // transição só nos botões e teclas
  const [panning, setPanning] = useState(false);

  // Tamanho atual para os listeners (a roda é registrada uma vez só).
  const sizeRef = useRef(size);
  useEffect(() => {
    sizeRef.current = size;
  }, [size]);

  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture | null>(null);
  const downAt = useRef<Point | null>(null);
  const moved = useRef(false);

  // O que aparece: sempre dentro dos limites (ex.: depois de a janela diminuir).
  const shown = size ? clampView(view, size) : DEFAULT_VIEW;

  // Aplica uma mudança a partir da vista atual (já corrigida pelos limites).
  const apply = useCallback((change: (v: View, s: Size) => View, smooth: boolean) => {
    const current = sizeRef.current;
    if (!current) return;
    setAnimate(smooth);
    setView((v) => change(clampView(v, current), current));
  }, []);

  const zoomBy = useCallback(
    (factor: number) =>
      apply((v, s) => zoomAt(v, v.scale * factor, s.width / 2, s.height / 2, s), true),
    [apply],
  );
  const zoomIn = useCallback(() => zoomBy(STEP), [zoomBy]);
  const zoomOut = useCallback(() => zoomBy(1 / STEP), [zoomBy]);
  const reset = useCallback(() => apply(() => DEFAULT_VIEW, true), [apply]);

  // Ponto do ponteiro em px a partir do canto interno da janela.
  const local = useCallback(
    (clientX: number, clientY: number): Point => {
      const el = viewportRef.current;
      if (!el) return { x: 0, y: 0 };
      const rect = el.getBoundingClientRect();
      return { x: clientX - rect.left - el.clientLeft, y: clientY - rect.top - el.clientTop };
    },
    [viewportRef],
  );

  // Roda do mouse: o React registra onWheel como passivo (não dá para impedir
  // a rolagem da página), então o listener é nativo, com passive: false.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const raw = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY; // 1 = linhas
      const delta = Math.max(-MAX_WHEEL_DELTA, Math.min(MAX_WHEEL_DELTA, raw));
      const point = local(event.clientX, event.clientY);
      apply((v, s) => zoomAt(v, v.scale * Math.exp(-delta * WHEEL_SPEED), point.x, point.y, s), false);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [viewportRef, local, apply]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    const target = event.target as Element;
    if (target.closest("[data-zoom-controls]")) return; // botões de zoom
    pointers.current.set(event.pointerId, local(event.clientX, event.clientY));
    if (pointers.current.size === 1) {
      moved.current = false;
      downAt.current = { x: event.clientX, y: event.clientY };
    }

    if (pointers.current.size === 2) {
      // Dois dedos: pinça (vale mesmo começando em cima de um pin).
      const [a, b] = [...pointers.current.values()];
      onPinchStart?.();
      gesture.current = {
        type: "pinch",
        startDist: Math.max(1, distance(a, b)),
        startMid: middle(a, b),
        startView: shown,
      };
      setPanning(false);
      return;
    }

    // Um ponteiro na área VAZIA (janela ou palco, não um pin), com zoom: navega.
    const emptyArea = target === event.currentTarget || target.hasAttribute("data-plan-stage");
    if (pointers.current.size === 1 && emptyArea && shown.scale > MIN_SCALE) {
      gesture.current = {
        type: "pan",
        start: local(event.clientX, event.clientY),
        startView: shown,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
      setPanning(true);
    }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(event.pointerId)) return;
    const point = local(event.clientX, event.clientY);
    pointers.current.set(event.pointerId, point);
    const start = downAt.current;
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > CLICK_TOLERANCE) {
      moved.current = true;
    }

    const g = gesture.current;
    const current = sizeRef.current;
    if (!g || !current) return;
    setAnimate(false);
    if (g.type === "pan") {
      setView(
        clampView(
          {
            scale: g.startView.scale,
            x: g.startView.x + point.x - g.start.x,
            y: g.startView.y + point.y - g.start.y,
          },
          current,
        ),
      );
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const scale = clampScale((g.startView.scale * distance(a, b)) / g.startDist);
      // O ponto do palco que estava no meio dos dedos acompanha o meio atual.
      const cx = (g.startMid.x - g.startView.x) / g.startView.scale;
      const cy = (g.startMid.y - g.startView.y) / g.startView.scale;
      const mid = middle(a, b);
      setView(clampView({ scale, x: mid.x - cx * scale, y: mid.y - cy * scale }, current));
    }
  }

  function onPointerEnd(event: PointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId);
    if (gesture.current?.type === "pinch" && pointers.current.size < 2) gesture.current = null;
    if (pointers.current.size === 0) {
      gesture.current = null;
      setPanning(false);
    }
  }

  // Teclas com o foco dentro da planta. As setas ficam para mover os pins.
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey) return; // zoom do navegador
    if (event.key === "+" || event.key === "=") zoomIn();
    else if (event.key === "-" || event.key === "_") zoomOut();
    else if (event.key === "0") reset();
    else return;
    event.preventDefault();
  }

  return {
    view: shown,
    animate,
    panning,
    canZoomIn: shown.scale < MAX_SCALE - 0.001,
    canZoomOut: shown.scale > MIN_SCALE + 0.001,
    zoomIn,
    zoomOut,
    reset,
    /** O último toque andou mais de 5 px: não trate como clique. */
    wasDrag: () => moved.current,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onKeyDown,
    },
  };
}
