import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const jsonResponse = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const teamAdmins = [
  { username: "admin1", role: "admin_tim_1" },
  { username: "admin2", role: "admin_tim_2" },
  { username: "admin3", role: "admin_tim_3" },
] as const;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return jsonResponse({ error: "Metode tidak diizinkan." }, 405);

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const authHeader = req.headers.get("Authorization");
    const initialPassword = Deno.env.get("TEAM_ADMIN_INITIAL_PASSWORD");
    if (!supabaseUrl || !anonKey || !serviceRoleKey || !initialPassword) {
      return jsonResponse({ error: "Konfigurasi server belum lengkap. Pastikan TEAM_ADMIN_INITIAL_PASSWORD sudah disetel sebagai secret." }, 500);
    }
    if (!authHeader) return jsonResponse({ error: "Token login tidak ditemukan." }, 401);

    const token = authHeader.replace(/^Bearer\s+/i, "");
    const supabaseAuth = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: caller, error: callerError } = await supabaseAuth.auth.getUser(token);
    if (callerError || !caller.user) return jsonResponse({ error: "Sesi login tidak valid." }, 401);

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: callerRole, error: roleError } = await admin
      .from("user_roles").select("role").eq("user_id", caller.user.id).maybeSingle();
    if (roleError || callerRole?.role !== "admin") {
      return jsonResponse({ error: "Hanya Super Admin yang boleh membuat akun Admin Tim." }, 403);
    }

    const results: Array<{ username: string; role: string; status: string }> = [];
    for (const item of teamAdmins) {
      const email = `${item.username}@witness.pilkadespelangan.com`;
      const { data: existingRole, error: existingRoleError } = await admin
        .from("user_roles").select("user_id, role").eq("username", item.username).maybeSingle();
      if (existingRoleError) throw existingRoleError;

      if (existingRole) {
        if (existingRole.role !== item.role) {
          return jsonResponse({
            error: `Username ${item.username} sudah digunakan oleh role ${existingRole.role}. Tidak ada akun yang diubah untuk username ini.`,
            completed: results,
          }, 409);
        }
        const { error: updateError } = await admin.auth.admin.updateUserById(existingRole.user_id, {
          password: initialPassword,
          email,
          email_confirm: true,
        });
        if (updateError) throw new Error(`Gagal memperbarui ${item.username}: ${updateError.message}`);
        results.push({ username: item.username, role: item.role, status: "password_diperbarui" });
        continue;
      }

      const { data: created, error: createError } = await admin.auth.admin.createUser({
        email,
        password: initialPassword,
        email_confirm: true,
      });
      if (createError || !created.user) {
        throw new Error(`Gagal membuat ${item.username}: ${createError?.message || "Auth user tidak terbentuk."}`);
      }

      const { error: insertError } = await admin.from("user_roles").insert({
        user_id: created.user.id,
        role: item.role,
        username: item.username,
      });
      if (insertError) {
        await admin.auth.admin.deleteUser(created.user.id);
        throw new Error(`Gagal menyimpan role ${item.username}: ${insertError.message}`);
      }
      results.push({ username: item.username, role: item.role, status: "dibuat" });
    }

    return jsonResponse({
      message: "Akun Admin Tim 1, 2, dan 3 berhasil disiapkan. Password awal masing-masing sudah disetel melalui secret server.",
      accounts: results,
    }, 200);
  } catch (error) {
    console.error("Create team admins error:", error instanceof Error ? error.message : String(error));
    return jsonResponse({ error: error instanceof Error ? error.message : "Terjadi kesalahan server." }, 500);
  }
});
