"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { ui } from "@/lib/ui";
import type { User } from "@/types/api";
import BrandMark from "./BrandMark";
import NavDrawer from "./NavDrawer";

const DRAWER_ID = "nav-drawer";

// Cabeçalho: botão de menu (abre o menu lateral) e logo, em todas as larguras.
// Sem usuário (página de login), mostra só o logo.
export default function Navbar({ user }: { user: User | null }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLButtonElement>(null);

  // Ao fechar (X, Esc, camada escura ou link), o foco volta ao botão de menu.
  const closeMenu = useCallback(() => {
    setOpen(false);
    menuRef.current?.focus();
  }, []);

  return (
    // O fundo ocupa a largura toda; o conteúdo fica na coluna das páginas.
    <header className="border-b border-border bg-surface">
      <div className={`${ui.container} flex h-16 items-center gap-2`}>
        {user ? (
          <>
            <button
              ref={menuRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Abrir menu"
              aria-expanded={open}
              aria-controls={DRAWER_ID}
              className="interactive flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-foreground hover:bg-accent/10"
            >
              <Menu aria-hidden="true" className="h-5 w-5" />
            </button>
            <Link href="/" className="rounded-md" aria-label="Experience Manager, ir para a planta">
              <BrandMark />
            </Link>
          </>
        ) : (
          // Na tela de login, o logo não é link (evita o Next pré-carregar a
          // planta sem sessão e reaproveitar o redirecionamento depois de entrar).
          <span>
            <BrandMark />
          </span>
        )}
      </div>

      {user && <NavDrawer id={DRAWER_ID} open={open} user={user} onClose={closeMenu} />}
    </header>
  );
}
