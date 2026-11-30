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

    const authHeader = req.headers.get("Authorization");

    if (!authHeader) {
      return jsonResponse({ error: "Token login tidak ditemukan." }, 401);
    }

    const token = authHeader.replace(/^Bearer\s+/i, "");

    const supabaseAuth = createClient(supabaseUrl, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data: userData, error: userError } =
      await supabaseAuth.auth.getUser(token);

    if (userError || !userData.user) {
      return jsonResponse({ error: "Sesi login tidak valid." }, 401);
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

    const { data: adminRole, error: roleError } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", userData.user.id)
      .maybeSingle();

    if (roleError || adminRole?.role !== "admin") {
      return jsonResponse({
        error: "Akses ditolak. Hanya admin yang boleh membuat akun saksi.",
      }, 403);
    }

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
        error: "Username hanya boleh menggunakan huruf kecil, angka, titik, garis bawah, dan tanda hubung.",
      }, 400);
    }

    if (password.length < 3 || password.length > 6) {
      return jsonResponse({
        error: "Password harus minimal 3 dan maksimal 6 karakter.",
      }, 400);
    }

    const { data: existingUser, error: existingError } =
      await supabaseAdmin
        .from("user_roles")
        .select("user_id")
        .eq("username", username)
        .maybeSingle();

    if (existingError) {
      return jsonResponse({
        error: "Gagal memeriksa username: " + existingError.message,
      }, 500);
    }

    if (existingUser) {
      return jsonResponse({
        error: "Username sudah digunakan. Silakan gunakan username lain.",
      }, 409);
    }

    const email = `${username}@witness.pilkadespelangan.com`;

    const { data: newUser, error: createError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

    if (createError || !newUser.user) {
      return jsonResponse({
        error: createError?.message || "Gagal membuat akun saksi.",
      }, 400);
    }

    const { error: insertError } = await supabaseAdmin
      .from("user_roles")
      .insert({
        user_id: newUser.user.id,
        role: "witness",
        username,
      });

    if (insertError) {
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id);

      return jsonResponse({
        error: "Gagal menyimpan role saksi: " + insertError.message,
      }, 500);
    }

    const { error: profileError } = await supabaseAdmin
      .from("witness_profiles")
      .insert({
        user_id: newUser.user.id,
        username,
        email,
      });

    if (profileError) {
      await supabaseAdmin
        .from("user_roles")
        .delete()
        .eq("user_id", newUser.user.id);

      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id);

      return jsonResponse({
        error: "Gagal menyimpan profil saksi: " + profileError.message,
      }, 500);
    }

    return jsonResponse({
      message: "Akun saksi berhasil dibuat.",
      user_id: newUser.user.id,
      username,
      role: "witness",
    }, 201);

  } catch (error) {
    console.error("Create witness error:", error);

    return jsonResponse({
      error: "Terjadi kesalahan pada server.",
    }, 500);
  }
});