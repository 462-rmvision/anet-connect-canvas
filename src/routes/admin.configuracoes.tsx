import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { errorMessage, FieldInput, PageTitle, RequireRole, type DialogField } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { SETTING_DEFAULTS, type SettingKey } from "@/lib/site-data";

export const Route = createFileRoute("/admin/configuracoes")({
  component: () => (
    <RequireRole roles={["admin"]}>
      <Page />
    </RequireRole>
  ),
});

const GROUPS: { title: string; text: string; fields: (DialogField & { name: SettingKey })[] }[] = [
  {
    title: "Contatos",
    text: "Usados no cabeçalho, no rodapé e nos botões de WhatsApp.",
    fields: [
      { name: "phone", label: "Telefone exibido" },
      { name: "whatsapp", label: "Número do WhatsApp", hint: "Apenas números, com 55 e DDD. Ex.: 5575998912061" },
      { name: "email", label: "E-mail" },
      { name: "instagram", label: "Usuário do Instagram", hint: "Sem o @." },
    ],
  },
  {
    title: "Informações institucionais",
    text: "Endereço, horário e textos da página Sobre nós. Campos vazios não aparecem no site.",
    fields: [
      { name: "address", label: "Endereço comercial" },
      { name: "hours", label: "Horário de atendimento" },
      { name: "about_intro", label: "Apresentação", type: "textarea" },
      { name: "about_history", label: "História da empresa", type: "textarea" },
      { name: "about_commitment", label: "Compromisso com os clientes", type: "textarea" },
      { name: "footer_description", label: "Descrição no rodapé", type: "textarea" },
    ],
  },
  {
    title: "Site",
    text: "Textos da abertura, cor complementar e Área do Cliente.",
    fields: [
      { name: "hero_title", label: "Título da abertura" },
      { name: "hero_subtitle", label: "Subtítulo da abertura", type: "textarea" },
      { name: "hero_image", label: "Foto da abertura", type: "image", hint: "Vazio: o site usa a foto padrão da família. Prefira imagens horizontais." },
      { name: "accent_color", label: "Cor complementar", hint: "Código da cor, como #FF6A00." },
      { name: "customer_portal_url", label: "Endereço do portal do assinante", hint: "Link do sistema de assinantes (https://...). Vazio: a Área do Cliente informa que o acesso online está em implantação." },
    ],
  },
];

function Page() {
  const qc = useQueryClient();
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string> | null>(null);
  const settings = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_settings").select("key, value");
      if (error) throw error;
      const out: Record<string, string> = { ...SETTING_DEFAULTS };
      for (const r of data) out[r.key] = r.value;
      return out;
    },
  });
  useEffect(() => {
    if (settings.data && !values) setValues(settings.data);
  }, [settings.data, values]);

  const save = useMutation({
    mutationFn: async () => {
      if (!values) return;
      const v = (k: SettingKey) => (values[k] ?? "").trim();
      if (!/^55\d{10,11}$/.test(v("whatsapp"))) throw new Error("O WhatsApp deve ter apenas números, com 55 e DDD.");
      if (!/^#[0-9a-fA-F]{6}$/.test(v("accent_color"))) throw new Error("A cor deve estar no formato #RRGGBB.");
      if (v("customer_portal_url") && !v("customer_portal_url").startsWith("https://")) throw new Error("O endereço do portal deve começar com https://");
      const rows = GROUPS.flatMap((g) => g.fields).map((f) => ({ key: f.name, value: v(f.name) }));
      const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
      if (error) throw new Error("Não foi possível salvar as configurações.");
    },
    onSuccess: async () => {
      toast.success("Configurações salvas.");
      await qc.invalidateQueries({ queryKey: ["admin"] });
      await router.invalidate();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (settings.isError) return <p role="alert" className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive">Não foi possível carregar as configurações.</p>;
  if (!values) return <Loader2 className="size-6 animate-spin text-primary" />;
  return (
    <form onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
      <PageTitle title="Configurações" text="Contatos, informações institucionais e textos do site." />
      <div className="grid max-w-3xl gap-6">
        {GROUPS.map((g) => (
          <section key={g.title} className="rounded-2xl bg-card p-5 shadow-soft">
            <h2 className="text-lg font-bold">{g.title}</h2>
            <p className="text-sm text-muted-foreground">{g.text}</p>
            <div className="mt-5 grid gap-4">
              {g.fields.map((f) => (
                <FieldInput key={f.name} field={f} value={values[f.name] ?? ""} onChange={(v) => setValues((p) => ({ ...(p ?? {}), [f.name]: String(v) }))} />
              ))}
            </div>
          </section>
        ))}
        <Button type="submit" disabled={save.isPending} className="justify-self-start">
          {save.isPending && <Loader2 className="animate-spin" />} Salvar configurações
        </Button>
      </div>
    </form>
  );
}
