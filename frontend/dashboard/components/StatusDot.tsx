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
export default function StatusDot({ status, pulse = false }: StatusDotProps) {
  const { dot } = statusConfig[status];
  const ringClass = pulse ? ring[status] : undefined;
  return (
    <span aria-hidden="true" className="relative inline-flex h-2.5 w-2.5 shrink-0">
      {ringClass && (
        <span className={`absolute inset-0 rounded-full ${dot} ${ringClass}`} />
      )}
      <span className={`relative h-2.5 w-2.5 rounded-full ${dot}`} />
    </span>
  );
}
