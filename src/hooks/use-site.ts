import { getRouteApi } from "@tanstack/react-router";

import { whatsappLink } from "@/lib/format";
import type { SiteData } from "@/lib/site-data";

const rootApi = getRouteApi("__root__");

export function useSite(): SiteData & { wa: (message: string) => string } {
  const data = rootApi.useLoaderData();
  return { ...data, wa: (message: string) => whatsappLink(data.settings.whatsapp, message) };
}
