import { createFileRoute } from "@tanstack/react-router";

const PATHS = [
  "/",
  "/planos",
  "/para-sua-casa",
  "/para-sua-empresa",
  "/sobre",
  "/atendimento",
  "/area-do-cliente",
  "/assinar",
  "/privacidade",
  "/termos",
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const origin = new URL(request.url).origin;
        const urls = PATHS.map((p) => `<url><loc>${origin}${p}</loc></url>`).join("");
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
          { headers: { "Content-Type": "application/xml; charset=utf-8" } },
        );
      },
    },
  },
});
