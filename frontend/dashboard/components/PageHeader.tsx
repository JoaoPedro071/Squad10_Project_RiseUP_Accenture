// Título padrão das páginas: h1 e subtítulo opcional. O botão de criar fica
// na linha de ferramentas da lista (ListToolbar), ao lado da busca.
type PageHeaderProps = {
  title: string;
  subtitle?: string;
};

export default function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <div className="mb-6 min-w-0">
      <h1 className="text-3xl font-bold">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
    </div>
  );
}
