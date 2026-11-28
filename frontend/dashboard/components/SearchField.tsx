import { Search } from "lucide-react";
import { inputClass } from "@/lib/ui";

type SearchFieldProps = {
  id: string;
  label: string; // texto para o leitor de tela (o campo não tem rótulo visível)
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  className?: string; // largura/posição (ex.: md:w-80)
};

// Campo de busca das listas (Experiências, Imagens): lupa à esquerda e rótulo
// só para o leitor de tela. A filtragem fica com quem usa (lib/search.ts).
export default function SearchField({
  id,
  label,
  placeholder,
  value,
  onChange,
  className = "",
}: SearchFieldProps) {
  return (
    <div className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted"
      />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${inputClass()} pl-9`}
      />
    </div>
  );
}
