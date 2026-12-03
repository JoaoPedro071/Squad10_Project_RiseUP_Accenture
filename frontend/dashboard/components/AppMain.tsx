"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ui } from "@/lib/ui";

export default function AppMain({ children }: { children: ReactNode }) {
  // A planta (/) ocupa toda a altura abaixo do cabeçalho (h-16 + 1 px de
  // borda), com margem pequena e sem rolagem da página. As outras páginas
  // usam a coluna centralizada (ui.container).
  const pathname = usePathname();
  const fullScreen = pathname === "/";

  return (
    <main
      className={
        fullScreen
          ? "flex h-[calc(100dvh-4rem-1px)] min-h-0 flex-col overflow-hidden p-3 md:p-4"
          : `${ui.container} py-8`
      }
    >
      {/* Troca de página: a key nova recria o invólucro a cada endereço e a
          entrada roda de novo (o cabeçalho e o menu ficam fora: não animam).
          Mudar só a busca do endereço (?tab=...) não recria.
          Na planta, só opacidade: a planta e o zoom medem posições com
          getBoundingClientRect, que enxerga o transform; um translateY
          durante a entrada deslocaria essas medidas em até 8 px. O
          invólucro repete o flex do <main> para não mudar o layout. */}
      <div
        key={pathname}
        className={
          fullScreen ? "flex min-h-0 flex-1 flex-col animate-fade-in" : "animate-fade-up"
        }
      >
        {children}
      </div>
    </main>
  );
}
