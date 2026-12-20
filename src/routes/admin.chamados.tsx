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
import { TICKET_STATUS, TICKET_STATUS_LABEL, type TicketStatus } from "@/lib/labels";

type Ticket = Database["public"]["Tables"]["tickets"]["Row"];
const isStatus = (v: string): v is TicketStatus => (TICKET_STATUS as readonly string[]).includes(v);

export const Route = createFileRoute("/admin/chamados")({
  validateSearch: (s: Record<string, unknown>): { situacao?: string } => {
    const st = s["situacao"];
    return typeof st === "string" && st ? { situacao: st } : {};
  },
  component: () => (
    <RequireRole roles={["admin", "suporte"]}>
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
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [status, setStatus] = useState<TicketStatus>("aberto");
  const [response, setResponse] = useState("");
  const [notes, setNotes] = useState("");
  const st = search.situacao && isStatus(search.situacao) ? search.situacao : null;

  const list = useQuery({
    queryKey: ["admin", "tickets", st, limit],
    queryFn: async () => {
      let q = supabase.from("tickets").select("*").order("created_at", { ascending: false }).order("id").limit(limit);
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
      const answered = response.trim() !== "" && response.trim() !== selected.response;
      const { error } = await supabase
        .from("tickets")
        .update({
          status: answered && status === selected.status && status !== "encerrado" ? "respondido" : status,
          response: response.trim(),
          internal_notes: notes,
          ...(answered ? { responded_at: new Date().toISOString() } : {}),
        })
        .eq("id", selected.id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Chamado atualizado."); setSelected(null); void done(); },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("tickets").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Chamado excluído."); setSelected(null); void done(); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <>
      <PageTitle title="Chamados" text="Atendimentos abertos pelo site. A resposta aparece para o cliente na consulta por protocolo." />
      <div className="mb-4 max-w-xs">
        <Select
          value={st ?? "todos"}
          onValueChange={(v) => navigate({ to: ".", search: v === "todos" ? {} : { situacao: v } })}
        >
          <SelectTrigger aria-label="Situação" className="w-full bg-card"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todas as situações</SelectItem>
            {TICKET_STATUS.map((k) => <SelectItem key={k} value={k}>{TICKET_STATUS_LABEL[k]}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      {list.isError && <p role="alert" className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive">Não foi possível carregar os chamados.</p>}
      {list.data?.length === 0 && <p className="rounded-2xl bg-card p-8 text-center text-sm text-muted-foreground">Nenhum chamado encontrado.</p>}
      <ul className="grid gap-3">
        {(list.data ?? []).map((t) => (
          <li key={t.id}>
            <button
              type="button"
              onClick={() => { setSelected(t); setStatus(t.status); setResponse(t.response); setNotes(t.internal_notes); }}
              className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-card p-4 text-left shadow-soft transition-transform hover:-translate-y-0.5"
            >
              <span className="min-w-0">
                <span className="block truncate font-bold">{t.name} · {t.category}</span>
                <span className="block truncate text-sm text-muted-foreground">{t.protocol} · {formatDateTime(t.created_at)}</span>
              </span>
              <Badge variant={t.status === "aberto" ? "default" : "secondary"}>{TICKET_STATUS_LABEL[t.status]}</Badge>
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
                <DialogTitle>{selected.category} · {selected.protocol}</DialogTitle>
                <DialogDescription>Aberto em {formatDateTime(selected.created_at)}</DialogDescription>
              </DialogHeader>
              <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                <div><dt className="text-muted-foreground">Nome</dt><dd className="font-medium">{selected.name}</dd></div>
                <div><dt className="text-muted-foreground">Telefone</dt><dd className="font-medium">{selected.phone}</dd></div>
                <div className="sm:col-span-2"><dt className="text-muted-foreground">E-mail</dt><dd className="break-all font-medium">{selected.email}</dd></div>
                <div className="sm:col-span-2"><dt className="text-muted-foreground">Descrição</dt><dd className="whitespace-pre-line font-medium">{selected.description}</dd></div>
              </dl>
              <div className="grid gap-1.5">
                <Label htmlFor="t-status">Situação</Label>
                <Select value={status} onValueChange={(v) => isStatus(v) && setStatus(v)}>
                  <SelectTrigger id="t-status" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TICKET_STATUS.map((k) => <SelectItem key={k} value={k}>{TICKET_STATUS_LABEL[k]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="t-response">Resposta ao cliente</Label>
                <Textarea id="t-response" rows={4} value={response} onChange={(e) => setResponse(e.target.value)} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="t-notes">Anotações internas</Label>
                <Textarea id="t-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <Button asChild variant="outline">
                    <a href={whatsappLink(`55${selected.phone}`, `Olá, ${selected.name.split(" ")[0] ?? ""}! Aqui é da A-NET Telecom, sobre o seu chamado ${selected.protocol}.`)} target="_blank" rel="noopener noreferrer">
                      Chamar no WhatsApp
                    </a>
                  </Button>
                  {roles.includes("admin") && <ConfirmDelete label="este chamado" onConfirm={() => remove.mutate(selected.id)} />}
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
