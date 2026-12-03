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

// Cabeçalho: botão de menu (abre o menu lateral) e a marca (símbolo ">" +
// "Experience Manager"), colados à esquerda, em todas as larguras. Na planta (/), a legenda dos estados fica à direita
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
            {/* Nome do link = o texto: "Experience Manager" (visível) +
                ", ir para a planta" (só para o leitor de tela). Abaixo de
                300 px de largura o título não cabe ao lado do botão de menu
                (precisa de ~283 px): some da vista e fica só o símbolo, mas
                continua no nome do link. */}
            <Link href="/" className="flex min-w-0 rounded-md">
              <BrandMark nameClassName="max-[300px]:sr-only" />
              <span className="sr-only">, ir para a planta</span>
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
          // Sem botão de menu ao lado, o título cabe em qualquer largura.
          <BrandMark />
        )}
      </div>

      {user && <NavDrawer id={DRAWER_ID} open={open} user={user} onClose={closeMenu} />}
    </header>
  );
}
