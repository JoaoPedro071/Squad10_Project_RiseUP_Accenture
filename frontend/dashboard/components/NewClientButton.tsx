"use client";

import { useState } from "react";
import ClientFormModal from "./ClientFormModal";
import CreateAction from "./CreateAction";

// Botão "Nova tela" da linha de ferramentas da página Telas (só Coordenação).
// A tela nova aparece na lista sozinha, pelo WebSocket.
export default function NewClientButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <CreateAction label="Nova tela" onClick={() => setOpen(true)} />
      {open && <ClientFormModal onClose={() => setOpen(false)} />}
    </>
  );
}
