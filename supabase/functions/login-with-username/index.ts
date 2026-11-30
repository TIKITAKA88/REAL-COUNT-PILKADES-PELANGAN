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
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const body = await req.json();
    const username = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!username || !password) {
      return jsonResponse({
        error: "Username dan password wajib diisi.",
      }, 400);
    }

    if (!/^[a-z0-9._-]+$/.test(username)) {
      return jsonResponse({
        error: "Username atau password salah.",
      }, 401);
    }

    const supabaseAdmin = createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      },
    );

    const { data: account, error: accountError } =
      await supabaseAdmin
        .from("user_roles")
        .select("user_id, role")
        .eq("username", username)
        .maybeSingle();

    if (accountError || !account) {
      return jsonResponse({
        error: "Username atau password salah.",
      }, 401);
    }

    if (!["admin", "witness"].includes(account.role)) {
      return jsonResponse({
        error: "Akun tidak memiliki akses aplikasi.",
      }, 403);
    }

    const { data: userData, error: userError } =
      await supabaseAdmin.auth.admin.getUserById(account.user_id);

    if (userError || !userData.user?.email) {
      return jsonResponse({
        error: "Username atau password salah.",
      }, 401);
    }

    const supabaseAuth = createClient(
      supabaseUrl,
      anonKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      },
    );

    const { data: loginData, error: loginError } =
      await supabaseAuth.auth.signInWithPassword({
        email: userData.user.email,
        password,
      });

    if (loginError || !loginData.session) {
      return jsonResponse({
        error: "Username atau password salah.",
      }, 401);
    }

    return jsonResponse({
      access_token: loginData.session.access_token,
      refresh_token: loginData.session.refresh_token,
      role: account.role,
      user: {
        id: loginData.user.id,
      },
    });
  } catch (error) {
    console.error("Username login error:", error);

    return jsonResponse({
      error: "Terjadi kesalahan pada server.",
    }, 500);
  }
});