import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { ExternalLink, Loader2, ShieldAlert } from "lucide-react";

import { AdminContext } from "@/components/admin/shared";
import { Logo } from "@/components/site/bits";
import { AccountControls, SignInButtons } from "@/integrations/auth/auth-controls";
import { lovable } from "@/integrations/lovable-client";
import { supabase } from "@/integrations/supabase/client";
import type { Role } from "@/lib/labels";

export const Route = createFileRoute("/admin")({
  validateSearch: (s: Record<string, unknown>): { error?: string; error_description?: string } => {
    const e = s["error"];
    const d = s["error_description"];
    return {
      ...(typeof e === "string" ? { error: e } : {}),
      ...(typeof d === "string" ? { error_description: d } : {}),
    };
  },
  head: () => ({
    meta: [{ title: "Painel administrativo | A-NET Telecom" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminLayout,
});

const NAV: { to: "/admin" | "/admin/solicitacoes" | "/admin/chamados" | "/admin/planos" | "/admin/conteudo" | "/admin/configuracoes" | "/admin/usuarios"; label: string; roles: Role[] }[] = [
  { to: "/admin", label: "Painel", roles: ["admin", "comercial", "suporte"] },
  { to: "/admin/solicitacoes", label: "Solicitações", roles: ["admin", "comercial"] },
  { to: "/admin/chamados", label: "Chamados", roles: ["admin", "suporte"] },
  { to: "/admin/planos", label: "Planos", roles: ["admin"] },
  { to: "/admin/conteudo", label: "Banners e conteúdo", roles: ["admin"] },
  { to: "/admin/configuracoes", label: "Configurações", roles: ["admin"] },
  { to: "/admin/usuarios", label: "Usuários", roles: ["admin"] },
];

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-card p-8 text-center shadow-soft">
        <Logo className="mx-auto h-10" />
        {children}
        <Link to="/" className="mt-6 inline-block text-sm font-semibold text-primary hover:underline">Voltar ao site</Link>
      </div>
    </div>
  );
}

function AdminLayout() {
  const search = Route.useSearch();
  const { data: session, isPending } = lovable.auth.useSession();
  const userId = session?.user.id ?? "";
  const roles = useQuery({
    queryKey: ["admin", "roles", userId],
    enabled: !!userId,
    queryFn: async (): Promise<Role[]> => {
      const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", userId);
      if (error) throw error;
      return data.map((r) => r.role);
    },
  });

  if (!session) {
    return (
      <Centered>
        <h1 className="mt-6 text-2xl font-bold">Painel administrativo</h1>
        {isPending ? (
          <Loader2 className="mx-auto mt-6 size-6 animate-spin text-primary" />
        ) : (
          <>
            <p className="mt-2 text-sm text-muted-foreground">Acesso exclusivo da equipe A-NET Telecom.</p>
            {search.error && (
              <p role="alert" className="mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
                O acesso não foi concluído. {search.error_description ?? "Tente entrar novamente."}
              </p>
            )}
            <SignInButtons locale="pt-BR" callbackURL="/admin" errorCallbackURL="/admin" showSignUp={false} className="mt-6 flex flex-col items-center gap-2" />
          </>
        )}
      </Centered>
    );
  }

  if (roles.isPending) {
    return <div className="flex min-h-screen items-center justify-center"><Loader2 className="size-7 animate-spin text-primary" /></div>;
  }

  if (roles.isError || roles.data.length === 0) {
    return (
      <Centered>
        <ShieldAlert className="mx-auto mt-6 size-10 text-primary" />
        <h1 className="mt-3 text-xl font-bold">{roles.isError ? "Não foi possível verificar seu acesso" : "Sua conta ainda não tem acesso"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {roles.isError ? "Tente novamente em instantes." : "Peça a um administrador da A-NET Telecom para liberar o seu acesso ao painel."}
        </p>
        <AccountControls locale="pt-BR" className="mt-6 flex flex-col items-center gap-2" />
      </Centered>
    );
  }

  const items = NAV.filter((n) => n.roles.some((r) => roles.data.includes(r)));
  return (
    <AdminContext.Provider value={{ roles: roles.data, userId }}>
      <div className="min-h-screen bg-muted lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="bg-sidebar text-sidebar-foreground lg:min-h-screen">
          <div className="flex items-center justify-between gap-3 px-5 py-4">
            <span className="rounded-lg bg-background px-3 py-1.5"><Logo className="h-7" /></span>
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-sidebar-foreground/80 hover:text-sidebar-foreground lg:hidden">
              Ver site <ExternalLink className="size-3.5" />
            </Link>
          </div>
          <nav aria-label="Painel" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
            {items.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: n.to === "/admin" }}
                className="shrink-0 rounded-lg px-3 py-2 text-sm font-semibold text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent data-[status=active]:bg-sidebar-primary data-[status=active]:text-sidebar-primary-foreground"
              >
                {n.label}
              </Link>
            ))}
            <Link to="/" className="mt-4 hidden items-center gap-1.5 px-3 py-2 text-sm text-sidebar-foreground/70 hover:text-sidebar-foreground lg:inline-flex">
              Ver site <ExternalLink className="size-3.5" />
            </Link>
          </nav>
        </aside>
        <div className="min-w-0">
          <div className="flex justify-end border-b bg-background px-4 py-2.5 md:px-8">
            <AccountControls locale="pt-BR" />
          </div>
          <main className="p-4 md:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </AdminContext.Provider>
  );
}
