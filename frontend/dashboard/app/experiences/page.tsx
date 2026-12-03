import Link from "next/link";
import CreateAction from "@/components/CreateAction";
import ExperienceList from "@/components/ExperienceList";
import PageHeader from "@/components/PageHeader";
import { fetchExperiences, fetchState } from "@/services/api";
import { canManage } from "@/lib/permissions";
import { currentUser, withSession } from "@/services/session";

export const dynamic = "force-dynamic";

type ExperiencesPageProps = {
  searchParams: Promise<{ status?: string }>;
};

export default async function ExperiencesPage({
  searchParams,
}: ExperiencesPageProps) {
  const { status } = await searchParams;
  const showInactive = status === "inactive";
  const [experiences, state] = await withSession((cookie) =>
    Promise.all([fetchExperiences(cookie), fetchState(cookie)]),
  );
  const manage = canManage(await currentUser());

  const active = experiences.filter((e) => e.active);
  const inactive = experiences.filter((e) => !e.active);
  const shown = showInactive ? inactive : active;
  // Quantas telas têm cada experiência atribuída.
  const inUseCounts: Record<string, number> = {};
  for (const c of state.clients) {
    if (c.currentExperienceId) {
      inUseCounts[c.currentExperienceId] = (inUseCounts[c.currentExperienceId] ?? 0) + 1;
    }
  }

  const tabClass = (selected: boolean) =>
    `interactive inline-flex min-h-11 items-center rounded-md px-4 text-body-sm ${
      selected
        ? "bg-action/15 font-semibold text-action-text"
        : "text-foreground-secondary hover:bg-action/10 hover:text-foreground"
    }`;

  return (
    <section>
      <PageHeader
        title="Experiências"
        subtitle="Páginas web que podem ser exibidas nas telas."
      />
      <ExperienceList
        tabs={
          // Os números contam o total da aba, sem o filtro da busca.
          <nav aria-label="Filtrar experiências" className="flex gap-2">
            <Link
              href="/experiences"
              aria-current={showInactive ? undefined : "page"}
              className={tabClass(!showInactive)}
            >
              Ativas ({active.length})
            </Link>
            <Link
              href="/experiences?status=inactive"
              aria-current={showInactive ? "page" : undefined}
              className={tabClass(showInactive)}
            >
              Inativas ({inactive.length})
            </Link>
          </nav>
        }
        experiences={shown}
        inUseCounts={inUseCounts}
        canManage={manage}
        action={
          manage && <CreateAction label="Nova experiência" href="/experiences/new" />
        }
        emptyMessage={
          showInactive ? "Nenhuma experiência inativa." : "Nenhuma experiência ativa."
        }
      />
    </section>
  );
}