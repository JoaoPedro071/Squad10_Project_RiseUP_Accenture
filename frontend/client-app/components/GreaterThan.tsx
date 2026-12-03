import Image from "next/image";

// Símbolo ">" OFICIAL da Accenture: o arquivo do pacote da marca
// (public/brand/GreatherThan.svg), sem mudar desenho, cor ou opacidade.
// Decorativo (alt vazio): o texto ao lado diz o que é. O tamanho vem do
// className (em vmin, acompanha a tela); width/height só dão a proporção 1:1.
export default function GreaterThan({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <Image
      src="/brand/GreatherThan.svg"
      alt=""
      width={1000}
      height={1000}
      loading="eager"
      className={className}
    />
  );
}
