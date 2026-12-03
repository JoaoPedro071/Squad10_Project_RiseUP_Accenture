"use client";

import {
  ChevronRight,
  Clapperboard,
  Image as ImageIcon,
  Map as MapIcon,
  Monitor,
  MessageSquare,
  Settings,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { KeyboardEvent } from "react";
import { canManage } from "@/lib/permissions";
import type { User } from "@/types/api";
import BrandMark from "./BrandMark";
import LogoutButton from "./LogoutButton";
import ThemeSwitcher from "./ThemeSwitcher";

const links = [
  { href: "/", label: "Planta", icon: MapIcon },
  { href: "/assistente", label: "Assistente", icon: MessageSquare },
  { href: "/experiences", label: "Experiências", icon: Clapperboard },
  { href: "/images", label: "Imagens", icon: ImageIcon },
  { href: "/clients", label: "Telas", icon: Monitor },
  { href: "/settings", label: "Configurações", icon: Settings, coordinationOnly: true },
];

const roleLabel = { coordination: "Coordenação", support: "Apoio" };

// A página atual: "/" só quando é exatamente a planta.
function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

// Elementos que recebem foco pelo Tab dentro do painel.
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

type NavDrawerProps = {
  id: string; // ligado ao aria-controls do botão de menu
  open: boolean;
  user: User;
  onClose: () => void; // quem chama devolve o foco ao botão de menu
};

// Menu lateral (protótipo aprovado), igual em todas as larguras. Fica sempre
// montado para a animação de entrada e saída; fechado, recebe "inert" (não
// ganha foco pelo Tab nem aparece para o leitor de tela).
export default function NavDrawer({ id, open, user, onClose }: NavDrawerProps) {
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const visible = links.filter((link) => !link.coordinationOnly || canManage(user));

  // Aberto: foco no botão de fechar, Esc fecha e a página por trás não rola.
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    // Esconder a barra de rolagem estreitaria a página e tudo "pularia" para a
    // direita; o padding do tamanho da barra compensa (só se ela existir).
    const body = document.body;
    const previous = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = "hidden";
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    return () => {
      window.removeEventListener("keydown", onKey);
      body.style.overflow = previous.overflow;
      body.style.paddingRight = previous.paddingRight;
    };
  }, [open, onClose]);

  // aria-modal: o Tab fica dentro do painel (do último volta ao primeiro).
  function trapTab(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab") return;
    const items = panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
    if (!items || items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <>
      {/* Camada escura: clicar nela fecha. Sem desfoque de fundo (ele
          recalcula o desfoque da tela inteira a cada quadro). Anima só a
          opacidade; will-change só enquanto aberta, para não manter uma camada
          do tamanho da tela à toa (ao fechar, a transição já em curso segue). */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-scrim/60 transition-opacity duration-250 ease-[var(--ease-out)] ${
          open ? "opacity-100 will-change-[opacity]" : "pointer-events-none opacity-0"
        }`}
      />

      <div
        ref={panelRef}
        id={id}
        role="dialog"
        aria-modal="true"
        aria-label="Menu de navegação"
        inert={!open}
        onKeyDown={trapTab}
        // Anima só o translate. will-change fixo: o painel é estreito (288 px),
        // então manter a camada pronta custa pouco e evita o tranco do 1º quadro.
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-border bg-surface transition-transform duration-250 ease-[var(--ease-out)] will-change-transform ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center gap-2 border-b border-border px-3">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Fechar menu"
            className="interactive flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-foreground hover:bg-action/10"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
          {/* O painel tem 288 px (264 úteis) e a marca usa ~259 px ao lado do
              X. Abaixo de 340 px de tela o painel encolhe (85% da largura) e o
              título não cabe: fica só o símbolo (o título segue no HTML). */}
          <BrandMark nameClassName="max-[340px]:sr-only" />
        </div>

        <nav aria-label="Principal" className="flex-1 overflow-y-auto p-3">
          <ul className="flex flex-col gap-1">
            {visible.map(({ href, label, icon: Icon }) => {
              const active = isActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    onClick={onClose}
                    className={`interactive relative flex h-12 items-center gap-3 overflow-hidden rounded-md px-4 text-body-sm ${
                      active
                        ? "bg-action/15 font-semibold text-action-text"
                        : "text-foreground-secondary hover:bg-action/10 hover:text-foreground"
                    }`}
                  >
                    {active && (
                      // Barra roxa da página atual (além da cor e do negrito).
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-[3px] bg-action"
                      />
                    )}
                    <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
                    <span className="flex-1">{label}</span>
                    {active && (
                      <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Rodapé: o tema (Sistema, Claro, Escuro) e, embaixo, um único bloco
            com nome e perfil à esquerda (o nome trunca) e Sair à direita,
            centralizados na vertical. */}
        <div className="flex shrink-0 flex-col gap-3 border-t border-border p-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <span aria-hidden="true" className="text-caption text-foreground-secondary">
              Tema
            </span>
            <ThemeSwitcher />
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-surface-elevated p-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-body-sm font-semibold">{user.name}</p>
              <p className="truncate text-caption text-foreground-secondary">{roleLabel[user.role]}</p>
            </div>
            <LogoutButton />
          </div>
        </div>
      </div>
    </>
  );
}
