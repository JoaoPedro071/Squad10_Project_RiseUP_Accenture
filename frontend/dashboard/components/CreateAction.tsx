import { Plus } from "lucide-react";
import Link from "next/link";
import { ui } from "@/lib/ui";

type CreateActionProps = {
  label: string; // ex.: "Nova experiência"
} & (
  | { href: string; onClick?: never } // vai para a página de cadastro
  | { href?: never; onClick: () => void } // abre um modal
);

// Botão de criar da linha de ferramentas (ui.buttonCreate). No celular o texto
// some e fica só o "+"; o aria-label e o title levam o mesmo texto.
export default function CreateAction({ label, href, onClick }: CreateActionProps) {
  const content = (
    <>
      <Plus aria-hidden="true" className="h-4 w-4" />
      <span className="hidden sm:inline">{label}</span>
    </>
  );

  if (href) {
    return (
      <Link href={href} aria-label={label} title={label} className={ui.buttonCreate}>
        {content}
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      aria-label={label}
      title={label}
      className={ui.buttonCreate}
    >
      {content}
    </button>
  );
}
