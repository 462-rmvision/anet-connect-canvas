import { Link } from "@tanstack/react-router";
import { Clock, Instagram, Mail, MapPin, Phone } from "lucide-react";

import { useSite } from "@/hooks/use-site";

import { Logo, WhatsAppIcon } from "./bits";
import { NAV, WA_DEFAULT } from "./Header";

export function SiteFooter() {
  const { settings, wa } = useSite();
  const link = "text-sm text-ink-muted transition-colors hover:text-ink-foreground";
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div>
          <span className="inline-block rounded-xl bg-background px-4 py-2">
            <Logo className="h-9" />
          </span>
          {settings.footer_description && (
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink-muted">
              {settings.footer_description}
            </p>
          )}
          <a
            href={`https://www.instagram.com/${settings.instagram}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold hover:text-primary"
          >
            <Instagram className="size-4" /> @{settings.instagram}
          </a>
        </div>

        <nav aria-label="Rodapé">
          <h2 className="eyebrow text-primary">Navegação</h2>
          <ul className="mt-4 grid gap-2.5">
            {NAV.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className={link}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="eyebrow text-primary">Serviços</h2>
          <ul className="mt-4 grid gap-2.5">
            <li><Link to="/planos" className={link}>Planos</Link></li>
            <li><Link to="/assinar" className={link}>Assinar</Link></li>
            <li><Link to="/area-do-cliente" className={link}>Área do Cliente</Link></li>
            <li><Link to="/atendimento" className={link}>Suporte</Link></li>
            <li><Link to="/privacidade" className={link}>Política de privacidade</Link></li>
            <li><Link to="/termos" className={link}>Termos de uso</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="eyebrow text-primary">Contato</h2>
          <ul className="mt-4 grid gap-3 text-sm text-ink-muted">
            <li>
              <a href={wa(WA_DEFAULT)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 hover:text-ink-foreground">
                <WhatsAppIcon className="size-4 shrink-0 text-whatsapp" /> WhatsApp {settings.phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="size-4 shrink-0 text-primary" /> {settings.phone}
            </li>
            <li>
              <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-2.5 break-all hover:text-ink-foreground">
                <Mail className="size-4 shrink-0 text-primary" /> {settings.email}
              </a>
            </li>
            {settings.address && (
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" /> {settings.address}
              </li>
            )}
            {settings.hours && (
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-primary" /> {settings.hours}
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-soft">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} A-NET Telecom. Todos os direitos reservados.</p>
          <Link to="/admin" className="hover:text-ink-foreground">
            Acesso da equipe
          </Link>
        </div>
      </div>
    </footer>
  );
}
