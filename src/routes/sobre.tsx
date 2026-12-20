import { createFileRoute, Link } from "@tanstack/react-router";
import { Cable, HeartHandshake, MapPin, ShieldCheck } from "lucide-react";

import atendimento from "@/assets/atendimento.jpg.asset.json";
import { PageHero, Reveal, SectionHeading } from "@/components/site/bits";
import { Button } from "@/components/ui/button";
import { useSite } from "@/hooks/use-site";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: seo(
      "Sobre nós | A-NET Telecom",
      "Conheça a A-NET Telecom: compromisso com os clientes, tecnologia em fibra óptica e atendimento próximo na nossa região.",
    ),
  }),
  component: Page,
});

const PILLARS = [
  { icon: Cable, title: "Tecnologia", text: "Trabalhamos com fibra óptica e acompanhamos a evolução da rede para entregar uma conexão de qualidade." },
  { icon: HeartHandshake, title: "Atendimento", text: "Quem fala com a A-NET fala com pessoas. Ouvimos, orientamos e acompanhamos cada solicitação." },
  { icon: ShieldCheck, title: "Qualidade de conexão", text: "Cuidamos da rede e da instalação para que a internet funcione bem na rotina de quem usa." },
  { icon: MapPin, title: "Presença regional", text: "Somos da região e conhecemos de perto as pessoas e os negócios que atendemos." },
];

function Page() {
  const { settings } = useSite();
  return (
    <>
      <PageHero
        eyebrow="Sobre nós"
        title="Uma empresa de internet feita de gente próxima."
        text={settings.about_intro || "A A-NET Telecom conecta pessoas, famílias e empresas com internet de qualidade e atendimento humano."}
      />
      <section className="container-page grid items-center gap-12 py-20 md:py-28 lg:grid-cols-2 lg:gap-16">
        <div className="grid gap-10">
          {settings.about_history && (
            <div>
              <SectionHeading eyebrow="Nossa história" title="Como chegamos até aqui." />
              <p className="mt-5 whitespace-pre-line leading-relaxed text-muted-foreground">{settings.about_history}</p>
            </div>
          )}
          <div>
            <SectionHeading eyebrow="Compromisso com os clientes" title="O que você pode esperar da gente." />
            <p className="mt-5 whitespace-pre-line leading-relaxed text-muted-foreground">
              {settings.about_commitment || "Entregar uma conexão em que você possa confiar e estar por perto sempre que precisar."}
            </p>
          </div>
        </div>
        <img src={atendimento.url} alt="Atendente da A-NET Telecom" width={1152} height={1440} loading="lazy" className="mx-auto aspect-[4/5] w-full max-w-md rounded-3xl object-cover" />
      </section>
      <section className="bg-muted">
        <div className="container-page py-20 md:py-28">
          <SectionHeading eyebrow="No que acreditamos" title="Quatro frentes que orientam o nosso trabalho." />
          <Reveal className="mt-12 grid gap-10 sm:grid-cols-2">
            {PILLARS.map((p) => (
              <div key={p.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-5">
                <p.icon className="size-9 text-primary" strokeWidth={1.5} />
                <div>
                  <h3 className="text-xl font-bold">{p.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{p.text}</p>
                </div>
              </div>
            ))}
          </Reveal>
          <div className="mt-14 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="brand" size="xl">
              <Link to="/planos">CONHEÇA NOSSOS PLANOS</Link>
            </Button>
            <Button asChild variant="outline" size="xl">
              <Link to="/atendimento">FALE COM A GENTE</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
