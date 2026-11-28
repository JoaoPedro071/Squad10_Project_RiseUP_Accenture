// Contrato do backend FastAPI usado pelo player (espelha backend/README.md).
// Substitui os tipos antigos dos mocks (display.ts e experience.ts) na Etapa 3.

export type Orientation = "landscape" | "portrait";
export type ContentOrientation = Orientation | "any";

export type Experience = {
  id: string;
  title: string;
  description: string;
  url: string;
  type: "web";
  orientation: ContentOrientation;
  active: boolean;
};

export type Image = {
  id: string;
  title: string;
  description: string;
  url: string;
  orientation: ContentOrientation;
  active: boolean;
};

/** Resposta do GET /api/clients/{id}/display. Prioridade: paused > image > experience > standby. */
export type DisplayState =
  | { kind: "paused" }
  | { kind: "image"; image: Image }
  | { kind: "experience"; experience: Experience }
  | { kind: "standby"; image: Image | null };

/** Orientação e resolução da tela, medidas pelo player (resolution: "1920x1080"). */
export type ScreenInfo = { orientation: Orientation; resolution: string };

/** Mensagens que a tela envia ao backend pelo WebSocket. */
export type PlayerMessage =
  | ({ type: "heartbeat" } & ScreenInfo) // sinal de vida + o que a tela mediu
  | { type: "ack"; version: number }; // a mudança já aparece na tela

/** Mensagens que o backend envia pelo WebSocket da tela. */
export type ServerMessage =
  | { type: "display"; version: number; state: DisplayState }
  | { type: "identify"; number: number; name: string; seconds: number };