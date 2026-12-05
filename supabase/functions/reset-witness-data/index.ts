import { createClient } from "npm:@supabase/supabase-js@2"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
}
const jsonResponse = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json" },
})
const chunks = <T>(items: T[], size: number): T[][] => {
  const out: T[][] = []
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size))
  return out
}
const teamForRole = (role: string | undefined): number | null => ({
  admin_tim_1: 1, admin_tim_2: 2, admin_tim_3: 3,
} as Record<string, number>)[role || ""] || null

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders })
  try {
    if (req.method !== "POST") return jsonResponse({ error: "Metode tidak diizinkan." }, 405)
    const authHeader = req.headers.get("Authorization")
    if (!authHeader?.startsWith("Bearer ")) return jsonResponse({ error: "Sesi Admin tidak ditemukan." }, 401)

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    const token = authHeader.replace("Bearer ", "")
    const authClient = createClient(supabaseUrl, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
    const { data: { user }, error: authError } = await authClient.auth.getUser(token)
    if (authError || !user) return jsonResponse({ error: "Sesi login tidak valid." }, 401)

    const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
    const { data: roleData, error: roleError } = await admin.from("user_roles").select("role").eq("user_id", user.id).maybeSingle()
    if (roleError) throw roleError
    const role = roleData?.role as string | undefined
    const teamNumber = teamForRole(role)
    if (role !== "admin" && !teamNumber) return jsonResponse({ error: "Akses hanya untuk Super Admin atau Admin Tim." }, 403)

    const body = await req.json().catch(() => ({}))
    const requestedTeam = body?.team_number == null ? null : Number(body.team_number)
    if (role === "admin" && requestedTeam !== null && ![1, 2, 3].includes(requestedTeam)) {
      return jsonResponse({ error: "Nomor tim reset tidak valid." }, 400)
    }
    if (teamNumber && requestedTeam !== teamNumber) return jsonResponse({ error: "Admin Tim hanya boleh mereset data timnya sendiri." }, 403)
    const scopeTeam = teamNumber || requestedTeam

    if (typeof body?.password !== "string" || !body.password) return jsonResponse({ error: "Password Admin wajib diisi." }, 400)
    if (!user.email) return jsonResponse({ error: "Email akun Admin tidak ditemukan." }, 400)
    const verifyClient = createClient(supabaseUrl, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
    const { data: passwordData, error: passwordError } = await verifyClient.auth.signInWithPassword({ email: user.email, password: body.password })
    if (passwordError || passwordData.user?.id !== user.id) return jsonResponse({ error: "Password Admin salah." }, 401)

    const submissions: { id: string; c1_pleno_path: string | null }[] = []
    let offset = 0
    const pageSize = 1000
    while (true) {
      let query = admin.from("tps_submissions").select("id, c1_pleno_path").order("id").range(offset, offset + pageSize - 1)
      if (scopeTeam) query = query.eq("team_number", scopeTeam)
      const { data, error } = await query
      if (error) throw error
      submissions.push(...(data || []))
      if (!data || data.length < pageSize) break
      offset += pageSize
    }

    const ids = submissions.map(x => x.id)
    const photos = [...new Set(submissions.map(x => x.c1_pleno_path).filter((x): x is string => Boolean(x)))]
    for (const batch of chunks(photos, 100)) {
      const { error } = await admin.storage.from("c1-pleno").remove(batch)
      if (error) throw error
    }
    for (const batch of chunks(ids, 100)) {
      const { error } = await admin.from("candidate_votes").delete().in("submission_id", batch)
      if (error) throw error
    }
    for (const batch of chunks(ids, 100)) {
      const { error } = await admin.from("tps_submissions").delete().in("id", batch)
      if (error) throw error
    }

    let remainingQuery = admin.from("tps_submissions").select("id", { count: "exact", head: true })
    if (scopeTeam) remainingQuery = remainingQuery.eq("team_number", scopeTeam)
    const { count: remainingSubmissions, error: verifySubError } = await remainingQuery
    if (verifySubError) throw verifySubError

    let remainingVotes = 0
    if (ids.length) {
      const { count, error } = await admin.from("candidate_votes").select("id", { count: "exact", head: true }).in("submission_id", ids)
      if (error) throw error
      remainingVotes = count || 0
    }
    if ((remainingSubmissions || 0) > 0 || remainingVotes > 0) {
      throw new Error(`Reset belum bersih. Sisa laporan: ${remainingSubmissions || 0}, sisa suara: ${remainingVotes}.`)
    }

    return jsonResponse({
      success: true,
      message: scopeTeam ? `Data laporan saksi Tim ${scopeTeam} berhasil direset. Data tim lain tetap dipertahankan.` : "Seluruh data input saksi berhasil direset.",
      team_number: scopeTeam,
      deleted_submissions: ids.length,
      deleted_photos: photos.length,
    })
  } catch (error) {
    console.error("RESET DATA ERROR:", error)
    return jsonResponse({ success: false, error: error instanceof Error ? error.message : String(error) }, 500)
  }
})
