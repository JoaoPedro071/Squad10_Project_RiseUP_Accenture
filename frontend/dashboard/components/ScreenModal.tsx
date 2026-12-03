"use client";

import {
  Check,
  Clapperboard,
  Clock,
  Copy,
  ExternalLink,
  Focus,
  Image as ImageIcon,
  Maximize2,
  Monitor,
  Pencil,
  Repeat,
  RotateCw,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCopy } from "@/hooks/useCopy";
import { CLIENT_APP_URL, playerUrl } from "@/lib/config";
import { ApiError, deleteClient } from "@/services/api";
import { contentLabel, pendingNote } from "@/lib/content";
import {
  formatResolution,
  isIncompatible,
  lastSeenText,
  orientationLabel,
  orientationWarnings,
} from "@/lib/orientation";
import { ui } from "@/lib/ui";
import type {
  Client,
  ContentOrientation,
  ContentUpdate,
  Experience,
  Image,
} from "@/types/api";
import ClientFormModal from "./ClientFormModal";
import ConfirmModal from "./ConfirmModal";
import Notice from "./Notice";
import PlayerAddress from "./PlayerAddress";
import StatusBadge from "./StatusBadge";

type Item = { id: string; title: string; orientation: ContentOrientation };
type Pending = { item: Item; update: ContentUpdate };

type ScreenModalProps = {
  client: Client;
  experiences: Experience[];
  images: Image[];
  busy: boolean;
  focusActive: boolean;
  canManage?: boolean; // Coordenação: copiar endereço, renomear e remover
  onClose: () => void;
  onUpdate: (update: ContentUpdate) => void;
  onFocus: () => void;
};

const sectionTitle = `mb-2 ${ui.overline}`;
const tileIcon = "size-4.5 shrink-0"; // ícone de 18 px dos botões verticais
// Cabeçalho das listas da direita: título à esquerda, "Remover …" à direita.
// h-9 fixa: a altura não muda quando o botão some (nada atribuído).
const sectionHeader = "mb-2 flex h-9 items-center justify-between gap-2";

// Detalhes da tela (layout do protótipo aprovado): à esquerda o que a tela
// informou sozinha; à direita, a escolha do conteúdo. Sem ações de monitor.
export default function ScreenModal({
  client,
  experiences,
  images,
  busy,
  focusActive,
  canManage = false,
  onClose,
  onUpdate,
  onFocus,
}: ScreenModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  // Conteúdo com orientação diferente da tela, aguardando confirmação.
  const [pending, setPending] = useState<Pending | null>(null);

  // --- Gerenciar tela (só Coordenação) ---
  const { state: copyState, copy } = useCopy();
  const [renaming, setRenaming] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [removeBusy, setRemoveBusy] = useState(false);
  const [removeError, setRemoveError] = useState("");

  async function remove() {
    setRemoveBusy(true);
    setRemoveError("");
    try {
      await deleteClient(client.id);
      onClose(); // fecha a confirmação e os detalhes; a lista nova chega pelo WebSocket
    } catch (error) {
      // Ex.: 409 "Esta tela está no Modo foco..." (mensagem do backend).
      setRemoveError(
        error instanceof ApiError
          ? error.message
          : "Não foi possível remover a tela. Tente novamente.",
      );
      setRemoveBusy(false);
    }
  }

  // Abre o <dialog> assim que o componente aparece.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const currentExperience = experiences.find(
    (e) => e.id === client.currentExperienceId,
  );
  const currentImage = images.find((i) => i.id === client.imgId);
  const note = pendingNote(client);
  // Alternar entre imagem e experiência: só com as duas atribuídas.
  const canToggle = Boolean(currentExperience && currentImage);
  const toggleLabel = client.displayImg ? "Exibir a experiência" : "Exibir a imagem";
  const warnings = orientationWarnings(client, {
    experience: currentExperience,
    image: currentImage,
  });

  function choose(item: Item, update: ContentUpdate) {
    if (isIncompatible(client, item)) {
      setPending({ item, update });
      return;
    }
    setPending(null);
    onUpdate(update);
  }

  function renderOptions(
    items: Item[],
    currentId: string | null,
    icon: LucideIcon,
    toUpdate: (id: string) => ContentUpdate,
  ) {
    const Icon = icon;
    if (items.length === 0) {
      return (
        <p className="text-body-sm text-foreground-secondary">Nenhum item ativo no catálogo.</p>
      );
    }
    return (
      <ul className="flex flex-col gap-2">
        {items.map((item) => {
          const isCurrent = item.id === currentId;
          const incompatible = isIncompatible(client, item);
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => choose(item, toUpdate(item.id))}
                disabled={busy}
                aria-current={isCurrent ? "true" : undefined}
                className={`interactive flex min-h-14 w-full items-center gap-3 rounded-md border p-3 text-left text-body-sm disabled:cursor-not-allowed disabled:opacity-50 ${
                  isCurrent
                    ? "border-action bg-action/15"
                    : "border-border bg-surface hover:border-action-text/60 hover:bg-surface-elevated"
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-surface-elevated text-action-text">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{item.title}</span>
                  <span className="flex flex-wrap items-center gap-x-2 text-caption text-foreground-secondary">
                    {orientationLabel[item.orientation]}
                    {incompatible && (
                      <span className="inline-flex items-center gap-1 text-status-error">
                        <TriangleAlert
                          aria-hidden="true"
                          className="h-3.5 w-3.5"
                        />
                        Orientação diferente da tela
                      </span>
                    )}
                  </span>
                </span>
                {isCurrent && (
                  <span className="inline-flex items-center gap-1 text-caption font-semibold text-action-text">
                    <Check aria-hidden="true" className="h-4 w-4" />
                    Atribuída
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    );
  }

  const details = [
    {
      icon: RotateCw,
      label: "Orientação",
      value: client.reportedOrientation
        ? orientationLabel[client.reportedOrientation]
        : "Não informada",
      warn: client.orientationMismatch,
    },
    {
      icon: Maximize2,
      label: "Resolução",
      value: client.reportedResolution
        ? formatResolution(client.reportedResolution)
        : "Não informada",
    },
    { icon: Clock, label: "Último contato", value: lastSeenText(client) },
  ];

  // Os modais de renomear e remover ficam FORA do <dialog> (irmãos dele): no
  // React o evento "close" sobe pela árvore, e fechar um deles com Esc
  // fecharia também os detalhes.
  return (
    <>
      <dialog
        ref={dialogRef}
        onClose={onClose}
        aria-labelledby="screen-title"
        // Tamanho FIXO (não muda com avisos, estado ou botões em tempo real).
        // Celular: quase a tela toda. A partir de md: 56rem (o maior caso de
        // antes) × até 44rem de altura, sem passar da janela. Os max-* também
        // trocam o limite padrão do navegador para <dialog>.
        className={`relative m-auto h-[calc(100dvh-1rem)] max-h-[calc(100dvh-1rem)] w-[calc(100vw-1rem)] max-w-[calc(100vw-1rem)] overflow-hidden rounded-lg border border-border bg-surface-elevated p-0 text-foreground backdrop:bg-scrim/70 md:h-[min(44rem,calc(100dvh-2rem))] md:max-h-[calc(100dvh-2rem)] md:w-[56rem] md:max-w-[calc(100vw-2rem)] ${ui.modalMotion}`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="interactive absolute top-3 right-3 z-10 flex h-11 w-11 items-center justify-center rounded-md bg-surface-elevated text-foreground-secondary hover:bg-action/10 hover:text-foreground"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>

        {/* Ocupa a altura toda do modal. Celular: uma coluna só, que rola por
            dentro. Computador: cada coluna rola sozinha (min-h-0 +
            overflow-y-auto). scroll-thin (globals.css): barra fina e escura,
            só quando o conteúdo passa. */}
        <div className="scroll-thin flex h-full flex-col overflow-y-auto md:flex-row md:overflow-hidden">
          {/* Esquerda: a tela e o que ela informou. Os botões ficam no fluxo
              normal, empurrados para baixo (mt-auto) quando sobra espaço: um
              aviso que aparece não os move enquanto couber; se não couber, a
              coluna rola. Um rodapé fixo tiraria altura útil dos avisos.
              gap-4 (16 px) entre seções: tudo cabe sem rolar em 1366x768. */}
          <section className="scroll-thin flex shrink-0 flex-col gap-4 border-b border-border p-5 md:min-h-0 md:w-80 md:overflow-y-auto md:border-r md:border-b-0">
            <div className="flex items-center gap-3 pr-10 md:pr-0">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-action/15 text-action-text">
                <Monitor aria-hidden="true" className="h-6 w-6" />
              </span>
              <div className="min-w-0">
                <h2 id="screen-title" className={`truncate ${ui.sectionTitle}`}>
                  {client.name}
                </h2>
                <StatusBadge status={client.status} />
              </div>
            </div>

            <div>
              <h3 className={sectionTitle}>Exibindo</h3>
              <p className="text-body-sm">
                {contentLabel(client, { experiences, images })}
              </p>
              {note && (
                <Notice variant="warning" className="mt-2">
                  {note}
                </Notice>
              )}
            </div>

            <div>
              <h3 className={sectionTitle}>Detalhes da tela</h3>
              <dl className="space-y-2 text-body-sm">
                {details.map(({ icon: Icon, label, value, warn }) => (
                  <div key={label} className="flex items-center gap-3">
                    <Icon
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-action-text"
                    />
                    <dt className="text-foreground-secondary">{label}</dt>
                    <dd className="ml-auto flex items-center gap-1 font-semibold">
                      {warn && (
                        <TriangleAlert
                          aria-label="Erro de configuração"
                          className="h-4 w-4 text-status-error"
                        />
                      )}
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className={ui.hint}>
                Informado automaticamente pela máquina ligada à tela.
              </p>
              {/* Um bloco de aviso (role="status") com uma linha por item
                  atribuído com orientação diferente da tela e a dica uma
                  vez só no fim. Atualiza sozinho quando a tela gira (o estado
                  chega pelo WebSocket). */}
              {warnings.length > 0 && (
                <Notice variant="warning" className="mt-2">
                  {warnings.map((warning) => (
                    <p key={warning}>{warning}</p>
                  ))}
                  <p className="mt-1 text-caption text-foreground-soft">
                    Gire a tela na máquina ou escolha outro conteúdo.
                  </p>
                </Notice>
              )}
            </div>

            {/* Ações: grade de colunas iguais (também no celular). Sem o
                botão de alternar (só existe com experiência E imagem), os
                outros dois dividem a linha em 2 colunas, sem buraco. */}
            <div className={`mt-auto grid gap-2 ${canToggle ? "grid-cols-3" : "grid-cols-2"}`}>
              {canToggle && (
                <button
                  type="button"
                  onClick={() => onUpdate({ displayImg: !client.displayImg })}
                  disabled={busy}
                  aria-label={toggleLabel}
                  title={toggleLabel}
                  className={ui.tileSecondary}
                >
                  <Repeat aria-hidden="true" className={tileIcon} />
                  <span className={ui.tileLabel}>
                    {client.displayImg ? "Exibir experiência" : "Exibir imagem"}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={onFocus}
                disabled={busy || client.status === "off" || focusActive}
                aria-label="Modo foco nesta tela"
                title="Modo foco nesta tela"
                className={ui.tileSecondary}
              >
                <Focus aria-hidden="true" className={tileIcon} />
                <span className={ui.tileLabel}>Modo foco</span>
              </button>
              <a
                href={`${CLIENT_APP_URL}/?client=${client.id}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Abrir tela (abre em nova aba)"
                title="Abrir tela (abre em nova aba)"
                className={ui.tileSecondary}
              >
                <ExternalLink aria-hidden="true" className={tileIcon} />
                <span className={ui.tileLabel}>Abrir tela</span>
              </a>
            </div>

            {canManage && (
              <div className="border-t border-border pt-3">
                <h3 className={sectionTitle}>Gerenciar tela</h3>
                <div className="grid grid-cols-3 gap-2">
                  {/* "Copiado" aparece no próprio botão (a coluna não muda de
                      largura); o leitor de tela ouve o aviso logo abaixo. */}
                  <button
                    type="button"
                    onClick={() => copy(playerUrl(client.id))}
                    aria-label="Copiar endereço do player"
                    title="Copiar endereço do player"
                    className={ui.tileSecondary}
                  >
                    {copyState === "copied" ? (
                      <Check aria-hidden="true" className={tileIcon} />
                    ) : (
                      <Copy aria-hidden="true" className={tileIcon} />
                    )}
                    <span className={ui.tileLabel}>
                      {copyState === "copied" ? "Copiado" : "Copiar endereço"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRenaming(true)}
                    aria-label="Renomear tela"
                    title="Renomear tela"
                    className={ui.tileSecondary}
                  >
                    <Pencil aria-hidden="true" className={tileIcon} />
                    <span className={ui.tileLabel}>Renomear</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRemoveError("");
                      setRemoving(true);
                    }}
                    aria-label="Remover tela"
                    title="Remover tela"
                    className={ui.tileDanger}
                  >
                    <Trash2 aria-hidden="true" className={tileIcon} />
                    <span className={ui.tileLabel}>Remover</span>
                  </button>
                </div>
                {/* O navegador bloqueou a cópia: mostra o endereço selecionado. */}
                {copyState === "failed" && (
                  <div className="mt-3">
                    <PlayerAddress clientId={client.id} selectOnMount />
                  </div>
                )}
                <p role="status" className="sr-only">
                  {copyState === "copied" ? "Endereço copiado." : ""}
                </p>
              </div>
            )}
          </section>

          {/* Direita: escolha do conteúdo. No computador o X (canto superior
              direito do modal) fica em cima desta coluna: md:pt-16 (64 px)
              começa o conteúdo abaixo dele (o X vai até 56 px), então os
              cabeçalhos usam a largura toda e o "Remover …" alinha com a
              borda direita dos cards. No celular esta coluna fica embaixo da
              esquerda, longe do X. */}
          <section className="scroll-thin flex-none p-5 md:min-h-0 md:flex-1 md:overflow-y-auto md:pt-16">
            {pending && (
              <Notice variant="warning" className="mb-4">
                <p>
                  {pending.item.title} é em{" "}
                  {orientationLabel[pending.item.orientation].toLowerCase()} e a
                  tela está em{" "}
                  {client.reportedOrientation
                    ? orientationLabel[client.reportedOrientation].toLowerCase()
                    : "outra orientação"}
                  . O conteúdo pode aparecer cortado ou com bordas.
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdate(pending.update);
                      setPending(null);
                    }}
                    className={ui.buttonPrimary}
                  >
                    Aplicar assim mesmo
                  </button>
                  <button
                    type="button"
                    onClick={() => setPending(null)}
                    className={ui.buttonSecondary}
                  >
                    Cancelar
                  </button>
                </div>
              </Notice>
            )}

            <div className={sectionHeader}>
              <h3 className={`${sectionTitle} mb-0`}>Escolher experiência</h3>
              {currentExperience && (
                <button
                  type="button"
                  onClick={() => onUpdate({ experienceId: null })}
                  disabled={busy}
                  className={ui.buttonGhostSmall}
                >
                  Remover experiência
                </button>
              )}
            </div>
            {renderOptions(
              experiences.filter((e) => e.active),
              client.currentExperienceId,
              Clapperboard,
              (id) => ({ experienceId: id }),
            )}

            <div className={`${sectionHeader} mt-6`}>
              <h3 className={`${sectionTitle} mb-0`}>Escolher imagem</h3>
              {currentImage && (
                <button
                  type="button"
                  onClick={() => onUpdate({ imgId: null })}
                  disabled={busy}
                  className={ui.buttonGhostSmall}
                >
                  Remover imagem
                </button>
              )}
            </div>
            {renderOptions(
              images.filter((i) => i.active),
              client.imgId,
              ImageIcon,
              (id) => ({ imgId: id }),
            )}
            <p className={`${ui.hint} mt-4`}>
              Sem experiência nem imagem, a tela exibe o stand-by.
            </p>
          </section>
        </div>
      </dialog>

      {renaming && (
        <ClientFormModal client={client} onClose={() => setRenaming(false)} />
      )}

      {removing && (
        <ConfirmModal
          title={`Remover ${client.name}?`}
          confirmLabel="Remover tela"
          busyLabel="Removendo..."
          busy={removeBusy}
          error={removeError}
          onConfirm={remove}
          onClose={() => setRemoving(false)}
        >
          A tela sai da planta e da lista. A máquina que estiver mostrando esta
          tela passa a exibir “Tela não cadastrada”. Isso não pode ser desfeito.
        </ConfirmModal>
      )}
    </>
  );
}