import type { ReactNode } from "react";

type ListToolbarProps = {
  filters?: ReactNode; // abas ou filtros (à esquerda)
  search?: ReactNode; // SearchField
  action?: ReactNode; // CreateAction (só para quem pode criar)
};

// Linha de ferramentas das listas (Experiências, Imagens, Telas), igual em
// todas: [filtros] ........ [busca][criar]. A partir de md fica tudo numa
// linha, com a busca e o botão à direita (mesmo sem filtros). No celular os
// filtros ficam em cima e, embaixo, a busca ocupa o espaço que sobra ao lado
// do botão. Tudo com 44 px de altura.
export default function ListToolbar({ filters, search, action }: ListToolbarProps) {
  return (
    <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
      {filters}
      {(search || action) && (
        <div className="flex items-center justify-end gap-3 md:ml-auto">
          {search && <div className="min-w-0 flex-1 md:w-80 md:flex-none">{search}</div>}
          {action}
        </div>
      )}
    </div>
  );
}
