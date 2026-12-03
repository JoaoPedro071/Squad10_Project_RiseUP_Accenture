import { Focus } from "lucide-react";
import { ui } from "@/lib/ui";
import type { Client, FocusState } from "@/types/api";

type FocusBannerProps = {
  focus: FocusState;
  clients: Client[];
  busy: boolean;
  onExit: () => void;
  className?: string; // padrão: margem embaixo (página Telas)
};

export default function FocusBanner({
  focus,
  clients,
  busy,
  onExit,
  className = "mb-4",
}: FocusBannerProps) {
  const name =
    clients.find((c) => c.id === focus.clientId)?.name ?? focus.clientId;

  return (
    <div
      role="status"
      className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border border-action/60 bg-action/15 p-4 ${className}`}
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-action text-action-foreground">
          <Focus aria-hidden="true" className="h-5 w-5" />
        </span>
        <div>
          <p className="font-semibold text-info">Modo foco ativo</p>
          <p className="mt-0.5 text-body-sm text-foreground-soft">
            Apresentando em {name}. As demais telas estão em pausa.
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onExit}
        disabled={busy}
        className={ui.buttonPrimary}
      >
        {busy ? "Atualizando..." : "Sair do Modo foco"}
      </button>
    </div>
  );
}