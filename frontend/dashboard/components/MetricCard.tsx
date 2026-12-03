import type { CSSProperties } from "react";
import { ui } from "@/lib/ui";

// Número de resumo (ex.: "Telas cadastradas"). alert = destaca em vermelho
// quando o número é maior que zero (ex.: telas com erro).
type MetricCardProps = {
  label: string;
  value: number;
  alert?: boolean;
  className?: string; // ex.: animação de entrada (useIntroCascade)
  style?: CSSProperties;
};

export default function MetricCard({
  label,
  value,
  alert = false,
  className = "",
  style,
}: MetricCardProps) {
  return (
    <div className={`${ui.card} ${className}`} style={style}>
      <p
        className={`text-title ${
          alert && value > 0 ? "text-status-error" : "text-foreground"
        }`}
      >
        {value}
      </p>
      <p className="mt-1 text-body-sm text-foreground-secondary">{label}</p>
    </div>
  );
}
