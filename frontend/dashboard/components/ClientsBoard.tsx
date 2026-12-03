"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { useBoard } from "@/hooks/useBoard";
import { useIntroCascade } from "@/hooks/useIntroCascade";
import { matches } from "@/lib/search";
import { ui } from "@/lib/ui";
import type { Client, Experience, FocusState, Image } from "@/types/api";
import BoardToolbar from "./BoardToolbar";
import ClientCard from "./ClientCard";
import FocusBanner from "./FocusBanner";
import FocusModal from "./FocusModal";
import ListToolbar from "./ListToolbar";
import MetricCard from "./MetricCard";
import ScreenModal from "./ScreenModal";
import SearchField from "./SearchField";

type ClientsBoardProps = {
  initialClients: Client[];
  initialFocus: FocusState | null;
  experiences: Experience[];
  images: Image[];
  canManage: boolean; // Coordenação: renomear e remover nos detalhes da tela
  action?: ReactNode; // botão "Nova tela" (só Coordenação)
};

export default function ClientsBoard({
  initialClients,
  initialFocus,
  experiences,
  images,
  canManage,
  action,
}: ClientsBoardProps) {
  const board = useBoard(initialClients, initialFocus);
  const { clients, focus } = board;
  const [editingId, setEditingId] = useState<string | null>(null);
  const [focusTargetId, setFocusTargetId] = useState<string | null>(null);

  const editing = clients.find((c) => c.id === editingId);
  const focusTarget = clients.find((c) => c.id === focusTargetId);
  const focusActive = focus !== null || board.focusBusy;

  // Busca pelo nome: só no navegador, sobre o estado em tempo real.
  const [query, setQuery] = useState("");
  const shown = clients.filter((c) => matches(query, c.name));

  // Métricas: mudam sozinhas a cada aviso do WebSocket.
  const count = (test: (c: Client) => boolean) => clients.filter(test).length;

  // Cascata só na 1ª carga: as 4 métricas (posições 0 a 3) e, depois, os
  // cards das telas (a partir da 4).
  const intro = useIntroCascade();
  const METRICS = 4;

  return (
    <>
      {focus && (
        <FocusBanner
          focus={focus}
          clients={clients}
          busy={board.focusBusy}
          onExit={board.exitFocus}
        />
      )}

      <section
        aria-label="Resumo das telas"
        className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <MetricCard label="Telas cadastradas" value={clients.length} {...intro(0)} />
        <MetricCard
          label="Conectadas"
          value={count((c) => c.status !== "off")}
          {...intro(1)}
        />
        <MetricCard label="Em uso" value={count((c) => c.status === "busy")} {...intro(2)} />
        <MetricCard
          label="Com erro"
          value={count((c) => c.status === "error")}
          alert
          {...intro(3)}
        />
      </section>

      {/* Busca e "Nova tela" numa linha (sem abas: não há linha de baixo). */}
      <ListToolbar
        search={
          <SearchField
            id="screen-search"
            label="Buscar tela pelo nome"
            placeholder="Buscar tela..."
            value={query}
            onChange={setQuery}
          />
        }
        action={action}
      />

      <BoardToolbar
        message={board.message}
        live={board.live}
        onIdentify={board.identify}
      />

      {shown.length === 0 ? (
        <p className={ui.emptyState}>
          {clients.length === 0 ? "Nenhuma tela cadastrada." : "Nenhuma tela encontrada."}
        </p>
      ) : (
        <div className={ui.cardGrid}>
          {shown.map((client, index) => (
            <ClientCard
              key={client.id}
              {...intro(METRICS + index)}
              client={client}
              catalog={{ experiences, images }}
              busy={board.busyId === client.id}
              focusActive={focusActive}
              number={board.numbers?.[client.id]}
              onOpen={() => setEditingId(client.id)}
              onFocus={() => setFocusTargetId(client.id)}
            />
          ))}
        </div>
      )}

      {editing && (
        <ScreenModal
          key={`screen-${editing.id}`}
          client={editing}
          experiences={experiences}
          images={images}
          busy={board.busyId === editing.id}
          focusActive={focusActive}
          canManage={canManage}
          onClose={() => setEditingId(null)}
          onUpdate={(update) => {
            board.updateContent(editing.id, update);
            setEditingId(null);
          }}
          onFocus={() => {
            setEditingId(null);
            setFocusTargetId(editing.id);
          }}
        />
      )}

      {focusTarget && (
        <FocusModal
          key={`focus-${focusTarget.id}`}
          client={focusTarget}
          clients={clients}
          onClose={() => setFocusTargetId(null)}
          onConfirm={() => {
            setFocusTargetId(null);
            board.startFocusFor(focusTarget.id);
          }}
        />
      )}
    </>
  );
}