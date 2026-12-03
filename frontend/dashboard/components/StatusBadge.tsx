import { statusConfig } from "@/lib/status";
import type { ScreenStatus } from "@/types/api";

type StatusBadgeProps = {
  status: ScreenStatus;
  size?: "sm" | "md";
};

// sm acompanha a largura da janela (10,4 a 16 px) e costuma ficar abaixo de
// 12 px: por isso Medium (500); md tem 12 px e fica em Semibold.
const sizes = {
  sm: {
    box: "gap-1 px-1.5 py-0.5 text-[clamp(0.65rem,0.8vw,1rem)] font-medium",
    icon: "h-3 w-3",
  },
  md: { box: "gap-1.5 px-2 py-1 text-caption font-semibold", icon: "h-3.5 w-3.5" },
};

// Selo de estado: ícone + texto + cor (a cor nunca aparece sozinha).
export default function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const { icon: Icon, label, style } = statusConfig[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border whitespace-nowrap ${sizes[size].box} ${style}`}
    >
      <Icon aria-hidden="true" className={sizes[size].icon} strokeWidth={2.25} />
      {label}
    </span>
  );
}