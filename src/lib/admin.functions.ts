import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const DEFAULT_USERNAME = "amantran_1313";
const DEFAULT_PASSWORD = "Sid@123";
const EMAIL_DOMAIN = "hotel.local";

export const ensureDefaultAdmin = createServerFn({ method: "POST" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const email = `${DEFAULT_USERNAME}@${EMAIL_DOMAIN}`;

  // Check whether any admin already exists
  const { data: existingRoles } = await supabaseAdmin
    .from("user_roles")
    .select("user_id")
    .eq("role", "admin")
    .limit(1);
  if (existingRoles && existingRoles.length > 0) {
    return { ok: true, created: false };
  }

  const { data: created, error: createErr } = await supabaseAdmin.auth.admin.createUser({
    email,
    password: DEFAULT_PASSWORD,
    email_confirm: true,
    user_metadata: { username: DEFAULT_USERNAME },
  });
  if (createErr || !created.user) {
    // user may already exist; look it up
    const { data: list } = await supabaseAdmin.auth.admin.listUsers();
    const found = list?.users.find((u) => u.email === email);
    if (!found) throw new Error(createErr?.message ?? "Failed to create admin");
    await supabaseAdmin.from("user_roles").upsert({ user_id: found.id, role: "admin" });
    return { ok: true, created: false };
  }

  await supabaseAdmin.from("user_roles").insert({ user_id: created.user.id, role: "admin" });
  return { ok: true, created: true };
});

export const updateAdminCredentials = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        userId: z.string().uuid(),
        username: z.string().min(3).max(40).regex(/^[a-zA-Z0-9_]+$/).optional(),
        password: z.string().min(6).max(72).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // verify user is admin
    const { data: roles } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", data.userId)
      .eq("role", "admin")
      .maybeSingle();
    if (!roles) throw new Error("Not an admin user");

    const updates: { email?: string; password?: string; user_metadata?: Record<string, string> } = {};
    if (data.username) {
      updates.email = `${data.username}@${EMAIL_DOMAIN}`;
      updates.user_metadata = { username: data.username };
    }
    if (data.password) updates.password = data.password;

    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.userId, updates);
    if (error) throw new Error(error.message);
    return { ok: true, email: updates.email };
  });
