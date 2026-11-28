import { statusConfig } from "@/lib/status";
import type { ScreenStatus } from "@/types/api";

// Anel pulsando só onde chama atenção: Em uso (lento) e Erro (rápido).
const ring: Partial<Record<ScreenStatus, string>> = {
  busy: "motion-safe:animate-status-ring-slow",
  error: "motion-safe:animate-status-ring-fast",
};

type StatusDotProps = {
  status: ScreenStatus;
  pulse?: boolean; // anel que se expande e some (pins da planta)
};

// Bolinha de 10 px na cor do estado. Decorativa: o texto do estado sempre
// aparece junto (legenda) ou no aria-label (pin).
// Bolinha e anel ocupam exatamente a mesma caixa de 10x10 (absolute inset-0),
// então o anel cresce a partir do centro da bolinha. A animação mexe só em
// transform (scale) e opacity: o navegador a roda na placa de vídeo, numa
// camada própria, sem repintar o pin nem a planta.
export default function StatusDot({ status, pulse = false }: StatusDotProps) {
  const { dot } = statusConfig[status];
  const ringClass = pulse ? ring[status] : undefined;
  return (
    <span aria-hidden="true" className="relative block size-2.5 shrink-0">
      {ringClass && (
        <span className={`absolute inset-0 origin-center rounded-full ${dot} ${ringClass}`} />
      )}
      <span className={`absolute inset-0 rounded-full ${dot}`} />
    </span>
  );
}
