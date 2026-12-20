import { createFileRoute } from "@tanstack/react-router";

import { PageHero } from "@/components/site/bits";
import { useSite } from "@/hooks/use-site";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/termos")({
  head: () => ({ meta: seo("Termos de Uso | A-NET Telecom", "Condições de uso do site da A-NET Telecom.") }),
  component: Page,
});

function Page() {
  const { settings } = useSite();
  return (
    <>
      <PageHero eyebrow="A-NET Telecom" title="Termos de Uso" text="Condições de uso do site da A-NET Telecom." />
      <article className="container-page max-w-3xl space-y-8 py-16 leading-relaxed text-muted-foreground md:py-24 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-foreground">
        <section><h2>Sobre este site</h2><p>Este site apresenta a A-NET Telecom e seus serviços, e permite solicitar contato, consulta de disponibilidade, contratação e atendimento.</p></section>
        <section><h2>Solicitações e contratação</h2><p>O envio de um formulário registra um pedido e não representa, por si só, a contratação do serviço nem a confirmação de disponibilidade no endereço. A contratação depende de análise, confirmação pela equipe e das condições informadas no momento do atendimento.</p></section>
        <section><h2>Planos e valores</h2><p>Planos, valores e condições exibidos podem ser alterados. Prevalecem as condições confirmadas pela equipe no ato da contratação.</p></section>
        <section><h2>Uso adequado</h2><p>Ao usar o site, você se compromete a informar dados verdadeiros e a não utilizar os formulários para fins indevidos.</p></section>
        <section><h2>Dados pessoais</h2><p>O tratamento de dados pessoais segue a nossa Política de Privacidade.</p></section>
        <section>
          <h2>Contato</h2>
          <p>Dúvidas ou solicitações: {settings.email} ou {settings.phone}.</p>
        </section>
      </article>
    </>
  );
}
