import { useEffect, useRef, type ReactNode } from "react";

import logoAsset from "@/assets/logo.png.asset.json";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <img
      src={logoAsset.url}
      alt="A-NET Telecom"
      width={526}
      height={230}
      className={cn("h-9 w-auto", className)}
    />
  );
}

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.84 9.84 0 0 0 12.04 2Zm0 1.67c2.2 0 4.27.86 5.82 2.42a8.2 8.2 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23-1.48 0-2.93-.39-4.19-1.15l-.3-.17-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.25 8.25-8.25ZM8.53 7.33c-.16 0-.43.06-.66.31-.22.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.13.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.6.19 1.14.16 1.57.1.48-.07 1.47-.6 1.68-1.18.2-.58.2-1.08.14-1.18-.06-.11-.22-.17-.47-.3-.25-.12-1.47-.72-1.69-.81-.23-.08-.4-.12-.56.13-.16.25-.64.8-.78.97-.15.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.84-.2-.49-.4-.42-.56-.43h-.48Z" />
    </svg>
  );
}

/** Linhas discretas de fibra óptica, usadas sobre fundos escuros ou laranja. */
export function FiberLines({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 600"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
    >
      <path d="M-50 520 C 250 380, 420 560, 700 400 S 1100 180, 1260 240" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
      <path d="M-50 470 C 220 300, 480 520, 760 330 S 1080 120, 1260 150" stroke="currentColor" strokeWidth="1" opacity="0.25" />
      <path className="fiber-line" d="M-50 520 C 250 380, 420 560, 700 400 S 1100 180, 1260 240" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
      <path className="fiber-line" style={{ animationDelay: "-4s" }} d="M-50 470 C 220 300, 480 520, 760 330 S 1080 120, 1260 150" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

/** Entrada suave ao rolar. O conteúdo já vem visível do servidor. */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add("reveal-pending");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.classList.add("reveal-in");
          el.classList.remove("reveal-pending");
          io.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  text,
  className,
  dark,
}: {
  eyebrow: string;
  title: string;
  text?: string;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <p className="eyebrow text-primary">{eyebrow}</p>
      <h2
        className={cn(
          "mt-3 text-3xl font-bold leading-tight text-balance md:text-4xl",
          dark ? "text-ink-foreground" : "text-foreground",
        )}
      >
        {title}
      </h2>
      {text && (
        <p className={cn("mt-4 text-base leading-relaxed", dark ? "text-ink-muted" : "text-muted-foreground")}>
          {text}
        </p>
      )}
    </div>
  );
}

export function PageHero({ eyebrow, title, text, children }: { eyebrow: string; title: string; text: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-ink pt-32 pb-16 text-primary md:pt-40 md:pb-20">
      <FiberLines className="opacity-35" />
      <div className="container-page relative">
        <p className="eyebrow text-primary">{eyebrow}</p>
        <h1 className="hero-rise mt-4 max-w-3xl text-4xl font-extrabold leading-[1.08] text-balance text-ink-foreground md:text-5xl">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-muted md:text-lg">{text}</p>
        {children && <div className="mt-8 flex flex-col gap-3 sm:flex-row">{children}</div>}
      </div>
    </section>
  );
}
