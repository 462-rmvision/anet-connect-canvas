import { createFileRoute } from "@tanstack/react-router";
import { CircleHelp, FileText, Gauge, Info, Receipt, Wifi, Wrench } from "lucide-react";
import { useState } from "react";

import { PageHero, SectionHeading, WhatsAppIcon } from "@/components/site/bits";
import { ProtocolLookup, TicketForm } from "@/components/site/forms";
import { Button } from "@/components/ui/button";
import { useSite } from "@/hooks/use-site";
import { TICKET_CATEGORIES } from "@/lib/labels";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/atendimento")({
  head: () => ({
    meta: seo(
      "Atendimento e suporte | A-NET Telecom",
      "Central de atendimento da A-NET Telecom: suporte técnico, financeiro, segunda via e dúvidas sobre planos. Abra um chamado e acompanhe pelo protocolo.",
    ),
  }),
  component: Page,
});

const ICONS = [Wrench, Wifi, Gauge, CircleHelp, Receipt, FileText, Info];

function Page() {
  const { wa, settings } = useSite();
  const [category, setCategory] = useState("");
  return (
    <>
      <PageHero
        eyebrow="Atendimento"
        title="Como podemos ajudar você hoje?"
        text="Escolha o assunto, abra um chamado e acompanhe o andamento pelo número de protocolo."
      >
        <Button asChild variant="whatsapp" size="xl">
          <a href={wa("Olá! Preciso de atendimento da A-NET Telecom.")} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="size-5" /> ATENDIMENTO PELO WHATSAPP
          </a>
        </Button>
      </PageHero>

      <section className="container-page py-16 md:py-24">
        <SectionHeading eyebrow="Assuntos" title="Sobre o que você quer falar?" />
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {TICKET_CATEGORIES.map((c, i) => {
            const Icon = ICONS[i] ?? Info;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={category === c}
                onClick={() => {
                  setCategory(c);
                  document.getElementById("abrir-chamado")?.scrollIntoView({ behavior: "smooth" });
                }}
                className={cn(
                  "flex min-h-24 flex-col items-start gap-3 rounded-2xl border p-4 text-left text-sm font-semibold transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-soft",
                  category === c && "border-primary bg-accent text-accent-foreground",
                )}
              >
                <Icon className="size-6 text-primary" strokeWidth={1.7} />
                {c}
              </button>
            );
          })}
        </div>
      </section>

      <section id="abrir-chamado" className="scroll-mt-24 bg-muted">
        <div className="container-page grid gap-10 py-16 md:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="Abrir chamado"
              title="Conte o que está acontecendo."
              text="Ao enviar, você recebe um número de protocolo para acompanhar o atendimento."
            />
            <dl className="mt-8 grid gap-3 text-sm">
              <div><dt className="font-semibold">Telefone e WhatsApp</dt><dd className="text-muted-foreground">{settings.phone}</dd></div>
              <div><dt className="font-semibold">E-mail</dt><dd className="break-all text-muted-foreground">{settings.email}</dd></div>
              {settings.hours && <div><dt className="font-semibold">Horário de atendimento</dt><dd className="text-muted-foreground">{settings.hours}</dd></div>}
            </dl>
          </div>
          <div className="rounded-3xl bg-card p-6 shadow-soft md:p-10">
            <TicketForm category={category} />
          </div>
        </div>
      </section>

      <section id="acompanhar" className="container-page scroll-mt-24 py-16 md:py-24">
        <SectionHeading
          eyebrow="Acompanhar atendimento"
          title="Já tem um protocolo?"
          text="Informe o número e o telefone usado no pedido para ver a situação e a resposta da equipe."
          className="mb-8"
        />
        <ProtocolLookup />
      </section>
    </>
  );
}
