"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { useIntroCascade } from "@/hooks/useIntroCascade";
import { matches } from "@/lib/search";
import { ui } from "@/lib/ui";
import type { Image } from "@/types/api";
import ImageCard from "./ImageCard";
import ListToolbar from "./ListToolbar";
import SearchField from "./SearchField";

type ImageListProps = {
  images: Image[];
  standbyImageId: string | null; // imagem de stand-by atual
  canManage: boolean;
  action?: ReactNode; // botão "Nova imagem" (só Coordenação)
};

// Grade de imagens com busca por título e descrição (no navegador, sem
// acentos e sem diferenciar maiúsculas), igual à de Experiências.
export default function ImageList({
  images,
  standbyImageId,
  canManage,
  action,
}: ImageListProps) {
  const [query, setQuery] = useState("");
  const shown = images.filter((image) => matches(query, image.title, image.description));
  const intro = useIntroCascade(); // cascata só na 1ª carga

  return (
    <>
      <ListToolbar
        search={
          <SearchField
            id="image-search"
            label="Buscar imagem pelo título ou descrição"
            placeholder="Buscar imagem..."
            value={query}
            onChange={setQuery}
          />
        }
        action={action}
      />

      {images.length === 0 ? (
        <p className="text-foreground-secondary">Nenhuma imagem cadastrada.</p>
      ) : shown.length === 0 ? (
        <p className={ui.emptyState}>
          Nenhuma imagem encontrada.
        </p>
      ) : (
        <div className={ui.cardGrid}>
          {shown.map((image, index) => (
            <ImageCard
              key={image.id}
              {...intro(index)}
              image={image}
              isStandby={image.id === standbyImageId}
              canManage={canManage}
            />
          ))}
        </div>
      )}
    </>
  );
}
