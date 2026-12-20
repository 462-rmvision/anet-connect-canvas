import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Loader2 } from "lucide-react";
import { useState } from "react";

import { WhatsAppIcon } from "@/components/site/bits";
import { ConsentField, FormField, SuccessPanel, type FieldDef } from "@/components/site/SmartForm";
import { Button } from "@/components/ui/button";
import { useSite } from "@/hooks/use-site";
import { submitRequest } from "@/lib/forms.functions";
import { fieldErrors, orderSchema } from "@/lib/forms.schema";
import { formatPrice } from "@/lib/format";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/assinar")({
  validateSearch: (s: Record<string, unknown>): { plano?: string } => {
    const p = s["plano"];
    return typeof p === "string" && p ? { plano: p } : {};
  },
  head: () => ({
    meta: seo(
      "Assine agora | A-NET Telecom",
      "Contrate a internet fibra óptica da A-NET Telecom online: escolha o plano, informe seus dados e o endereço de instalação.",
    ),
  }),
  component: Page,
});

const STEPS = ["Plano", "Seus dados", "Endereço", "Confirmação"];
const PERSONAL: FieldDef[] = [
  { name: "full_name", label: "Nome completo", autoComplete: "name", wide: true },
  { name: "cpf", label: "CPF", mask: "cpf", placeholder: "000.000.000-00" },
  { name: "phone", label: "Telefone", type: "tel", mask: "phone", placeholder: "(75) 90000-0000", autoComplete: "tel" },
  { name: "email", label: "E-mail", type: "email", autoComplete: "email", wide: true },
];
const ADDRESS: FieldDef[] = [
  { name: "cep", label: "CEP", mask: "cep", placeholder: "00000-000", autoComplete: "postal-code" },
  { name: "city", label: "Cidade", autoComplete: "address-level2" },
  { name: "neighborhood", label: "Bairro" },
  { name: "street", label: "Endereço", autoComplete: "address-line1" },
  { name: "number", label: "Número" },
  { name: "complement", label: "Complemento", optional: true },
];
const personalSchema = orderSchema.pick({ full_name: true, cpf: true, phone: true, email: true });
const addressSchema = orderSchema.pick({ cep: true, city: true, neighborhood: true, street: true, number: true, complement: true });
const NONE = "definir";

function Page() {
  const { plans, categories, wa } = useSite();
  const search = Route.useSearch();
  const send = useServerFn(submitRequest);
  const [step, setStep] = useState(0);
  const [planId, setPlanId] = useState(() => (plans.some((p) => p.id === search.plano) ? (search.plano ?? NONE) : NONE));
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [trap, setTrap] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [protocol, setProtocol] = useState<string | null>(null);
  const plan = plans.find((p) => p.id === planId);
  const planLabel = plan ? plan.name : "A definir com a equipe";

  const mutation = useMutation({
    mutationFn: send,
    onSuccess: (r) => (r.ok ? setProtocol(r.protocol) : setFormError(r.error)),
    onError: () => setFormError("Não foi possível enviar agora. Verifique sua conexão e tente novamente."),
  });

  const pick = (defs: FieldDef[]) => Object.fromEntries(defs.map((d) => [d.name, values[d.name] ?? ""]));
  const go = (n: number) => {
    setErrors({});
    setFormError(null);
    setStep(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const next = () => {
    if (step === 1 || step === 2) {
      const parsed = (step === 1 ? personalSchema : addressSchema).safeParse(pick(step === 1 ? PERSONAL : ADDRESS));
      if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    }
    go(step + 1);
  };
  const submit = () => {
    const parsed = orderSchema.safeParse({
      kind: "contratacao",
      plan_id: plan ? plan.id : null,
      ...pick(PERSONAL),
      ...pick(ADDRESS),
      consent,
      trap,
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return setFormError("Revise os dados e aceite o uso das informações para continuar.");
    }
    setFormError(null);
    mutation.mutate({ data: parsed.data });
  };

  const fields = (defs: FieldDef[]) => (
    <div className="grid gap-4 sm:grid-cols-2">
      {defs.map((f) => (
        <FormField key={f.name} def={f} idPrefix="assinar" value={values[f.name] ?? ""} error={errors[f.name]} onChange={(v) => setValues((p) => ({ ...p, [f.name]: v }))} />
      ))}
    </div>
  );

  return (
    <section className="bg-muted pt-24 pb-20 md:pt-32">
      <div className="container-page max-w-3xl">
        <p className="eyebrow text-primary">Contratação online</p>
        <h1 className="mt-3 text-3xl font-extrabold md:text-4xl">Assine a A-NET Telecom</h1>

        {protocol ? (
          <div className="mt-8 rounded-3xl bg-card p-6 shadow-soft md:p-10">
            <SuccessPanel
              protocol={protocol}
              title="Solicitação recebida"
              text="Sua solicitação foi registrada e será analisada pela nossa equipe, que entra em contato para confirmar os dados e combinar os próximos passos."
              whatsappMessage={`Olá! Enviei uma solicitação de contratação no site da A-NET Telecom. Plano: ${planLabel}. Protocolo ${protocol}.`}
            />
          </div>
        ) : (
          <>
            <ol className="mt-8 grid grid-cols-4 gap-2" aria-label="Etapas">
              {STEPS.map((s, i) => (
                <li key={s} aria-current={i === step ? "step" : undefined}>
                  <div className={cn("h-1.5 rounded-full transition-colors", i <= step ? "bg-primary" : "bg-border")} />
                  <p className={cn("mt-2 text-xs font-semibold sm:text-sm", i === step ? "text-foreground" : "text-muted-foreground")}>
                    <span className="sm:hidden">{i + 1}</span>
                    <span className="hidden sm:inline">{i + 1}. {s}</span>
                  </p>
                </li>
              ))}
            </ol>

            <div className="mt-6 rounded-3xl bg-card p-6 shadow-soft md:p-10">
              <h2 className="text-xl font-bold">{["Escolha o plano", "Informe seus dados", "Endereço de instalação", "Confira e envie"][step]}</h2>

              {step === 0 && (
                <div role="radiogroup" aria-label="Plano" className="mt-6 grid gap-3">
                  {plans.length === 0 && (
                    <p className="rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">
                      Os planos ainda não foram publicados no site. Você pode enviar a solicitação e a
                      nossa equipe apresenta as opções disponíveis para o seu endereço.
                    </p>
                  )}
                  {[...plans.map((p) => ({ id: p.id, title: p.name, sub: `${String(p.speed_value).replace(".", ",")} ${p.speed_unit} · ${categories.find((c) => c.id === p.category_id)?.name ?? ""}`, price: `${formatPrice(p.price_cents)}/mês` })),
                    { id: NONE, title: "Quero ajuda para escolher", sub: "A equipe apresenta as opções para o seu endereço.", price: "" }].map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      role="radio"
                      aria-checked={planId === o.id}
                      onClick={() => setPlanId(o.id)}
                      className={cn(
                        "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border p-4 text-left transition-colors",
                        planId === o.id ? "border-primary bg-accent" : "hover:border-foreground/30",
                      )}
                    >
                      <span className={cn("flex size-5 items-center justify-center rounded-full border-2", planId === o.id ? "border-primary bg-primary text-primary-foreground" : "border-input")}>
                        {planId === o.id && <Check className="size-3" strokeWidth={3} />}
                      </span>
                      <span>
                        <span className="block font-bold">{o.title}</span>
                        <span className="block text-sm text-muted-foreground">{o.sub}</span>
                      </span>
                      <span className="text-sm font-bold">{o.price}</span>
                    </button>
                  ))}
                </div>
              )}
              {step === 1 && <div className="mt-6">{fields(PERSONAL)}</div>}
              {step === 2 && <div className="mt-6">{fields(ADDRESS)}</div>}
              {step === 3 && (
                <div className="mt-6 grid gap-6">
                  <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
                    {[
                      ["Plano escolhido", planLabel],
                      ["Nome completo", values["full_name"]],
                      ["CPF", values["cpf"]],
                      ["Telefone", values["phone"]],
                      ["E-mail", values["email"]],
                      ["CEP", values["cep"]],
                      ["Endereço", [values["street"], values["number"], values["complement"]].filter(Boolean).join(", ")],
                      ["Bairro e cidade", [values["neighborhood"], values["city"]].filter(Boolean).join(" · ")],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-muted-foreground">{k}</dt>
                        <dd className="mt-0.5 break-words font-semibold">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">
                    O envio registra o seu pedido. A contratação só é confirmada depois da análise e do
                    contato da nossa equipe.
                  </p>
                  <div className="absolute -left-[9999px]" aria-hidden="true">
                    <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
                  </div>
                  <ConsentField id="assinar-consent" checked={consent} error={errors["consent"]} onChange={setConsent} />
                </div>
              )}

              {formError && (
                <p role="alert" className="mt-5 rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">{formError}</p>
              )}

              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                {step > 0 ? (
                  <Button type="button" variant="outline" size="xl" onClick={() => go(step - 1)}>VOLTAR</Button>
                ) : (
                  <Button asChild variant="ghost" size="xl">
                    <a href={wa(`Olá! Quero contratar a internet da A-NET Telecom.${plan ? ` Plano: ${plan.name}.` : ""}`)} target="_blank" rel="noopener noreferrer">
                      <WhatsAppIcon className="size-5 text-whatsapp" /> Prefiro o WhatsApp
                    </a>
                  </Button>
                )}
                {step < 3 ? (
                  <Button type="button" variant="brand" size="xl" onClick={next}>CONTINUAR</Button>
                ) : (
                  <Button type="button" variant="brand" size="xl" disabled={mutation.isPending} onClick={submit}>
                    {mutation.isPending && <Loader2 className="size-4 animate-spin" />}
                    {mutation.isPending ? "Enviando..." : "ENVIAR SOLICITAÇÃO"}
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
