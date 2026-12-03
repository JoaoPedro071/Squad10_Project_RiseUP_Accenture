"use client";

import { useState } from "react";
import SearchField from "@/components/SearchField";

// O SearchField real é controlado (value/onChange); aqui só guarda o texto
// digitado para a amostra da página /design funcionar.
export default function DesignSearch() {
  const [value, setValue] = useState("");
  return (
    <SearchField
      id="design-search"
      label="Buscar (exemplo)"
      placeholder="Buscar experiências..."
      value={value}
      onChange={setValue}
    />
  );
}
