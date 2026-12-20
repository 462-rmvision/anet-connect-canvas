import { createFileRoute } from "@tanstack/react-router";

import { PageHero, WhatsAppIcon } from "@/components/site/bits";
import { PlansSection } from "@/components/site/Plans";
import { CoverageSection } from "@/components/site/sections";
import { Button } from "@/components/ui/button";
import { useSite } from "@/hooks/use-site";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/planos")({
  head: () => ({
    meta: seo(
      "Planos de Internet | A-NET Telecom",
      "Conheça os planos de internet fibra óptica da A-NET Telecom para residências e empresas e contrate online.",
    ),
  }),
  component: Page,
});

function Page() {
  const { wa } = useSite();
  return (
    <>
      <PageHero
        eyebrow="Planos de internet"
        title="Planos para cada jeito de se conectar."
        text="Compare as opções para a sua casa e para a sua empresa. Se preferir, nossa equipe ajuda você a escolher."
      >
        <Button asChild variant="whatsapp" size="xl">
          <a href={wa("Olá! Gostaria de conhecer os planos de internet da A-NET Telecom.")} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="size-5" /> FALAR COM A EQUIPE
          </a>
        </Button>
      </PageHero>
      <section className="bg-muted">
        <div className="container-page py-16 md:py-24">
          <PlansSection />
        </div>
      </section>
      <CoverageSection />
    </>
  );
}
