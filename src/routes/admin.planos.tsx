import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { Pencil, Plus, Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { bool, ConfirmDelete, errorMessage, FormDialog, PageTitle, RequireRole, str, type DialogField, type Values } from "@/components/admin/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/format";
import type { Plan, PlanCategory } from "@/lib/site-data";

export const Route = createFileRoute("/admin/planos")({
  component: () => (
    <RequireRole roles={["admin"]}>
      <Page />
    </RequireRole>
  ),
});

const num = (s: string) => Number(s.replace(/\./g, "").replace(",", "."));
const slugify = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function Page() {
  const qc = useQueryClient();
  const router = useRouter();
  const [plan, setPlan] = useState<Plan | "new" | null>(null);
  const [cat, setCat] = useState<PlanCategory | "new" | null>(null);
  const data = useQuery({
    queryKey: ["admin", "plans"],
    queryFn: async () => {
      const [c, p] = await Promise.all([
        supabase.from("plan_categories").select("*").order("sort_order"),
        supabase.from("plans").select("*").order("sort_order").order("price_cents"),
      ]);
      if (c.error) throw c.error;
      if (p.error) throw p.error;
      return { categories: c.data, plans: p.data };
    },
  });
  const refresh = async () => {
    await qc.invalidateQueries({ queryKey: ["admin"] });
    await router.invalidate();
  };
  const run = async (q: PromiseLike<{ error: { message: string } | null }>, ok: string) => {
    const { error } = await q;
    if (error) return void toast.error("Não foi possível concluir. Verifique se há planos ligados a esta categoria.");
    toast.success(ok);
    await refresh();
  };
  const categories = data.data?.categories ?? [];
  const plans = data.data?.plans ?? [];

  const planFields: DialogField[] = [
    { name: "category_id", label: "Categoria", type: "select", options: categories.map((c) => ({ value: c.id, label: c.name })) },
    { name: "name", label: "Nome do plano" },
    { name: "speed_value", label: "Velocidade", placeholder: "Ex.: 500" },
    { name: "speed_unit", label: "Unidade", type: "select", options: [{ value: "Mbps", label: "Mbps" }, { value: "Gbps", label: "Gbps" }] },
    { name: "price", label: "Valor mensal (R$)", placeholder: "Ex.: 99,90" },
    { name: "benefits", label: "Benefícios", type: "textarea", hint: "Um benefício por linha." },
    { name: "equipment", label: "Equipamentos incluídos" },
    { name: "conditions", label: "Condições de contratação", type: "textarea" },
    { name: "sort_order", label: "Ordem de exibição", placeholder: "0" },
    { name: "featured", label: "Destacar plano", type: "switch" },
    { name: "active", label: "Oferta ativa no site", type: "switch" },
  ];
  const planInitial: Values =
    plan && plan !== "new"
      ? {
          category_id: plan.category_id, name: plan.name, speed_value: String(plan.speed_value).replace(".", ","), speed_unit: plan.speed_unit,
          price: (plan.price_cents / 100).toFixed(2).replace(".", ","), benefits: plan.benefits.join("\n"), equipment: plan.equipment,
          conditions: plan.conditions, sort_order: String(plan.sort_order), featured: plan.featured, active: plan.active,
        }
      : { category_id: categories[0]?.id ?? "", name: "", speed_value: "", speed_unit: "Mbps", price: "", benefits: "", equipment: "", conditions: "", sort_order: "0", featured: false, active: true };

  const savePlan = async (v: Values) => {
    const speed = num(str(v, "speed_value"));
    const price = Math.round(num(str(v, "price")) * 100);
    if (!str(v, "category_id")) throw new Error("Escolha a categoria.");
    if (!str(v, "name")) throw new Error("Informe o nome do plano.");
    if (!(speed > 0)) throw new Error("Informe a velocidade.");
    if (!(price > 0)) throw new Error("Informe o valor mensal.");
    const row = {
      category_id: str(v, "category_id"), name: str(v, "name"), speed_value: speed, speed_unit: str(v, "speed_unit") || "Mbps", price_cents: price,
      benefits: str(v, "benefits").split("\n").map((b) => b.trim()).filter(Boolean), equipment: str(v, "equipment"), conditions: str(v, "conditions"),
      sort_order: Math.trunc(num(str(v, "sort_order"))) || 0, featured: bool(v, "featured"), active: bool(v, "active"),
    };
    const { error } = plan && plan !== "new" ? await supabase.from("plans").update(row).eq("id", plan.id) : await supabase.from("plans").insert(row);
    if (error) throw new Error("Não foi possível salvar o plano.");
    await refresh();
  };

  const catInitial: Values = cat && cat !== "new" ? { name: cat.name, description: cat.description, sort_order: String(cat.sort_order), active: cat.active } : { name: "", description: "", sort_order: String(categories.length + 1), active: true };
  const saveCat = async (v: Values) => {
    if (!str(v, "name")) throw new Error("Informe o nome da categoria.");
    const row = { name: str(v, "name"), description: str(v, "description"), sort_order: Math.trunc(num(str(v, "sort_order"))) || 0, active: bool(v, "active") };
    const { error } = cat && cat !== "new" ? await supabase.from("plan_categories").update(row).eq("id", cat.id) : await supabase.from("plan_categories").insert({ ...row, slug: `${slugify(row.name)}-${Date.now().toString(36)}` });
    if (error) throw new Error("Não foi possível salvar a categoria.");
    await refresh();
  };

  return (
    <>
      <PageTitle
        title="Planos"
        text="Cadastre, edite, destaque e ative as ofertas exibidas no site."
        action={<Button onClick={() => setPlan("new")} disabled={categories.length === 0}><Plus /> Novo plano</Button>}
      />
      {data.isError && <p role="alert" className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive">{errorMessage(data.error)}</p>}
      <div className="grid gap-6">
        {categories.map((c) => {
          const items = plans.filter((p) => p.category_id === c.id);
          return (
            <section key={c.id} className="rounded-2xl bg-card p-5 shadow-soft">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-bold">{c.name} {!c.active && <Badge variant="secondary">Oculta</Badge>}</h2>
                  {c.description && <p className="truncate text-sm text-muted-foreground">{c.description}</p>}
                </div>
                <div className="flex items-center">
                  <Button variant="ghost" size="icon" aria-label={`Editar categoria ${c.name}`} onClick={() => setCat(c)}><Pencil /></Button>
                  <ConfirmDelete label={`a categoria ${c.name}`} onConfirm={() => void run(supabase.from("plan_categories").delete().eq("id", c.id), "Categoria excluída.")} />
                </div>
              </div>
              {items.length === 0 ? (
                <p className="mt-4 rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">Nenhum plano cadastrado nesta categoria.</p>
              ) : (
                <ul className="mt-4 divide-y">
                  {items.map((p) => (
                    <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 truncate font-semibold">
                          {p.featured && <Star className="size-4 shrink-0 fill-primary text-primary" />} {p.name}
                        </p>
                        <p className="truncate text-sm text-muted-foreground">
                          {String(p.speed_value).replace(".", ",")} {p.speed_unit} · {formatPrice(p.price_cents)}/mês
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Switch
                          aria-label={`Oferta ${p.name} ativa`}
                          checked={p.active}
                          onCheckedChange={(v) => void run(supabase.from("plans").update({ active: v }).eq("id", p.id), v ? "Oferta ativada." : "Oferta desativada.")}
                        />
                        <Button variant="ghost" size="icon" aria-label={`Editar ${p.name}`} onClick={() => setPlan(p)}><Pencil /></Button>
                        <ConfirmDelete label={`o plano ${p.name}`} onConfirm={() => void run(supabase.from("plans").delete().eq("id", p.id), "Plano excluído.")} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
      <Button variant="outline" className="mt-6" onClick={() => setCat("new")}><Plus /> Nova categoria</Button>

      <FormDialog open={plan !== null} onOpenChange={(o) => !o && setPlan(null)} title={plan === "new" ? "Novo plano" : "Editar plano"} fields={planFields} initial={planInitial} onSave={savePlan} />
      <FormDialog
        open={cat !== null}
        onOpenChange={(o) => !o && setCat(null)}
        title={cat === "new" ? "Nova categoria" : "Editar categoria"}
        fields={[
          { name: "name", label: "Nome" },
          { name: "description", label: "Descrição" },
          { name: "sort_order", label: "Ordem de exibição" },
          { name: "active", label: "Exibir no site", type: "switch" },
        ]}
        initial={catInitial}
        onSave={saveCat}
      />
    </>
  );
}
