import { createFileRoute } from "@tanstack/react-router";
import { Briefcase, Building, Building2, Store, UserRound } from "lucide-react";

import empresa from "@/assets/empresa.jpg.asset.json";
import { PageHero, Reveal, SectionHeading, WhatsAppIcon } from "@/components/site/bits";
import { BusinessForm } from "@/components/site/forms";
import { PlansSection } from "@/components/site/Plans";
import { Button } from "@/components/ui/button";
import { useSite } from "@/hooks/use-site";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/para-sua-empresa")({
  head: () => ({
    meta: seo(
      "Internet para sua empresa | A-NET Telecom",
      "Soluções de internet para escritórios, lojas e empresas. Solicite um orçamento com o time comercial da A-NET Telecom.",
    ),
  }),
  component: Page,
});

const SOLUTIONS = [
  { icon: Briefcase, title: "Escritórios", text: "Conexão para equipes, reuniões online e sistemas do dia a dia." },
  { icon: Store, title: "Lojas", text: "Internet para o atendimento, as vendas e os meios de pagamento." },
  { icon: Building, title: "Pequenas empresas", text: "Uma solução do tamanho do seu negócio, com espaço para crescer." },
  { icon: Building2, title: "Grandes empresas", text: "Projetos avaliados caso a caso pelo nosso time comercial." },
  { icon: UserRound, title: "Profissionais autônomos", text: "Para quem trabalha por conta própria e depende de estar online." },
];

function Page() {
  const { wa } = useSite();
  return (
    <>
      <PageHero
        eyebrow="Para sua empresa"
        title="Sua empresa precisa de uma conexão à altura."
        text="Conte para o nosso time comercial como o seu negócio funciona. A proposta é montada a partir do que a sua empresa precisa."
      >
        <Button asChild variant="brand" size="xl">
          <a href="#orcamento">FALE COM NOSSO COMERCIAL</a>
        </Button>
        <Button asChild variant="onDark" size="xl">
          <a href={wa("Olá! Gostaria de falar com o comercial da A-NET Telecom sobre internet para a minha empresa.")} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="size-5" /> WHATSAPP COMERCIAL
          </a>
        </Button>
      </PageHero>

      <section className="container-page grid gap-12 py-20 md:py-28 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <SectionHeading eyebrow="Soluções" title="Atendemos negócios de todos os tamanhos." />
          <img src={empresa.url} alt="Equipe trabalhando em um escritório" width={1536} height={1024} loading="lazy" className="mt-8 aspect-[3/2] w-full rounded-3xl object-cover" />
        </div>
        <Reveal>
          <ul className="divide-y">
            {SOLUTIONS.map((s) => (
              <li key={s.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-5 py-6 first:pt-0">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-primary">
                  <s.icon className="size-6" strokeWidth={1.7} />
                </span>
                <div>
                  <h3 className="text-lg font-bold">{s.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section id="orcamento" className="scroll-mt-24 bg-muted">
        <div className="container-page grid gap-10 py-20 md:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <SectionHeading
            eyebrow="Orçamento empresarial"
            title="Peça uma proposta para o seu negócio."
            text="Preencha os dados e o nosso time comercial entra em contato para entender a necessidade e apresentar as condições."
          />
          <div className="rounded-3xl bg-card p-6 shadow-soft md:p-10">
            <BusinessForm />
          </div>
        </div>
      </section>

      <section className="container-page py-20 md:py-28">
        <SectionHeading eyebrow="Internet empresarial" title="Planos para empresas." className="mb-10" />
        <PlansSection only="empresarial" />
      </section>
    </>
  );
}
