import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const jsonResponse = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Metode tidak diizinkan." }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      console.error("[LOGIN] Konfigurasi environment Supabase tidak lengkap.", {
        hasUrl: !!supabaseUrl,
        hasAnonKey: !!anonKey,
        hasServiceRoleKey: !!serviceRoleKey,
      });
      return jsonResponse({ error: "Konfigurasi server login belum lengkap." }, 500);
    }

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ error: "Format permintaan login tidak valid." }, 400);
    }

    const username = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!username || !password) {
      return jsonResponse({ error: "Username dan password wajib diisi." }, 400);
    }

    if (!/^[a-z0-9._-]+$/.test(username)) {
      return jsonResponse({ error: "Username atau password salah." }, 401);
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: account, error: accountError } = await supabaseAdmin
      .from("user_roles")
      .select("user_id, role")
      .eq("username", username)
      .maybeSingle();

    if (accountError) {
      console.error("[LOGIN] Gagal mencari username di user_roles:", {
        message: accountError.message,
        code: accountError.code,
      });
      return jsonResponse({ error: "Server gagal memeriksa akun." }, 500);
    }

    if (!account) {
      console.warn("[LOGIN] Username tidak ditemukan.");
      return jsonResponse({ error: "Username atau password salah." }, 401);
    }

    if (!["admin", "witness", "admin_tim_1", "admin_tim_2", "admin_tim_3"].includes(account.role)) {
      console.warn("[LOGIN] Role akun tidak diizinkan.");
      return jsonResponse({ error: "Akun tidak memiliki akses aplikasi." }, 403);
    }

    const { data: userData, error: userError } =
      await supabaseAdmin.auth.admin.getUserById(account.user_id);

    if (userError || !userData.user?.email) {
      console.error("[LOGIN] Gagal mengambil akun Auth:", {
        message: userError?.message,
        code: userError?.code,
      });
      return jsonResponse({ error: "Server gagal memeriksa akun Auth." }, 500);
    }

    const supabaseAuth = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: loginData, error: loginError } =
      await supabaseAuth.auth.signInWithPassword({
        email: userData.user.email,
        password,
      });

    if (loginError || !loginData.session) {
      // Jangan pernah mencatat password, access token, atau refresh token.
      console.warn("[LOGIN] Auth menolak proses sign-in:", {
        message: loginError?.message,
        code: loginError?.code,
        status: loginError?.status,
        hasSession: !!loginData.session,
      });
      return jsonResponse({ error: "Username atau password salah." }, 401);
    }

    return jsonResponse({
      access_token: loginData.session.access_token,
      refresh_token: loginData.session.refresh_token,
      role: account.role,
      user: { id: loginData.user.id },
    });
  } catch (error) {
    console.error("[LOGIN] Kesalahan tak terduga:",
      error instanceof Error ? error.message : String(error));
    return jsonResponse({ error: "Terjadi kesalahan pada server." }, 500);
  }
});
