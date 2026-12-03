import Image from "next/image";

// Arquivos OFICIAIS da marca (public/brand), usados como vieram: sem mudar
// desenho, cor ou opacidade. O sistema é escuro, então o logo é o branco.
const SYMBOL_SRC = "/brand/GreatherThan.svg";
const LOGO_SRC = "/brand/accenture-logo-branco.svg";
const LOGO_RATIO = 378 / 104; // proporção do viewBox do logo

type GreaterThanProps = {
  size?: number; // px (o símbolo é quadrado)
  className?: string;
  eager?: boolean; // true no topo da página (sem esperar o carregamento lazy)
};

/** Símbolo ">" oficial. Decorativo (alt vazio): o nome acessível fica com
 * quem o usa (ex.: o link do cabeçalho). */
export function GreaterThan({ size = 24, className = "", eager = false }: GreaterThanProps) {
  return (
    <Image
      src={SYMBOL_SRC}
      alt=""
      width={size}
      height={size}
      loading={eager ? "eager" : "lazy"}
      className={`shrink-0 ${className}`}
    />
  );
}

/** Logo completo da Accenture, horizontal, versão para fundo escuro. */
export function AccentureLogo({ height = 32, className = "" }: { height?: number; className?: string }) {
  return (
    <Image
      src={LOGO_SRC}
      alt="Accenture"
      width={Math.round(height * LOGO_RATIO)}
      height={height}
      loading="eager"
      className={className}
    />
  );
}

/** Marca do cabeçalho e do menu lateral: só o símbolo, sem caixa em volta,
 * numa área de 44 px (10 px de espaço livre em cada lado do símbolo de 24 px),
 * a mesma altura do botão de menu ao lado. */
export default function BrandMark() {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center">
      <GreaterThan size={24} eager />
    </span>
  );
}
