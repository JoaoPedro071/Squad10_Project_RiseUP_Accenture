import { AccentureLogo } from "@/components/BrandMark";
import LoginForm from "@/components/LoginForm";
import { ui } from "@/lib/ui";

type LoginPageProps = {
  searchParams: Promise<{ next?: string }>;
};

// Só aceita voltar para uma página deste site (evita redirecionar para fora).
function safeNext(next?: string): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;
  return (
    <section className={`${ui.card} mx-auto mt-10 w-full max-w-sm p-8`}>
      {/* Logo completo com espaço livre: nada encostado nele (mb-10 até o título). */}
      <AccentureLogo height={32} className="mb-10" />
      <h1 className={ui.pageTitle}>Entrar</h1>
      <p className="mt-1 mb-6 text-body-sm text-foreground-secondary">
        Use o e-mail e a senha cadastrados pela coordenação.
      </p>
      <LoginForm next={safeNext(next)} />
    </section>
  );
}