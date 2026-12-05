import { createClient } from "npm:@supabase/supabase-js@2"
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } })
const teamRoles = ["admin_tim_1", "admin_tim_2", "admin_tim_3"]
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders })
  if (req.method !== "POST") return json({ error: "Metode tidak diizinkan." }, 405)
  try {
    const auth = req.headers.get("Authorization")
    if (!auth?.startsWith("Bearer ")) return json({ error: "Sesi login tidak ditemukan." }, 401)
    const url = Deno.env.get("SUPABASE_URL")!
    const anon = Deno.env.get("SUPABASE_ANON_KEY")!
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    const authClient = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } })
    const { data: { user }, error } = await authClient.auth.getUser(auth.slice(7))
    if (error || !user) return json({ error: "Sesi login tidak valid." }, 401)
    const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } })
    const { data: roleRow, error: roleError } = await admin.from("user_roles").select("role, username").eq("user_id", user.id).maybeSingle()
    if (roleError) throw roleError
    if (!roleRow || !teamRoles.includes(roleRow.role)) return json({ error: "Fitur ini hanya untuk akun Admin Tim." }, 403)
    const body = await req.json().catch(() => ({}))
    const username = String(body?.username || "").trim().toLowerCase()
    if (!/^[a-z0-9._-]{3,30}$/.test(username)) return json({ error: "Username 3–30 karakter dan hanya boleh huruf kecil, angka, titik, garis bawah, atau tanda hubung." }, 400)
    const { data: used, error: usedError } = await admin.from("user_roles").select("user_id").eq("username", username).neq("user_id", user.id).maybeSingle()
    if (usedError) throw usedError
    if (used) return json({ error: "Username sudah digunakan akun lain." }, 409)
    const email = `${username}@witness.pilkadespelangan.com`
    const { error: authUpdateError } = await admin.auth.admin.updateUserById(user.id, { email, email_confirm: true, user_metadata: { ...(user.user_metadata || {}), username } })
    if (authUpdateError) throw authUpdateError
    const { error: roleUpdateError } = await admin.from("user_roles").update({ username }).eq("user_id", user.id)
    if (roleUpdateError) throw roleUpdateError
    return json({ success: true, username, message: "Username Admin Tim berhasil diperbarui. Silakan login kembali menggunakan username baru jika sesi berakhir." })
  } catch (e) {
    console.error("MANAGE TEAM ADMIN ACCOUNT ERROR:", e)
    return json({ error: e instanceof Error ? e.message : String(e) }, 500)
  }
})
