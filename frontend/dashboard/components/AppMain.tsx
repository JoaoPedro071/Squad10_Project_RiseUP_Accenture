"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ui } from "@/lib/ui";

export default function AppMain({ children }: { children: ReactNode }) {
  // A planta (/) ocupa toda a altura abaixo do cabeçalho (h-16 + 1 px de
  // borda), com margem pequena e sem rolagem da página. As outras páginas
  // usam a coluna centralizada (ui.container).
  const fullScreen = usePathname() === "/";

  return (
    <main
      className={
        fullScreen
          ? "flex h-[calc(100dvh-4rem-1px)] min-h-0 flex-col overflow-hidden p-3 md:p-4"
          : `${ui.container} py-8`
      }
    >
      {children}
    </main>
  );
}
