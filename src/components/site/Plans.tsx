import { Link } from "@tanstack/react-router";
import { Check, Router, ScrollText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSite } from "@/hooks/use-site";
import { formatPrice } from "@/lib/format";
import type { Plan } from "@/lib/site-data";
import { cn } from "@/lib/utils";

import { WhatsAppIcon } from "./bits";

export function PlanCard({ plan }: { plan: Plan }) {
  const { wa } = useSite();
  const [reais, centavos] = formatPrice(plan.price_cents).replace("R$", "").trim().split(",");
  return (
    <article
      className={cn(
        "relative flex flex-col rounded-3xl bg-card p-7 shadow-soft transition-transform duration-300 hover:-translate-y-1",
        plan.featured ? "ring-2 ring-primary" : "border",
      )}
    >
      {plan.featured && (
        <span className="absolute -top-3 left-7 rounded-full bg-brand-gradient px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary-foreground">
          Destaque
        </span>
      )}
      <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">{plan.name}</h3>
      <p className="mt-3 font-display font-extrabold leading-none text-foreground">
        <span className="text-6xl">{String(plan.speed_value).replace(".", ",")}</span>
        <span className="ml-1.5 text-2xl text-primary">{plan.speed_unit}</span>
      </p>
      {plan.benefits.length > 0 && (
        <ul className="mt-6 grid gap-2.5 border-t pt-6 text-sm">
          {plan.benefits.map((b) => (
            <li key={b} className="flex items-start gap-2.5">
              <Check className="mt-0.5 size-4 shrink-0 text-primary" /> {b}
            </li>
          ))}
        </ul>
      )}
      {plan.equipment && (
        <p className="mt-4 flex items-start gap-2.5 text-sm text-muted-foreground">
          <Router className="mt-0.5 size-4 shrink-0" /> {plan.equipment}
        </p>
      )}
      <div className="mt-auto pt-7">
        <p className="flex items-start gap-1 font-display font-extrabold text-foreground">
          <span className="mt-1.5 text-sm font-semibold text-muted-foreground">R$</span>
          <span className="text-5xl leading-none">{reais}</span>
          <span className="mt-1 flex flex-col text-sm leading-tight">
            <span>,{centavos ?? "00"}</span>
            <span className="font-sans font-medium text-muted-foreground">/mês</span>
          </span>
        </p>
        {plan.conditions && (
          <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <ScrollText className="mt-0.5 size-3.5 shrink-0" /> {plan.conditions}
          </p>
        )}
        <div className="mt-5 grid gap-2.5">
          <Button asChild variant="brand" size="xl" className="w-full">
            <Link to="/assinar" search={{ plano: plan.id }}>
              CONTRATAR AGORA
            </Link>
          </Button>
          <Button asChild variant="ghost" className="h-11 w-full rounded-full font-semibold">
            <a
              href={wa(`Olá! Tenho interesse no plano ${plan.name} (${String(plan.speed_value).replace(".", ",")} ${plan.speed_unit}) da A-NET Telecom.`)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon className="size-4 text-whatsapp" /> Tirar dúvidas no WhatsApp
            </a>
          </Button>
        </div>
      </div>
    </article>
  );
}

function EmptyPlans({ compact }: { compact?: boolean }) {
  const { wa } = useSite();
  return (
    <div className={cn("rounded-3xl border border-dashed bg-card text-center", compact ? "p-8" : "p-10 md:p-14")}>
      <h3 className="text-xl font-bold md:text-2xl">Planos em atualização</h3>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        As ofertas desta categoria ainda não foram publicadas aqui. Fale com a nossa equipe para
        conhecer os planos disponíveis para o seu endereço.
      </p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Button asChild variant="whatsapp" size="xl">
          <a href={wa("Olá! Gostaria de conhecer os planos de internet da A-NET Telecom.")} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="size-5" /> CONSULTAR PLANOS
          </a>
        </Button>
        <Button asChild variant="outline" size="xl">
          <Link to="/assinar">PEDIR CONTATO</Link>
        </Button>
      </div>
    </div>
  );
}

function PlanGrid({ plans }: { plans: Plan[] }) {
  if (plans.length === 0) return <EmptyPlans compact />;
  return (
    <div className="grid gap-6 pt-3 sm:grid-cols-2 lg:grid-cols-3">
      {plans.map((p) => (
        <PlanCard key={p.id} plan={p} />
      ))}
    </div>
  );
}

/** Planos por categoria. `only` restringe a uma categoria (pelo slug). */
export function PlansSection({ only }: { only?: string }) {
  const { categories, plans } = useSite();
  const cats = only ? categories.filter((c) => c.slug === only) : categories;
  const first = cats[0];
  if (!first || plans.length === 0) return <EmptyPlans />;
  if (cats.length === 1) return <PlanGrid plans={plans.filter((p) => p.category_id === first.id)} />;
  return (
    <Tabs defaultValue={first.id}>
      <div className="-mx-5 overflow-x-auto px-5 pb-1">
        <TabsList className="h-auto w-max gap-1 rounded-full bg-background p-1.5 shadow-soft">
          {cats.map((c) => (
            <TabsTrigger
              key={c.id}
              value={c.id}
              className="rounded-full px-4 py-2.5 text-sm font-semibold data-[state=active]:bg-ink data-[state=active]:text-ink-foreground"
            >
              {c.name}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {cats.map((c) => (
        <TabsContent key={c.id} value={c.id} className="mt-8">
          {c.description && <p className="mb-6 text-sm text-muted-foreground">{c.description}</p>}
          <PlanGrid plans={plans.filter((p) => p.category_id === c.id)} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
