import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDelete, errorMessage, PageTitle, RequireRole, useAdmin } from "@/components/admin/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { formatDateTime, whatsappLink } from "@/lib/format";
import { REQUEST_KIND, REQUEST_KIND_LABEL, REQUEST_STATUS, REQUEST_STATUS_LABEL, type RequestKind, type RequestStatus } from "@/lib/labels";

type Req = Database["public"]["Tables"]["requests"]["Row"];
const isKind = (v: string): v is RequestKind => (REQUEST_KIND as readonly string[]).includes(v);
const isStatus = (v: string): v is RequestStatus => (REQUEST_STATUS as readonly string[]).includes(v);

export const Route = createFileRoute("/admin/solicitacoes")({
  validateSearch: (s: Record<string, unknown>): { tipo?: string; situacao?: string } => {
    const t = s["tipo"];
    const st = s["situacao"];
    return {
      ...(typeof t === "string" && t ? { tipo: t } : {}),
      ...(typeof st === "string" && st ? { situacao: st } : {}),
    };
  },
  component: () => (
    <RequireRole roles={["admin", "comercial"]}>
      <Page />
    </RequireRole>
  ),
});

function Page() {
  const { roles } = useAdmin();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const qc = useQueryClient();
  const [limit, setLimit] = useState(50);
  const [selected, setSelected] = useState<Req | null>(null);
  const [status, setStatus] = useState<RequestStatus>("recebida");
  const [notes, setNotes] = useState("");
  const kind = search.tipo && isKind(search.tipo) ? search.tipo : null;
  const st = search.situacao && isStatus(search.situacao) ? search.situacao : null;

  const list = useQuery({
    queryKey: ["admin", "requests", kind, st, limit],
    queryFn: async () => {
      let q = supabase.from("requests").select("*").order("created_at", { ascending: false }).order("id").limit(limit);
      if (kind) q = q.eq("kind", kind);
      if (st) q = q.eq("status", st);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
  });
  const done = () => qc.invalidateQueries({ queryKey: ["admin"] });
  const save = useMutation({
    mutationFn: async () => {
      if (!selected) return;
      const { error } = await supabase.from("requests").update({ status, internal_notes: notes }).eq("id", selected.id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Solicitação atualizada."); setSelected(null); void done(); },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("requests").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Solicitação excluída."); setSelected(null); void done(); },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const setFilter = (key: "tipo" | "situacao", value: string) =>
    navigate({
      to: ".",
      search: (prev) => {
        const next = { ...prev };
        if (value === "todos") delete next[key];
        else next[key] = value;
        return next;
      },
    });

  return (
    <>
      <PageTitle title="Solicitações" text="Consultas de disponibilidade, contratações e orçamentos empresariais." />
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:max-w-xl">
        <Select value={kind ?? "todos"} onValueChange={(v) => setFilter("tipo", v)}>
          <SelectTrigger aria-label="Tipo" className="w-full bg-card"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os tipos</SelectItem>
            {REQUEST_KIND.map((k) => <SelectItem key={k} value={k}>{REQUEST_KIND_LABEL[k]}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={st ?? "todos"} onValueChange={(v) => setFilter("situacao", v)}>
          <SelectTrigger aria-label="Situação" className="w-full bg-card"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todas as situações</SelectItem>
            {REQUEST_STATUS.map((k) => <SelectItem key={k} value={k}>{REQUEST_STATUS_LABEL[k]}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {list.isError && <p role="alert" className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive">Não foi possível carregar as solicitações.</p>}
      {list.data?.length === 0 && <p className="rounded-2xl bg-card p-8 text-center text-sm text-muted-foreground">Nenhuma solicitação encontrada.</p>}
      <ul className="grid gap-3">
        {(list.data ?? []).map((r) => (
          <li key={r.id}>
            <button
              type="button"
              onClick={() => { setSelected(r); setStatus(r.status); setNotes(r.internal_notes); }}
              className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-card p-4 text-left shadow-soft transition-transform hover:-translate-y-0.5"
            >
              <span className="min-w-0">
                <span className="block truncate font-bold">{r.full_name}{r.company ? ` · ${r.company}` : ""}</span>
                <span className="block truncate text-sm text-muted-foreground">
                  {REQUEST_KIND_LABEL[r.kind]} · {r.protocol} · {formatDateTime(r.created_at)}
                </span>
              </span>
              <Badge variant={r.status === "recebida" ? "default" : "secondary"}>{REQUEST_STATUS_LABEL[r.status]}</Badge>
            </button>
          </li>
        ))}
      </ul>
      {list.data && list.data.length >= limit && (
        <Button variant="outline" className="mt-4" onClick={() => setLimit((l) => l + 50)}>Carregar mais</Button>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{REQUEST_KIND_LABEL[selected.kind]} · {selected.protocol}</DialogTitle>
                <DialogDescription>Recebida em {formatDateTime(selected.created_at)}</DialogDescription>
              </DialogHeader>
              <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                {([
                  ["Nome", selected.full_name], ["Empresa", selected.company], ["Telefone", selected.phone], ["E-mail", selected.email],
                  ["CPF", selected.cpf], ["Plano", selected.plan_name], ["CEP", selected.cep],
                  ["Endereço", [selected.street, selected.number, selected.complement].filter(Boolean).join(", ")],
                  ["Bairro", selected.neighborhood], ["Cidade", selected.city], ["Mensagem", selected.message],
                ] as const).filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} className={k === "Mensagem" ? "sm:col-span-2" : ""}>
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="break-words font-medium whitespace-pre-line">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="grid gap-1.5">
                <Label htmlFor="req-status">Situação</Label>
                <Select value={status} onValueChange={(v) => isStatus(v) && setStatus(v)}>
                  <SelectTrigger id="req-status" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {REQUEST_STATUS.map((k) => <SelectItem key={k} value={k}>{REQUEST_STATUS_LABEL[k]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="req-notes">Anotações internas</Label>
                <Textarea id="req-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <Button asChild variant="outline">
                    <a href={whatsappLink(`55${selected.phone}`, `Olá, ${selected.full_name.split(" ")[0] ?? ""}! Aqui é da A-NET Telecom, sobre a sua solicitação ${selected.protocol}.`)} target="_blank" rel="noopener noreferrer">
                      Chamar no WhatsApp
                    </a>
                  </Button>
                  {roles.includes("admin") && <ConfirmDelete label="esta solicitação" onConfirm={() => remove.mutate(selected.id)} />}
                </div>
                <Button onClick={() => save.mutate()} disabled={save.isPending}>Salvar</Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
