import { statusConfig, statusOrder } from "@/lib/status";
import StatusDot from "./StatusDot";

// Legenda dos estados (como no protótipo aprovado): bolinha + texto.
export default function StatusLegend({ className = "" }: { className?: string }) {
  return (
    <ul
      aria-label="Legenda dos estados das telas"
      className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-foreground-secondary ${className}`}
    >
      {statusOrder.map((status) => (
        <li key={status} className="flex items-center gap-1.5">
          <StatusDot status={status} />
          {statusConfig[status].label}
        </li>
      ))}
    </ul>
  );
}
