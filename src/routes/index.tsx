import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import atendimento from "@/assets/atendimento.jpg.asset.json";
import empresa from "@/assets/empresa.jpg.asset.json";
import hero from "@/assets/hero.jpg.asset.json";
import { FiberLines, Reveal, SectionHeading, WhatsAppIcon } from "@/components/site/bits";
import { PlansSection } from "@/components/site/Plans";
import { Banners, ConnectedHome, CoverageSection, Features, InstagramSection, PlansCta } from "@/components/site/sections";
import { Button } from "@/components/ui/button";
import { useSite } from "@/hooks/use-site";
import { seo } from "@/lib/seo";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: seo(
      "A-NET Telecom | Internet Fibra Óptica",
      "Conheça a A-NET Telecom. Soluções de internet e conectividade para sua casa e empresa. Consulte disponibilidade e conheça nossos planos.",
    ),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "A-NET Telecom",
          description: "Internet por fibra óptica para casas e empresas.",
          telephone: "+55 75 99891-2061",
          email: "a_net@outlook.com.br",
          sameAs: ["https://www.instagram.com/anettelecom_oficial/"],
        }),
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { settings, wa } = useSite();
  return (
    <>
      <section className="relative flex min-h-[92svh] items-end overflow-hidden bg-ink text-primary md:items-center">
        <img
          src={settings.hero_image || hero.url}
          alt="Família reunida no sofá usando tablet e celular conectados à internet"
          width={1536}
          height={1024}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-[68%_center]"
        />
        <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/70 to-ink/30 md:bg-linear-to-r md:from-ink/95 md:via-ink/65 md:to-transparent" />
        <FiberLines />
        <div className="container-page relative pt-32 pb-14 md:py-32">
          <div className="max-w-xl">
            <p className="eyebrow hero-rise text-primary">Internet fibra óptica</p>
            <h1 className="hero-rise mt-4 text-[2.5rem] font-extrabold leading-[1.05] text-balance text-ink-foreground sm:text-5xl lg:text-6xl">
              {settings.hero_title}
            </h1>
            <p className="hero-rise mt-5 max-w-md text-base leading-relaxed text-ink-foreground/85 md:text-lg" style={{ animationDelay: "120ms" }}>
              {settings.hero_subtitle}
            </p>
            <div className="hero-rise mt-8 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "240ms" }}>
              <Button asChild variant="brand" size="xl">
                <Link to="/planos">CONHEÇA NOSSOS PLANOS</Link>
              </Button>
              <Button asChild variant="onDark" size="xl">
                <a href={wa("Olá! Gostaria de falar com a equipe da A-NET Telecom.")} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon className="size-5" /> FALE COM NOSSA EQUIPE
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Features />
      <Banners />

      <section className="bg-muted">
        <div className="container-page py-20 md:py-28">
          <SectionHeading
            eyebrow="Planos de internet"
            title="Escolha a conexão certa para o seu dia a dia."
            text="Opções para a sua casa e para o seu negócio."
            className="mb-10"
          />
          <PlansSection />
          <PlansCta />
        </div>
      </section>

      <ConnectedHome />
      <CoverageSection />

      <section className="relative overflow-hidden bg-ink text-primary">
        <FiberLines className="opacity-60" />
        <div className="container-page relative grid items-center gap-10 py-20 md:py-28 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <SectionHeading
              dark
              eyebrow="Para empresas"
              title="Sua empresa precisa de uma conexão à altura."
              text="Escritórios, lojas e profissionais autônomos contam com um atendimento comercial dedicado para encontrar a solução adequada ao negócio."
            />
            <Button asChild variant="brand" size="xl" className="mt-8">
              <Link to="/para-sua-empresa">
                FALE COM NOSSO COMERCIAL <ArrowRight className="size-4" />
              </Link>
            </Button>
          </Reveal>
          <img
            src={empresa.url}
            alt="Equipe reunida em um escritório trabalhando com notebooks"
            width={1536}
            height={1024}
            loading="lazy"
            className="aspect-[3/2] w-full rounded-3xl object-cover"
          />
        </div>
      </section>

      <section className="container-page grid items-center gap-10 py-20 md:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <img
          src={atendimento.url}
          alt="Atendente da A-NET Telecom sorrindo com headset"
          width={1152}
          height={1440}
          loading="lazy"
          className="mx-auto aspect-[4/5] w-full max-w-sm rounded-3xl object-cover lg:max-w-none"
        />
        <Reveal>
          <SectionHeading
            eyebrow="Sobre a A-NET"
            title="Perto de você, do primeiro contato ao suporte."
            text={settings.about_intro || "Uma empresa de internet que trata cada cliente pelo nome."}
          />
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="outline" size="xl">
              <Link to="/sobre">CONHEÇA A A-NET</Link>
            </Button>
            <Button asChild variant="ghost" size="xl">
              <Link to="/atendimento">
                Central de atendimento <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </Reveal>
      </section>

      <InstagramSection />
    </>
  );
}
