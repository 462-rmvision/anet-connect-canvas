import { createFileRoute } from "@tanstack/react-router";

import { PageHero } from "@/components/site/bits";
import { useSite } from "@/hooks/use-site";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/privacidade")({
  head: () => ({ meta: seo("Política de Privacidade | A-NET Telecom", "Como a A-NET Telecom coleta, usa e protege os dados pessoais informados neste site, de acordo com a LGPD.") }),
  component: Page,
});

function Page() {
  const { settings } = useSite();
  return (
    <>
      <PageHero eyebrow="A-NET Telecom" title="Política de Privacidade" text="Como a A-NET Telecom coleta, usa e protege os dados pessoais informados neste site, de acordo com a LGPD." />
      <article className="container-page max-w-3xl space-y-8 py-16 leading-relaxed text-muted-foreground md:py-24 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-foreground">
        <section><h2>Dados que coletamos</h2><p>Coletamos apenas os dados que você informa nos formulários do site: nome, telefone, e-mail, CPF e endereço, conforme o tipo de solicitação (consulta de disponibilidade, contratação, orçamento empresarial ou atendimento).</p></section>
        <section><h2>Para que usamos</h2><p>Os dados são usados para responder à sua solicitação, verificar a disponibilidade do serviço, dar andamento a pedidos de contratação e prestar atendimento. Não vendemos dados pessoais.</p></section>
        <section><h2>Base legal e consentimento</h2><p>O tratamento ocorre com o seu consentimento, registrado no envio de cada formulário, e para procedimentos preliminares a um contrato solicitado por você, nos termos da Lei Geral de Proteção de Dados (Lei nº 13.709/2018).</p></section>
        <section><h2>Acesso e segurança</h2><p>As solicitações ficam armazenadas em ambiente com acesso restrito a pessoas autorizadas da equipe A-NET Telecom, que precisam se identificar para consultá-las.</p></section>
        <section><h2>Seus direitos</h2><p>Você pode pedir a confirmação, o acesso, a correção ou a exclusão dos seus dados, e retirar o consentimento, pelos canais de contato abaixo.</p></section>
        <section><h2>Cookies</h2><p>Este site usa apenas recursos essenciais ao seu funcionamento, como a sessão de acesso da equipe ao painel. Não usamos cookies de publicidade.</p></section>
        <section>
          <h2>Contato</h2>
          <p>Dúvidas ou solicitações: {settings.email} ou {settings.phone}.</p>
        </section>
      </article>
    </>
  );
}
