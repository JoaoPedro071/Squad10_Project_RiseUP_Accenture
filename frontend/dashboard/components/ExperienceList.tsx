"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { useIntroCascade } from "@/hooks/useIntroCascade";
import { matches } from "@/lib/search";
import { ui } from "@/lib/ui";
import type { Experience } from "@/types/api";
import ExperienceCard from "./ExperienceCard";
import ListToolbar from "./ListToolbar";
import SearchField from "./SearchField";

type ExperienceListProps = {
  tabs: ReactNode; // abas Ativas/Inativas (links da página do servidor)
  experiences: Experience[]; // só as da aba escolhida
  inUseCounts: Record<string, number>; // telas com cada experiência atribuída
  canManage: boolean;
  emptyMessage: string; // aba sem nenhuma experiência
  action?: ReactNode; // botão "Nova experiência" (só Coordenação)
};

// Grade de experiências com busca por título e descrição (no navegador,
// sem acentos e sem diferenciar maiúsculas), dentro da aba escolhida.
export default function ExperienceList({
  tabs,
  experiences,
  inUseCounts,
  canManage,
  emptyMessage,
  action,
}: ExperienceListProps) {
  const [query, setQuery] = useState("");
  const shown = experiences.filter((e) => matches(query, e.title, e.description));
  const intro = useIntroCascade(); // cascata só na 1ª carga

  return (
    <>
      <ListToolbar
        tabs={tabs}
        search={
          <SearchField
            id="experience-search"
            label="Buscar experiência pelo título ou descrição"
            placeholder="Buscar experiência..."
            value={query}
            onChange={setQuery}
          />
        }
        action={action}
      />

      {experiences.length === 0 ? (
        <p className="text-foreground-secondary">{emptyMessage}</p>
      ) : shown.length === 0 ? (
        <p className={ui.emptyState}>
          Nenhuma experiência encontrada.
        </p>
      ) : (
        <div className={ui.cardGrid}>
          {shown.map((experience, index) => (
            <ExperienceCard
              key={experience.id}
              {...intro(index)}
              experience={experience}
              inUseCount={inUseCounts[experience.id] ?? 0}
              canManage={canManage}
            />
          ))}
        </div>
      )}
    </>
  );
}
