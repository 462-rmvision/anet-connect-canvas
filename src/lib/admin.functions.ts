import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { ROLES } from "./labels";

const inviteSchema = z.object({
  email: z.string().trim().toLowerCase().email("Informe um e-mail válido").max(160),
  role: z.enum(ROLES),
});

export type InviteResult =
  | { ok: false; error: string }
  | { ok: true; emailSent: boolean; note: string };

export const inviteStaff = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => inviteSchema.parse(d))
  .handler(async ({ data, context }): Promise<InviteResult> => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (isAdmin !== true) return { ok: false, error: "Apenas administradores podem convidar." };

    const { error } = await context.supabase
      .from("invitations")
      .insert({ email: data.email, role: data.role });
    if (error) return { ok: false, error: "Não foi possível registrar o convite." };

    try {
      const { getRequest } = await import("@tanstack/react-start/server");
      const { getIdentity } = await import("./identity.server");
      const origin = new URL(getRequest().url).origin;
      await getIdentity().inviteUser({ email: data.email, origin, languageCode: "pt-BR" });
      return { ok: true, emailSent: true, note: "Convite enviado por e-mail." };
    } catch (e) {
      const reason = String((e as { reason?: unknown }).reason ?? "");
      console.error("inviteUser failed", reason, e);
      if (reason === "EMAIL_ALREADY_EXISTS") {
        return {
          ok: true,
          emailSent: false,
          note: "Essa pessoa já tem conta. O acesso será liberado no próximo login dela.",
        };
      }
      if (reason === "ORIGIN_NOT_PUBLISHED") {
        return {
          ok: true,
          emailSent: false,
          note: "Acesso registrado, mas o e-mail de convite só é enviado pelo site publicado. Publique o site e convide novamente por lá.",
        };
      }
      return {
        ok: true,
        emailSent: false,
        note: "Acesso registrado, mas o e-mail de convite não foi enviado. Convide a pessoa em Mais → Usuários, no editor do projeto.",
      };
    }
  });
