type Metric = {
  label: string;
  value: string;
  note: string;
};

type DemoContent = {
  category: string;
  title: string;
  description: string;
  status: string;
  highlight: string;
  metrics: Metric[];
};

const demos: Record<string, DemoContent> = {
  ciberseguranca: {
    category: "SECURITY OPERATIONS",
    title: "Centro de Cibersegurança",
    description:
      "Visão demonstrativa de eventos, alertas e proteção dos ambientes digitais.",
    status: "SISTEMAS PROTEGIDOS",
    highlight: "Monitoramento de ameaças em tempo real",
    metrics: [
      {
        label: "Eventos analisados",
        value: "24.8 mil",
        note: "nas últimas 24 horas",
      },
      {
        label: "Ameaças bloqueadas",
        value: "138",
        note: "ações automatizadas",
      },
      {
        label: "Disponibilidade",
        value: "99,9%",
        note: "serviços monitorados",
      },
    ],
  },

  ia: {
    category: "INTELIGÊNCIA ARTIFICIAL",
    title: "IA aplicada aos negócios",
    description:
      "Exemplos de como modelos de inteligência artificial podem apoiar decisões e operações.",
    status: "PLATAFORMA OPERACIONAL",
    highlight: "Dados transformados em decisões",
    metrics: [
      {
        label: "Modelos ativos",
        value: "18",
        note: "ambientes de demonstração",
      },
      {
        label: "Tarefas automatizadas",
        value: "72%",
        note: "do fluxo simulado",
      },
      {
        label: "Tempo economizado",
        value: "31%",
        note: "estimativa demonstrativa",
      },
    ],
  },

  logistica: {
    category: "LOGÍSTICA INTELIGENTE",
    title: "Operações e rotas",
    description:
      "Painel ilustrativo de fluxo logístico, planejamento de rotas e acompanhamento de entregas.",
    status: "OPERAÇÃO ESTÁVEL",
    highlight: "Acompanhamento integrado da operação",
    metrics: [
      {
        label: "Rotas monitoradas",
        value: "46",
        note: "rotas da simulação",
      },
      {
        label: "Entregas no prazo",
        value: "96,4%",
        note: "indicador ilustrativo",
      },
      {
        label: "Rotas otimizadas",
        value: "12",
        note: "na última atualização",
      },
    ],
  },

  quantica: {
    category: "COMPUTAÇÃO QUÂNTICA",
    title: "Laboratório de computação quântica",
    description:
      "Conteúdo demonstrativo sobre pesquisa, experimentos e aplicações potenciais da computação quântica.",
    status: "CONTEÚDO INFORMATIVO",
    highlight:
      "Explorando novas possibilidades de processamento",
    metrics: [
      {
        label: "Experimentos",
        value: "08",
        note: "no catálogo demonstrativo",
      },
      {
        label: "Linhas de pesquisa",
        value: "03",
        note: "áreas em destaque",
      },
      {
        label: "Próxima revisão",
        value: "Em breve",
        note: "agenda ilustrativa",
      },
    ],
  },
};

export default async function DemoPage({
  searchParams,
}: {
  searchParams: Promise<{
    tema?: string | string[];
  }>;
}) {
  const params = await searchParams;

  const themeParam = Array.isArray(params.tema)
    ? params.tema[0]
    : params.tema;

  const content = demos[themeParam ?? "ia"] ?? demos.ia;

  return (
    <main className="flex h-screen w-screen flex-col overflow-hidden bg-background p-6 text-foreground sm:p-10">
      <header className="flex items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-caption font-semibold tracking-[0.25em] text-action-text">
            RISEUP · INNOVATION CENTER
          </p>

          <p className="mt-1 text-caption text-foreground-secondary">
            EXPERIÊNCIA DIGITAL
          </p>
        </div>

        <span className="rounded-full border border-action-text/40 bg-action/10 px-3 py-1.5 text-micro tracking-wider text-action-text sm:text-caption">
          DEMONSTRAÇÃO
        </span>
      </header>

      <section className="flex flex-1 flex-col justify-center py-7">
        <p className="mb-3 text-caption font-semibold tracking-[0.25em] text-action-text sm:text-body-sm">
          {content.category}
        </p>

        <h1 className="max-w-4xl text-title sm:text-display">
          {content.title}
        </h1>

        <p className="mt-4 max-w-2xl text-body-sm text-foreground-soft sm:text-body">
          {content.description}
        </p>

        <div className="mt-8 rounded-2xl border border-action-text/20 bg-action/10 p-5 sm:mt-10 sm:p-7">
          <p className="text-caption font-semibold tracking-wider text-action-text">
            {content.status}
          </p>

          <p className="mt-2 text-subtitle">
            {content.highlight}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {content.metrics.map((metric) => (
            <article
              key={metric.label}
              className="rounded-2xl border border-border bg-surface-elevated p-4 sm:p-5"
            >
              <p className="text-caption text-foreground-secondary sm:text-body-sm">
                {metric.label}
              </p>

              <p className="mt-2 text-subtitle sm:text-title">
                {metric.value}
              </p>

              <p className="mt-1 text-caption text-foreground-secondary">
                {metric.note}
              </p>
            </article>
          ))}
        </div>
      </section>

      <footer className="flex items-center justify-between gap-3 border-t border-border pt-4 text-micro text-foreground-secondary sm:text-caption">
        <span>
          Ambiente de demonstração · Dados ilustrativos
        </span>

        <span>RISEUP</span>
      </footer>
    </main>
  );
}