// Created by the Lovable Auth integration. Edit to tune SDK options; it is
// only re-created when deleted.
import { createAuthServer, type AuthServer } from "@lovable.dev/lovable-auth-js/server";

import { AUTH_SETUP } from "@/integrations/auth/setup";

const FIRST_ADMIN_EMAIL = "maikerailsonn4@gmail.com";

let instance: AuthServer | null = null;

export function getAuth(): AuthServer {
  if (!instance) {
    instance = createAuthServer({
      setup: AUTH_SETUP,
      trustRequestOrigin: true,
      errorURL: "/admin",
      hooks: {
        session: {
          create: {
            // Applies pending staff invitations: grants the invited role once.
            before: async ({ user }) => {
              if (!user.email) return;
              try {
                const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
                if (user.email.trim().toLowerCase() === FIRST_ADMIN_EMAIL) {
                  const { error: firstAdminError } = await supabaseAdmin
                    .from("user_roles")
                    .upsert(
                      { user_id: user.id, role: "admin", email: user.email },
                      { onConflict: "user_id,role", ignoreDuplicates: true },
                    );
                  if (firstAdminError) throw firstAdminError;
                }
                const pattern = user.email.replace(/[\\%_]/g, "\\$&");
                const { data: invites, error } = await supabaseAdmin
                  .from("invitations")
                  .select("id, role")
                  .is("used_at", null)
                  .ilike("email", pattern);
                if (error) throw error;
                for (const invite of invites ?? []) {
                  const { error: roleError } = await supabaseAdmin
                    .from("user_roles")
                    .upsert(
                      { user_id: user.id, role: invite.role, email: user.email },
                      { onConflict: "user_id,role", ignoreDuplicates: true },
                    );
                  if (roleError) throw roleError;
                  await supabaseAdmin
                    .from("invitations")
                    .update({ used_at: new Date().toISOString() })
                    .eq("id", invite.id);
                }
              } catch (error) {
                console.error("Could not apply staff invitations", error);
              }
            },
          },
        },
      },
    });
  }
  return instance;
}
