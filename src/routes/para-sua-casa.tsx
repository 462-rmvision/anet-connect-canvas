import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHero, SectionHeading } from "@/components/site/bits";
import { PlansSection } from "@/components/site/Plans";
import { ConnectedHome, CoverageSection } from "@/components/site/sections";
import { Button } from "@/components/ui/button";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/para-sua-casa")({
  head: () => ({
    meta: seo(
      "Internet para sua casa | A-NET Telecom",
      "Internet fibra óptica residencial da A-NET Telecom para filmes, jogos, estudos e trabalho remoto. Consulte a disponibilidade no seu endereço.",
    ),
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <PageHero
        eyebrow="Para sua casa"
        title="Sua casa conectada, do jeito que a família precisa."
        text="Internet por fibra óptica para todos aproveitarem ao mesmo tempo, com Wi-Fi para a rotina da casa."
      >
        <Button asChild variant="brand" size="xl">
          <a href="#disponibilidade">CONSULTAR DISPONIBILIDADE</a>
        </Button>
        <Button asChild variant="onDark" size="xl">
          <Link to="/assinar">ASSINE AGORA</Link>
        </Button>
      </PageHero>
      <ConnectedHome />
      <section className="bg-muted">
        <div className="container-page py-16 md:py-24">
          <SectionHeading eyebrow="Internet residencial" title="Planos para a sua casa." className="mb-10" />
          <PlansSection only="residencial" />
        </div>
      </section>
      <CoverageSection />
    </>
  );
}
