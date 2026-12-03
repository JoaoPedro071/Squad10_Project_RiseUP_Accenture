"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import type { User } from "@/types/api";
import BrandMark from "./BrandMark";
import NavDrawer from "./NavDrawer";
import StatusLegend from "./StatusLegend";

const DRAWER_ID = "nav-drawer";

// Cabeçalho: botão de menu (abre o menu lateral) e o símbolo ">", colados à esquerda,
// em todas as larguras. Na planta (/), a legenda dos estados fica à direita
// (a partir de md). Sem usuário (página de login), mostra só o logo.
export default function Navbar({ user }: { user: User | null }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLButtonElement>(null);
  const onPlan = usePathname() === "/";

  // Ao fechar (X, Esc, camada escura ou link), o foco volta ao botão de menu.
  const closeMenu = useCallback(() => {
    setOpen(false);
    menuRef.current?.focus();
  }, []);

  return (
    // Largura toda, sem a coluna centralizada: só a margem lateral pequena
    // (a mesma da área da planta, então o logo alinha com a borda dela).
    <header className="border-b border-border bg-surface">
      <div className="flex h-16 items-center gap-2 px-3 md:px-4">
        {user ? (
          <>
            <button
              ref={menuRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Abrir menu"
              aria-expanded={open}
              aria-controls={DRAWER_ID}
              className="interactive flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-foreground hover:bg-action/10"
            >
              <Menu aria-hidden="true" className="h-5 w-5" />
            </button>
            <Link href="/" className="flex rounded-md" aria-label="Experience Manager, ir para a planta">
              <BrandMark />
            </Link>
            {onPlan && (
              // Some no celular (não cabe ao lado do logo); o estado de cada
              // tela continua no texto do pin.
              <div className="ml-auto hidden md:block">
                <StatusLegend />
              </div>
            )}
          </>
        ) : (
          // Na tela de login, o logo não é link (evita o Next pré-carregar a
          // planta sem sessão e reaproveitar o redirecionamento depois de entrar).
          <span aria-label="Experience Manager" role="img" className="flex">
            <BrandMark />
          </span>
        )}
      </div>

      {user && <NavDrawer id={DRAWER_ID} open={open} user={user} onClose={closeMenu} />}
    </header>
  );
}
