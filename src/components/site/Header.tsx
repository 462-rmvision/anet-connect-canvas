import { Link, useLocation } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useSite } from "@/hooks/use-site";
import { cn } from "@/lib/utils";

import { Logo, WhatsAppIcon } from "./bits";

export const NAV = [
  { to: "/", label: "Início" },
  { to: "/planos", label: "Planos de Internet" },
  { to: "/para-sua-casa", label: "Para sua casa" },
  { to: "/para-sua-empresa", label: "Para sua empresa" },
  { to: "/sobre", label: "Sobre nós" },
  { to: "/atendimento", label: "Atendimento" },
  { to: "/area-do-cliente", label: "Área do Cliente" },
] as const;

export const WA_DEFAULT = "Olá! Gostaria de conhecer os planos de internet da A-NET Telecom.";

export function SiteHeader() {
  const { wa } = useSite();
  const pathname = useLocation({ select: (l) => l.pathname });
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Pages without a dark opening band keep the header solid.
  const solid = scrolled || pathname === "/assinar";

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        solid ? "bg-background/95 shadow-soft backdrop-blur-md" : "bg-transparent",
      )}
    >
      <div className="container-page flex h-16 items-center justify-between gap-4 lg:h-20">
        <Link
          to="/"
          aria-label="A-NET Telecom, página inicial"
          className={cn(
            "shrink-0 rounded-xl transition-all duration-300",
            solid ? "" : "bg-background px-3 py-1.5 shadow-soft",
          )}
        >
          <Logo className="h-8 lg:h-9" />
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-1 xl:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className={cn(
                "rounded-full px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors",
                solid
                  ? "text-foreground/80 hover:text-primary data-[status=active]:text-primary"
                  : "text-ink-foreground/90 hover:text-ink-foreground data-[status=active]:text-ink-foreground data-[status=active]:underline data-[status=active]:decoration-primary data-[status=active]:decoration-2 data-[status=active]:underline-offset-8",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={wa(WA_DEFAULT)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Falar pelo WhatsApp"
            className="inline-flex size-10 items-center justify-center rounded-full bg-whatsapp text-whatsapp-foreground transition-transform hover:scale-105"
          >
            <WhatsAppIcon className="size-5" />
          </a>
          <Button asChild variant="brand" size="xl" className="hidden h-10 px-5 sm:inline-flex">
            <Link to="/assinar">ASSINE AGORA</Link>
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Abrir menu"
                className={cn(
                  "inline-flex size-10 items-center justify-center rounded-full xl:hidden",
                  solid ? "text-foreground hover:bg-muted" : "bg-ink/40 text-ink-foreground backdrop-blur-sm",
                )}
              >
                <Menu className="size-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="flex w-[86vw] max-w-sm flex-col gap-0 p-0">
              <SheetTitle className="border-b px-6 py-5">
                <Logo className="h-8" />
                <span className="sr-only">Menu</span>
              </SheetTitle>
              <nav aria-label="Menu" className="flex flex-1 flex-col overflow-y-auto px-3 py-4">
                {NAV.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    activeOptions={{ exact: item.to === "/" }}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "rounded-xl px-4 py-3.5 text-base font-semibold text-foreground transition-colors hover:bg-muted data-[status=active]:bg-accent data-[status=active]:text-accent-foreground",
                      pathname === item.to && "bg-accent",
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="grid gap-3 border-t p-5">
                <Button asChild variant="brand" size="xl" className="w-full">
                  <Link to="/assinar" onClick={() => setOpen(false)}>
                    ASSINE AGORA
                  </Link>
                </Button>
                <Button asChild variant="whatsapp" size="xl" className="w-full">
                  <a href={wa(WA_DEFAULT)} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon className="size-5" /> WhatsApp
                  </a>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
