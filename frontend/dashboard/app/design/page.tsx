import type { ReactNode } from "react";
import { Check, Pencil, Trash2, X } from "lucide-react";
import BrandMark, { AccentureLogo } from "@/components/BrandMark";
import CreateAction from "@/components/CreateAction";
import FieldError from "@/components/FieldError";
import Notice from "@/components/Notice";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import StatusLegend from "@/components/StatusLegend";
import { statusOrder } from "@/lib/status";
import { orientationLabel } from "@/lib/orientation";
import { inputClass, ui } from "@/lib/ui";
import { requireUser } from "@/services/session";
import DesignSearch from "./DesignSearch";
import { colorGroups, typeScale } from "./tokens";

export const dynamic = "force-dynamic";

// Referência do design system (só para quem está logado; fora do menu,
// acesso por /design). As amostras seguem o tema escolhido no menu; os
// valores dos dois temas aparecem escritos em cada cor. Mostra os componentes REAIS do dashboard: o que muda
// neles aparece aqui automaticamente. Só os valores das cores ficam em
// ./tokens.ts (atualize junto com app/globals.css).

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <h2 id={id} className={ui.sectionTitle}>
        {title}
      </h2>
      {children}
    </section>
  );
}

// Amostra pequena com o nome da variante embaixo.
function Specimen({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2">
      {children}
      <code className="text-caption text-foreground-secondary">{label}</code>
    </div>
  );
}

export default async function DesignPage() {
  await requireUser();

  return (
    <div className="flex flex-col gap-12 pb-12">
      <PageHeader
        title="Design system"
        subtitle="Tokens e componentes do Experience Manager (marca Accenture). Para comparar os temas, troque Sistema/Claro/Escuro no menu."
      />

      <Section id="design-colors" title="Cores">
        {colorGroups.map((group) => (
          <div key={group.title} className="flex flex-col gap-3">
            <div>
              <h3 className="text-body font-semibold">{group.title}</h3>
              <p className="text-body-sm text-foreground-secondary">{group.description}</p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {group.tokens.map((color) => (
                <li key={color.token} className={`${ui.card} flex flex-col gap-2 p-3`}>
                  <span
                    aria-hidden="true"
                    className={`h-12 w-full rounded-md border border-border ${color.swatch}`}
                  />
                  <code className="text-body-sm font-semibold break-all">{color.token}</code>
                  {color.light ? (
                    <dl className="grid grid-cols-[auto_1fr] gap-x-2 text-caption text-foreground-soft">
                      <dt>Escuro</dt>
                      <dd>
                        {color.hex}
                        {color.ref && <> · {color.ref}</>}
                      </dd>
                      <dt>Claro</dt>
                      <dd>
                        {color.light}
                        {color.lightRef && <> · {color.lightRef}</>}
                      </dd>
                    </dl>
                  ) : (
                    <span className="text-caption text-foreground-soft">{color.hex}</span>
                  )}
                  {color.use && (
                    <span className="text-caption text-foreground-secondary">{color.use}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Section>

      <Section id="design-type" title="Tipografia">
        <p className="text-body-sm text-foreground-secondary">
          Graphik, escala de razão ~1,6. Títulos em Semibold (600), corpo em Regular (400),
          abaixo de 12 px em Medium (500).
        </p>
        <ul className={`${ui.card} flex flex-col divide-y divide-border p-0`}>
          {typeScale.map((level) => (
            <li
              key={level.name}
              className="flex flex-col gap-1 p-4 md:flex-row md:items-baseline md:gap-6"
            >
              <span className="flex shrink-0 flex-col md:w-56">
                <code className="text-body-sm font-semibold">{level.name}</code>
                <span className="text-caption text-foreground-secondary">
                  {level.size} · {level.weight}
                </span>
              </span>
              <span className={`min-w-0 break-words ${level.className}`}>
                {level.use}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="design-buttons" title="Botões">
        <div className={`${ui.card} flex flex-wrap items-end gap-6`}>
          <Specimen label="ui.buttonPrimary">
            <button type="button" className={ui.buttonPrimary}>
              <Check aria-hidden="true" className="h-4 w-4" />
              Salvar
            </button>
          </Specimen>
          <Specimen label="ui.buttonSecondary">
            <button type="button" className={ui.buttonSecondary}>
              <Pencil aria-hidden="true" className="h-4 w-4" />
              Editar
            </button>
          </Specimen>
          <Specimen label="ui.buttonGhost">
            <button type="button" className={ui.buttonGhost}>
              <X aria-hidden="true" className="h-4 w-4" />
              Cancelar
            </button>
          </Specimen>
          <Specimen label="ui.buttonGhostCompact">
            <button type="button" className={ui.buttonGhostCompact}>
              <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
              Editar
            </button>
          </Specimen>
          <Specimen label="CreateAction (ui.buttonCreate)">
            <CreateAction label="Nova experiência" href="#design-buttons" />
          </Specimen>
          <Specimen label="ui.buttonDanger">
            <button type="button" className={ui.buttonDanger}>
              <Trash2 aria-hidden="true" className="h-4 w-4" />
              Remover
            </button>
          </Specimen>
          <Specimen label="desabilitado (disabled)">
            <div className="flex gap-2">
              <button type="button" disabled className={ui.buttonPrimary}>
                Salvar
              </button>
              <button type="button" disabled className={ui.buttonSecondary}>
                Editar
              </button>
            </div>
          </Specimen>
        </div>
      </Section>

      <Section id="design-fields" title="Campos">
        <div className={`${ui.card} grid gap-6 md:grid-cols-2`}>
          <div>
            {/* O SearchField tem o próprio rótulo (só para leitor de tela). */}
            <span aria-hidden="true" className={ui.label}>
              Busca (SearchField)
            </span>
            <DesignSearch />
          </div>
          <div>
            <label htmlFor="design-input" className={ui.label}>
              Título (inputClass)
            </label>
            <input
              id="design-input"
              type="text"
              placeholder="Ex.: Tour pelo Innovation Center"
              aria-describedby="design-input-hint"
              className={inputClass()}
            />
            <p id="design-input-hint" className={ui.hint}>
              Dica abaixo do campo (ui.hint).
            </p>
          </div>
          <div>
            <label htmlFor="design-select" className={ui.label}>
              Orientação (select)
            </label>
            <select id="design-select" defaultValue="any" className={inputClass()}>
              <option value="any">{orientationLabel.any}</option>
              <option value="landscape">{orientationLabel.landscape}</option>
              <option value="portrait">{orientationLabel.portrait}</option>
            </select>
          </div>
          <div>
            <label htmlFor="design-error" className={ui.label}>
              Endereço (com erro)
            </label>
            <input
              id="design-error"
              type="text"
              defaultValue="exemplo sem https"
              aria-invalid
              aria-describedby="design-error-message"
              className={inputClass(true)}
            />
            <FieldError id="design-error-message" message="Informe um endereço que comece com https://." />
          </div>
        </div>
      </Section>

      <Section id="design-status" title="Estados das telas">
        <div className={`${ui.card} flex flex-col gap-4`}>
          <Specimen label="StatusLegend (bolinha + rótulo)">
            <StatusLegend />
          </Specimen>
          <Specimen label="StatusBadge (md e sm)">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap gap-2">
                {statusOrder.map((status) => (
                  <StatusBadge key={status} status={status} />
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {statusOrder.map((status) => (
                  <StatusBadge key={status} status={status} size="sm" />
                ))}
              </div>
            </div>
          </Specimen>
        </div>
      </Section>

      <Section id="design-notices" title="Avisos">
        <div className="flex flex-col gap-3">
          <Notice variant="info">Info: a tela exibirá o conteúdo ao sair do Modo foco.</Notice>
          <Notice variant="success">Sucesso: alterações salvas.</Notice>
          <Notice variant="warning">Atenção: a imagem está em retrato e a tela, em paisagem.</Notice>
          <Notice variant="error">Erro: não foi possível salvar. Tente novamente.</Notice>
        </div>
      </Section>

      <Section id="design-brand" title="Símbolo e logo">
        <p className="text-body-sm text-foreground-secondary">
          Arquivos oficiais em public/brand, sem alterar desenho, cor ou opacidade. Logo branco
          no tema escuro e preto no claro; o símbolo &gt; é roxo nos dois.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className={`${ui.card} flex flex-col items-start gap-4`}>
            {/* Sem caixa em volta, como no cabeçalho. */}
            <div className="flex flex-wrap items-center gap-6">
              <BrandMark />
              <BrandMark showName={false} />
            </div>
            <span className="text-caption text-foreground-secondary">
              Símbolo &gt; + título (BrandMark): cabeçalho e menu, sem caixa, com espaço livre.
              Em telas estreitas, só o símbolo (showName=false ou nameClassName).
            </span>
          </div>
          <div className={`${ui.card} flex flex-col items-start gap-4`}>
            <div className="px-6 py-4">
              <AccentureLogo height={32} />
            </div>
            <span className="text-caption text-foreground-secondary">
              Logo completo (AccentureLogo): tela de login.
            </span>
          </div>
        </div>
      </Section>
    </div>
  );
}
