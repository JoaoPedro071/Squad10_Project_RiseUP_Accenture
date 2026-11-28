"use client";

import { useEffect, useRef, useState } from "react";
import { WS_URL } from "@/lib/config";
import { readScreen } from "@/lib/screen";
import type { DisplayState, PlayerMessage, ServerMessage } from "@/types/api";

const HEARTBEAT_INTERVAL_MS = 5000; // o backend considera a tela desligada após 15 s
const SCREEN_CHANGE_DEBOUNCE_MS = 500; // espera a tela parar de girar/redimensionar
const FIRST_RETRY_MS = 1000;
const MAX_RETRY_MS = 30000;
const UNKNOWN_SCREEN = 4404; // código de fechamento enviado pelo backend

export type SocketStatus = "connecting" | "open" | "reconnecting" | "unknown-screen";
export type Display = { version: number; state: DisplayState };
export type Identify = { number: number; name: string; seconds: number };

/**
 * Conexão da tela com o backend (WebSocket):
 * - recebe o que exibir assim que algo muda;
 * - envia o sinal de vida (com orientação e resolução) ao conectar e a cada 5 s,
 *   e na hora quando a tela gira ou muda de tamanho (500 ms depois, se mudou);
 * - confirma cada mudança depois de desenhá-la;
 * - se a conexão cair, tenta de novo com espera crescente (1 s, 2 s, 4 s... até 30 s),
 *   mantendo o último conteúdo na tela.
 */
export function usePlayerSocket(clientId: string | null) {
  const [status, setStatus] = useState<SocketStatus>("connecting");
  const [display, setDisplay] = useState<Display | null>(null);
  const [identify, setIdentify] = useState<Identify | null>(null);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!clientId) return;
    const url = `${WS_URL}/ws/player/${encodeURIComponent(clientId)}`;
    let socket: WebSocket | null = null;
    let retryMs = FIRST_RETRY_MS;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;

    let lastSent = ""; // orientação e resolução do último envio
    let changeTimer: ReturnType<typeof setTimeout> | undefined;

    function send(message: PlayerMessage) {
      if (socket?.readyState !== WebSocket.OPEN) return false;
      socket.send(JSON.stringify(message));
      return true;
    }
    // Sinal de vida com a orientação e a resolução atuais. Vai ao conectar
    // (e reconectar) e a cada 5 s, mesmo sem mudança: é o que mantém a tela
    // "ligada" no dashboard.
    function sendHeartbeat() {
      const screen = readScreen();
      if (send({ type: "heartbeat", ...screen })) lastSent = JSON.stringify(screen);
    }
    // Girou ou mudou de tamanho: espera 500 ms parar de mudar (o resize
    // dispara várias vezes) e só envia na hora se algo mudou desde o último
    // envio. Sem mudança, o sinal de vida de 5 s segue normal.
    function onScreenChange() {
      clearTimeout(changeTimer);
      changeTimer = setTimeout(() => {
        if (JSON.stringify(readScreen()) !== lastSent) sendHeartbeat();
      }, SCREEN_CHANGE_DEBOUNCE_MS);
    }

    function connect() {
      socket = new WebSocket(url);
      socketRef.current = socket;
      socket.onopen = () => {
        retryMs = FIRST_RETRY_MS;
        setStatus("open");
        sendHeartbeat();
      };
      socket.onmessage = (event) => {
        let message: ServerMessage;
        try {
          message = JSON.parse(event.data);
        } catch {
          return;
        }
        if (message.type === "display") {
          setDisplay({ version: message.version, state: message.state });
        } else if (message.type === "identify") {
          setIdentify({ number: message.number, name: message.name, seconds: message.seconds });
        }
      };
      socket.onclose = (event) => {
        if (stopped) return;
        if (event.code === UNKNOWN_SCREEN) {
          setStatus("unknown-screen");
          return;
        }
        setStatus("reconnecting");
        retryTimer = setTimeout(connect, retryMs);
        retryMs = Math.min(retryMs * 2, MAX_RETRY_MS);
      };
    }

    connect();
    const heartbeatTimer = setInterval(sendHeartbeat, HEARTBEAT_INTERVAL_MS);
    // screen.orientation pode não existir em navegadores antigos: o resize cobre.
    const orientation = window.screen.orientation;
    orientation?.addEventListener("change", onScreenChange);
    window.addEventListener("resize", onScreenChange);
    return () => {
      stopped = true;
      clearTimeout(retryTimer);
      clearTimeout(changeTimer);
      clearInterval(heartbeatTimer);
      orientation?.removeEventListener("change", onScreenChange);
      window.removeEventListener("resize", onScreenChange);
      socket?.close();
    };
  }, [clientId]);

  // Depois que a mudança aparece na tela, confirma ao backend (o dashboard mostra "Concluído").
  useEffect(() => {
    const socket = socketRef.current;
    if (display && socket?.readyState === WebSocket.OPEN) {
      const ack: PlayerMessage = { type: "ack", version: display.version };
      socket.send(JSON.stringify(ack));
    }
  }, [display]);

  // A identificação some sozinha depois do tempo informado.
  useEffect(() => {
    if (!identify) return;
    const timer = setTimeout(() => setIdentify(null), identify.seconds * 1000);
    return () => clearTimeout(timer);
  }, [identify]);

  return { status, display, identify };
}