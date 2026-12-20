import { Link } from "@tanstack/react-router";
import { ArrowRight, Cable, Gauge, Headset, Instagram, ShieldCheck, Smartphone, Video } from "lucide-react";

import estudos from "@/assets/estudos.jpg.asset.json";
import filmes from "@/assets/filmes.jpg.asset.json";
import games from "@/assets/games.jpg.asset.json";
import trabalho from "@/assets/trabalho.jpg.asset.json";
import { Button } from "@/components/ui/button";
import { useSite } from "@/hooks/use-site";

import { FiberLines, Reveal, SectionHeading } from "./bits";
import { CoverageForm } from "./forms";

const FEATURES = [
  { icon: Gauge, title: "Alta velocidade", text: "Para assistir, jogar, estudar e trabalhar ao mesmo tempo, sem disputa pela conexão." },
  { icon: ShieldCheck, title: "Conexão estável", text: "Uma rede pensada para manter você conectado nos momentos que importam." },
  { icon: Headset, title: "Atendimento humanizado", text: "Gente de verdade, que escuta e acompanha o seu atendimento até resolver." },
  { icon: Cable, title: "Tecnologia em fibra óptica", text: "A fibra chega até o seu endereço, com sinal de qualidade do começo ao fim." },
];

export function Features() {
  return (
    <section className="container-page py-20 md:py-28">
      <SectionHeading eyebrow="Por que A-NET" title="Conexão de verdade começa por quem cuida dela." />
      <Reveal className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f, i) => (
          <div key={f.title} className="border-t-2 border-foreground/10 pt-6">
            <div className="flex items-center justify-between">
              <f.icon className="size-8 text-primary" strokeWidth={1.6} />
              <span className="font-display text-sm font-bold text-muted-foreground">0{i + 1}</span>
            </div>
            <h3 className="mt-5 text-lg font-bold">{f.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}

const MOMENTS = [
  { img: filmes, title: "Filmes e séries", text: "Prepare a pipoca e aproveite a sessão.", tall: true },
  { img: games, title: "Jogos online", text: "Para entrar na partida com confiança." },
  { img: estudos, title: "Estudos", text: "Aulas, pesquisas e trabalhos em dia." },
  { img: trabalho, title: "Trabalho remoto", text: "Reuniões e entregas no seu ritmo.", tall: true },
];

export function ConnectedHome() {
  return (
    <section className="container-page py-20 md:py-28">
      <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <SectionHeading
          eyebrow="Casa conectada"
          title="Uma conexão para todos os momentos."
          text="Da sala ao quarto, do trabalho ao descanso: a internet acompanha a rotina de toda a família."
        />
        <ul className="grid gap-3 text-sm font-semibold sm:grid-cols-2 lg:grid-cols-1">
          <li className="flex items-center gap-3"><Video className="size-5 text-primary" /> Videochamadas</li>
          <li className="flex items-center gap-3"><Smartphone className="size-5 text-primary" /> Dispositivos inteligentes</li>
        </ul>
      </div>
      <Reveal className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
        {MOMENTS.map((m) => (
          <figure
            key={m.title}
            className={`group relative overflow-hidden rounded-3xl bg-muted ${m.tall ? "aspect-[4/5] lg:mt-10" : "aspect-[4/5]"}`}
          >
            <img
              src={m.img.url}
              alt={m.title}
              width={1152}
              height={1440}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink/85 to-transparent p-4 pt-16 text-ink-foreground md:p-5 md:pt-20">
              <p className="font-display text-base font-bold md:text-lg">{m.title}</p>
              <p className="mt-0.5 hidden text-sm text-ink-foreground/80 sm:block">{m.text}</p>
            </figcaption>
          </figure>
        ))}
      </Reveal>
    </section>
  );
}

export function CoverageSection() {
  return (
    <section id="disponibilidade" className="scroll-mt-24 bg-muted">
      <div className="container-page grid gap-0 py-20 md:py-28 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="relative overflow-hidden rounded-t-3xl bg-brand-gradient p-8 text-primary-foreground md:p-12 lg:rounded-l-3xl lg:rounded-tr-none">
          <FiberLines className="opacity-60" />
          <div className="relative">
            <p className="eyebrow">Verifique a disponibilidade</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-balance md:text-4xl">
              A A-NET atende o seu endereço?
            </h2>
            <p className="mt-4 max-w-sm leading-relaxed text-primary-foreground/90">
              Informe onde você quer a instalação. Nossa equipe consulta a disponibilidade e
              retorna com as opções para o seu endereço.
            </p>
          </div>
        </div>
        <div className="rounded-b-3xl bg-card p-6 shadow-soft md:p-10 lg:rounded-r-3xl lg:rounded-bl-none">
          <CoverageForm />
        </div>
      </div>
    </section>
  );
}

export function InstagramSection() {
  const { posts, settings } = useSite();
  const profile = `https://www.instagram.com/${settings.instagram}/`;
  return (
    <section className="container-page py-20 md:py-28">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <SectionHeading
          eyebrow="Instagram"
          title={`@${settings.instagram}`}
          text="Campanhas, comunicados e dicas de conectividade no nosso perfil oficial."
        />
        <Button asChild variant="outline" size="xl">
          <a href={profile} target="_blank" rel="noopener noreferrer">
            <Instagram className="size-4" /> SEGUIR NO INSTAGRAM
          </a>
        </Button>
      </div>
      {posts.length > 0 ? (
        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
          {posts.map((p) => (
            <a
              key={p.id}
              href={p.post_url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block aspect-square overflow-hidden rounded-2xl bg-brand-gradient"
            >
              {p.image_url && (
                <img src={p.image_url} alt={p.caption || "Publicação da A-NET Telecom"} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              )}
              {p.caption && (
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink/85 to-transparent p-3 pt-10 text-xs font-medium text-ink-foreground md:text-sm">
                  {p.caption}
                </span>
              )}
            </a>
          ))}
        </div>
      ) : (
        <a
          href={profile}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative mt-10 flex flex-col gap-4 overflow-hidden rounded-3xl bg-brand-gradient p-8 text-primary-foreground md:flex-row md:items-center md:justify-between md:p-12"
        >
          <FiberLines className="opacity-50" />
          <p className="relative max-w-xl font-display text-2xl font-bold leading-snug md:text-3xl">
            Veja as publicações mais recentes direto no nosso perfil.
          </p>
          <span className="relative inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider">
            Abrir Instagram <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </span>
        </a>
      )}
    </section>
  );
}

export function Banners() {
  const { banners } = useSite();
  if (banners.length === 0) return null;
  return (
    <section aria-label="Destaques" className="container-page grid gap-5 pb-4 md:grid-cols-2">
      {banners.map((b) => {
        const inner = (
          <>
            {b.image_url && <img src={b.image_url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
            <div className="absolute inset-0 bg-linear-to-r from-ink/85 to-ink/20" />
            <div className="relative max-w-sm">
              <h3 className="text-2xl font-bold text-balance">{b.title}</h3>
              {b.subtitle && <p className="mt-2 text-sm text-ink-foreground/85">{b.subtitle}</p>}
              {b.cta_label && b.link_url && (
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-primary">
                  {b.cta_label} <ArrowRight className="size-4" />
                </span>
              )}
            </div>
          </>
        );
        const cls = "relative flex min-h-56 items-end overflow-hidden rounded-3xl bg-ink p-7 text-ink-foreground";
        return b.link_url ? (
          <a key={b.id} href={b.link_url} className={cls}>{inner}</a>
        ) : (
          <div key={b.id} className={cls}>{inner}</div>
        );
      })}
    </section>
  );
}

export function PlansCta() {
  return (
    <div className="mt-10 text-center">
      <Link to="/planos" className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-primary hover:underline">
        Ver todos os planos <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}
