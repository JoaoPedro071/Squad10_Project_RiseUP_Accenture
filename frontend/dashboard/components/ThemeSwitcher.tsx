"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useRef, useSyncExternalStore } from "react";
import type { KeyboardEvent } from "react";
import { readThemeChoice, saveThemeChoice, subscribeTheme } from "@/lib/theme";
import type { ThemeChoice } from "@/lib/theme";

const options: { value: ThemeChoice; label: string; icon: LucideIcon }[] = [
  { value: "system", label: "Sistema", icon: Monitor },
  { value: "light", label: "Claro", icon: Sun },
  { value: "dark", label: "Escuro", icon: Moon },
];

// No servidor não há localStorage: começa em Sistema e corrige no cliente.
const serverChoice = (): ThemeChoice => "system";

// Seletor de tema (rodapé do menu lateral): controle segmentado de 3 ícones
// com o padrão de grupo de rádios: só a opção marcada entra no Tab, as setas
// trocam a escolha (e o foco). A escolha é salva e o ThemeSync aplica.
export default function ThemeSwitcher() {
  const choice = useSyncExternalStore(subscribeTheme, readThemeChoice, serverChoice);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const current = options.findIndex((option) => option.value === choice);
    const next = (current + step + options.length) % options.length;
    saveThemeChoice(options[next].value);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label="Tema"
      onKeyDown={onKeyDown}
      className="inline-flex shrink-0 rounded-md border border-border bg-background"
    >
      {options.map(({ value, label, icon: Icon }, index) => {
        const checked = value === choice;
        return (
          <button
            key={value}
            ref={(element) => {
              refs.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={label}
            title={label}
            tabIndex={checked ? 0 : -1}
            onClick={() => saveThemeChoice(value)}
            className={`interactive flex size-11 items-center justify-center rounded-md ${
              checked
                ? "bg-action text-action-foreground"
                : "text-foreground-secondary hover:bg-action/10 hover:text-foreground"
            }`}
          >
            <Icon aria-hidden="true" className="size-4.5" />
          </button>
        );
      })}
    </div>
  );
}
