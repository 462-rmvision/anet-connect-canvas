import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarClock, CircleUserRound, ExternalLink, FileText, LifeBuoy, PlugZap, Receipt, Wifi } from "lucide-react";

import { PageHero, SectionHeading, WhatsAppIcon } from "@/components/site/bits";
import { Button } from "@/components/ui/button";
import { useSite } from "@/hooks/use-site";
import { formatDateTime } from "@/lib/format";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/area-do-cliente")({
  head: () => ({
    meta: seo(
      "Área do Cliente | A-NET Telecom",
      "Área do Cliente A-NET Telecom: segunda via, faturas, informações do plano e abertura de chamados.",
    ),
  }),
  component: Page,
});

const PORTAL_ITEMS = [
  { icon: CircleUserRound, label: "Acessar conta" },
  { icon: Wifi, label: "Informações do plano" },
  { icon: Receipt, label: "Faturas" },
  { icon: FileText, label: "Segunda via" },
  { icon: CalendarClock, label: "Vencimentos" },
];

function Page() {
  const { settings, wa, notices } = useSite();
  const portal = settings.customer_portal_url;
  return (
    <>
      <PageHero
        eyebrow="Área do Cliente"
        title="Tudo o que você precisa como cliente A-NET."
        text="Segunda via, faturas, informações do plano e atendimento em um só lugar."
      >
        {portal && (
          <Button asChild variant="brand" size="xl">
            <a href={portal} target="_blank" rel="noopener noreferrer">
              ACESSAR MINHA CONTA <ExternalLink className="size-4" />
            </a>
          </Button>
        )}
      </PageHero>

      <section className="container-page grid gap-12 py-16 md:py-24 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeading eyebrow="Conta e faturas" title="Consultas da sua assinatura" />
          {!portal && (
            <div role="status" className="mt-6 flex items-start gap-4 rounded-2xl border border-dashed bg-muted p-5">
              <PlugZap className="mt-0.5 size-6 shrink-0 text-primary" />
              <div>
                <p className="font-bold">Acesso online em implantação</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  A consulta online de conta, faturas e vencimentos ainda não está conectada ao
                  sistema de assinantes. Por enquanto, esses serviços são feitos pela nossa equipe.
                </p>
              </div>
            </div>
          )}
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {PORTAL_ITEMS.map((item) => (
              <li key={item.label} className="flex items-center justify-between gap-3 rounded-2xl border p-4">
                <span className="flex items-center gap-3 text-sm font-semibold">
                  <item.icon className="size-5 text-primary" strokeWidth={1.7} /> {item.label}
                </span>
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                  {portal ? "No portal" : "Pela equipe"}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="whatsapp" size="xl">
              <a href={wa("Olá! Sou cliente A-NET Telecom e gostaria de solicitar a segunda via da minha fatura.")} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="size-5" /> PEDIR SEGUNDA VIA
              </a>
            </Button>
            <Button asChild variant="outline" size="xl">
              <a href={wa("Olá! Sou cliente A-NET Telecom e gostaria de informações sobre o meu plano e vencimento.")} target="_blank" rel="noopener noreferrer">
                CONSULTAR PLANO E VENCIMENTO
              </a>
            </Button>
          </div>
        </div>

        <div className="rounded-3xl bg-ink p-8 text-ink-foreground md:p-10">
          <LifeBuoy className="size-9 text-primary" strokeWidth={1.5} />
          <h2 className="mt-5 text-2xl font-bold">Chamados e atendimentos</h2>
          <p className="mt-3 leading-relaxed text-ink-muted">
            Abra um chamado de suporte ou financeiro e acompanhe o andamento com o número de protocolo.
          </p>
          <div className="mt-8 grid gap-3">
            <Button asChild variant="brand" size="xl">
              <Link to="/atendimento" hash="abrir-chamado">ABRIR CHAMADO</Link>
            </Button>
            <Button asChild variant="onDark" size="xl">
              <Link to="/atendimento" hash="acompanhar">ACOMPANHAR ATENDIMENTO</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="bg-muted">
        <div className="container-page py-16 md:py-24">
          <SectionHeading eyebrow="Comunicados" title="Avisos para clientes" />
          {notices.length === 0 ? (
            <p className="mt-6 rounded-2xl bg-card p-6 text-sm text-muted-foreground">Nenhum comunicado no momento.</p>
          ) : (
            <ul className="mt-8 grid gap-4 md:grid-cols-2">
              {notices.map((n) => (
                <li key={n.id} className="rounded-2xl bg-card p-6 shadow-soft">
                  <p className="text-xs font-semibold text-muted-foreground">{formatDateTime(n.created_at)}</p>
                  <h3 className="mt-2 text-lg font-bold">{n.title}</h3>
                  {n.body && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{n.body}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
