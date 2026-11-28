import type { Client, ContentOrientation } from "@/types/api";

export const orientationLabel = {
  landscape: "Paisagem",
  portrait: "Retrato",
  any: "Qualquer orientação",
} as const;

// Incompatível = o conteúdo exige uma orientação diferente da que a tela informou.
export function isIncompatible(
  client: Client,
  item: { orientation: ContentOrientation },
): boolean {
  return (
    item.orientation !== "any" &&
    client.reportedOrientation !== null &&
    item.orientation !== client.reportedOrientation
  );
}

/** "1920x1080" (como a API envia) → "1920 × 1080". */
export function formatResolution(resolution: string): string {
  return resolution.replace("x", " × ");
}

// Orientação e resolução informadas pela própria tela.
export function screenOrientationText(client: Client): string {
  if (!client.reportedOrientation) return "Orientação ainda não informada pela tela";
  const label = orientationLabel[client.reportedOrientation];
  return client.reportedResolution
    ? `${label} · ${formatResolution(client.reportedResolution)}`
    : label;
}

/** Avisos de compatibilidade: um para cada item ATRIBUÍDO (experiência e
 * imagem) com orientação específica diferente da que a tela informou. Item
 * com "Qualquer orientação" ou tela sem orientação informada: sem aviso.
 * Ex.: "A imagem está em retrato e a tela, em paisagem." */
export function orientationWarnings(
  client: Client,
  assigned: { experience?: { orientation: ContentOrientation }; image?: { orientation: ContentOrientation } },
): string[] {
  const screen = client.reportedOrientation;
  if (!screen) return [];
  const screenText = orientationLabel[screen].toLowerCase();
  const items = [
    { name: "A experiência", item: assigned.experience },
    { name: "A imagem", item: assigned.image },
  ];
  return items.flatMap(({ name, item }) =>
    item && isIncompatible(client, item)
      ? [`${name} está em ${orientationLabel[item.orientation].toLowerCase()} e a tela, em ${screenText}.`]
      : [],
  );
}

// Último contato da tela: "agora" enquanto conectada; desligada mostra quando
// foi visto pela última vez.
export function lastSeenText(client: Client, now = Date.now()): string {
  if (client.status !== "off") return "Agora (conectada)";
  if (!client.lastSeenAt) return "Nunca se conectou";
  const minutes = Math.floor((now - new Date(client.lastSeenAt).getTime()) / 60000);
  if (minutes < 1) return "Há menos de 1 min";
  if (minutes < 60) return `Há ${minutes} min`;
  return new Date(client.lastSeenAt).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}