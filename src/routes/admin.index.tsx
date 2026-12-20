import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { PageTitle, useAdmin } from "@/components/admin/shared";
import { supabase } from "@/integrations/supabase/client";
import { REQUEST_STATUS, REQUEST_STATUS_LABEL } from "@/lib/labels";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

async function loadStats(sales: boolean, support: boolean, admin: boolean) {
  const n = async (q: PromiseLike<{ count: number | null; error: unknown }>) => {
    const { count, error } = await q;
    if (error) throw error;
    return count ?? 0;
  };
  const req = () => supabase.from("requests").select("id", { count: "exact", head: true });
  const [total, orders, coverage, business, open, plans, byStatus] = await Promise.all([
    sales ? n(req()) : 0,
    sales ? n(req().eq("kind", "contratacao")) : 0,
    sales ? n(req().eq("kind", "cobertura")) : 0,
    sales ? n(req().eq("kind", "empresarial")) : 0,
    support ? n(supabase.from("tickets").select("id", { count: "exact", head: true }).in("status", ["aberto", "em_atendimento"])) : 0,
    admin ? n(supabase.from("plans").select("id", { count: "exact", head: true }).eq("active", true)) : 0,
    sales ? Promise.all(REQUEST_STATUS.map(async (s) => ({ status: s, count: await n(req().eq("status", s)) }))) : [],
  ]);
  return { total, orders, coverage, business, open, plans, byStatus };
}

function Stat({ label, value, to }: { label: string; value: number | string; to?: "/admin/solicitacoes" | "/admin/chamados" | "/admin/planos" }) {
  const body = (
    <>
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold">{value}</p>
    </>
  );
  const cls = "block rounded-2xl bg-card p-5 shadow-soft";
  return to ? <Link to={to} className={`${cls} transition-transform hover:-translate-y-0.5`}>{body}</Link> : <div className={cls}>{body}</div>;
}

function Dashboard() {
  const { roles } = useAdmin();
  const admin = roles.includes("admin");
  const sales = admin || roles.includes("comercial");
  const support = admin || roles.includes("suporte");
  const stats = useQuery({ queryKey: ["admin", "stats", sales, support, admin], queryFn: () => loadStats(sales, support, admin) });

  if (stats.isError) return <p role="alert" className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive">Não foi possível carregar os indicadores.</p>;
  const s = stats.data;
  const v = (x: number | undefined) => (s ? (x ?? 0) : "…");
  const max = Math.max(1, ...(s?.byStatus ?? []).map((b) => b.count));
  return (
    <>
      <PageTitle title="Painel" text="Resumo do que chegou pelo site." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {sales && <Stat label="Solicitações recebidas" value={v(s?.total)} to="/admin/solicitacoes" />}
        {sales && <Stat label="Contratações" value={v(s?.orders)} to="/admin/solicitacoes" />}
        {sales && <Stat label="Consultas de cobertura" value={v(s?.coverage)} to="/admin/solicitacoes" />}
        {sales && <Stat label="Orçamentos empresariais" value={v(s?.business)} to="/admin/solicitacoes" />}
        {support && <Stat label="Chamados em aberto" value={v(s?.open)} to="/admin/chamados" />}
        {admin && <Stat label="Planos ativos" value={v(s?.plans)} to="/admin/planos" />}
      </div>
      {sales && (
        <section className="mt-6 rounded-2xl bg-card p-5 shadow-soft">
          <h2 className="text-lg font-bold">Indicadores comerciais</h2>
          <p className="text-sm text-muted-foreground">Solicitações por situação.</p>
          <ul className="mt-5 grid gap-3">
            {(s?.byStatus ?? []).map((b) => (
              <li key={b.status} className="grid grid-cols-[9rem_minmax(0,1fr)_2rem] items-center gap-3 text-sm">
                <span>{REQUEST_STATUS_LABEL[b.status]}</span>
                <span className="h-2.5 rounded-full bg-muted">
                  <span className="block h-full rounded-full bg-primary" style={{ width: `${(b.count / max) * 100}%` }} />
                </span>
                <span className="text-right font-semibold">{b.count}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="mt-6 rounded-2xl border border-dashed bg-card p-5">
        <h2 className="font-bold">Clientes cadastrados</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Este indicador depende da integração com o sistema de gestão de assinantes, que ainda não está configurada.
        </p>
      </section>
    </>
  );
}
