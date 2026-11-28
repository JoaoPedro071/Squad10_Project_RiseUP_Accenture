import type { ReactNode } from "react";

type ListToolbarProps = {
  search?: ReactNode; // SearchField
  action?: ReactNode; // CreateAction (só para quem pode criar)
  tabs?: ReactNode; // abas da página (ou o filtro que já existia), embaixo
};

// Linha de ferramentas das listas (Experiências, Imagens, Telas), igual em
// todas, do celular ao computador:
//   [busca ...................................][criar]
//   [abas]
// A busca ocupa todo o espaço até o botão (sem botão, a linha toda). Tudo
// com 44 px de altura. Sem abas, a segunda linha não aparece.
export default function ListToolbar({ search, action, tabs }: ListToolbarProps) {
  return (
    <div className="mb-4 flex flex-col gap-3">
      {(search || action) && (
        <div className="flex items-center justify-end gap-3">
          {search && <div className="min-w-0 flex-1">{search}</div>}
          {action}
        </div>
      )}
      {tabs}
    </div>
  );
}
