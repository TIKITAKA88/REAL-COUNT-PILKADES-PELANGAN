import { createClient } from "npm:@supabase/supabase-js@2"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
}

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  })

const chunks = <T>(items: T[], size: number): T[][] => {
  const result: T[][] = []
  for (let i = 0; i < items.length; i += size) {
    result.push(items.slice(i, i + size))
  }
  return result
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  try {
    if (req.method !== "POST") {
      return jsonResponse({ error: "Metode tidak diizinkan." }, 405)
    }

    const authHeader = req.headers.get("Authorization")

    if (!authHeader?.startsWith("Bearer ")) {
      return jsonResponse({ error: "Sesi Admin tidak ditemukan." }, 401)
    }

    const token = authHeader.replace("Bearer ", "")

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!

    // 1. MEMERIKSA IDENTITAS PENGGUNA
    const supabaseAuth = createClient(supabaseUrl, anonKey)

    const {
      data: { user },
      error: authError,
    } = await supabaseAuth.auth.getUser(token)

    if (authError || !user) {
      return jsonResponse({ error: "Sesi login tidak valid." }, 401)
    }

    // 2. CLIENT KHUSUS ADMIN
    const supabaseAdmin = createClient(supabaseUrl, serviceKey)

    // 3. MEMASTIKAN PENGGUNA BENAR-BENAR ADMIN
    const { data: roleData, error: roleError } =
      await supabaseAdmin
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle()

    if (roleError || roleData?.role !== "admin") {
      return jsonResponse({ error: "Akses hanya untuk Admin." }, 403)
    }

    // 4. MEMERIKSA PASSWORD ADMIN
    const body = await req.json()
    const password = body.password

    if (typeof password !== "string" || !password) {
      return jsonResponse({ error: "Password Admin wajib diisi." }, 400)
    }

    if (!user.email) {
      return jsonResponse(
        { error: "Email akun Admin tidak ditemukan." },
        400
      )
    }

    const passwordClient = createClient(supabaseUrl, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })

    const { data: passwordData, error: passwordError } =
      await passwordClient.auth.signInWithPassword({
        email: user.email,
        password,
      })

    if (passwordError || passwordData.user?.id !== user.id) {
      return jsonResponse({ error: "Password Admin salah." }, 401)
    }

    // 5. MENGAMBIL SELURUH LAPORAN SAKSI PER 1.000 BARIS
    const submissions: { id: string; c1_pleno_path: string | null }[] = []
    let offset = 0
    const pageSize = 1000

    while (true) {
      const { data, error } = await supabaseAdmin
        .from("tps_submissions")
        .select("id, c1_pleno_path")
        .order("id")
        .range(offset, offset + pageSize - 1)

      if (error) throw error

      submissions.push(...(data || []))

      if (!data || data.length < pageSize) break

      offset += pageSize
    }

    const submissionIds = submissions.map(item => item.id)

    // 6. MENGUMPULKAN PATH FOTO C1 PLENO
    const photoPaths = [
      ...new Set(
        submissions
          .map(item => item.c1_pleno_path)
          .filter((path): path is string => Boolean(path))
      ),
    ]

    // 7. MENGHAPUS FOTO C1 PLENO
    for (const batch of chunks(photoPaths, 100)) {
      const { error } = await supabaseAdmin.storage
        .from("c1-pleno")
        .remove(batch)

      if (error) throw error
    }

    // 8. MENGHAPUS SUARA CALON SECARA BERTAHAP
    for (const batch of chunks(submissionIds, 100)) {
      const { error } = await supabaseAdmin
        .from("candidate_votes")
        .delete()
        .in("submission_id", batch)

      if (error) throw error
    }

    // 9. MENGHAPUS LAPORAN SAKSI SECARA BERTAHAP
    for (const batch of chunks(submissionIds, 100)) {
      const { error } = await supabaseAdmin
        .from("tps_submissions")
        .delete()
        .in("id", batch)

      if (error) throw error
    }
 // 10. VERIFIKASI SISA LAPORAN SAKSI
    const {
      count: remainingSubmissions,
      error: verifySubmissionError,
    } = await supabaseAdmin
      .from("tps_submissions")
      .select("id", { count: "exact", head: true })

    if (verifySubmissionError) {
      throw new Error(
        "Gagal memverifikasi laporan saksi: " +
        verifySubmissionError.message
      )
    }

    // 11. VERIFIKASI SISA SUARA CALON
    const {
      count: remainingVotes,
      error: verifyVotesError,
    } = await supabaseAdmin
      .from("candidate_votes")
      .select("id", { count: "exact", head: true })

    if (verifyVotesError) {
      throw new Error(
        "Gagal memverifikasi suara calon: " +
        verifyVotesError.message
      )
    }

    // 12. MEMASTIKAN SEMUA DATA SUDAH KOSONG
    if ((remainingSubmissions || 0) > 0 ||
        (remainingVotes || 0) > 0) {
      throw new Error(
        `Reset belum bersih. Sisa laporan: ${remainingSubmissions || 0}, ` +
        `sisa suara: ${remainingVotes || 0}.`
      )
    }
    return jsonResponse({
      success: true,
      message: "Seluruh data input saksi berhasil direset.",
      deleted_submissions: submissionIds.length,
      deleted_photos: photoPaths.length,
    })

 } catch (error) {
    console.error("========== RESET DATA ERROR ==========")
    console.error("Detail error:", error)

    let errorMessage = "Terjadi kesalahan yang tidak diketahui."

    if (error instanceof Error) {
      errorMessage = error.message
    } else if (
      typeof error === "object" &&
      error !== null &&
      "message" in error
    ) {
      errorMessage = String(error.message)
    } else {
      errorMessage = String(error)
    }

    console.error("Pesan error sebenarnya:", errorMessage)

    return jsonResponse({
      success: false,
      error: errorMessage,
    }, 500)
  }
})