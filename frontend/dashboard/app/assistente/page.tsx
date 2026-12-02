import AssistantChat from "@/components/AssistantChat";
import PageHeader from "@/components/PageHeader";
import { assistantStatus } from "@/services/api";
import { withSession } from "@/services/session";

export default async function AssistantPage() {
  const { enabled } = await withSession(assistantStatus);
  return (
    <section className="mx-auto max-w-3xl">
      <PageHeader title="Assistente" subtitle="Peça uma alteração e confira a proposta antes de aplicá-la às telas." />
      {enabled ? <AssistantChat /> : <p role="status">O assistente está desativado. Solicite a configuração da chave Gemini no servidor.</p>}
    </section>
  );
}
