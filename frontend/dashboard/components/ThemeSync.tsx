"use client";

import { useLayoutEffect } from "react";
import { applySavedTheme, subscribeTheme } from "@/lib/theme";

// Mantém o data-theme do <html> certo depois da hidratação. O script do
// <head> já aplicou o tema antes da 1ª pintura; aqui:
// - reaplica ao montar (em desenvolvimento o React limpa os atributos do
//   <html> ao remontar; em produção não muda nada);
// - reaplica quando a escolha muda (nesta aba ou em outra) e quando o
//   sistema troca entre claro e escuro (vale para a opção Sistema).
// Fica no layout (vale também no login, que não tem o menu).
export default function ThemeSync() {
  useLayoutEffect(() => {
    applySavedTheme();
    return subscribeTheme(applySavedTheme);
  }, []);
  return null;
}
