import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDelete, errorMessage, PageTitle, RequireRole, useAdmin } from "@/components/admin/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { inviteStaff } from "@/lib/admin.functions";
import { formatDateTime } from "@/lib/format";
import { ROLE_DESCRIPTION, ROLE_LABEL, ROLES, type Role } from "@/lib/labels";

export const Route = createFileRoute("/admin/usuarios")({
  component: () => (
    <RequireRole roles={["admin"]}>
      <Page />
    </RequireRole>
  ),
});

const ACTIONS: Record<string, string> = { INSERT: "criou", UPDATE: "alterou", DELETE: "excluiu" };
const ENTITIES: Record<string, string> = {
  plans: "plano", plan_categories: "categoria", banners: "banner", instagram_posts: "publicação", site_settings: "configuração",
  requests: "solicitação", tickets: "chamado", user_roles: "acesso", invitations: "convite", notices: "comunicado",
};
const isRole = (v: string): v is Role => (ROLES as readonly string[]).includes(v);

function Page() {
  const { userId } = useAdmin();
  const qc = useQueryClient();
  const invite = useServerFn(inviteStaff);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("comercial");
  const data = useQuery({
    queryKey: ["admin", "users"],
    queryFn: async () => {
      const [r, i, l] = await Promise.all([
        supabase.from("user_roles").select("*").order("created_at"),
        supabase.from("invitations").select("*").is("used_at", null).order("created_at", { ascending: false }),
        supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(40),
      ]);
      if (r.error) throw r.error;
      if (i.error) throw i.error;
      if (l.error) throw l.error;
      return { roles: r.data, invites: i.data, logs: l.data };
    },
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin"] });
  const send = useMutation({
    mutationFn: () => invite({ data: { email, role } }),
    onSuccess: (r) => {
      if (!r.ok) return void toast.error(r.error);
      if (r.emailSent) toast.success(r.note);
      else toast.info(r.note, { duration: 12000 });
      setEmail("");
      void refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const remove = async (table: "user_roles" | "invitations", id: string) => {
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) return void toast.error("Não foi possível remover.");
    toast.success("Removido.");
    await refresh();
  };
  const emails = new Map((data.data?.roles ?? []).map((r) => [r.user_id, r.email ?? ""]));

  return (
    <>
      <PageTitle title="Usuários" text="Quem acessa o painel e o que cada função pode fazer." />
      {data.isError && <p role="alert" className="mb-4 rounded-xl bg-destructive/10 p-4 text-sm text-destructive">Não foi possível carregar os usuários.</p>}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl bg-card p-5 shadow-soft">
          <h2 className="text-lg font-bold">Convidar pessoa da equipe</h2>
          <form className="mt-4 grid gap-4" onSubmit={(e) => { e.preventDefault(); send.mutate(); }}>
            <div className="grid gap-1.5">
              <Label htmlFor="inv-email">E-mail</Label>
              <Input id="inv-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="inv-role">Função</Label>
              <Select value={role} onValueChange={(v) => isRole(v) && setRole(v)}>
                <SelectTrigger id="inv-role" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => <SelectItem key={r} value={r}>{ROLE_LABEL[r]}</SelectItem>)}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">{ROLE_DESCRIPTION[role]}</p>
            </div>
            <Button type="submit" disabled={send.isPending} className="justify-self-start">
              {send.isPending && <Loader2 className="animate-spin" />} Enviar convite
            </Button>
          </form>
          {(data.data?.invites.length ?? 0) > 0 && (
            <>
              <h3 className="mt-6 text-sm font-bold">Convites pendentes</h3>
              <ul className="mt-2 divide-y">
                {(data.data?.invites ?? []).map((i) => (
                  <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-2">
                    <span className="truncate text-sm">{i.email} · {ROLE_LABEL[i.role]}</span>
                    <ConfirmDelete label={`o convite de ${i.email}`} onConfirm={() => void remove("invitations", i.id)} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="rounded-2xl bg-card p-5 shadow-soft">
          <h2 className="text-lg font-bold">Pessoas com acesso</h2>
          <ul className="mt-2 divide-y">
            {(data.data?.roles ?? []).map((r) => (
              <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-3">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{r.email || "Conta sem e-mail registrado"}</span>
                  <Badge variant="secondary">{ROLE_LABEL[r.role]}</Badge>
                </span>
                {r.user_id === userId && r.role === "admin" ? (
                  <span className="text-xs text-muted-foreground">Você</span>
                ) : (
                  <ConfirmDelete label={`o acesso de ${r.email || "esta conta"}`} onConfirm={() => void remove("user_roles", r.id)} />
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-6 rounded-2xl bg-card p-5 shadow-soft">
        <h2 className="text-lg font-bold">Registro de operações</h2>
        <p className="text-sm text-muted-foreground">Últimas alterações feitas no painel.</p>
        {data.data?.logs.length === 0 && <p className="mt-4 text-sm text-muted-foreground">Nenhuma operação registrada ainda.</p>}
        <ul className="mt-3 divide-y text-sm">
          {(data.data?.logs ?? []).map((l) => (
            <li key={l.id} className="grid gap-0.5 py-2.5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
              <span className="text-muted-foreground">{formatDateTime(l.created_at)}</span>
              <span className="break-words">
                {(l.user_id && emails.get(l.user_id)) || "Equipe"} {ACTIONS[l.action] ?? l.action} {ENTITIES[l.entity] ?? l.entity}
                {l.summary ? `: ${l.summary}` : ""}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
