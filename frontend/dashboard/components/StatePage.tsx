import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { ui } from "@/lib/ui";

// Página de aviso (erro, sem permissão, não encontrada): bloco centralizado
// na página, texto alinhado à esquerda.
type StatePageProps = {
  icon: LucideIcon;
  title: string;
  children: ReactNode; // texto e botões
};

export default function StatePage({
  icon: Icon,
  title,
  children,
}: StatePageProps) {
  return (
    <section
      role="alert"
      className="mx-auto mt-10 flex max-w-lg flex-col items-start p-6"
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-action/15 text-action-text">
        <Icon aria-hidden="true" className="h-7 w-7" />
      </span>
      <h1 className={`mt-4 ${ui.pageTitle}`}>{title}</h1>
      <div className="mt-2 flex flex-col items-start gap-4 text-body-sm text-foreground-secondary">
        {children}
      </div>
    </section>
  );
}