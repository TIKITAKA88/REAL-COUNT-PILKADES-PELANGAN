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
      .eq("role", "admin")
      .maybeSingle();

    if (roleError || !adminRole) {
      return jsonResponse({
        error: "Akses ditolak. Hanya admin yang boleh mengelola akun saksi.",
      }, 403);
    }

    const body = await req.json();
    const action = String(body.action || "");
    const targetUserId = String(body.user_id || "");

    if (!targetUserId) {
      return jsonResponse({ error: "ID akun saksi wajib diisi." }, 400);
    }

    const { data: targetRole, error: targetError } = await supabaseAdmin
      .from("user_roles")
      .select("user_id, role, username")
      .eq("user_id", targetUserId)
      .eq("role", "witness")
      .maybeSingle();

    if (targetError || !targetRole) {
      return jsonResponse({ error: "Akun saksi tidak ditemukan." }, 404);
    }

    // ==========================================
    // UBAH USERNAME
    // ==========================================
    if (action === "update_username") {
      const username = String(body.username || "")
        .trim()
        .toLowerCase();

      if (!username) {
        return jsonResponse({ error: "Username wajib diisi." }, 400);
      }

      if (!/^[a-z0-9._-]+$/.test(username)) {
        return jsonResponse({
          error: "Format username tidak valid.",
        }, 400);
      }

      const { data: duplicate, error: duplicateError } =
        await supabaseAdmin
          .from("user_roles")
          .select("user_id")
          .eq("username", username)
          .neq("user_id", targetUserId)
          .maybeSingle();

      if (duplicateError) {
        return jsonResponse({
          error: "Gagal memeriksa username: " + duplicateError.message,
        }, 500);
      }

      if (duplicate) {
        return jsonResponse({
          error: "Username sudah digunakan.",
        }, 409);
      }

      const email = `${username}@witness.pilkadespelangan.com`;

      const { error: authUpdateError } =
        await supabaseAdmin.auth.admin.updateUserById(targetUserId, {
          email,
          email_confirm: true,
        });

      if (authUpdateError) {
        return jsonResponse({
          error: "Gagal memperbarui akun login: " + authUpdateError.message,
        }, 500);
      }

      const { error: roleUpdateError } = await supabaseAdmin
        .from("user_roles")
        .update({ username })
        .eq("user_id", targetUserId)
        .eq("role", "witness");

      if (roleUpdateError) {
        return jsonResponse({
          error: "Gagal memperbarui username: " + roleUpdateError.message,
        }, 500);
      }

      const { error: profileUpdateError } = await supabaseAdmin
        .from("witness_profiles")
        .update({ username, email })
        .eq("user_id", targetUserId);

      if (profileUpdateError) {
        return jsonResponse({
          error: "Username login sudah diperbarui, tetapi profil gagal diperbarui: " +
            profileUpdateError.message,
        }, 500);
      }

      return jsonResponse({
        message: "Username saksi berhasil diperbarui.",
        username,
      });
    }

    // ==========================================
    // UBAH PASSWORD
    // ==========================================
    if (action === "update_password") {
      const password = String(body.password || "");

      if (password.length < 3 || password.length > 6) {
        return jsonResponse({
          error: "Password harus 3 sampai 6 karakter.",
        }, 400);
      }

      const { error: passwordError } =
        await supabaseAdmin.auth.admin.updateUserById(targetUserId, {
          password,
        });

      if (passwordError) {
        return jsonResponse({
          error: "Gagal memperbarui password: " + passwordError.message,
        }, 400);
      }

      return jsonResponse({
        message: "Password saksi berhasil diperbarui.",
      });
    }

    // ==========================================
    // UBAH PENUGASAN TPS
    // ==========================================
    if (action === "assign_tps") {
      const tpsId = String(body.tps_id || "").trim();

      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

      if (!uuidRegex.test(tpsId)) {
        return jsonResponse({ error: "ID TPS tidak valid." }, 400);
      }

      const { data: tps, error: tpsError } = await supabaseAdmin
        .from("polling_stations")
        .select("id")
        .eq("id", tpsId)
        .maybeSingle();

      if (tpsError || !tps) {
        return jsonResponse({ error: "TPS tidak ditemukan." }, 404);
      }

      // Periksa apakah TPS sudah ditugaskan kepada saksi lain.
      const { data: occupied, error: occupiedError } = await supabaseAdmin
        .from("witness_tps_assignments")
        .select("user_id")
        .eq("tps_id", tpsId)
        .neq("user_id", targetUserId)
        .maybeSingle();

      if (occupiedError) {
        return jsonResponse({
          error: "Gagal memeriksa penugasan TPS: " + occupiedError.message,
        }, 500);
      }

      if (occupied) {
        return jsonResponse({
          error: "TPS tersebut sudah ditugaskan kepada saksi lain.",
        }, 409);
      }

      // Ambil penugasan lama.
      const { data: oldAssignment, error: oldError } = await supabaseAdmin
        .from("witness_tps_assignments")
        .select("id")
        .eq("user_id", targetUserId)
        .maybeSingle();

      if (oldError) {
        return jsonResponse({
          error: "Gagal memeriksa penugasan lama: " + oldError.message,
        }, 500);
      }

      if (oldAssignment) {
        const { error: updateError } = await supabaseAdmin
          .from("witness_tps_assignments")
          .update({ tps_id: tpsId })
          .eq("id", oldAssignment.id);

        if (updateError) {
          return jsonResponse({
            error: "Gagal mengubah TPS: " + updateError.message,
          }, 500);
        }
      } else {
        const { error: insertError } = await supabaseAdmin
          .from("witness_tps_assignments")
          .insert({
            user_id: targetUserId,
            tps_id: tpsId,
          });

        if (insertError) {
          return jsonResponse({
            error: "Gagal menetapkan TPS: " + insertError.message,
          }, 500);
        }
      }

      return jsonResponse({
        message: "Penugasan TPS saksi berhasil diperbarui.",
        user_id: targetUserId,
        tps_id: tpsId,
      });
    }

    // ==========================================
    // HAPUS PENUGASAN TPS SAJA
    // ==========================================
    if (action === "remove_assignment") {
      const tpsId = String(body.tps_id || "").trim();

      let deleteQuery = supabaseAdmin
        .from("witness_tps_assignments")
        .delete()
        .eq("user_id", targetUserId);

      if (tpsId) {
        deleteQuery = deleteQuery.eq("tps_id", tpsId);
      }

      const { error: deleteError } = await deleteQuery;

      if (deleteError) {
        return jsonResponse({
          error: "Gagal menghapus penugasan TPS: " + deleteError.message,
        }, 500);
      }

      return jsonResponse({
        message: "Penugasan TPS berhasil dihapus. Akun saksi tetap tersimpan.",
      });
    }

    // ==========================================
    // HAPUS AKUN SAKSI
    // ==========================================
    
if (action === "delete") {
      const { error: assignmentError } = await supabaseAdmin
        .from("witness_tps_assignments")
        .delete()
        .eq("user_id", targetUserId);

      if (assignmentError) {
        return jsonResponse({
          error: "Gagal menghapus penugasan saksi: " + assignmentError.message,
        }, 500);
      }

      const { error: profileError } = await supabaseAdmin
        .from("witness_profiles")
        .delete()
        .eq("user_id", targetUserId);

      if (profileError) {
        return jsonResponse({
          error: "Gagal menghapus profil saksi: " + profileError.message,
        }, 500);
      }

      const { error: roleDeleteError } = await supabaseAdmin
        .from("user_roles")
        .delete()
        .eq("user_id", targetUserId)
        .eq("role", "witness");

      if (roleDeleteError) {
        return jsonResponse({
          error: "Gagal menghapus role saksi: " + roleDeleteError.message,
        }, 500);
      }

      const { error: authDeleteError } =
        await supabaseAdmin.auth.admin.deleteUser(targetUserId);

      if (authDeleteError) {
        return jsonResponse({
          error: "Data saksi sudah dihapus, tetapi akun login gagal dihapus: " +
            authDeleteError.message,
        }, 500);
      }

      return jsonResponse({
        message: "Akun saksi dan penugasannya berhasil dihapus. Riwayat hasil suara tetap disimpan.",
      });
    }

    return jsonResponse({ error: "Perintah tidak dikenal." }, 400);
  } catch (error) {
    console.error("Manage witness error:", error);

    return jsonResponse({
      error: error instanceof Error
        ? error.message
        : "Terjadi kesalahan pada server.",
    }, 500);
  }
});