import { useEffect, useRef, useState } from 'react'
import { supabase } from './supabase'
import Login from './Login'
import ResetPassword from './ResetPassword'
import {
  LayoutDashboard,
  Users,
  MapPin,
  Settings,
  Menu,
  Bell,
  Search,
  TrendingUp,
  Vote,
  CheckCircle2,
  Clock,
  BarChart3,
  ShieldCheck,
  ChevronRight,
  LogOut,
  X,
  Plus,
  Pencil,
  Trash2,
  Download,
  Maximize2,
  Minimize2,
} from 'lucide-react'

const candidateColors = [
  '#1E3A8A', // Calon 1 - biru tua
  '#9333EA', // Calon 2 - ungu
  '#EAB308', // Calon 3 - kuning
  '#dc2626',
  '#16a085',
  '#0891b2'
]

const getAdminTeamNumber = (role) => ({
  admin_tim_1: 1,
  admin_tim_2: 2,
  admin_tim_3: 3
}[role] || null)

function App() {
  // Token sesi mencegah permintaan dashboard lama memperbarui UI setelah logout/akun berganti.
  const dashboardRequestRef = useRef(0)
  const [activeMenu, setActiveMenu] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [logo, setLogo] = useState(() => localStorage.getItem('pilkades_village_logo') || null)
  const [logoPath, setLogoPath] = useState(() => localStorage.getItem('pilkades_village_logo_path') || null)
  // HEADER CUSTOM: gambar desain utuh sebagai latar belakang header dashboard
  const [headerBanner, setHeaderBanner] = useState(null)
  const [headerBannerPath, setHeaderBannerPath] = useState(null)
  const [headerBannerLoading, setHeaderBannerLoading] = useState(false)
  const [headerGifLoading, setHeaderGifLoading] = useState(false)
  const [headerGif, setHeaderGif] = useState({ url: '', path: '', left: 50, top: 50, width: 180, height: 140 })
  const [headerSettings, setHeaderSettings] = useState(() => {
    try { return {
      creator: localStorage.getItem('pilkades_header_creator') || 'CREATED BY AHMAD AFANDI',
      title: localStorage.getItem('pilkades_header_title') || 'REAL COUNT PILKADES PELANGAN',
      period: localStorage.getItem('pilkades_header_period') || 'PERIODE 2027 SD 2035',
      eyebrow: localStorage.getItem('pilkades_header_eyebrow') || 'SISTEM INFORMASI PEMILIHAN KEPALA DESA'
    } } catch { return { creator: 'CREATED BY AHMAD AFANDI', title: 'REAL COUNT PILKADES PELANGAN', period: 'PERIODE 2027 SD 2035', eyebrow: 'SISTEM INFORMASI PEMILIHAN KEPALA DESA' } }
  })
  const [candidates, setCandidates] = useState([])
const [candidateLoading, setCandidateLoading] = useState(false)
const [dashboardStats, setDashboardStats] = useState({
  submittedTps: 0,
  totalTps: 0,
  totalDpt: 0,
  validVotes: 0,
  invalidVotes: 0,
  additionalVotes: 0,
  unusedVotes: 0,
  totalOverallVotes: 0
})
const [dashboardUpdatedAt, setDashboardUpdatedAt] = useState(null)
const [dashboardClock, setDashboardClock] = useState(new Date())
const [dashboardTpsRows, setDashboardTpsRows] = useState([])
const [dashboardFullscreen, setDashboardFullscreen] = useState(false)
const [candidateForm, setCandidateForm] = useState({
  id: null,
  ballot_number: '',
  full_name: '',
  photo_url: ''
})
const [showCandidateForm, setShowCandidateForm] = useState(false)
const [candidatePhotoFile, setCandidatePhotoFile] = useState(null)
// STATE RESET SELURUH DATA SAKSI
const [resetPassword, setResetPassword] = useState('')
const [resetLoading, setResetLoading] = useState(false)
const [resetResult, setResetResult] = useState('')
const [resetError, setResetError] = useState('')
const [accountUsername, setAccountUsername] = useState('')
const [accountPassword, setAccountPassword] = useState('')
const [accountSaving, setAccountSaving] = useState(false)
// STATE DATA TPS
const [pollingStations, setPollingStations] = useState([])
const [tpsLoading, setTpsLoading] = useState(false)

const [tpsForm, setTpsForm] = useState({
  id: null,
  code: '',
  name: '',
  registered_voters: ''
})

const [showTpsForm, setShowTpsForm] = useState(false)
// STATE DATA SAKSI
const [witnesses, setWitnesses] = useState([])
const [witnessLoading, setWitnessLoading] = useState(false)

const [witnessForm, setWitnessForm] = useState({
  username: '',
  password: '',
  tps_id: '',
  team_number: '1'
})

const [showWitnessForm, setShowWitnessForm] = useState(false)
// STATE PENUGASAN TPS SAKSI
const [assignments, setAssignments] = useState([])
// STATE INPUT PENGGANTI OLEH SUPERADMIN
const [adminInputTeam, setAdminInputTeam] = useState('1')
const [adminInputAssignmentId, setAdminInputAssignmentId] = useState('')
const [adminInputReports, setAdminInputReports] = useState([])
const [adminInputLoading, setAdminInputLoading] = useState(false)
const [adminInputSaving, setAdminInputSaving] = useState(false)
const [adminInputVoteForm, setAdminInputVoteForm] = useState({ invalid_votes: '', additional_votes: '', unused_votes: '' })
const [adminInputCandidateVotes, setAdminInputCandidateVotes] = useState({})
// STATE TPS MILIK SAKSI YANG LOGIN
const [myAssignment, setMyAssignment] = useState(null)
// STATE FORM INPUT HASIL SUARA
const [voteForm, setVoteForm] = useState({
  valid_votes: '',
  invalid_votes: '',
  additional_votes: '',
  unused_votes: ''
})
// STATUS EDIT LAPORAN YANG SUDAH TERKIRIM
const [hasSubmittedReport, setHasSubmittedReport] = useState(false)
const [isEditingSubmitted, setIsEditingSubmitted] = useState(false)
const [editingSubmissionId, setEditingSubmissionId] = useState(null)
const [editOriginalData, setEditOriginalData] = useState(null)

// STATE FOTO C1 PLENO
const [c1PlenoFile, setC1PlenoFile] = useState(null)
const [c1PlenoPreview, setC1PlenoPreview] = useState(null)

// STATE INPUT SUARA MASING-MASING CALON
const [candidateVoteForm, setCandidateVoteForm] = useState({})

const [showAssignmentForm, setShowAssignmentForm] = useState(false)
const [assignmentForm, setAssignmentForm] = useState({
  id: null,
  user_id: '',
  tps_id: ''
})
const loadCandidates = async (requestId = dashboardRequestRef.current, showLoading = true, publicTeamNumber = null) => {
  if (requestId !== dashboardRequestRef.current) return
  // Indikator loading hanya ditampilkan saat data pertama kali dimuat, bukan tiap sinkronisasi 5 detik.
  if (showLoading && !dashboardUpdatedAt) setCandidateLoading(true)

  try {
    // DAFTAR CALON
    // Dashboard publik membaca identitas calon dari view khusus yang hanya
    // mengekspos id, nomor urut, nama, dan foto calon. Data akun/penugasan
    // saksi tetap tertutup oleh RLS.
    const { data: candidateData, error: candidateError } = await supabase
      .from('public_candidates')
      .select('id, ballot_number, full_name, photo_url')
      .order('ballot_number', { ascending: true })

    if (candidateError) throw candidateError
    if (requestId !== dashboardRequestRef.current) return

    // Sumber laporan dipisahkan berdasarkan jenis akun.
    // Admin Tim hanya membaca laporan terkirim dari timnya sendiri.
    let submittedRows = []
    const adminTeamNumber = getAdminTeamNumber(role)

    if (role === 'witness' && user?.id) {
      const { data: assignment, error: assignmentError } = await supabase
        .from('witness_tps_assignments')
        .select('team_number')
        .eq('user_id', user.id)
        .maybeSingle()

      if (assignmentError) throw assignmentError
      if (requestId !== dashboardRequestRef.current) return
      const witnessTeam = Number(assignment?.team_number || 1)

      const { data: teamSubmissions, error: submissionError } = await supabase
        .from('tps_submissions')
        .select('id, status, tps_id, team_number, c1_pleno_path, valid_votes, invalid_votes, additional_votes, unused_votes')
        .eq('status', 'submitted')
        .eq('team_number', witnessTeam)

      if (submissionError) throw submissionError
      if (requestId !== dashboardRequestRef.current) return
      submittedRows = teamSubmissions || []
    } else if (publicTeamNumber || adminTeamNumber) {
      const selectedTeamNumber = Number(publicTeamNumber || adminTeamNumber)
      const { data: teamSubmissions, error: submissionError } = await supabase
        .from('tps_submissions')
        .select('id, status, tps_id, team_number, c1_pleno_path, valid_votes, invalid_votes, additional_votes, unused_votes')
        .eq('status', 'submitted')
        .eq('team_number', selectedTeamNumber)

      if (submissionError) throw submissionError
      if (requestId !== dashboardRequestRef.current) return
      submittedRows = teamSubmissions || []
    } else {
      const { data: officialRows, error: officialError } = await supabase
        .from('official_tps_results')
        .select('tps_id, submission_id, selected_team_number')

      if (officialError) throw officialError
      if (requestId !== dashboardRequestRef.current) return
      const officialIds = (officialRows || []).map(item => item.submission_id)

      if (officialIds.length) {
        const { data: officialSubmissions, error: submissionError } = await supabase
          .from('tps_submissions')
          .select('id, status, tps_id, team_number, c1_pleno_path, valid_votes, invalid_votes, additional_votes, unused_votes')
          .in('id', officialIds)
          .eq('status', 'submitted')

        if (submissionError) throw submissionError
      if (requestId !== dashboardRequestRef.current) return
        submittedRows = officialSubmissions || []
      }
    }
    const submissionIds = submittedRows.map(item => item.id)

    // Data TPS Admin Tim dibatasi pada TPS yang ditugaskan kepada timnya.
    let tpsQuery = supabase
      .from('polling_stations')
      .select('id, code, name, registered_voters', { count: 'exact' })

    const scopedTeamNumber = Number(publicTeamNumber || adminTeamNumber || 0)

    // Dashboard publik tidak bergantung pada tabel penugasan saksi.
    // Tabel penugasan dilindungi RLS dan dapat terlihat kosong untuk pengunjung
    // anonim, sehingga sebelumnya dashboard tim tertentu sempat ter-reset.
    // Untuk publik, daftar TPS dibaca dari polling_stations (data referensi),
    // sedangkan hasil suara tetap dibatasi ketat oleh team_number pada laporan.
    if (scopedTeamNumber && !publicTeamNumber) {
      const { data: teamAssignments, error: assignmentError } = await supabase
        .from('witness_tps_assignments')
        .select('tps_id')
        .eq('team_number', scopedTeamNumber)

      if (assignmentError) throw assignmentError
      if (requestId !== dashboardRequestRef.current) return
      const teamTpsIds = [...new Set((teamAssignments || []).map(item => item.tps_id).filter(Boolean))]
      if (requestId !== dashboardRequestRef.current) return
      if (!teamTpsIds.length) {
        setDashboardTpsRows([])
        setDashboardStats({ submittedTps: 0, totalTps: 0, totalDpt: 0, validVotes: 0, invalidVotes: 0, additionalVotes: 0, unusedVotes: 0, totalOverallVotes: 0 })
        setCandidates((candidateData || []).map((candidate, index) => ({ ...candidate, number: candidate.ballot_number, name: candidate.full_name, votes: 0, color: candidateColors[index % candidateColors.length] })))
        setDashboardUpdatedAt(new Date())
        return
      }
      tpsQuery = tpsQuery.in('id', teamTpsIds)
    }

    const { data: tpsRows, count: totalTps, error: tpsCountError } = await tpsQuery
    if (tpsCountError) throw tpsCountError
    if (requestId !== dashboardRequestRef.current) return

    const totalDpt = (tpsRows || []).reduce(
      (sum, item) => sum + (Number(item.registered_voters) || 0),
      0
    )

    // AMBIL SUARA CALON DARI LAPORAN YANG SUDAH DIKIRIM
    let voteData = []

    if (submissionIds.length > 0) {
      const { data, error: voteError } = await supabase
        .from('candidate_votes')
        .select('submission_id, candidate_id, votes')
        .in('submission_id', submissionIds)

      if (voteError) throw voteError
      if (requestId !== dashboardRequestRef.current) return

      voteData = data || []
    }

    // HITUNG TOTAL SUARA SETIAP CALON
    const voteTotals = {}

    voteData.forEach(item => {
      voteTotals[item.candidate_id] =
        (voteTotals[item.candidate_id] || 0) +
        (Number(item.votes) || 0)
    })

    // HITUNG TPS YANG SUDAH MENGIRIM
    const submittedTps = new Set(
      submittedRows.map(item => item.tps_id).filter(Boolean)
    ).size

    if (requestId !== dashboardRequestRef.current) return

    // SIAPKAN REKAP DETAIL PER TPS
    const submissionByTps = new Map(
      submittedRows.map(item => [item.tps_id, item])
    )

    const votesBySubmission = {}

    voteData.forEach(item => {
      if (!votesBySubmission[item.submission_id]) {
        votesBySubmission[item.submission_id] = {}
      }

      votesBySubmission[item.submission_id][item.candidate_id] =
        (votesBySubmission[item.submission_id][item.candidate_id] || 0) +
        (Number(item.votes) || 0)
    })

    // TAMPILKAN SELURUH TPS DAN URUTKAN TPS 01 SAMPAI 20
    setDashboardTpsRows((tpsRows || []).map(tps => {
      const submission = submissionByTps.get(tps.id)

      const candidateVotes = submission
        ? (votesBySubmission[submission.id] || {})
        : {}

      const validVotes = submission
        ? Number(submission.valid_votes) || 0
        : 0

      const invalidVotes = submission
        ? Number(submission.invalid_votes) || 0
        : 0

      const additionalVotes = submission
        ? Number(submission.additional_votes) || 0
        : 0

      const unusedVotes = submission
        ? Number(submission.unused_votes) || 0
        : 0

      return {
        ...tps,
        submissionStatus: submission ? 'Terkirim' : 'Belum',
        candidateVotes,
        validVotes,
        invalidVotes,
        additionalVotes,
        unusedVotes,
        totalOverallVotes:
          validVotes + invalidVotes + additionalVotes + unusedVotes
      }
    }).sort((a, b) => {
      const getTpsNumber = (value) => {
        const match = String(value ?? '').match(/\d+/)
        return match ? Number(match[0]) : Number.MAX_SAFE_INTEGER
      }

      const numberA = getTpsNumber(a.code)
      const numberB = getTpsNumber(b.code)

      if (numberA !== numberB) return numberA - numberB

      return String(a.name || '').localeCompare(
        String(b.name || ''),
        'id'
      )
    }))

    // HITUNG TOTAL SUARA DASHBOARD
    const totalValidVotes = submittedRows.reduce(
      (sum, item) => sum + (Number(item.valid_votes) || 0),
      0
    )

    const totalInvalidVotes = submittedRows.reduce(
      (sum, item) => sum + (Number(item.invalid_votes) || 0),
      0
    )

    const totalAdditionalVotes = submittedRows.reduce(
      (sum, item) => sum + (Number(item.additional_votes) || 0),
      0
    )

    const totalUnusedVotes = submittedRows.reduce(
      (sum, item) => sum + (Number(item.unused_votes) || 0),
      0
    )

    const totalOverallVotes =
      totalValidVotes +
      totalInvalidVotes +
      totalAdditionalVotes +
      totalUnusedVotes

    setDashboardStats({
      submittedTps,
      totalTps: Number(totalTps) || 0,
      totalDpt,
      validVotes: totalValidVotes,
      invalidVotes: totalInvalidVotes,
      additionalVotes: totalAdditionalVotes,
      unusedVotes: totalUnusedVotes,
      totalOverallVotes
    })

    // PERBARUI DATA CALON
    setCandidates(
      (candidateData || []).map((candidate, index) => ({
        ...candidate,
        number: candidate.ballot_number,
        name: candidate.full_name,
        votes: voteTotals[candidate.id] || 0,
        color: candidateColors[index % candidateColors.length]
      }))
    )

    setDashboardUpdatedAt(new Date())
    if (publicTeamNumber) setDashboardLoadError('')

  } catch (error) {
    // Permintaan yang selesai setelah logout/beralih akun tidak boleh memunculkan notifikasi.
    if (requestId === dashboardRequestRef.current) {
      console.error('Gagal memuat rekap suara:', error)
      if (publicTeamNumber) {
        setDashboardLoadError('Data publik belum dapat dibaca oleh pengunjung. Hak akses baca publik Supabase perlu diatur secara aman untuk dashboard Tim ' + publicTeamNumber + '. Detail: ' + (error?.message || 'akses ditolak'))
      } else {
        alert('Gagal memuat rekap suara: ' + error.message)
      }
    }

  } finally {
    if (requestId === dashboardRequestRef.current) setCandidateLoading(false)
  }
}

// MENJALANKAN RESET SELURUH DATA SAKSI
const handleResetWitnessData = async () => {
  const adminTeamNumber = getAdminTeamNumber(role)
  if (role !== 'admin' && !adminTeamNumber) {
    setResetError('Akses hanya untuk Admin atau Admin Tim.')
    return
  }

  if (!resetPassword) {
    setResetError('Masukkan password Admin terlebih dahulu.')
    return
  }

  const confirmed = window.confirm(
    'PERINGATAN!\n\n' +
    (adminTeamNumber ? `Hasil input saksi Tim ${adminTeamNumber}, suara calon, laporan TPS, dan foto C1 Pleno tim tersebut akan dihapus permanen.\n\n` : 'Seluruh hasil input saksi, suara calon, laporan TPS, dan foto C1 Pleno semua tim akan dihapus permanen.\n\n') +
    'Data calon, TPS, akun saksi, password, dan penugasan TPS tetap dipertahankan.\n\n' +
    'Apakah Anda yakin ingin melanjutkan?'
  )

  if (!confirmed) return

  setResetLoading(true)
  setResetError('')
  setResetResult('')

  try {
    const { data, error } = await supabase.functions.invoke(
      'reset-witness-data',
      {
        body: { password: resetPassword, team_number: adminTeamNumber || null }
      }
    )
if (error) {
  let message = error.message

  if (error.context) {
    try {
      const detail = await error.context.json()
      console.error('DETAIL ERROR RESET DARI SERVER:', detail)

      message = detail.error || detail.message || message

      if (detail.step) {
        message = detail.step + ': ' + message
      }
    } catch (e) {
      console.error('Gagal membaca respons server:', e)
    }
  }

  throw new Error(message)
}

    if (!data || data.error || !data.success) {
      throw new Error(data?.error || 'Reset data gagal dijalankan.')
    }

    setResetResult(
      `${data.message} Jumlah laporan: ${data.deleted_submissions || 0}; foto: ${data.deleted_photos || 0}.`
    )
    setResetPassword('')

    await loadCandidates()
   } catch (error) {
    console.error('========== ERROR RESET DATA ==========')
    console.error('Objek error:', error)
    console.error('Pesan:', error?.message)
    console.error('Stack:', error?.stack)

    let pesan = error?.message || String(error) || 'Error tidak diketahui.'

    setResetError('Gagal reset data: ' + pesan)

  } finally {
    setResetLoading(false)
  }
}

const handleDownloadC1Pleno = async (tps) => {
  try {
    let query = supabase.from('tps_submissions')
      .select('c1_pleno_path, team_number')
      .eq('tps_id', tps.id)
      .not('c1_pleno_path', 'is', null)
    const teamNumber = getAdminTeamNumber(role)
    if (teamNumber) query = query.eq('team_number', teamNumber)
    const { data: submission, error: findError } = await query.maybeSingle()
    if (findError) throw findError
    if (!submission?.c1_pleno_path) {
      alert(`Foto C1 Pleno TPS ${tps.code} belum diunggah untuk tim ini.`)
      return
    }
    const { data, error: downloadError } = await supabase.storage
      .from('c1-pleno').createSignedUrl(submission.c1_pleno_path, 60, { download: true })
    if (downloadError) throw downloadError
    window.open(data.signedUrl, '_blank')
  } catch (error) {
    console.error('Gagal mengunduh foto C1 Pleno:', error)
    alert('Gagal mengunduh foto C1 Pleno: ' + error.message)
  }
}
// MENGAMBIL DAFTAR DATA SAKSI
const loadWitnesses = async () => {
  setWitnessLoading(true)

  const { data, error } = await supabase
    .from('witness_profiles')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Gagal mengambil data saksi:', error)
    alert('Gagal mengambil data saksi: ' + error.message)
  } else {
    setWitnesses(data || [])
  }

  setWitnessLoading(false)
}
// MENGAMBIL DATA PENUGASAN TPS SAKSI
const loadAssignments = async () => {
  const { data, error } = await supabase
    .from('witness_tps_assignments')
    .select('id, user_id, tps_id, team_number')

  if (error) {
    console.error('Gagal mengambil penugasan saksi:', error)
    alert('Gagal mengambil penugasan saksi: ' + error.message)
    return
  }

  setAssignments(data || [])
}
// MEMUAT STATUS LAPORAN UNTUK AKSES INPUT PENGGANTI SUPERADMIN
const loadAdminInputReports = async (teamValue = adminInputTeam) => {
  const teamNumber = Number(teamValue)
  if (role !== 'admin' || ![1, 2, 3].includes(teamNumber)) return
  setAdminInputLoading(true)
  try {
    const { data, error } = await supabase
      .from('tps_submissions')
      .select('id, tps_id, status, submitted_by, team_number')
      .eq('team_number', teamNumber)
    if (error) throw error
    setAdminInputReports(data || [])
  } catch (error) {
    console.error('Gagal memuat status laporan tim:', error)
    alert('Gagal memuat status laporan tim: ' + error.message)
  } finally {
    setAdminInputLoading(false)
  }
}

const handleAdminInputTeamChange = async (value) => {
  setAdminInputTeam(value)
  setAdminInputAssignmentId('')
  setAdminInputVoteForm({ invalid_votes: '', additional_votes: '', unused_votes: '' })
  setAdminInputCandidateVotes(Object.fromEntries(candidates.map(candidate => [candidate.id, ''])))
  await loadAdminInputReports(value)
}

const handleAdminInputAssignmentChange = (assignmentId) => {
  setAdminInputAssignmentId(assignmentId)
  setAdminInputVoteForm({ invalid_votes: '', additional_votes: '', unused_votes: '' })
  setAdminInputCandidateVotes(Object.fromEntries(candidates.map(candidate => [candidate.id, ''])))
}

// SUPERADMIN MENGINPUT HASIL UNTUK AKUN SAKSI YANG SUDAH DITUGASKAN
const handleSaveAdminWitnessResult = async () => {
  if (role !== 'admin' || !user?.id) {
    alert('Akses ini hanya tersedia untuk Superadmin.')
    return
  }

  const assignment = assignments.find(item => item.id === adminInputAssignmentId)
  const teamNumber = Number(adminInputTeam)
  if (!assignment || Number(assignment.team_number) !== teamNumber || ![1, 2, 3].includes(teamNumber)) {
    alert('Pilih penugasan saksi yang sesuai dengan tim terlebih dahulu.')
    return
  }

  const tps = pollingStations.find(item => item.id === assignment.tps_id)
  if (!tps) {
    alert('Data TPS pada penugasan tidak ditemukan. Muat ulang data TPS dan penugasan.')
    return
  }

  if (!candidates.length || candidates.some(candidate =>
    adminInputCandidateVotes[candidate.id] === undefined || adminInputCandidateVotes[candidate.id] === ''
  )) {
    alert('Jumlah suara untuk setiap calon wajib diisi. Isi 0 jika tidak ada suara.')
    return
  }

  const candidateRows = candidates.map(candidate => ({
    candidate_id: candidate.id,
    votes: Number(adminInputCandidateVotes[candidate.id])
  }))
  const invalidVotes = Number(adminInputVoteForm.invalid_votes)
  const additionalVotes = Number(adminInputVoteForm.additional_votes)
  const unusedVotes = Number(adminInputVoteForm.unused_votes)
  const isValidNumber = value => Number.isSafeInteger(value) && value >= 0

  if (
    adminInputVoteForm.invalid_votes === '' ||
    adminInputVoteForm.additional_votes === '' ||
    adminInputVoteForm.unused_votes === '' ||
    !isValidNumber(invalidVotes) ||
    !isValidNumber(additionalVotes) ||
    !isValidNumber(unusedVotes) ||
    candidateRows.some(item => !isValidNumber(item.votes))
  ) {
    alert('Semua jumlah suara wajib diisi dengan bilangan bulat minimal 0.')
    return
  }

  const validVotes = candidateRows.reduce((sum, item) => sum + item.votes, 0)
  const totalVotes = validVotes + invalidVotes + additionalVotes + unusedVotes
  const existing = adminInputReports.find(item => item.tps_id === assignment.tps_id)
  if (existing?.status === 'submitted') {
    alert('Laporan tim ini sudah terkirim. Input pengganti tidak akan menimpa laporan yang sudah ada.')
    return
  }

  const confirmed = window.confirm(
    `Kirim hasil suara sebagai pengganti saksi?\n\nTim: ${teamNumber}\nTPS: ${tps.code} — ${tps.name}\nAkun saksi: ${witnesses.find(item => item.user_id === assignment.user_id)?.username || assignment.user_id}\n\nPastikan angka sudah sesuai dokumen hasil TPS.`
  )
  if (!confirmed) return

  setAdminInputSaving(true)
  try {
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
    if (sessionError) throw sessionError
    if (sessionData?.session?.user?.id !== user.id) {
      throw new Error('Sesi Superadmin tidak cocok. Silakan login ulang.')
    }

    const submissionValues = {
      tps_id: assignment.tps_id,
      team_number: teamNumber,
      submitted_by: assignment.user_id,
      entered_by: user.id,
      entry_method: 'superadmin',
      status: 'draft',
      valid_votes: validVotes,
      invalid_votes: invalidVotes,
      additional_votes: additionalVotes,
      unused_votes: unusedVotes,
      total_votes: totalVotes
    }

    let submissionId = existing?.id
    if (existing) {
      const { error } = await supabase
        .from('tps_submissions')
        .update(submissionValues)
        .eq('id', existing.id)
      if (error) throw error
    } else {
      submissionId = globalThis.crypto?.randomUUID?.()
      if (!submissionId) throw new Error('Browser tidak mendukung pembuatan ID aman. Gunakan Chrome terbaru.')
      const { error } = await supabase
        .from('tps_submissions')
        .insert({ id: submissionId, ...submissionValues })
      if (error) throw error
    }

    const { error: votesError } = await supabase
      .from('candidate_votes')
      .upsert(candidateRows.map(item => ({
        submission_id: submissionId,
        candidate_id: item.candidate_id,
        votes: item.votes
      })), { onConflict: 'submission_id,candidate_id' })
    if (votesError) throw new Error('Laporan tersimpan sebagai draft, tetapi rincian suara calon gagal disimpan: ' + votesError.message)

    const { error: submitError } = await supabase
      .from('tps_submissions')
      .update({ status: 'submitted', submitted_at: new Date().toISOString() })
      .eq('id', submissionId)
    if (submitError) throw submitError

    alert('Berhasil! Hasil suara sudah dikirim ke Tim ' + teamNumber + ' untuk TPS ' + tps.code + '. Identitas akun saksi dan Superadmin tercatat.')
    setAdminInputAssignmentId('')
    setAdminInputVoteForm({ invalid_votes: '', additional_votes: '', unused_votes: '' })
    setAdminInputCandidateVotes(Object.fromEntries(candidates.map(candidate => [candidate.id, ''])))
    await loadAdminInputReports(teamNumber)
    await loadCandidates()
  } catch (error) {
    console.error('Gagal menyimpan input pengganti Superadmin:', error)
    alert('Gagal menyimpan hasil suara: ' + (error?.message || 'Kesalahan tidak diketahui.'))
  } finally {
    setAdminInputSaving(false)
  }
}

// MEMBERSIHKAN STATE FORM SAKSI SAAT AKUN BERGANTI
const resetWitnessInputForm = () => {
  setMyAssignment(null)
  setVoteForm({
    valid_votes: '',
    invalid_votes: '',
    additional_votes: '',
    unused_votes: ''
  })
  setCandidateVoteForm({})
  setHasSubmittedReport(false)
  setIsEditingSubmitted(false)
  setEditingSubmissionId(null)
  setEditOriginalData(null)
  setC1PlenoFile(null)
  setC1PlenoPreview(null)
}

// MENGAMBIL TPS YANG DITUGASKAN KEPADA SAKSI
const loadMyAssignment = async (userId) => {
  // Bersihkan nilai akun sebelumnya sebelum memuat penugasan baru
  resetWitnessInputForm()
  if (!userId) return

  console.log('USER ID LOGIN:', userId)

  const { data, error } = await supabase
    .from('witness_tps_assignments')
    .select(`
      id,
      user_id,
      tps_id,
      team_number,
      polling_stations (
        code,
        name,
        address
      )
    `)
    .eq('user_id', userId)
    .maybeSingle()

  console.log('HASIL PENUGASAN:', data)
  console.log('ERROR PENUGASAN:', error)

  if (error) {
    console.error('Gagal mengambil TPS saksi:', error)
    alert('Gagal mengambil TPS saksi: ' + error.message)
    setMyAssignment(null)
    return
  }

  // Tolak hasil penugasan yang bukan milik akun yang sedang dimuat
  if (data && data.user_id !== userId) {
    console.error('Penugasan tidak cocok dengan akun login.')
    setMyAssignment(null)
    return
  }

  setMyAssignment(data || null)

  if (data?.tps_id) {
    const { data: submittedData, error: submittedError } = await supabase
      .from('tps_submissions')
      .select('id')
      .eq('tps_id', data.tps_id)
      .eq('team_number', data.team_number)
      .eq('status', 'submitted')
      .maybeSingle()

    if (submittedError) {
      console.error('Gagal memeriksa laporan terkirim:', submittedError)
    } else {
      setHasSubmittedReport(!!submittedData)
    }
  }
}

// MEMUAT HASIL TERKIRIM UNTUK DIEDIT OLEH SAKSI PEMILIK TPS
const handleStartEditSubmitted = async () => {
  if (!myAssignment || !user) {
    alert('TPS atau akun saksi belum tersedia.')
    return
  }

  const { data: submission, error: submissionError } = await supabase
    .from('tps_submissions')
    .select('id, status, submitted_by, valid_votes, invalid_votes, additional_votes, unused_votes')
    .eq('tps_id', myAssignment.tps_id)
    .eq('team_number', myAssignment.team_number)
    .eq('status', 'submitted')
    .maybeSingle()

  if (submissionError) {
    alert('Gagal mengambil hasil yang akan diedit: ' + submissionError.message)
    return
  }

  if (!submission) {
    alert('Belum ada hasil terkirim untuk TPS ini.')
    setHasSubmittedReport(false)
    return
  }

  if (submission.submitted_by !== user.id) {
    alert('Hasil TPS ini bukan milik akun saksi yang sedang login.')
    return
  }

  const { data: savedVotes, error: votesError } = await supabase
    .from('candidate_votes')
    .select('candidate_id, votes')
    .eq('submission_id', submission.id)

  if (votesError) {
    alert('Gagal mengambil rincian suara calon: ' + votesError.message)
    return
  }

  const candidateValues = {}
  candidates.forEach(candidate => {
    const saved = (savedVotes || []).find(item => item.candidate_id === candidate.id)
    candidateValues[candidate.id] = String(saved?.votes ?? 0)
  })

  const formValues = {
    valid_votes: String(submission.valid_votes ?? 0),
    invalid_votes: String(submission.invalid_votes ?? 0),
    additional_votes: String(submission.additional_votes ?? 0),
    unused_votes: String(submission.unused_votes ?? 0)
  }

  setVoteForm(formValues)
  setCandidateVoteForm(candidateValues)
  setEditOriginalData({ voteForm: formValues, candidateVoteForm: candidateValues })
  setEditingSubmissionId(submission.id)
  setIsEditingSubmitted(true)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// MEMBATALKAN EDIT DAN MENGEMBALIKAN NILAI ASLI YANG TERSIMPAN
const handleCancelEditSubmitted = () => {
  if (editOriginalData) {
    setVoteForm(editOriginalData.voteForm)
    setCandidateVoteForm(editOriginalData.candidateVoteForm)
  }
  setIsEditingSubmitted(false)
  setEditingSubmissionId(null)
  setEditOriginalData(null)
}

// MENYIMPAN DAN MENGIRIM HASIL SUARA SAKSI
const handleSaveDraft = async () => {
  try {
    if (!myAssignment?.tps_id || !user?.id) {
      alert('TPS atau akun saksi belum tersedia. Silakan keluar lalu login kembali.')
      return
    }

    // Gunakan identitas dari sesi Supabase, bukan hanya state React.
    // RLS membandingkan submitted_by dengan auth.uid().
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
    if (sessionError) throw sessionError

    const sessionUserId = sessionData?.session?.user?.id
    if (!sessionUserId) {
      alert('Sesi login Supabase tidak ditemukan. Silakan login kembali.')
      return
    }
    if (sessionUserId !== user.id) {
      console.error('ID akun React dan sesi Supabase berbeda:', {
        reactUserId: user.id,
        sessionUserId
      })
      alert('Sesi akun tidak cocok. Silakan keluar dan login kembali sebelum menyimpan.')
      return
    }

    const tpsId = myAssignment.tps_id
    const teamNumber = Number(myAssignment.team_number)
    if (![1, 2, 3].includes(teamNumber)) {
      alert('Nomor tim pada penugasan TPS tidak valid. Hubungi Admin.')
      return
    }

    // Pastikan penugasan yang dipakai masih milik akun aktif.
    const { data: assignmentCheck, error: assignmentError } = await supabase
      .from('witness_tps_assignments')
      .select('user_id, tps_id, team_number')
      .eq('user_id', sessionUserId)
      .eq('tps_id', tpsId)
      .maybeSingle()

    if (assignmentError) throw assignmentError
    if (
      !assignmentCheck ||
      assignmentCheck.user_id !== sessionUserId ||
      Number(assignmentCheck.team_number) !== teamNumber
    ) {
      alert('Penugasan TPS tidak cocok dengan akun atau tim yang login. Muat ulang halaman atau hubungi Admin.')
      return
    }

    if (
      voteForm.invalid_votes === '' ||
      voteForm.additional_votes === '' ||
      voteForm.unused_votes === ''
    ) {
      alert('Jumlah suara tidak sah, suara tambahan, dan suara tidak terpakai wajib diisi.')
      return
    }

    const invalidVotes = Number(voteForm.invalid_votes)
    const additionalVotes = Number(voteForm.additional_votes)
    const unusedVotes = Number(voteForm.unused_votes)

    if (!candidates.length) {
      alert('Data calon belum termuat. Muat ulang halaman sebelum menyimpan.')
      return
    }

    if (candidates.some(candidate =>
      candidateVoteForm[candidate.id] === undefined ||
      candidateVoteForm[candidate.id] === ''
    )) {
      alert('Jumlah suara setiap calon wajib diisi.')
      return
    }

    const candidateRows = candidates.map(candidate => ({
      candidate_id: candidate.id,
      votes: Number(candidateVoteForm[candidate.id])
    }))

    const isValidNumber = value => Number.isSafeInteger(value) && value >= 0
    if (
      !isValidNumber(invalidVotes) ||
      !isValidNumber(additionalVotes) ||
      !isValidNumber(unusedVotes) ||
      candidateRows.some(item => !isValidNumber(item.votes))
    ) {
      alert('Semua jumlah suara harus berupa bilangan bulat minimal 0.')
      return
    }

    const validVotes = candidateRows.reduce((sum, item) => sum + item.votes, 0)
    const totalVotes = validVotes + invalidVotes + additionalVotes + unusedVotes

    // Cari laporan untuk kombinasi TPS dan tim ini.
    const { data: existing, error: findError } = await supabase
      .from('tps_submissions')
      .select('id, status, submitted_by, team_number')
      .eq('tps_id', tpsId)
      .eq('team_number', teamNumber)
      .maybeSingle()

    if (findError) throw findError

    if (existing && existing.submitted_by !== sessionUserId) {
      alert('TPS ini sudah memiliki laporan milik akun lain. Perubahan ditolak demi keamanan data.')
      return
    }

    if (existing?.status === 'submitted' &&
      (!isEditingSubmitted || editingSubmissionId !== existing.id)) {
      alert('Hasil TPS ini sudah dikirim. Tekan tombol EDIT terlebih dahulu untuk memperbaikinya.')
      return
    }

    if (isEditingSubmitted && (!existing || existing.id !== editingSubmissionId)) {
      alert('Laporan yang akan diedit tidak cocok. Muat ulang halaman lalu coba kembali.')
      return
    }

    const submissionValues = {
      valid_votes: validVotes,
      invalid_votes: invalidVotes,
      additional_votes: additionalVotes,
      unused_votes: unusedVotes,
      total_votes: totalVotes,
      entered_by: sessionUserId,
      entry_method: 'witness'
    }

    let submissionId = existing?.id
    const wasDraft = !existing || existing.status === 'draft'

    if (existing) {
      // Jangan ubah status draft menjadi submitted sebelum rincian calon tersimpan.
      const { error: updateError } = await supabase
        .from('tps_submissions')
        .update(submissionValues)
        .eq('id', existing.id)
      if (updateError) throw updateError
    } else {
      // Buat UUID di browser agar INSERT tidak perlu RETURNING/.select().
      // RETURNING mengharuskan baris lolos policy SELECT pada saat INSERT,
      // sedangkan policy SELECT sebelumnya memakai owns_submission(id).
      // Dengan ID yang dibuat di sisi klien, kita tetap tahu ID laporan tanpa
      // meminta Supabase membaca kembali baris yang baru dimasukkan.
      const newSubmissionId = globalThis.crypto?.randomUUID?.()
      if (!newSubmissionId) {
        throw new Error('Browser tidak mendukung pembuatan ID aman. Buka aplikasi melalui Chrome versi terbaru dan HTTPS.')
      }

      const { error: insertError } = await supabase
        .from('tps_submissions')
        .insert({
          id: newSubmissionId,
          tps_id: tpsId,
          team_number: teamNumber,
          submitted_by: sessionUserId,
          status: 'draft',
          ...submissionValues
        })

      if (insertError) {
        console.error('Gagal INSERT tps_submissions:', {
          message: insertError.message,
          code: insertError.code,
          details: insertError.details,
          hint: insertError.hint,
          sessionUserId,
          tpsId,
          teamNumber,
          attemptedSubmissionId: newSubmissionId
        })
        throw insertError
      }
      submissionId = newSubmissionId
    }

    // Simpan rincian suara calon setelah submission tersedia.
    const votesToSave = candidateRows.map(item => ({
      submission_id: submissionId,
      candidate_id: item.candidate_id,
      votes: item.votes
    }))

    const { error: voteError } = await supabase
      .from('candidate_votes')
      .upsert(votesToSave, { onConflict: 'submission_id,candidate_id' })

    if (voteError) {
      console.error('Gagal menyimpan candidate_votes:', voteError)
      throw new Error('Laporan utama tersimpan, tetapi rincian suara calon gagal disimpan: ' + voteError.message)
    }

    // Kirim draft hanya setelah seluruh rincian suara calon berhasil disimpan.
    if (wasDraft) {
      const { error: submitError } = await supabase
        .from('tps_submissions')
        .update({
          status: 'submitted',
          submitted_at: new Date().toISOString()
        })
        .eq('id', submissionId)

      if (submitError) {
        console.error('Gagal mengirim draft:', submitError)
        throw new Error('Data tersimpan sebagai draft, tetapi gagal mengubah status menjadi terkirim: ' + submitError.message)
      }
    }

    await loadCandidates()

    setVoteForm({
      valid_votes: '0',
      invalid_votes: '0',
      additional_votes: '0',
      unused_votes: '0'
    })
    setCandidateVoteForm(
      Object.fromEntries(candidates.map(candidate => [candidate.id, '0']))
    )
    setHasSubmittedReport(true)

    if (isEditingSubmitted) {
      setIsEditingSubmitted(false)
      setEditingSubmissionId(null)
      setEditOriginalData(null)
      alert('BERHASIL! Perubahan hasil suara tersimpan dan Dashboard diperbarui.')
    } else {
      alert('BERHASIL! Hasil suara telah dikirim dan masuk ke Dashboard.')
    }
  } catch (error) {
    console.error('========== GAGAL SIMPAN REAL COUNT ==========', error)
    alert('Gagal menyimpan hasil suara: ' + (error?.message || 'Kesalahan tidak diketahui.'))
  }
}

// MENGUPLOAD FOTO C1 PLENO
const handleUploadC1Pleno = async () => {
  if (!user || !myAssignment) {
    alert('Akun saksi atau penugasan TPS belum tersedia.')
    return
  }

  if (!c1PlenoFile) {
    alert('Silakan pilih foto C1 Pleno terlebih dahulu.')
    return
  }

  if (!['image/jpeg', 'image/png', 'image/webp'].includes(c1PlenoFile.type)) {
    alert('Format foto harus JPG, PNG, atau WEBP.')
    return
  }

  if (c1PlenoFile.size > 10 * 1024 * 1024) {
    alert('Ukuran foto maksimal 10 MB.')
    return
  }

  // Pastikan hasil suara sudah disimpan
  const { data: submission, error: findError } = await supabase
    .from('tps_submissions')
    .select('id, status, submitted_by, team_number')
    .eq('tps_id', myAssignment.tps_id)
    .eq('team_number', myAssignment.team_number)
    .maybeSingle()

  if (findError || !submission) {
    alert('Simpan hasil suara terlebih dahulu sebelum upload foto C1 Pleno.')
    return
  }

  if (submission.submitted_by !== user.id) {
  alert('Foto hanya dapat diunggah oleh saksi pemilik laporan ini.')
  return
}

  const safeName = c1PlenoFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const filePath = `${myAssignment.tps_id}/${Date.now()}_${safeName}`

  const { error: uploadError } = await supabase.storage
    .from('c1-pleno')
    .upload(filePath, c1PlenoFile)

  if (uploadError) {
    alert('Gagal upload foto: ' + uploadError.message)
    return
  }

  const { error: updateError } = await supabase
    .from('tps_submissions')
    .update({ c1_pleno_path: filePath })
    .eq('id', submission.id)

  if (updateError) {
    alert('Foto sudah terunggah, tetapi alamat foto gagal disimpan: ' + updateError.message)
    return
  }

  alert('Berhasil! Foto C1 Pleno berhasil diunggah.')
}

// MEMBUAT AKUN SAKSI
const handleWitnessSubmit = async (e) => {
  e.preventDefault()

  const username = witnessForm.username.trim().toLowerCase()
  const password = witnessForm.password
  const tps_id = witnessForm.tps_id
  const team_number = Number(witnessForm.team_number || 1)

  if (!username || !password) {
    alert('Username dan password wajib diisi.')
    return
  }

  if (!tps_id) {
    alert('Silakan pilih TPS penugasan saksi.')
    return
  }

  if (![1, 2, 3].includes(team_number)) {
    alert('Pilih Tim 1, Tim 2, atau Tim 3.')
    return
  }

  if (!/^[a-z0-9._-]+$/.test(username)) {
    alert('Username hanya boleh menggunakan huruf kecil, angka, titik, garis bawah, dan tanda hubung.')
    return
  }

  if (password.length < 3 || password.length > 6) {
    alert('Password harus minimal 3 dan maksimal 6 karakter.')
    return
  }

  setWitnessLoading(true)

  try {
    const { data, error } = await supabase.functions.invoke(
      'create-witness-user',
      {
        body: {
          username,
          password,
          tps_id,
          team_number
        }
      }
    )

    if (error) {
      console.error('Detail error pembuatan saksi:', error)

      let pesanError = error.message

      try {
        const detail = await error.context.json()
        pesanError = detail.error || detail.message || pesanError
      } catch (e) {
        console.error('Detail respons:', e)
      }

      alert('Gagal membuat akun saksi: ' + pesanError)
      return
    }

    console.log('HASIL CREATE WITNESS:', data)
    console.log('TPS YANG DIKIRIM:', tps_id)

    if (!data || data.error || !data.user_id) {
      alert('Pembuatan akun gagal. Periksa Console.')
      return
    }

    alert(
      'Akun saksi ' + username +
      ' berhasil dibuat. Sedang memperbarui data penugasan TPS.'
    )

    setWitnessForm({
      username: '',
      password: '',
      tps_id: '',
      team_number: '1'
    })

    setShowWitnessForm(false)

    await loadWitnesses()
    await loadAssignments()

  } catch (error) {
    console.error('Kesalahan pembuatan akun saksi:', error)
    alert('Terjadi kesalahan: ' + error.message)

  } finally {
    setWitnessLoading(false)
  }
}
// MENGEDIT USERNAME AKUN SAKSI
const handleEditWitness = async (witness) => {
  const usernameBaru = window.prompt(
    'Masukkan username baru untuk saksi:',
    witness.username || ''
  )

  if (usernameBaru === null) return

  if (!usernameBaru.trim()) {
    alert('Username tidak boleh kosong.')
    return
  }

  setWitnessLoading(true)

  const { data, error } = await supabase.functions.invoke(
    'manage-witness-user',
    {
      body: {
        action: 'update_username',
        user_id: witness.user_id,
        username: usernameBaru.trim().toLowerCase()
      }
    }
  )

  if (error || data?.error) {
  let pesanError = data?.error || error?.message

  if (error?.context) {
    try {
      const detail = await error.context.json()
      pesanError = detail?.error || detail?.message || pesanError
    } catch (e) {
      console.log('Detail error:', e)
    }
  }

  console.error('Gagal mengubah username:', error, data)

  alert('Gagal mengubah username: ' + pesanError)
  setWitnessLoading(false)
  return
}

  alert('Username saksi berhasil diperbarui.')

  await loadWitnesses()
  setWitnessLoading(false)
}
// MENGUBAH PASSWORD AKUN SAKSI
const handleEditWitnessPassword = async (witness) => {
  const passwordBaru = window.prompt(
    'Masukkan password baru untuk saksi (tepat 6 karakter):'
  )

  if (passwordBaru === null) return

  if (passwordBaru.length !== 6) {
    alert('Password harus tepat 6 karakter (sesuai validasi Supabase dan Edge Function).')
    return
  }

  setWitnessLoading(true)

  const { data, error } = await supabase.functions.invoke(
    'manage-witness-user',
    {
      body: {
        action: 'update_password',
        user_id: witness.user_id,
        password: passwordBaru
      }
    }
  )

  if (error || data?.error) {
  let pesanError = data?.error || error?.message

  if (error?.context) {
    try {
      const detail = await error.context.json()
      pesanError = detail?.error || detail?.message || pesanError
    } catch (e) {
      console.log('Detail error:', e)
    }
  }

  console.error('Gagal mengubah password:', error, data)

  alert('Gagal mengubah password: ' + pesanError)

  setWitnessLoading(false)
  return
}
  alert('Password saksi berhasil diperbarui.')

  setWitnessLoading(false)
}

// MENGHAPUS AKUN SAKSI
const handleDeleteWitness = async (witness) => {
  const konfirmasi = window.confirm(
    'Apakah Anda yakin ingin menghapus akun saksi ' +
    (witness.username || '-') +
    '?\n\nAkun login dan penugasannya akan dihapus. Riwayat hasil suara tetap disimpan.'
  )

  if (!konfirmasi) return

  setWitnessLoading(true)

  const { data, error } = await supabase.functions.invoke(
    'manage-witness-user',
    {
      body: {
        action: 'delete',
        user_id: witness.user_id
      }
    }
  )

  if (error || data?.error) {
    alert(
      'Gagal menghapus akun saksi: ' +
      (data?.error || error.message)
    )
    setWitnessLoading(false)
    return
  }

  alert(data.message || 'Akun saksi berhasil dihapus.')

  await loadWitnesses()
  await loadAssignments()
  setWitnessLoading(false)
}
// MENGEDIT PENUGASAN TPS SAKSI
const handleEditAssignment = (assignment) => {
  setAssignmentForm({
    id: assignment.id,
    user_id: assignment.user_id,
    tps_id: assignment.tps_id
  })

  setShowAssignmentForm(true)
}
// MENGHAPUS PENUGASAN TPS SAKSI
const handleDeleteAssignment = async (id) => {
  const assignment = assignments.find((item) => item.id === id)

  if (!assignment) {
    alert('Data penugasan tidak ditemukan.')
    return
  }

  const konfirmasi = window.confirm(
    'Apakah Anda yakin ingin menghapus penugasan saksi ini?'
  )

  if (!konfirmasi) return

  setWitnessLoading(true)

  try {
    const { data, error } = await supabase.functions.invoke(
      'manage-witness-user',
      {
        body: {
          action: 'remove_assignment',
          user_id: assignment.user_id,
          tps_id: assignment.tps_id
        }
      }
    )

    if (error) throw error
    if (data?.error) throw new Error(data.error)

    alert(data?.message || 'Penugasan saksi berhasil dihapus.')

    await loadAssignments()
  } catch (error) {
    console.error('Gagal menghapus penugasan:', error)
    alert('Gagal menghapus penugasan: ' + error.message)
  } finally {
    setWitnessLoading(false)
  }
}

// MENYIMPAN PENUGASAN TPS SAKSI
const handleAssignmentSubmit = async (e) => {
  e.preventDefault()

  if (!assignmentForm.user_id || !assignmentForm.tps_id) {
    alert('Pilih saksi dan TPS terlebih dahulu.')
    return
  }

  const oldAssignment = assignmentForm.id
    ? assignments.find((item) => item.id === assignmentForm.id)
    : null

  if (assignmentForm.id && !oldAssignment) {
    alert('Data penugasan lama tidak ditemukan. Muat ulang halaman.')
    return
  }

  setWitnessLoading(true)

  const invokeAssignment = async (action, userId, tpsId) => {
    const { data, error } = await supabase.functions.invoke(
      'manage-witness-user',
      {
        body: {
          action,
          user_id: userId,
          tps_id: tpsId
        }
      }
    )

    if (error) {
      let message = error.message
      if (error.context) {
        try {
          const detail = await error.context.json()
          message = detail?.error || detail?.message || message
        } catch (_) {}
      }
      throw new Error(message)
    }
    if (data?.error) throw new Error(data.error)
    return data
  }

  try {
    if (!oldAssignment) {
      // PENUGASAN BARU ATAU SAKSI YANG SEBELUMNYA BELUM DITUGASKAN.
      // Edge Function akan memperbarui baris lama jika saksi sudah punya TPS.
      const data = await invokeAssignment(
        'assign_tps',
        assignmentForm.user_id,
        assignmentForm.tps_id
      )
      alert(data?.message || 'Saksi berhasil ditugaskan ke TPS.')
    } else {
      const userBerubah = oldAssignment.user_id !== assignmentForm.user_id
      const tpsBerubah = oldAssignment.tps_id !== assignmentForm.tps_id

      if (!userBerubah && !tpsBerubah) {
        alert('Tidak ada perubahan penugasan.')
      } else if (!userBerubah) {
        // SAKSI TETAP SAMA: assign_tps MEMPERBARUI BARIS LAMA.
        // JANGAN memanggil remove_assignment setelahnya karena akan menghapus penugasan itu.
        const data = await invokeAssignment(
          'assign_tps',
          assignmentForm.user_id,
          assignmentForm.tps_id
        )
        alert(data?.message || 'Penugasan TPS saksi berhasil diperbarui.')
      } else {
        // SAKSI DIGANTI: lepaskan penugasan lama, lalu berikan TPS kepada saksi baru.
        await invokeAssignment(
          'remove_assignment',
          oldAssignment.user_id,
          oldAssignment.tps_id
        )

        try {
          await invokeAssignment(
            'assign_tps',
            assignmentForm.user_id,
            assignmentForm.tps_id
          )
        } catch (error) {
          // Jika penugasan baru gagal, pulihkan penugasan sebelumnya.
          await invokeAssignment(
            'assign_tps',
            oldAssignment.user_id,
            oldAssignment.tps_id
          ).catch((restoreError) => {
            console.error('Gagal memulihkan penugasan lama:', restoreError)
          })
          throw error
        }

        alert('Penugasan saksi berhasil diperbarui.')
      }
    }

    setAssignmentForm({ id: null, user_id: '', tps_id: '' })
    setShowAssignmentForm(false)
    await Promise.all([loadAssignments(), loadWitnesses()])
  } catch (error) {
    console.error('Gagal menyimpan penugasan:', error)
    alert('Gagal menyimpan penugasan: ' + error.message)
    await loadAssignments()
  } finally {
    setWitnessLoading(false)
  }
}
const handleTpsSubmit = async (e) => {
  e.preventDefault()

  const tpsData = {
    code: tpsForm.code.trim(),
    name: tpsForm.name.trim(),
    registered_voters:
      tpsForm.registered_voters === ''
        ? null
        : Number(tpsForm.registered_voters)
  }

  if (!tpsData.code || !tpsData.name) {
    alert('Kode TPS dan nama TPS wajib diisi.')
    return
  }

  if (
    tpsData.registered_voters !== null &&
    (!Number.isInteger(tpsData.registered_voters) ||
      tpsData.registered_voters < 0)
  ) {
    alert('Jumlah pemilih harus berupa angka bulat minimal 0.')
    return
  }

  let result

  if (tpsForm.id) {
    result = await supabase
      .from('polling_stations')
      .update(tpsData)
      .eq('id', tpsForm.id)
  } else {
    result = await supabase
      .from('polling_stations')
      .insert([tpsData])
  }

  if (result.error) {
    alert('Gagal menyimpan TPS: ' + result.error.message)
    return
  }

  alert('Data TPS berhasil disimpan.')

  setShowTpsForm(false)
  setTpsForm({
    id: null,
    code: '',
    name: '',
    registered_voters: ''
  })

  await loadPollingStations()
}
const loadPollingStations = async () => {
  setTpsLoading(true)

  const { data, error } = await supabase
    .from('polling_stations')
    .select('*')
    .order('code', { ascending: true })

  if (error) {
    console.error('Gagal mengambil data TPS:', error)
    alert('Gagal mengambil data TPS: ' + error.message)
  } else {
    setPollingStations(data || [])
  }

  setTpsLoading(false)
}
const handleEditTps = (tps) => {
  setTpsForm({
    id: tps.id,
    code: tps.code,
    name: tps.name,
    registered_voters: tps.registered_voters ?? ''
  })

  setShowTpsForm(true)
}

const handleDeleteTps = async (tps) => {
  const confirmed = window.confirm(
    `Apakah Anda yakin ingin menghapus ${tps.name}?`
  )

  if (!confirmed) return

  const { error } = await supabase
    .from('polling_stations')
    .delete()
    .eq('id', tps.id)

  if (error) {
    alert('Gagal menghapus TPS: ' + error.message)
    return
  }

  alert('Data TPS berhasil dihapus.')
  await loadPollingStations()
}
const handleCandidateSubmit = async (e) => {
  e.preventDefault()

  let photoUrl = candidateForm.photo_url || null

if (candidatePhotoFile) {
  const fileExt = candidatePhotoFile.name.split('.').pop()
  const fileName = `${Date.now()}.${fileExt}`
  const filePath = fileName

  const { error: uploadError } = await supabase.storage
    .from('candidate-photos')
    .upload(filePath, candidatePhotoFile)

  if (uploadError) {
    alert('Gagal mengunggah foto: ' + uploadError.message)
    return
  }

  const { data: publicUrlData } = supabase.storage
    .from('candidate-photos')
    .getPublicUrl(filePath)

  photoUrl = publicUrlData.publicUrl
}

const candidateData = {
  ballot_number: Number(candidateForm.ballot_number),
  full_name: candidateForm.full_name.trim(),
  photo_url: photoUrl
}

  if (
    !candidateData.ballot_number ||
    !candidateData.full_name
  ) {
    alert('Nomor urut dan nama calon wajib diisi.')
    return
  }

  let result

  if (candidateForm.id) {
    result = await supabase
      .from('candidates')
      .update(candidateData)
      .eq('id', candidateForm.id)
  } else {
    result = await supabase
      .from('candidates')
      .insert([candidateData])
  }

  if (result.error) {
    alert('Gagal menyimpan calon: ' + result.error.message)
    return
  }

  alert('Data calon berhasil disimpan.')

  setShowCandidateForm(false)
  setCandidatePhotoFile(null)
  setCandidateForm({
    id: null,
    ballot_number: '',
    full_name: '',
    photo_url: ''
  })

  await loadCandidates()
}

const handleEditCandidate = (candidate) => {
  setCandidateForm({
    id: candidate.id,
    ballot_number: candidate.ballot_number,
    full_name: candidate.full_name,
    photo_url: candidate.photo_url || ''
  })

  setShowCandidateForm(true)
}

const handleDeleteCandidate = async (candidate) => {
  const confirmed = window.confirm(
    `Apakah Anda yakin ingin menghapus ${candidate.full_name}?`
  )

  if (!confirmed) return

  const { error } = await supabase
    .from('candidates')
    .delete()
    .eq('id', candidate.id)

  if (error) {
    alert('Gagal menghapus calon: ' + error.message)
    return
  }

  alert('Data calon berhasil dihapus.')
  await loadCandidates()
}

  const [user, setUser] = useState(null)
  const [role, setRole] = useState(null)
  const [showLogin, setShowLogin] = useState(false)
  const [publicViewerTeam, setPublicViewerTeam] = useState(null)
  const [dashboardLoadError, setDashboardLoadError] = useState('')
  const [authLoading, setAuthLoading] = useState(true)
  const [showResetPassword, setShowResetPassword] = useState(false)
  const [teamAdminSetupLoading, setTeamAdminSetupLoading] = useState(false)
  
  useEffect(() => {
    let isActive = true
    const loadVillageLogo = async () => {
      const { data, error } = await supabase.storage
        .from('candidate-photos')
        .list('village-logo', { limit: 100, sortBy: { column: 'created_at', order: 'desc' } })

      if (!isActive || error || !data?.length) return
      const latestLogo = data
        .filter(item => item.name && item.name.startsWith('logo-desa-pelangan-'))
        .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))[0]
      if (!latestLogo) return

      const path = `village-logo/${latestLogo.name}`
      const { data: publicData } = supabase.storage.from('candidate-photos').getPublicUrl(path)
      if (publicData?.publicUrl && isActive) {
        setLogo(publicData.publicUrl)
        setLogoPath(path)
        localStorage.setItem('pilkades_village_logo', publicData.publicUrl)
        localStorage.setItem('pilkades_village_logo_path', path)
      }
    }
    loadVillageLogo()
    return () => { isActive = false }
  }, [])

  useEffect(() => {
    let isActive = true
    const loadCustomHeaderBanner = async () => {
      // Satu nama objek tetap agar header yang diunggah Admin dapat tampil
      // pada semua perangkat tanpa bergantung pada localStorage.
      const { data, error } = await supabase.storage
        .from('candidate-photos')
        .list('header-custom', { limit: 100, sortBy: { column: 'created_at', order: 'desc' } })

      if (!isActive || error || !data?.length) return
      const latestBanner = data
        .filter(item => item.name && item.name.startsWith('dashboard-header-'))
        .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))[0]
      if (!latestBanner) return

      const path = `header-custom/${latestBanner.name}`
      const { data: publicData } = supabase.storage
        .from('candidate-photos')
        .getPublicUrl(path)

      if (publicData?.publicUrl && isActive) {
        setHeaderBanner(`${publicData.publicUrl}?v=${Date.now()}`)
        setHeaderBannerPath(path)
      }
    }
    loadCustomHeaderBanner()
    return () => { isActive = false }
  }, [])

  useEffect(() => {
    let active = true
    const loadSharedHeaderSettings = async () => {
      const { data, error } = await supabase.from('app_settings').select('header_settings').eq('id', 1).maybeSingle()
      if (error) { console.warn('Pengaturan header online belum dapat dimuat:', error.message); return }
      if (active && data?.header_settings) {
        setHeaderSettings(prev => ({ ...prev, ...data.header_settings }))
        if (data.header_settings.headerGif) setHeaderGif(prev => ({ ...prev, ...data.header_settings.headerGif }))
      }
    }
    loadSharedHeaderSettings()
    return () => { active = false }
  }, [])

  useEffect(() => {
    const clockInterval = setInterval(() => setDashboardClock(new Date()), 1000)
    return () => clearInterval(clockInterval)
  }, [])

  useEffect(() => {
    const handleFullscreenChange = () => setDashboardFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  useEffect(() => {
  const requestId = ++dashboardRequestRef.current
  if (!user && !publicViewerTeam) {
    setCandidateLoading(false)
    return () => {
      if (dashboardRequestRef.current === requestId) dashboardRequestRef.current++
    }
  }

  if (!user && publicViewerTeam) {
    loadCandidates(requestId, true, publicViewerTeam)
  }

  if (role === 'admin') {
    loadCandidates(requestId)
    loadPollingStations()
    loadWitnesses()
    loadAssignments()
  }

  if (role === 'witness') {
    loadMyAssignment(user.id)
    loadCandidates(requestId)
  }

  if (getAdminTeamNumber(role)) {
    loadCandidates(requestId)
  }

  // Sinkronisasi latar belakang tidak menampilkan ulang indikator loading sehingga dashboard stabil.
  const interval = setInterval(() => {
    loadCandidates(requestId, false, !user ? publicViewerTeam : null)
  }, 5000)

  return () => {
    clearInterval(interval)
    // Abaikan hasil permintaan lama ketika logout atau akun/role berganti.
    if (dashboardRequestRef.current === requestId) dashboardRequestRef.current++
  }
}, [user, role, publicViewerTeam])

  useEffect(() => {
    if (role === 'admin' && activeMenu === 'Akses Input Suara Saksi') {
      loadAdminInputReports(adminInputTeam)
    }
  }, [activeMenu, role])

  const totalVotes = candidates.reduce(
  (total, candidate) => total + (Number(candidate.votes) || 0),
  0
)

const totalCandidateVotes = candidates.reduce(
  (total, candidate) =>
    total + (Number(candidateVoteForm[candidate.id]) || 0),
  0
)

const totalInputVotes =
  totalCandidateVotes +
  (Number(voteForm.invalid_votes) || 0) +
  (Number(voteForm.additional_votes) || 0) +
  (Number(voteForm.unused_votes) || 0)

const maxVotes = Math.max(
  ...candidates.map(candidate => candidate.votes),
  1
)

const dashboardPercent = dashboardStats.totalTps > 0
  ? Math.min(100, (dashboardStats.submittedTps / dashboardStats.totalTps) * 100)
  : 0
// Tampilan calon selalu mengikuti nomor urut resmi (1, 2, 3).
// Perolehan suara dan persentase tetap dihitung dari data terbaru.
const sortedCandidates = [...candidates].sort(
  (a, b) => (Number(a.number) || 0) - (Number(b.number) || 0)
)

const toggleDashboardFullscreen = async () => {
  const dashboardElement = document.querySelector('.premium-dashboard')
  if (!dashboardElement) return

  try {
    if (!document.fullscreenElement) {
      await dashboardElement.requestFullscreen()
    } else {
      await document.exitFullscreen()
    }
  } catch (error) {
    alert('Mode layar penuh tidak dapat dibuka pada browser ini.')
  }
}

const downloadTpsPdf = () => {
  const table = document.querySelector('.premium-tps-table')
  if (!table) {
    alert('Tabel rekapitulasi TPS belum tersedia untuk diunduh.')
    return
  }

  const printWindow = window.open('', '_blank', 'width=1200,height=850')
  if (!printWindow) {
    alert('Jendela PDF diblokir browser. Izinkan pop-up untuk situs ini, lalu coba kembali.')
    return
  }

  const reportDate = new Date().toLocaleString('id-ID', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })

  printWindow.document.open()
  printWindow.document.write(`
    <!doctype html>
    <html lang="id">
      <head>
        <meta charset="utf-8" />
        <title>Rekapitulasi Detail Per TPS - Pilkades Pelangan</title>
        <style>
          @page { size: landscape; margin: 12mm; }
          * { box-sizing: border-box; }
          body { font-family: Arial, sans-serif; color: #183d32; margin: 0; }
          h1 { font-size: 20px; margin: 0 0 5px; text-align: center; color: #075b45; }
          .subtitle { text-align: center; font-size: 11px; margin: 0 0 5px; }
          .date { text-align: center; font-size: 10px; color: #65766d; margin: 0 0 18px; }
          table { width: 100%; border-collapse: collapse; font-size: 10px; }
          thead { display: table-header-group; }
          tr { break-inside: avoid; }
          th { background: #075b45 !important; color: #fff4d6 !important; border: 1px solid #b89a58; padding: 9px 7px; text-align: center; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          td { border: 1px solid #d5e2d8; padding: 8px 7px; text-align: center; }
          tbody tr:nth-child(even) td { background: #f0f7f2 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          td:first-child { text-align: left; }
          tfoot td { font-weight: 800; background: #e4f0e6 !important; color: #124b38; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .premium-tps-name { display: block; font-weight: 800; }
          .premium-tps-location { display: block; font-size: 9px; color: #64786c; margin-top: 3px; }
          .premium-tps-status { font-weight: 700; }
          .note { margin-top: 14px; font-size: 9px; color: #718078; }
        </style>
      </head>
      <body>
        <h1>REKAPITULASI DETAIL PER TPS</h1>
        <p class="subtitle">REAL COUNT PEMILIHAN KEPALA DESA PELANGAN</p>
        <p class="date">Dicetak pada ${reportDate}</p>
        ${table.outerHTML}
        <p class="note">Informasi hasil sementara berdasarkan laporan TPS yang telah dikirim.</p>
      </body>
    </html>
  `)
  printWindow.document.close()
  printWindow.focus()
  printWindow.onload = () => printWindow.print()
}
  useEffect(() => {
    let active = true

    const loadSession = async (session) => {
      if (!active) return

      if (!session?.user) {
        resetWitnessInputForm()
        setUser(null)
        setRole(null)
        setAuthLoading(false)
        return
      }

      setUser(session.user)
      setAccountUsername(session.user.user_metadata?.username || '')

      const { data, error } = await supabase
        .from('user_roles')
        .select('role, username')
        .eq('user_id', session.user.id)
        .maybeSingle()

      if (!active) return

      if (error) {
        console.error('Gagal memeriksa hak akses:', error)
      }

      setRole(data?.role ?? null)
      if (data?.username) setAccountUsername(data.username)
      setAuthLoading(false)
    }

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) console.error(error)
      loadSession(data?.session)
    })

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'PASSWORD_RECOVERY') {
    setShowResetPassword(true)
  }

  Promise.resolve().then(() => loadSession(session))
})

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const handleSaveTeamAdminAccount = async () => {
    const teamNumber = getAdminTeamNumber(role)
    if (!teamNumber || !user) return
    const username = accountUsername.trim().toLowerCase()
    if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
      alert('Username 3–30 karakter: huruf kecil, angka, titik, garis bawah, atau tanda hubung.')
      return
    }
    if (accountPassword && accountPassword.length < 6) {
      alert('Password baru minimal 6 karakter.')
      return
    }
    setAccountSaving(true)
    try {
      const { data, error } = await supabase.functions.invoke('manage-team-admin-account', { body: { username } })
      if (error) {
        let message = error.message
        try { const detail = await error.context?.json(); message = detail?.error || detail?.message || message } catch {}
        throw new Error(message)
      }
      if (data?.error) throw new Error(data.error)
      if (accountPassword) {
        const { error: passwordError } = await supabase.auth.updateUser({ password: accountPassword })
        if (passwordError) throw passwordError
      }
      setAccountPassword('')
      alert('Username dan password Admin Tim berhasil diperbarui.')
      await supabase.auth.refreshSession()
    } catch (error) {
      console.error('Gagal memperbarui akun Admin Tim:', error)
      alert('Gagal memperbarui akun: ' + error.message)
    } finally { setAccountSaving(false) }
  }

  const handleCreateTeamAdmins = async () => {
    if (role !== 'admin') {
      alert('Hanya Super Admin yang dapat membuat akun Admin Tim.')
      return
    }

    const confirmed = window.confirm(
      'Buat/perbarui akun Admin Tim 1, Admin Tim 2, dan Admin Tim 3?\n\n' +
      'Username: admin1, admin2, admin3\n\n' +
      'Jika akun Admin Tim ini sudah ada, password awalnya akan disetel ulang sesuai secret server.'
    )
    if (!confirmed) return

    setTeamAdminSetupLoading(true)
    try {
      const { data, error } = await supabase.functions.invoke('create-team-admins')
      if (error) throw error
      if (data?.error) throw new Error(data.error)
      alert(data?.message || 'Akun Admin Tim berhasil disiapkan.')
    } catch (error) {
      console.error('Gagal membuat akun Admin Tim:', error)
      alert('Gagal membuat akun Admin Tim: ' + (error.message || 'Kesalahan tidak diketahui.'))
    } finally {
      setTeamAdminSetupLoading(false)
    }
  }

  const handleLogin = (authUser, userRole) => {
    setUser(authUser)
    setRole(userRole)
    setPublicViewerTeam(null)
    setDashboardLoadError('')
    setShowLogin(false)
    setActiveMenu('Dashboard')
    // Penugasan saksi dimuat satu kali oleh useEffect saat user/role berubah.
  }

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Gagal keluar:', error)
      return
    }

    resetWitnessInputForm()
    setUser(null)
    setRole(null)
    setActiveMenu('Dashboard')
  }
if (showResetPassword) {
  return (
    <ResetPassword
      onComplete={async () => {
        await supabase.auth.signOut()
        setShowResetPassword(false)
        resetWitnessInputForm()
        setUser(null)
        setRole(null)
        setShowLogin(true)
      }}
    />
  )
}
  if (showLogin) {
    return (
      <Login
        onLogin={handleLogin}
        onBack={() => setShowLogin(false)}
      />
    )
  }

  if (authLoading) {
    return (
      <div className="app-shell">
        <div className="page-content">
          Memeriksa sesi pengguna...
        </div>
      </div>
    )
  }

  if (user && !role) {
    return (
      <Login
        onLogin={handleLogin}
        onBack={() => setShowLogin(false)}
      />
    )
  }

  // Halaman pertama untuk pengunjung tanpa login: portal pilihan dashboard publik.
  if (!user && !role && !publicViewerTeam) {
    const publicChoices = [
      { team: 1, number: '01', color: '#2563eb', dark: '#123b91', glow: 'rgba(37,99,235,.35)' },
      { team: 2, number: '02', color: '#9333ea', dark: '#581c87', glow: 'rgba(147,51,234,.32)' },
      { team: 3, number: '03', color: '#eab308', dark: '#854d0e', glow: 'rgba(234,179,8,.3)' }
    ]
    return (
      <div className="public-portal">
        <style>{`
          .public-portal{min-height:100vh;position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:42px 22px 28px;background:radial-gradient(ellipse at 12% 8%,rgba(37,99,235,.22),transparent 34%),radial-gradient(ellipse at 88% 18%,rgba(212,165,76,.18),transparent 30%),radial-gradient(ellipse at 50% 100%,rgba(30,64,115,.5),transparent 48%),linear-gradient(135deg,#071426 0%,#10243b 48%,#071321 100%);color:#f8fafc;font-family:inherit}
          .public-portal:before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.13;background-image:linear-gradient(rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.08) 1px,transparent 1px);background-size:42px 42px;mask-image:linear-gradient(to bottom,black,transparent 90%)}
          .public-portal:after{content:"";position:absolute;width:620px;height:620px;border:1px solid rgba(225,190,120,.13);border-radius:50%;box-shadow:0 0 0 34px rgba(225,190,120,.025),0 0 0 78px rgba(225,190,120,.02);top:-410px;right:-190px;pointer-events:none}
          .public-portal-inner{position:relative;z-index:1;width:min(1120px,100%);margin:auto}
          .public-portal-brand{text-align:center;margin-bottom:38px}
          .public-portal-mark{width:68px;height:68px;margin:0 auto 18px;border-radius:22px;display:grid;place-items:center;color:#f4d58c;background:linear-gradient(145deg,rgba(255,255,255,.16),rgba(255,255,255,.04));border:1px solid rgba(230,197,128,.5);box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 12px 32px rgba(0,0,0,.25)}
          .public-portal-kicker{font-size:10px;font-weight:900;letter-spacing:3.4px;color:#e7c77e;text-transform:uppercase}
          .public-portal-title{margin:10px 0 8px;font-size:clamp(27px,5vw,46px);line-height:1.08;letter-spacing:1.4px;font-weight:950;color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.25),0 0 26px rgba(145,190,255,.18)}
          .public-portal-period{font-size:12px;letter-spacing:2px;color:#b9c8d9;font-weight:750}
          .public-portal-divider{width:92px;height:2px;margin:23px auto 0;background:linear-gradient(90deg,transparent,#d7b66e,transparent)}
          .public-portal-heading{text-align:center;margin:0 0 22px;font-size:12px;font-weight:850;letter-spacing:2.2px;color:#d5deea}
          .public-portal-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
          .public-choice{--choice:#2563eb;--choice-dark:#123b91;--choice-glow:rgba(37,99,235,.35);position:relative;isolation:isolate;overflow:hidden;min-height:290px;border-radius:25px;padding:26px 24px 22px;text-align:left;color:white;background:linear-gradient(150deg,rgba(255,255,255,.13),rgba(255,255,255,.045));border:1px solid rgba(255,255,255,.17);box-shadow:0 20px 45px rgba(0,0,0,.24),inset 0 1px 0 rgba(255,255,255,.16);cursor:pointer;transition:transform .25s ease,border-color .25s ease,box-shadow .25s ease}
          .public-choice:before{content:"";position:absolute;z-index:-1;width:230px;height:230px;border-radius:50%;right:-110px;top:-115px;background:var(--choice);opacity:.25;filter:blur(2px);transition:transform .3s ease,opacity .3s ease}
          .public-choice:after{content:"";position:absolute;z-index:-1;inset:auto 0 0;height:5px;background:linear-gradient(90deg,transparent,var(--choice),transparent);opacity:.9}
          .public-choice:hover{transform:translateY(-8px);border-color:color-mix(in srgb,var(--choice) 65%,white);box-shadow:0 28px 58px rgba(0,0,0,.34),0 0 34px var(--choice-glow),inset 0 1px 0 rgba(255,255,255,.2)}
          .public-choice:hover:before{transform:scale(1.2);opacity:.38}
          .public-choice-top{display:flex;align-items:center;justify-content:space-between;gap:12px}
          .public-choice-label{font-size:10px;font-weight:900;letter-spacing:2px;color:#cbd5e1}
          .public-choice-icon{width:43px;height:43px;border-radius:14px;display:grid;place-items:center;background:color-mix(in srgb,var(--choice) 24%,transparent);border:1px solid color-mix(in srgb,var(--choice) 58%,transparent);color:#fff}
          .public-choice-number{margin:22px 0 7px;font-size:clamp(66px,8vw,92px);line-height:.95;font-weight:1000;letter-spacing:-5px;color:white;text-shadow:0 5px 0 var(--choice-dark),0 10px 24px rgba(0,0,0,.32)}
          .public-choice-title{margin:0;font-size:17px;font-weight:950;letter-spacing:.5px;color:#fff}
          .public-choice-subtitle{margin:8px 0 22px;font-size:11px;color:#c4d0df;line-height:1.6}
          .public-choice-cta{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:15px;border-top:1px solid rgba(255,255,255,.14);font-size:10px;font-weight:950;letter-spacing:1.2px;color:#fff}
          .public-choice-cta span:last-child{width:29px;height:29px;border-radius:50%;display:grid;place-items:center;background:var(--choice);box-shadow:0 5px 13px var(--choice-glow)}
          .public-portal-footer{text-align:center;margin-top:34px;color:#91a2b7;font-size:10px;letter-spacing:.7px;line-height:1.9}
          .public-portal-footer strong{display:block;color:#d8bd7e;font-size:10px;letter-spacing:2px;margin-top:10px}
          .public-portal-login{position:absolute;z-index:2;top:22px;left:50%;right:auto;transform:translateX(-50%);border:1px solid rgba(231,199,126,.48);border-radius:999px;padding:11px 20px;background:linear-gradient(135deg,rgba(17,35,61,.94),rgba(35,52,78,.94));color:#f4dfad;font-size:10px;font-weight:900;letter-spacing:1px;cursor:pointer;backdrop-filter:blur(8px);box-shadow:0 8px 24px rgba(0,0,0,.24);white-space:nowrap}
          .public-portal-login:hover{background:rgba(255,255,255,.15);border-color:rgba(231,199,126,.6)}
          @media(max-width:800px){.public-portal-grid{grid-template-columns:1fr;max-width:470px;margin:0 auto}.public-choice{min-height:220px}.public-choice-number{font-size:70px;margin-top:15px}.public-portal-brand{margin-bottom:28px}.public-portal-login{top:14px;left:50%;right:auto;transform:translateX(-50%);padding:10px 17px}}
          @media(prefers-reduced-motion:reduce){.public-choice,.public-choice:before{transition:none}}
        `}</style>
        <button type="button" className="public-portal-login" onClick={() => setShowLogin(true)}>MASUK ADMIN / SAKSI</button>
        <div className="public-portal-inner">
          <div className="public-portal-brand">
            <div className="public-portal-mark"><Vote size={34}/></div>
            <div className="public-portal-kicker">Portal Dashboard Publik</div>
            <h1 className="public-portal-title">REAL COUNT</h1>
            <div className="public-portal-period">PILKADES PELANGAN · PERIODE 2027 – 2035</div>
            <div className="public-portal-divider" />
          </div>
          <h2 className="public-portal-heading">PILIH DASHBOARD CALON</h2>
          <div className="public-portal-grid">
            {publicChoices.map(choice => (
              <button key={choice.team} type="button" className="public-choice" style={{'--choice':choice.color,'--choice-dark':choice.dark,'--choice-glow':choice.glow}} onClick={() => { setDashboardLoadError(''); setPublicViewerTeam(choice.team); setActiveMenu('Dashboard'); setDashboardUpdatedAt(null); setCandidateLoading(true) }}>
                <div className="public-choice-top">
                  <span className="public-choice-label">DASHBOARD CALON NO URUT</span>
                  <span className="public-choice-icon"><BarChart3 size={21}/></span>
                </div>
                <div className="public-choice-number">{choice.number}</div>
                <h3 className="public-choice-title">CALON NO URUT {choice.number}</h3>
                <p className="public-choice-subtitle">Lihat informasi dan rekapitulasi hasil real count calon nomor urut {choice.number}</p>
                <div className="public-choice-cta"><span>BUKA DASHBOARD {choice.number}</span><span><ChevronRight size={17}/></span></div>
              </button>
            ))}
          </div>
          <div className="public-portal-footer">INFORMASI HASIL REAL COUNT · AKSES PUBLIK · HANYA MELIHAT<strong>CREATED BY AHMAD AFANDI</strong></div>
        </div>
      </div>
    )
  }

  const menus = role === 'admin'
  ? [
      { name: 'Dashboard', icon: LayoutDashboard },
      { name: 'Data Calon', icon: Users },
      { name: 'Data TPS', icon: MapPin },
      { name: 'Data Saksi', icon: Users },
      { name: 'Akses Input Suara Saksi', icon: Vote },
      { name: 'Pengaturan', icon: Settings }
    ]
  : getAdminTeamNumber(role)
    ? [{ name: 'Dashboard', icon: LayoutDashboard }, { name: 'Pengaturan', icon: Settings }]
    : [
        { name: 'Dashboard', icon: LayoutDashboard },
        { name: 'Input Hasil Suara', icon: Vote }
      ]

  const handleSaveHeaderSettings = async () => {
    const settingsToSave = { ...headerSettings, headerGif }
    const { error } = await supabase.from('app_settings').upsert({
      id: 1,
      header_settings: settingsToSave,
      updated_at: new Date().toISOString()
    }, { onConflict: 'id' })
    if (error) {
      alert('Gagal menyimpan pengaturan header: ' + error.message)
      return
    }
    localStorage.setItem('pilkades_header_creator', headerSettings.creator)
    localStorage.setItem('pilkades_header_title', headerSettings.title)
    localStorage.setItem('pilkades_header_period', headerSettings.period)
    localStorage.setItem('pilkades_header_eyebrow', headerSettings.eyebrow)
    alert('Pengaturan header berhasil disimpan dan dibagikan ke dashboard online.')
  }

  const handleLogo = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Pilih file gambar untuk logo desa.')
      event.target.value = ''
      return
    }

    const extension = file.name.split('.').pop()?.toLowerCase() || 'png'
    const filePath = `village-logo/logo-desa-pelangan-${Date.now()}.${extension}`
    const { error: uploadError } = await supabase.storage
      .from('candidate-photos')
      .upload(filePath, file, { upsert: true, contentType: file.type })

    if (uploadError) {
      alert('Gagal mengunggah logo desa: ' + uploadError.message)
      event.target.value = ''
      return
    }

    const { data } = supabase.storage.from('candidate-photos').getPublicUrl(filePath)
    const publicUrl = data?.publicUrl
    if (!publicUrl) {
      alert('Logo berhasil diunggah, tetapi URL publik tidak ditemukan.')
      return
    }

    setLogo(publicUrl)
    setLogoPath(filePath)
    localStorage.setItem('pilkades_village_logo', publicUrl)
    localStorage.setItem('pilkades_village_logo_path', filePath)
    alert('Logo Desa Pelangan berhasil diperbarui.')
    event.target.value = ''
  }

  const handleRemoveLogo = async () => {
    if (logoPath) {
      const { error } = await supabase.storage.from('candidate-photos').remove([logoPath])
      if (error) {
        alert('Gagal menghapus file logo dari penyimpanan: ' + error.message)
        return
      }
    }
    setLogo(null)
    setLogoPath(null)
    localStorage.removeItem('pilkades_village_logo')
    localStorage.removeItem('pilkades_village_logo_path')
  }

  // Unggah desain header custom dengan ukuran gambar bebas; tampilan akan
  // mengikuti ukuran header yang sudah ada menggunakan background-size: cover.
  const handleCustomHeaderUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      alert('Desain header harus berformat JPG, PNG, atau WebP.')
      event.target.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran desain header maksimal 5 MB.')
      event.target.value = ''
      return
    }

    setHeaderBannerLoading(true)
    try {
      const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
      const filePath = `header-custom/dashboard-header-${Date.now()}.${extension}`
      const { error: uploadError } = await supabase.storage
        .from('candidate-photos')
        .upload(filePath, file, {
          upsert: false,
          contentType: file.type,
          cacheControl: '0'
        })

      if (uploadError) throw uploadError

      const { data: publicData } = supabase.storage
        .from('candidate-photos')
        .getPublicUrl(filePath)

      if (!publicData?.publicUrl) throw new Error('Alamat gambar header tidak ditemukan.')

      setHeaderBanner(`${publicData.publicUrl}?v=${Date.now()}`)
      setHeaderBannerPath(filePath)
      alert('Desain header custom berhasil disimpan dan akan tampil pada Dashboard di semua perangkat.')
    } catch (error) {
      console.error('Gagal mengunggah desain header:', error)
      alert('Gagal mengunggah desain header: ' + (error.message || 'Kesalahan tidak diketahui.'))
    } finally {
      setHeaderBannerLoading(false)
      event.target.value = ''
    }
  }

  const handleHeaderGifUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.type !== 'image/gif') {
      alert('Silakan pilih file GIF (.gif).')
      event.target.value = ''
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      alert('Ukuran GIF maksimal 8 MB.')
      event.target.value = ''
      return
    }
    setHeaderGifLoading(true)
    try {
      const filePath = `header-gif/dashboard-header-${Date.now()}.gif`
      const { error: uploadError } = await supabase.storage.from('candidate-photos').upload(filePath, file, {
        upsert: false, contentType: 'image/gif', cacheControl: '0'
      })
      if (uploadError) throw uploadError
      const { data } = supabase.storage.from('candidate-photos').getPublicUrl(filePath)
      if (!data?.publicUrl) throw new Error('URL GIF tidak ditemukan.')
      const nextGif = { ...headerGif, url: `${data.publicUrl}?v=${Date.now()}`, path: filePath }
      setHeaderGif(nextGif)
      const { error: saveError } = await supabase.from('app_settings').upsert({
        id: 1, header_settings: { ...headerSettings, headerGif: nextGif }, updated_at: new Date().toISOString()
      }, { onConflict: 'id' })
      if (saveError) throw saveError
      alert('GIF berhasil diunggah dan ditampilkan pada header dashboard.')
    } catch (error) {
      console.error('Gagal mengunggah GIF header:', error)
      alert('Gagal mengunggah GIF: ' + (error.message || 'Kesalahan tidak diketahui.'))
    } finally {
      setHeaderGifLoading(false)
      event.target.value = ''
    }
  }

  const handleRemoveHeaderGif = async () => {
    if (!window.confirm('Hapus GIF dari header dashboard?')) return
    setHeaderGifLoading(true)
    try {
      if (headerGif.path) {
        const { error } = await supabase.storage.from('candidate-photos').remove([headerGif.path])
        if (error) throw error
      }
      const clearedGif = { ...headerGif, url: '', path: '' }
      setHeaderGif(clearedGif)
      const { error } = await supabase.from('app_settings').upsert({
        id: 1, header_settings: { ...headerSettings, headerGif: clearedGif }, updated_at: new Date().toISOString()
      }, { onConflict: 'id' })
      if (error) throw error
      alert('GIF header berhasil dihapus.')
    } catch (error) {
      alert('Gagal menghapus GIF: ' + (error.message || 'Kesalahan tidak diketahui.'))
    } finally { setHeaderGifLoading(false) }
  }

  const handleResetCustomHeader = async () => {
    const confirmed = window.confirm('Kembalikan header ke desain warna bawaan aplikasi?')
    if (!confirmed) return

    setHeaderBannerLoading(true)
    try {
      if (headerBannerPath) {
        const { error } = await supabase.storage
          .from('candidate-photos')
          .remove([headerBannerPath])
        if (error) throw error
      }
      setHeaderBanner(null)
      setHeaderBannerPath(null)
      alert('Desain header bawaan aplikasi berhasil dipulihkan.')
    } catch (error) {
      console.error('Gagal mengembalikan header bawaan:', error)
      alert('Gagal mengembalikan header: ' + (error.message || 'Kesalahan tidak diketahui.'))
    } finally {
      setHeaderBannerLoading(false)
    }
  }

  return (
    <div className={`app-shell ${publicViewerTeam && !user ? 'public-dashboard-shell' : ''}`}>
      {user && <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-icon"><Vote size={25} /></div>
          <div>
            <h2>REAL COUNT</h2>
            <span>PILKADES PELANGAN</span>
          </div>
          <button className="mobile-close" onClick={() => setSidebarOpen(false)}>
            <X />
          </button>
        </div>

        <div className="menu-label">MENU UTAMA</div>
        <nav className="navigation">
          {menus.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${activeMenu === name ? 'active' : ''}`}
              onClick={() => {
                setActiveMenu(name)
                setSidebarOpen(false)
              }}
            >
              <Icon size={19} />
              <span>{name}</span>
              <ChevronRight size={16} className="nav-arrow" />
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="security-card">
            <ShieldCheck size={23} />
            <div>
              <strong>Sistem Terintegrasi</strong>
              <span>Monitoring Pilkades</span>
            </div>
          </div>
          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Pengelola Sistem</span>
            </div>
            <LogOut size={17} />
          </div>
        </div>
      </aside>}

      {user && sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      <main className="main-content" style={!user && publicViewerTeam ? {marginLeft:0,width:'100%'} : undefined}>
        {publicViewerTeam && !user ? (
          <header className="public-dashboard-topbar">
            <div><span>REAL COUNT PILKADES PELANGAN</span><strong>DASHBOARD CALON NO URUT {String(publicViewerTeam).padStart(2,'0')}</strong></div>
            <div className="public-dashboard-actions">
              <button type="button" onClick={() => { dashboardRequestRef.current++; setPublicViewerTeam(null); setCandidates([]); setDashboardTpsRows([]); setDashboardStats({submittedTps:0,totalTps:0,totalDpt:0,validVotes:0,invalidVotes:0,additionalVotes:0,unusedVotes:0,totalOverallVotes:0}); setDashboardUpdatedAt(null); setDashboardLoadError('') }}>PILIH DASHBOARD LAIN</button>
              <button type="button" onClick={() => setShowLogin(true)}>MASUK ADMIN / SAKSI</button>
            </div>
          </header>
        ) : <header className="topbar">
          <div className="topbar-left">
            <button className="menu-toggle" onClick={() => setSidebarOpen(true)}>
              <Menu />
            </button>
            <div>
              <div className="breadcrumb">Pilkades / {activeMenu}</div>
              <h2>{activeMenu}</h2>
            </div>
          </div>

          <div className="topbar-right">
          {user ? (
  <button className="view-button" onClick={handleLogout}>
    <LogOut size={16} /> Keluar
  </button>
) : (
  <button
    className="view-button"
    onClick={() => setShowLogin(true)}
  >
    Masuk Admin / Saksi
  </button>
)}
            <div className="system-status">
              <span className="status-dot" /> Sistem Aktif
            </div>
            <button className="notification-button">
              <Bell size={19} />
            </button>
            <div className="top-avatar">A</div>
          </div>
        </header>}

        {activeMenu === 'Dashboard' && (
          <section className="page-content premium-dashboard">
            <style>{`
              .public-dashboard-shell{min-height:100vh;background:#071426}.public-dashboard-topbar{position:sticky;top:0;z-index:20;display:flex;align-items:center;justify-content:space-between;gap:18px;padding:15px 28px;background:rgba(7,20,38,.96);border-bottom:1px solid rgba(226,190,117,.28);box-shadow:0 8px 24px rgba(0,0,0,.16);backdrop-filter:blur(12px)}.public-dashboard-topbar>div:first-child{display:flex;flex-direction:column;gap:5px}.public-dashboard-topbar span{font-size:9px;font-weight:850;letter-spacing:2px;color:#d8bd7e}.public-dashboard-topbar strong{font-size:14px;letter-spacing:1px;color:#fff}.public-dashboard-actions{display:flex;gap:9px;flex-wrap:wrap}.public-dashboard-actions button{border:1px solid rgba(226,190,117,.42);border-radius:999px;padding:10px 14px;background:rgba(255,255,255,.07);color:#f8fafc;font-size:9px;font-weight:900;letter-spacing:.7px;cursor:pointer}.public-dashboard-actions button:hover{background:rgba(255,255,255,.15)}.public-dashboard-error{margin:0 0 16px;padding:13px 16px;border:1px solid #f3c27b;border-radius:12px;background:#fff8e8;color:#8a4b10;font-size:12px;line-height:1.6}.public-team-heading{display:flex;align-items:center;gap:10px;margin:0 0 17px;padding:12px 16px;border-radius:13px;background:#fff;border:1px solid #e4eaf2;box-shadow:0 5px 15px rgba(31,55,90,.06);font-size:12px;font-weight:900;color:#1d2b42}.public-team-heading i{width:10px;height:10px;border-radius:50%;background:${publicViewerTeam===1?'#2563eb':publicViewerTeam===2?'#9333ea':'#eab308'}}@media(max-width:600px){.public-dashboard-topbar{padding:12px 14px;align-items:flex-start;flex-direction:column}.public-dashboard-actions{width:100%}.public-dashboard-actions button{flex:1}}
              .premium-dashboard{position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(ellipse at 8% 8%,rgba(16,185,129,.19),transparent 29%),radial-gradient(ellipse at 94% 14%,rgba(245,158,11,.17),transparent 27%),radial-gradient(ellipse at 78% 88%,rgba(59,130,246,.16),transparent 30%),linear-gradient(135deg,#eaf8f2 0%,#eef4ff 48%,#fff5e8 100%);min-height:calc(100vh - 76px);padding:28px 30px 34px}
              .premium-dashboard:before{content:"";position:absolute;z-index:-1;inset:0;opacity:.22;pointer-events:none;background-image:radial-gradient(rgba(15,75,65,.24) .8px,transparent .8px);background-size:19px 19px}
              .premium-dashboard:after{content:"";position:absolute;z-index:-1;width:360px;height:360px;left:-190px;bottom:4%;border:42px solid rgba(16,185,129,.08);border-radius:50%;pointer-events:none}
              .premium-hero{position:relative;overflow:hidden;border-radius:24px;padding:30px 34px;color:#fff;background:linear-gradient(115deg,#1769e8 0%,#3158d9 48%,#7045cf 100%);box-shadow:0 16px 35px rgba(47,91,205,.2);display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:22px}
              .premium-hero:before,.premium-hero:after{content:"";position:absolute;border-radius:50%;background:rgba(255,255,255,.09);pointer-events:none}
              .premium-hero:before{width:280px;height:280px;right:18%;top:-190px}.premium-hero:after{width:190px;height:190px;right:-55px;bottom:-115px}
              .premium-hero-content,.premium-hero-side{position:relative;z-index:1}
              .premium-eyebrow{font-size:11px;font-weight:800;letter-spacing:2px;opacity:.82}
              .premium-hero h1{font-size:clamp(25px,3vw,36px);line-height:1.15;margin:9px 0 8px;font-weight:950;color:#fff;letter-spacing:.8px;position:relative;isolation:isolate;transform:perspective(520px) translateZ(0);transform-style:preserve-3d;text-shadow:1px 1px 0 #d9e8ff,2px 2px 0 #8fb5dc,3px 3px 0 #527da9,4px 4px 0 rgba(10,35,66,.9),0 0 7px rgba(255,255,255,.95),0 0 17px rgba(115,205,255,.9),0 0 30px rgba(56,160,255,.75);animation:premiumTitleGlowBlink 2.2s ease-in-out infinite}
              @keyframes premiumTitleGlowBlink{0%,100%{opacity:1;filter:brightness(1.08);text-shadow:1px 1px 0 #d9e8ff,2px 2px 0 #8fb5dc,3px 3px 0 #527da9,4px 4px 0 rgba(10,35,66,.9),0 0 7px rgba(255,255,255,.95),0 0 17px rgba(115,205,255,.9),0 0 30px rgba(56,160,255,.75)}50%{opacity:.82;filter:brightness(1.65);text-shadow:1px 1px 0 #fff,2px 2px 0 #b9e9ff,3px 3px 0 #72b9e8,4px 4px 0 rgba(10,35,66,.95),0 0 12px #fff,0 0 25px #8de2ff,0 0 42px #42baff}}
              @media(prefers-reduced-motion:reduce){.premium-hero h1{animation:none}}
              .premium-hero p{margin:0;color:rgba(255,255,255,.84);font-size:14px}
              .premium-hero-side{display:flex;flex-direction:column;align-items:flex-end;gap:12px}
              .premium-hero{display:grid;grid-template-columns:124px minmax(190px,1fr) auto;align-items:center}
              /* Emblem Desa Pelangan: bingkai emas 3D dengan efek medali premium */
              .premium-village-logo{position:relative;isolation:isolate;width:132px;height:132px;overflow:visible;display:grid;place-items:center;background:transparent;border:0;box-shadow:none;color:inherit;transform:none;transition:transform .3s ease,filter .3s ease;animation:villageLogoFloat 4s ease-in-out infinite}
              .premium-village-logo:before,.premium-village-logo:after{content:none;display:none}
              .premium-village-logo:hover{transform:translateY(-3px) scale(1.035);filter:brightness(1.06)}
              .premium-village-logo img{position:relative;z-index:1;width:100%;height:100%;object-fit:contain;background:transparent;padding:0;border:0;border-radius:0;box-shadow:none;mix-blend-mode:multiply;filter:drop-shadow(0 5px 9px rgba(4,18,55,.32))}
              @keyframes villageLogoFloat{0%,100%{transform:perspective(650px) rotateX(5deg) translateY(0)}50%{transform:perspective(650px) rotateX(2deg) translateY(-4px)}}
              .settings-logo{position:relative;isolation:isolate;width:112px;height:112px;margin:14px 0 18px;border-radius:25px;overflow:visible;display:grid;place-items:center;background:linear-gradient(145deg,rgba(30,94,190,.16),rgba(12,38,101,.18));border:1px solid rgba(224,198,126,.62);box-shadow:inset 0 1px 2px rgba(255,255,255,.3),inset 0 -7px 12px rgba(8,24,68,.18),0 8px 0 rgba(8,31,91,.42),0 13px 20px rgba(8,24,68,.2);backdrop-filter:blur(8px);transform:perspective(650px) rotateX(5deg)}
              .settings-logo:before{content:"";position:absolute;inset:5px;border:1px solid rgba(255,255,255,.24);border-radius:19px;pointer-events:none;z-index:2}
              .settings-logo img{position:relative;z-index:1;width:calc(100% - 16px);height:calc(100% - 16px);object-fit:contain;padding:2px;background:transparent;border-radius:13px;box-shadow:0 4px 10px rgba(5,18,55,.18);mix-blend-mode:multiply;filter:drop-shadow(0 2px 3px rgba(4,18,55,.3))}
              @media(prefers-reduced-motion:reduce){.premium-village-logo{animation:none;transition:none}}
              .premium-created-by{width:100%;text-align:center;margin:0 auto 13px;color:#986d20;font-size:12px;font-weight:950;letter-spacing:2.4px;text-shadow:0 1px 0 #fff;animation:premiumCreatorBlink 1.15s steps(2,start) infinite}
              @keyframes premiumCreatorBlink{0%,49%{opacity:1}50%,100%{opacity:.22}}
              .premium-clock{font-size:25px;line-height:1;font-weight:900;letter-spacing:1px;color:#fff5d8;font-variant-numeric:tabular-nums;text-shadow:0 2px 12px rgba(0,0,0,.22)}
              .premium-clock-date{font-size:10px;color:rgba(255,255,255,.8);margin-top:6px;text-align:right}
              .premium-live{display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,.17);border:1px solid rgba(255,255,255,.25);padding:9px 13px;border-radius:999px;font-size:11px;font-weight:800;letter-spacing:.8px;white-space:nowrap}
              .premium-live i{width:8px;height:8px;border-radius:50%;background:#62f3a5;box-shadow:0 0 0 4px rgba(98,243,165,.16)}
              .premium-updated{font-size:11px;color:rgba(255,255,255,.78)}
              .premium-stats{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:13px;margin-bottom:20px}
              .premium-stat{position:relative;overflow:hidden;border-radius:19px;padding:20px;background:linear-gradient(145deg,#fff 0%,var(--card-tint,#f8fbff) 100%);box-shadow:0 9px 24px rgba(31,55,90,.075);border:1px solid rgba(255,255,255,.9);border-top:4px solid var(--accent);min-height:145px;transition:transform .22s ease,box-shadow .22s ease}
              .premium-stat:hover{transform:translateY(-4px);box-shadow:0 14px 28px rgba(31,55,90,.11)}
              .premium-stat:after{content:"";position:absolute;width:105px;height:105px;border-radius:50%;right:-35px;bottom:-48px;background:var(--tint);opacity:.75}
              .premium-stat-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
              .premium-stat-icon{width:43px;height:43px;border-radius:14px;display:grid;place-items:center;color:#fff;background:var(--accent);box-shadow:0 7px 15px color-mix(in srgb,var(--accent) 25%,transparent)}
              .premium-stat-label{font-size:10px;font-weight:800;letter-spacing:.8px;color:#7b879b}
              .premium-stat-value{font-size:clamp(25px,2.5vw,32px);font-weight:850;letter-spacing:-1px;color:#18253b;margin:15px 0 4px;line-height:1}
              .premium-stat-note{font-size:11px;color:#8490a3}
              .premium-main-grid{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(290px,.85fr);gap:18px;margin-bottom:19px}
              .premium-panel{background:linear-gradient(150deg,rgba(255,255,255,.97),rgba(248,252,255,.94));backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.95);border-radius:20px;padding:22px;box-shadow:0 10px 28px rgba(31,55,90,.075);min-width:0;transition:box-shadow .22s ease}
              .premium-panel:hover{box-shadow:0 12px 28px rgba(31,55,90,.085)}
              .premium-panel-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:18px}
              .premium-kicker{font-size:10px;font-weight:850;letter-spacing:1.2px;color:#8b96a8}
              .premium-panel-title{font-size:18px;font-weight:850;color:#1c2a40;margin:5px 0 4px}
              .premium-panel-subtitle{font-size:12px;color:#8a96a8;margin:0}
              .premium-total-pill{padding:8px 11px;border-radius:11px;background:#eef5ff;color:#2866d8;font-size:11px;font-weight:800;white-space:nowrap}
              .premium-candidate-list{display:flex;flex-direction:column;gap:13px}
              .premium-candidate{display:grid;grid-template-columns:48px minmax(0,1fr) auto;align-items:center;gap:12px;padding:12px;border:1px solid #edf1f7;border-radius:15px;background:linear-gradient(100deg,#fff,#fbfcff);transition:border-color .2s ease,transform .2s ease}
              .premium-candidate:hover{border-color:#cbdaf4;transform:translateX(3px)}
              .premium-candidate-photo{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;color:#fff;font-size:16px;font-weight:850;overflow:hidden}
              .premium-candidate-photo img{width:100%;height:100%;object-fit:cover}
              .premium-candidate-name{font-size:13px;font-weight:800;color:#27354a}
              .premium-candidate-meta{font-size:10px;color:#929daf;margin-top:3px}
              .premium-candidate-bar{height:7px;background:#edf1f7;border-radius:99px;overflow:hidden;margin-top:8px}
              .premium-candidate-bar span{display:block;height:100%;border-radius:99px}
              .premium-candidate-result{text-align:right}
              .premium-candidate-votes{font-size:15px;font-weight:850;color:#1d2b42;white-space:nowrap}
              .premium-candidate-share{font-size:11px;font-weight:800;color:#718098;margin-top:3px}
              .premium-bar-chart{height:285px;display:flex;align-items:flex-end;justify-content:space-around;gap:clamp(8px,2vw,22px);padding:22px 12px 0;border-bottom:1px solid #e9eef6;background:repeating-linear-gradient(to top,transparent 0,transparent 55px,#edf1f7 56px,#edf1f7 57px);border-radius:12px 12px 0 0}
              .premium-bar-column{height:100%;min-width:0;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px}
              .premium-bar-percent{font-size:11px;font-weight:900;color:#17664e;white-space:nowrap;line-height:1.1}
              .premium-bar-value{font-size:10px;font-weight:850;color:#34445d;white-space:nowrap;line-height:1.1}
              .premium-bar-track{height:178px;width:min(58px,75%);display:flex;align-items:flex-end;justify-content:center}
              .premium-bar{width:100%;min-height:3px;border-radius:10px 10px 3px 3px;box-shadow:0 5px 12px rgba(35,65,105,.15);transition:height .35s ease;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden}
              .premium-bar:after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(180deg,rgba(255,255,255,.28),transparent 55%);pointer-events:none}
              .premium-bar-number{position:relative;z-index:1;color:#fff;font-size:19px;font-weight:950;line-height:1;text-shadow:0 2px 4px rgba(0,0,0,.35)}
              .premium-bar-label{font-size:11px;font-weight:800;color:#53627a;text-align:center;white-space:nowrap;padding-bottom:12px}
              .premium-chart-total{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:15px;padding:11px 13px;border-radius:12px;background:#f5f8fd;color:#718096;font-size:11px;font-weight:700}
              .premium-chart-total strong{font-size:16px;color:#1d2b42}
              .premium-bottom-grid{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(280px,.85fr);gap:18px}
              .premium-progress-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin:7px 0 12px}
              .premium-progress-number{font-size:34px;font-weight:900;color:#1d2b42;letter-spacing:-1px}
              .premium-progress-track{height:13px;border-radius:99px;background:#edf1f7;overflow:hidden}
              .premium-progress-fill{height:100%;border-radius:99px;background:linear-gradient(90deg,#16c784,#42d6ad);transition:width .4s ease}
              .premium-progress-caption{display:flex;justify-content:space-between;gap:10px;margin-top:10px;font-size:11px;color:#8591a4}
              .premium-progress-badges{display:flex;gap:9px;flex-wrap:wrap;margin-top:18px}
              .premium-mini-badge{padding:9px 11px;border-radius:11px;font-size:11px;font-weight:800}
              .premium-mini-badge.green{background:#e9fbf2;color:#11965e}.premium-mini-badge.orange{background:#fff4e8;color:#d97706}
              .premium-info-row{display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid #eff2f7}
              .premium-info-row:last-child{border-bottom:0}
              .premium-info-icon{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:#f1edff;color:#8153d7;flex-shrink:0}
              .premium-info-row strong{display:block;color:#27354a;font-size:12px}.premium-info-row span{font-size:10px;color:#8b96a8}
              .premium-tps-wrap{overflow-x:auto;border:1px solid #e8edf5;border-radius:15px;background:#fff}
              .premium-tps-table{width:100%;min-width:720px;border-collapse:separate;border-spacing:0;font-size:12px}
              .premium-tps-table th{padding:13px 12px;text-align:center;background:#edf4ff;color:#425675;font-size:10px;font-weight:850;letter-spacing:.45px;white-space:nowrap;border-bottom:1px solid #dce6f4}
              .premium-tps-table th:first-child{text-align:left;border-top-left-radius:14px}
              .premium-tps-table th:last-child{border-top-right-radius:14px}
              .premium-tps-table td{padding:13px 12px;text-align:center;color:#40506a;border-bottom:1px solid #edf1f6;white-space:nowrap;font-weight:650}
              .premium-tps-table tbody tr:nth-child(even){background:#f8fbff}
              .premium-tps-table tbody tr:hover{background:#eff7ff}
              .premium-tps-table td:first-child{text-align:left;white-space:normal;min-width:190px}
              .premium-tps-name{display:block;color:#263750;font-weight:850}
              .premium-tps-location{display:block;color:#8a96a8;font-size:10px;margin-top:3px;font-weight:500}
              .premium-tps-status{display:inline-flex;align-items:center;justify-content:center;padding:6px 9px;border-radius:99px;font-size:10px;font-weight:850}
              .premium-tps-status.sent{background:#e7f9ef;color:#138653}
              .premium-tps-status.pending{background:#fff3df;color:#bd781b}
              .premium-tps-table tfoot td{background:#eef5ff;color:#1f3f70;font-weight:900;border-bottom:0}
              .premium-empty{padding:25px 12px;text-align:center;color:#929daf;font-size:12px}
              @media(max-width:1050px){.premium-hero{grid-template-columns:100px minmax(0,1fr) auto}.premium-village-logo{width:92px;height:92px}.premium-hero-side{grid-column:3;grid-row:1}.premium-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.premium-main-grid,.premium-bottom-grid{grid-template-columns:1fr}}
              @media(max-width:600px){.premium-dashboard{padding:16px 12px 24px}.premium-created-by{font-size:10px;letter-spacing:1.5px;margin-bottom:10px}.premium-village-logo{width:84px;height:84px;align-self:center}.premium-hero{padding:21px 16px;display:flex;align-items:flex-start;flex-direction:column;border-radius:19px}.premium-hero-side{align-items:flex-start}.premium-clock{font-size:23px}.premium-clock-date{text-align:left}.premium-stats{gap:10px}.premium-stat{padding:15px;min-height:130px}.premium-stat-label{font-size:9px}.premium-stat-value{font-size:25px}.premium-panel{padding:16px}.premium-candidate{grid-template-columns:42px minmax(0,1fr) auto;gap:9px;padding:9px}.premium-candidate-photo{width:40px;height:40px}.premium-candidate-votes{font-size:13px}.premium-bar-chart{height:245px;gap:5px;padding-left:3px;padding-right:3px}.premium-bar-track{height:170px;width:min(42px,80%)}.premium-bar-value{font-size:9px}.premium-bar-label{font-size:9px}}
              /* PREMIUM PILKADES: emerald, navy, dan aksen emas */
              .premium-dashboard{background:radial-gradient(ellipse at 5% 4%,rgba(16,185,129,.22),transparent 31%),radial-gradient(ellipse at 96% 8%,rgba(212,164,75,.22),transparent 28%),radial-gradient(ellipse at 82% 88%,rgba(29,78,216,.13),transparent 32%),linear-gradient(135deg,#e7f5ee 0%,#edf3f8 48%,#fff7e8 100%)}
              .premium-dashboard:before{opacity:.16;background-image:radial-gradient(rgba(8,75,57,.35) .75px,transparent .75px);background-size:17px 17px}
              .premium-dashboard:after{border-color:rgba(190,145,55,.12);width:420px;height:420px;left:auto;right:-240px;bottom:9%}
              .premium-hero{background:linear-gradient(112deg,#073b32 0%,#08765b 48%,#0b5960 76%,#173d59 100%);border:1px solid rgba(231,197,119,.48);box-shadow:0 18px 42px rgba(5,65,49,.24),inset 0 1px 0 rgba(255,255,255,.18)}
              .premium-hero:before{width:390px;height:390px;right:13%;top:-260px;border:1px solid rgba(246,214,145,.3);box-shadow:0 0 0 24px rgba(246,214,145,.045),0 0 0 52px rgba(246,214,145,.035)}
              .premium-hero:after{background:rgba(223,181,94,.14);border:1px solid rgba(246,214,145,.25)}
              .premium-eyebrow{color:#f2d99d;letter-spacing:2.2px}
              /* LUXURY TITLE: emas champagne metalik, kedalaman 3D, dan kilau bergerak */
              .premium-hero h1{
                position:relative;
                display:inline-block;
                max-width:100%;
                font-size:clamp(27px,3.35vw,43px);
                line-height:1.12;
                font-weight:1000;
                letter-spacing:clamp(.6px,.16vw,2px);
                color:#f9e7ad;
                background:linear-gradient(180deg,#fffef1 0%,#fff1b8 13%,#e6bd63 29%,#fff5cf 43%,#bd8730 57%,#ffe8a0 72%,#9b671f 87%,#fff0bd 100%);
                background-size:100% 220%;
                -webkit-background-clip:text;
                background-clip:text;
                -webkit-text-fill-color:transparent;
                -webkit-text-stroke:1px rgba(255,239,190,.62);
                filter:drop-shadow(0 1px 0 #fff4c9) drop-shadow(0 3px 0 #a8792c) drop-shadow(0 5px 0 #65451c) drop-shadow(0 8px 9px rgba(0,0,0,.48)) drop-shadow(0 0 13px rgba(255,218,125,.42));
                text-shadow:none;
                transform:perspective(700px) rotateX(3deg);
                animation:luxuryTitleShine 4.8s ease-in-out infinite;
              }
              .premium-hero h1:after{
                content:"";
                position:absolute;
                inset:-8% -3%;
                pointer-events:none;
                background:linear-gradient(112deg,transparent 0%,transparent 39%,rgba(255,255,255,0) 43%,rgba(255,255,245,.88) 49%,rgba(255,226,153,.52) 52%,transparent 59%,transparent 100%);
                background-size:240% 100%;
                mix-blend-mode:screen;
                opacity:.72;
                animation:luxuryTitleSweep 5.5s ease-in-out infinite;
              }
              @keyframes luxuryTitleShine{
                0%,100%{background-position:50% 0%;filter:drop-shadow(0 1px 0 #fff4c9) drop-shadow(0 3px 0 #a8792c) drop-shadow(0 5px 0 #65451c) drop-shadow(0 8px 9px rgba(0,0,0,.48)) drop-shadow(0 0 12px rgba(255,218,125,.35));transform:perspective(700px) rotateX(3deg) translateY(0)}
                50%{background-position:50% 100%;filter:drop-shadow(0 1px 0 #fff) drop-shadow(0 3px 0 #c18d36) drop-shadow(0 5px 0 #76501c) drop-shadow(0 9px 12px rgba(0,0,0,.5)) drop-shadow(0 0 23px rgba(255,226,151,.72));transform:perspective(700px) rotateX(0deg) translateY(-1px)}
              }
              @keyframes luxuryTitleSweep{0%,18%{background-position:150% 0;opacity:0}35%{opacity:.78}62%{background-position:-80% 0;opacity:.68}78%,100%{background-position:-100% 0;opacity:0}}
              @media(max-width:600px){.premium-hero h1{font-size:clamp(24px,7vw,34px);letter-spacing:.5px;-webkit-text-stroke:.65px rgba(255,239,190,.55)}}
              @media(prefers-reduced-motion:reduce){.premium-hero h1,.premium-hero h1:after{animation:none}}
              .premium-period-marquee{width:100%;max-width:440px;overflow:hidden;white-space:nowrap;margin-top:10px;padding:7px 0;border-top:1px solid rgba(246,214,145,.38);border-bottom:1px solid rgba(246,214,145,.38)}
              .premium-period-marquee span{display:inline-block;padding-left:100%;font-size:15px;font-weight:900;letter-spacing:2.5px;color:#f8dfa0;text-shadow:0 2px 9px rgba(0,0,0,.25);animation:premiumPeriodScroll 13s linear infinite}
              @keyframes premiumPeriodScroll{0%{transform:translateX(0)}100%{transform:translateX(-100%)}}
              @media(max-width:600px){.premium-period-marquee{max-width:100%}.premium-period-marquee span{font-size:13px;letter-spacing:2px}}
              .premium-live{background:rgba(255,255,255,.13);border-color:rgba(239,211,151,.42);color:#fff5d9}
              .premium-live i{background:#8cf0b8;box-shadow:0 0 0 4px rgba(140,240,184,.17),0 0 14px rgba(140,240,184,.7)}
              .premium-stats{gap:14px}
              .premium-stat{border:1px solid rgba(255,255,255,.55);border-top:0;box-shadow:0 12px 26px rgba(22,55,48,.13),inset 0 1px 0 rgba(255,255,255,.25);color:#fff}
              .premium-stat:nth-child(1){background:linear-gradient(145deg,#1769a8,#174b79 78%,#123d67)}
              .premium-stat:nth-child(2){background:linear-gradient(145deg,#0c9b70,#087654 78%,#075b4b)}
              .premium-stat:nth-child(3){background:linear-gradient(145deg,#7754c7,#57399d 78%,#432b82)}
              .premium-stat:nth-child(4){background:linear-gradient(145deg,#e69a3c,#c66b25 78%,#a94c20)}
              .premium-stat:nth-child(5){background:linear-gradient(145deg,#169b9a,#087779 78%,#075b69)}
              .premium-stat:nth-child(6){background:linear-gradient(145deg,#6474d9,#4855b8 78%,#343f91)}
              .premium-stat:after{background:rgba(255,255,255,.16);opacity:1;width:135px;height:135px;right:-48px;bottom:-65px}
              .premium-stat-icon{background:rgba(255,255,255,.19)!important;color:#fff!important;border:1px solid rgba(255,255,255,.23);box-shadow:0 7px 16px rgba(0,0,0,.12)}
              .premium-stat-label{color:rgba(255,255,255,.82);font-size:10px;letter-spacing:.9px}
              .premium-stat-value{color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.13)}
              .premium-stat-value small{color:rgba(255,255,255,.8)!important}
              .premium-stat-note{color:rgba(255,255,255,.78)}
              .premium-panel{background:linear-gradient(145deg,rgba(255,255,255,.98),rgba(247,252,249,.96));border:1px solid rgba(195,215,202,.85);box-shadow:0 12px 30px rgba(18,66,49,.09),inset 0 1px 0 #fff}
              .premium-panel:hover{box-shadow:0 16px 34px rgba(18,66,49,.13);border-color:rgba(193,160,89,.55)}
              .premium-kicker{color:#a17a32}
              .premium-panel-title{color:#123f34}
              .premium-panel-subtitle{color:#718579}
              .premium-total-pill{background:linear-gradient(135deg,#e8f5ec,#fff5df);border:1px solid #d9e7d9;color:#17664e}
              .premium-candidate{background:linear-gradient(100deg,#f5fbf7,#fff);border-color:#e2eee5}
              .premium-candidate:hover{border-color:#c6a65e;box-shadow:0 6px 16px rgba(25,85,61,.08)}
              .premium-candidate-bar{background:#e5eee8}
              .premium-bar-chart{background:repeating-linear-gradient(to top,transparent 0,transparent 55px,#e3ede6 56px,#e3ede6 57px);border-bottom-color:#cfddd2}
              .premium-bar{box-shadow:0 7px 15px rgba(20,60,48,.2)}
              .premium-chart-total{background:linear-gradient(100deg,#e8f5ed,#fff5df);border:1px solid #e2e9d9;color:#557064}
              .premium-chart-total strong{color:#14513d}
              .premium-progress-track{background:#e5eee8;border:1px solid #dbe8df}
              .premium-progress-fill{background:linear-gradient(90deg,#0a805d,#36c58a 65%,#d7b15c)}
              .premium-mini-badge.green{background:#e1f6e9;color:#08764f;border:1px solid #c8ead5}
              .premium-mini-badge.orange{background:#fff3dc;color:#a96a13;border:1px solid #f1dfb9}
              .premium-info-row{border-bottom-color:#e7eee8}
              .premium-info-icon{background:linear-gradient(135deg,#e5f4eb,#d5ecdf);color:#16724f}
              .premium-info-row strong{color:#1b4939}
              .premium-info-row span{color:#829388}
              .premium-tps-wrap{border:1px solid #dce9df;box-shadow:0 7px 18px rgba(20,70,48,.045)}
              .premium-tps-table th{background:linear-gradient(100deg,#0a5743,#08785a);color:#fff4d6;border-bottom:1px solid #c49c4e}
              .premium-tps-table td{color:#405b4d;border-bottom-color:#e8efe9}
              .premium-tps-table tbody tr:nth-child(even){background:#f2f8f3}
              .premium-tps-table tbody tr:hover{background:#e7f4eb}
              .premium-tps-name{color:#164b38}
              .premium-tps-location{color:#829589}
              .premium-tps-status.sent{background:#def5e7;color:#08764e}
              .premium-tps-status.pending{background:#fff1d8;color:#a66b17}
              .premium-tps-table tfoot td{background:linear-gradient(100deg,#e2f1e6,#fff1d8);color:#174b38;border-top:1px solid #d8c18a}
              .premium-empty{color:#819387}
              .premium-fullscreen-button,.premium-pdf-button{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:1px solid rgba(239,211,151,.55);border-radius:10px;padding:9px 12px;font-size:10px;font-weight:850;letter-spacing:.45px;cursor:pointer;transition:transform .18s ease,filter .18s ease}
              .premium-fullscreen-button{background:rgba(255,255,255,.14);color:#fff5d9}
              .premium-fullscreen-button:hover,.premium-pdf-button:hover{transform:translateY(-2px);filter:brightness(1.08)}
              .premium-tps-actions{display:flex;align-items:center;gap:9px;flex-wrap:wrap;justify-content:flex-end}
              .premium-pdf-button{background:linear-gradient(135deg,#0a654b,#0b8a62);color:#fff;border-color:#c8a65c;box-shadow:0 5px 13px rgba(8,91,65,.17)}
              .premium-dashboard:fullscreen{width:100%;height:100%;overflow:auto;background:#eaf5ee;padding:24px 30px}
              .premium-dashboard:fullscreen .premium-hero{margin-top:0}
              @media(max-width:600px){.premium-tps-actions{width:100%;justify-content:space-between}.premium-fullscreen-button{font-size:9px;padding:8px 9px}}

            `}</style>

            {publicViewerTeam && !user && <div className="public-team-heading"><i /> DASHBOARD PUBLIK · CALON NO URUT {String(publicViewerTeam).padStart(2,'0')} · HANYA MELIHAT</div>}
            {publicViewerTeam && !user && dashboardLoadError && <div className="public-dashboard-error">{dashboardLoadError}<br/>Untuk keamanan, akses publik harus dibatasi hanya pada data rekap tim terkait; jangan membuka izin tulis atau akses seluruh tabel.</div>}
            <div className="premium-created-by">✦ {headerSettings.creator} ✦</div>
            <div
              className="premium-hero"
              style={headerBanner ? {
                backgroundImage: `linear-gradient(110deg, rgba(3, 22, 42, .48), rgba(5, 35, 55, .32)), url("${headerBanner}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center center',
                backgroundRepeat: 'no-repeat'
              } : undefined}
            >
              {headerGif.url && <img
                src={headerGif.url}
                alt="GIF dekorasi header"
                style={{ position: 'absolute', left: `${headerGif.left}%`, top: `${headerGif.top}%`, width: `${headerGif.width}px`, height: `${headerGif.height}px`, objectFit: 'contain', transform: 'translate(-50%, -50%)', zIndex: 0, pointerEvents: 'none', maxWidth: 'none' }}
              />}
              <div className="premium-village-logo">
                {logo ? <img src={logo} alt="Logo Desa Pelangan" /> : <Vote size={58} />}
              </div>
              <div className="premium-hero-content">
                <div className="premium-eyebrow">{headerSettings.eyebrow}</div>
                <h1 className="premium-title-3d">{headerSettings.title}</h1>
                <div className="premium-period-marquee" aria-label={headerSettings.period}>
                <span>✦ {headerSettings.period} ✦</span>
              </div>
              </div>
              <div className="premium-hero-side">
                <div className="premium-live"><i /> LIVE MONITORING</div>
                <div className="premium-clock">{dashboardClock.toLocaleTimeString('id-ID', { hour12: false })}</div>
                <div className="premium-clock-date">{dashboardClock.toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}</div>
                <div className="premium-updated">
                  {dashboardUpdatedAt
                    ? `Data diperbarui ${dashboardUpdatedAt.toLocaleTimeString('id-ID')}`
                    : 'Menunggu data terbaru'}
                </div>
                <button type="button" className="premium-fullscreen-button" onClick={toggleDashboardFullscreen}>
                  {dashboardFullscreen ? <Minimize2 size={15}/> : <Maximize2 size={15}/>}
                  {dashboardFullscreen ? 'KELUAR LAYAR PENUH' : 'LAYAR PENUH'}
                </button>
              </div>
            </div>

            <div className="premium-stats">
              <div className="premium-stat" style={{'--accent':'#3278ed','--tint':'#dceaff','--card-tint':'#edf5ff'}}>
                <div className="premium-stat-top">
                  <div className="premium-stat-icon"><Vote size={21}/></div>
                  <span className="premium-stat-label">TOTAL SUARA MASUK</span>
                </div>
                <div className="premium-stat-value" style={{fontSize:'clamp(21px,2vw,28px)'}}>
                  {dashboardStats.totalDpt.toLocaleString('id-ID')} <small style={{fontSize:14,color:'#8793a5'}}>/ {dashboardStats.totalOverallVotes.toLocaleString('id-ID')}</small>
                </div>
                <div className="premium-stat-note">Jumlah DPT / total seluruh suara yang direkap</div>
              </div>
              <div className="premium-stat" style={{'--accent':'#16b981','--tint':'#d9f8eb','--card-tint':'#e9fff5'}}>
                <div className="premium-stat-top">
                  <div className="premium-stat-icon"><MapPin size={21}/></div>
                  <span className="premium-stat-label">TPS TERKIRIM</span>
                </div>
                <div className="premium-stat-value">{dashboardStats.submittedTps} <small style={{fontSize:15,color:'#8793a5'}}> / {dashboardStats.totalTps}</small></div>
                <div className="premium-stat-note">{Math.max(0,dashboardStats.totalTps-dashboardStats.submittedTps)} TPS menunggu pengiriman</div>
              </div>
              <div className="premium-stat" style={{'--accent':'#8957dc','--tint':'#eee4ff','--card-tint':'#f5efff'}}>
                <div className="premium-stat-top">
                  <div className="premium-stat-icon"><CheckCircle2 size={21}/></div>
                  <span className="premium-stat-label">SUARA SAH</span>
                </div>
                <div className="premium-stat-value">{dashboardStats.validVotes.toLocaleString('id-ID')}</div>
                <div className="premium-stat-note">Dari laporan TPS yang sudah dikirim</div>
              </div>
              <div className="premium-stat" style={{'--accent':'#f29a38','--tint':'#ffecd5','--card-tint':'#fff5e9'}}>
                <div className="premium-stat-top">
                  <div className="premium-stat-icon"><Users size={21}/></div>
                  <span className="premium-stat-label">SUARA TIDAK SAH</span>
                </div>
                <div className="premium-stat-value">{dashboardStats.invalidVotes.toLocaleString('id-ID')}</div>
                <div className="premium-stat-note">Tercatat pada laporan yang dikirim</div>
              </div>
              <div className="premium-stat" style={{'--accent':'#0e9f9a','--tint':'#d5f7f2','--card-tint':'#eafffc'}}>
                <div className="premium-stat-top">
                  <div className="premium-stat-icon"><Clock size={21}/></div>
                  <span className="premium-stat-label">SURAT SUARA TIDAK TERPAKAI</span>
                </div>
                <div className="premium-stat-value">{dashboardStats.unusedVotes.toLocaleString('id-ID')}</div>
                <div className="premium-stat-note">Akumulasi dari TPS yang sudah terkirim</div>
              </div>
              <div className="premium-stat" style={{'--accent':'#6474d9','--tint':'#e2e7ff','--card-tint':'#f0f2ff'}}>
                <div className="premium-stat-top">
                  <div className="premium-stat-icon"><Vote size={21}/></div>
                  <span className="premium-stat-label">SURAT SUARA TAMBAHAN</span>
                </div>
                <div className="premium-stat-value">{dashboardStats.additionalVotes.toLocaleString('id-ID')}</div>
                <div className="premium-stat-note">Akumulasi dari TPS yang sudah terkirim</div>
              </div>
            </div>

            <div className="premium-main-grid">
              <div className="premium-panel">
                <div className="premium-panel-head">
                  <div>
                    <div className="premium-kicker">HASIL SEMENTARA</div>
                    <h3 className="premium-panel-title">Peringkat Perolehan Suara</h3>
                    <p className="premium-panel-subtitle">Urutan tetap berdasarkan nomor urut calon</p>
                  </div>
                  <div className="premium-total-pill">{candidates.length} calon</div>
                </div>
                {sortedCandidates.length ? (
                  <div className="premium-candidate-list">
                    {sortedCandidates.map((candidate, index) => {
                      const percent = totalVotes > 0
                        ? (Number(candidate.votes) || 0) / totalVotes * 100
                        : 0
                      return (
                        <div className="premium-candidate" key={candidate.id || candidate.number}>
                          <div className="premium-candidate-photo" style={{background:candidate.color}}>
                            {candidate.photo_url
                              ? <img src={candidate.photo_url} alt={candidate.name}/>
                              : candidate.number}
                          </div>
                          <div>
                            <div className="premium-candidate-name">
                              {candidate.name}
                            </div>
                            <div className="premium-candidate-meta">Nomor urut {candidate.number}</div>
                            <div className="premium-candidate-bar">
                              <span style={{width:`${percent}%`,background:candidate.color}}/>
                            </div>
                          </div>
                          <div className="premium-candidate-result">
                            <div className="premium-candidate-votes">{(Number(candidate.votes)||0).toLocaleString('id-ID')}</div>
                            <div className="premium-candidate-share">{percent.toFixed(1)}%</div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : <div className="premium-empty">Belum ada data calon.</div>}
              </div>

              <div className="premium-panel">
                <div className="premium-panel-head">
                  <div>
                    <div className="premium-kicker">DISTRIBUSI SUARA</div>
                    <h3 className="premium-panel-title">Grafik Perolehan</h3>
                    <p className="premium-panel-subtitle">Komposisi suara setiap calon</p>
                  </div>
                  <div className="premium-total-pill">GRAFIK BATANG</div>
                </div>
                {candidates.length ? (
                  <>
                    <div className="premium-bar-chart">
                      {sortedCandidates.map(candidate => {
                        const votes = Number(candidate.votes) || 0
                        const height = totalVotes > 0 ? Math.max(votes > 0 ? 5 : 0, (votes / maxVotes) * 100) : 0
                        const percent = totalVotes > 0 ? (votes / totalVotes) * 100 : 0
                        return (
                          <div className="premium-bar-column" key={candidate.id}>
                            <div className="premium-bar-percent">{percent.toFixed(1)}%</div>
                            <div className="premium-bar-value">{votes.toLocaleString('id-ID')} suara</div>
                            <div className="premium-bar-track">
                              <div className="premium-bar" style={{height:`${height}%`,background:candidate.color}} title={`${votes.toLocaleString('id-ID')} suara (${percent.toFixed(1)}%)`}>
                                <span className="premium-bar-number">{candidate.number}</span>
                              </div>
                            </div>
                            <div className="premium-bar-label">Calon {candidate.number}</div>
                          </div>
                        )
                      })}
                    </div>
                    <div className="premium-chart-total"><span>Total suara masuk</span><strong>{totalVotes.toLocaleString('id-ID')}</strong></div>
                  </>
                ) : <div className="premium-empty">Belum ada data calon.</div>}
              </div>
            </div>

            <div className="premium-bottom-grid">
              <div className="premium-panel">
                <div className="premium-panel-head">
                  <div>
                    <div className="premium-kicker">PROGRES PELAPORAN</div>
                    <h3 className="premium-panel-title">Pengiriman Hasil TPS</h3>
                    <p className="premium-panel-subtitle">Pemantauan TPS yang telah mengirim laporan resmi</p>
                  </div>
                  <div className="premium-total-pill">{dashboardStats.submittedTps} / {dashboardStats.totalTps} TPS</div>
                </div>
                <div className="premium-progress-head">
                  <div className="premium-progress-number">{dashboardPercent.toFixed(1)}%</div>
                  <span className="premium-panel-subtitle">Progres pengiriman</span>
                </div>
                <div className="premium-progress-track">
                  <div className="premium-progress-fill" style={{width:`${dashboardPercent}%`}}/>
                </div>
                <div className="premium-progress-caption">
                  <span>{dashboardStats.submittedTps} TPS sudah mengirim</span>
                  <span>{Math.max(0,dashboardStats.totalTps-dashboardStats.submittedTps)} belum</span>
                </div>
                <div className="premium-progress-badges">
                  <span className="premium-mini-badge green">✓ {dashboardStats.submittedTps} Terkirim</span>
                  <span className="premium-mini-badge orange">◷ {Math.max(0,dashboardStats.totalTps-dashboardStats.submittedTps)} Menunggu</span>
                </div>
              </div>

              <div className="premium-panel">
                <div className="premium-panel-head">
                  <div>
                    <div className="premium-kicker">RINGKASAN SISTEM</div>
                    <h3 className="premium-panel-title">Informasi Pemilihan</h3>
                    <p className="premium-panel-subtitle">Status data yang sedang dipantau</p>
                  </div>
                </div>
                <div className="premium-info-row">
                  <div className="premium-info-icon"><Users size={17}/></div>
                  <div><strong>{candidates.length} Calon Kepala Desa</strong><span>Terdaftar dalam sistem</span></div>
                </div>
                <div className="premium-info-row">
                  <div className="premium-info-icon" style={{background:'#e9f8ff',color:'#2299c7'}}><MapPin size={17}/></div>
                  <div><strong>{dashboardStats.totalTps} Tempat Pemungutan Suara</strong><span>TPS terdaftar</span></div>
                </div>
                <div className="premium-info-row">
                  <div className="premium-info-icon" style={{background:'#fff1e7',color:'#e58a37'}}><Clock size={17}/></div>
                  <div><strong>{candidateLoading ? 'Memperbarui data...' : 'Data tersinkron'}</strong><span>Pembaruan otomatis berkala</span></div>
                </div>
              </div>
            </div>

            <div className="premium-panel" style={{marginTop:19}}>
              <div className="premium-panel-head">
                <div>
                  <div className="premium-kicker">MONITORING HASIL PER WILAYAH</div>
                  <h3 className="premium-panel-title">Rekapitulasi Detail Per TPS</h3>
                  <p className="premium-panel-subtitle">Rincian suara setiap TPS berdasarkan laporan yang sudah dikirim</p>
                </div>
                <div className="premium-tps-actions">
                  <div className="premium-total-pill">{dashboardTpsRows.length} TPS TERDAFTAR</div>
                  <button type="button" className="premium-pdf-button" onClick={downloadTpsPdf}>
                    <Download size={15}/> UNDUH PDF
                  </button>
                </div>
              </div>
              {candidateLoading && dashboardTpsRows.length === 0 ? (
                <div className="premium-empty">Memuat rekapitulasi TPS...</div>
              ) : dashboardTpsRows.length > 0 ? (
                <div className="premium-tps-wrap">
                  <table className="premium-tps-table">
                    <thead>
                      <tr>
                        <th>No. TPS &amp; Lokasi</th>
                        <th>DPT</th>
                        {candidates.map(candidate => (
                          <th key={candidate.id}>Paslon {String(candidate.number).padStart(2, '0')}</th>
                        ))}
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboardTpsRows.map((tps, index) => (
                        <tr key={tps.id}>
                          <td>
                            <span className="premium-tps-name">TPS {tps.code || index + 1}</span>
                            <span className="premium-tps-location">{tps.name || 'Lokasi belum diisi'}</span>
                          </td>
                          <td>{(Number(tps.registered_voters) || 0).toLocaleString('id-ID')}</td>
                          {candidates.map(candidate => (
                            <td key={candidate.id}>{(Number(tps.candidateVotes?.[candidate.id]) || 0).toLocaleString('id-ID')}</td>
                          ))}
                          <td>
                            <span className={`premium-tps-status ${tps.submissionStatus === 'Terkirim' ? 'sent' : 'pending'}`}>
                              {tps.submissionStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td>TOTAL</td>
                        <td>{dashboardTpsRows.reduce((sum, tps) => sum + (Number(tps.registered_voters) || 0), 0).toLocaleString('id-ID')}</td>
                        {candidates.map(candidate => (
                          <td key={candidate.id}>{dashboardTpsRows.reduce((sum, tps) => sum + (Number(tps.candidateVotes?.[candidate.id]) || 0), 0).toLocaleString('id-ID')}</td>
                        ))}
                        <td>{dashboardStats.submittedTps} / {dashboardStats.totalTps}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              ) : (
                <div className="premium-empty">Belum ada data TPS yang terdaftar.</div>
              )}
              <div style={{marginTop:11,fontSize:10,color:'#8995a8'}}>
                Status menunjukkan pengiriman laporan TPS. Verifikasi admin belum ditampilkan karena alur/status verifikasi belum tersedia pada data aplikasi saat ini.
              </div>
            </div>

            <footer className="footer" style={{marginTop:22}}>
              REAL COUNT PILKADES PELANGAN
              <span>Informasi hasil sementara berdasarkan laporan TPS yang telah dikirim</span>
            </footer>
          </section>
        )}

        {activeMenu === 'Pengaturan' && (
          <section className="page-content">
            <div className="welcome-section">
              <div>
                <span className="eyebrow">KONFIGURASI APLIKASI</span>
                <h1>Pengaturan Sistem</h1>
                <p>Kelola identitas visual aplikasi Pilkades.</p>
              </div>
            </div>
            {role === 'admin' && (
              <div className="panel" style={{ marginBottom: 22, padding: 24, border: '1px solid #dbe7f3', borderRadius: 18, background: '#fff' }}>
                <h3 style={{ marginTop: 0 }}>Pengelolaan Akun Admin Tim</h3>
                <p style={{ color: '#64748b', fontSize: 13 }}>Buat atau perbarui tiga akun khusus yang hanya dapat membaca dashboard tim masing-masing.</p>
                <button type="button" className="primary-button" onClick={handleCreateTeamAdmins} disabled={teamAdminSetupLoading}>
                  {teamAdminSetupLoading ? 'Menyiapkan akun...' : 'Buat / Perbarui Admin Tim 1, 2, dan 3'}
                </button>
                <p style={{ fontSize: 12, color: '#64748b', marginBottom: 0 }}>Username: admin1, admin2, admin3 · Password awal diatur melalui secret server</p>
              </div>
            )}
            {getAdminTeamNumber(role) && (
              <div className="panel" style={{ marginBottom: 22, padding: 24, border: '1px solid #dbe7f3', borderRadius: 18, background: '#fff' }}>
                <h3>Akun Admin Tim {getAdminTeamNumber(role)}</h3>
                <p style={{ color: '#64748b', fontSize: 13 }}>Ubah username dan password akun yang sedang digunakan. Perubahan hanya berlaku untuk akun Anda sendiri.</p>
                <div className="form-group"><label>Username</label><input value={accountUsername} onChange={e => setAccountUsername(e.target.value)} autoComplete="username" /></div>
                <div className="form-group"><label>Password baru (kosongkan jika tidak diubah)</label><input type="password" value={accountPassword} onChange={e => setAccountPassword(e.target.value)} placeholder="Minimal 6 karakter" autoComplete="new-password" /></div>
                <button type="button" className="primary-button" onClick={handleSaveTeamAdminAccount} disabled={accountSaving}>{accountSaving ? 'Menyimpan...' : 'Simpan Username / Password'}</button>
              </div>
            )}
            <div className="panel settings-panel">
              <h3>Logo Desa Pelangan</h3>
              <div className="settings-logo">
                {logo ? <img src={logo} alt="Logo Desa Pelangan" /> : <Vote size={45} />}
              </div>
              <label className="upload-button">
                Unggah Logo Desa
                <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={handleLogo} hidden />
              </label>
              {logo && (
                <button className="remove-button" onClick={handleRemoveLogo}>
                  Hapus logo
                </button>
              )}
            </div>
            <div className="panel" style={{ marginTop: '22px', padding: '24px', border: '1px solid #dbe7f3', borderRadius: '18px', background: '#fff' }}>
              <h3 style={{ marginTop: 0 }}>Desain Header Custom (Latar Belakang Dashboard)</h3>
              <p style={{ color: '#64748b', fontSize: '13px', marginTop: 4 }}>
                Unggah desain header buatan sendiri. Gambar akan menjadi latar belakang header Dashboard dan menyesuaikan ukuran header yang sekarang tanpa mengubah tata letak, logo, tulisan, atau jam.
              </p>
              <div style={{ width: '100%', aspectRatio: '16 / 5', minHeight: 130, maxHeight: 260, border: '2px solid #d7b96f', borderRadius: 15, background: headerBanner ? `linear-gradient(rgba(3,22,42,.22),rgba(3,22,42,.22)), url("${headerBanner}") center / cover no-repeat` : 'linear-gradient(115deg,#073b32 0%,#08765b 48%,#173d59 100%)', display: 'grid', placeItems: 'center', overflow: 'hidden', margin: '14px 0', color: '#fff', textAlign: 'center', padding: 12, boxSizing: 'border-box' }}>
                {!headerBanner && <span style={{ fontSize: 13, fontWeight: 800 }}>PRATINJAU HEADER BAWAAN APLIKASI</span>}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
                <label className="upload-button" style={{ opacity: headerBannerLoading ? .6 : 1, pointerEvents: headerBannerLoading ? 'none' : 'auto' }}>
                  {headerBannerLoading ? 'Memproses desain...' : headerBanner ? 'Ganti Desain Header' : 'Unggah Desain Header'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleCustomHeaderUpload} hidden disabled={headerBannerLoading} />
                </label>
                {headerBanner && <button type="button" className="remove-button" onClick={handleResetCustomHeader} disabled={headerBannerLoading}>Kembalikan Header Default</button>}
              </div>
              <p style={{ color: '#b45309', fontSize: 12, marginBottom: 0, marginTop: 12 }}>Format JPG, PNG, atau WebP. Maksimal 5 MB. Disarankan desain horizontal 16:5 atau rasio serupa. Gambar disimpan di Supabase Storage agar dapat digunakan pada perangkat lain.</p>
            </div>
            <div className="panel" style={{ marginTop: '22px', padding: '24px', border: '1px solid #dbe7f3', borderRadius: '18px', background: '#fff' }}>
              <h3 style={{ marginTop: 0 }}>GIF Animasi Header Dashboard</h3>
              <p style={{ color: '#64748b', fontSize: 13 }}>Unggah GIF transparan agar menyatu dengan latar header. Atur posisi dan ukuran secara manual; perubahan posisi/ukuran disimpan bersama pengaturan header.</p>
              <div style={{ position: 'relative', width: '100%', height: 190, overflow: 'hidden', borderRadius: 12, background: headerBanner ? `url("${headerBanner}") center / cover no-repeat` : 'linear-gradient(115deg,#073b32,#08765b,#173d59)', border: '1px solid #d7b96f', margin: '12px 0' }}>
                {headerGif.url && <img src={headerGif.url} alt="Pratinjau GIF header" style={{ position: 'absolute', left: `${headerGif.left}%`, top: `${headerGif.top}%`, width: `${Math.min(headerGif.width, 360)}px`, height: `${Math.min(headerGif.height, 180)}px`, objectFit: 'contain', transform: 'translate(-50%,-50%)' }} />}
                {!headerGif.url && <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 800 }}>PRATINJAU GIF HEADER</span>}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                <label className="upload-button" style={{ opacity: headerGifLoading ? .6 : 1, pointerEvents: headerGifLoading ? 'none' : 'auto' }}>{headerGifLoading ? 'Memproses GIF...' : headerGif.url ? 'Ganti GIF Header' : 'Upload GIF Header'}<input type="file" accept=".gif,image/gif" onChange={handleHeaderGifUpload} hidden disabled={headerGifLoading} /></label>
                {headerGif.url && <button type="button" className="remove-button" onClick={handleRemoveHeaderGif} disabled={headerGifLoading}>Hapus GIF</button>}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 14, marginTop: 18 }}>
                {[
                  ['left', 'Posisi kiri / kanan (%)', 0, 100, 1],
                  ['top', 'Posisi atas / bawah (%)', 0, 100, 1],
                  ['width', 'Lebar GIF (px)', 20, 900, 10],
                  ['height', 'Tinggi GIF (px)', 20, 500, 10]
                ].map(([key, label, min, max, step]) => <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: 12, fontWeight: 800, color: '#334155' }}>
                  {label}<input type="number" min={min} max={max} step={step} value={headerGif[key]} onChange={e => setHeaderGif(prev => ({ ...prev, [key]: Math.max(min, Math.min(max, Number(e.target.value) || 0)) }))} style={{ width: '100%', minHeight: 42, border: '1px solid #cbd5e1', borderRadius: 9, padding: '9px 11px', boxSizing: 'border-box' }} />
                </label>)}
              </div>
              <button type="button" className="upload-button" style={{ marginTop: 16 }} onClick={handleSaveHeaderSettings}>Simpan Posisi & Ukuran GIF</button>
              <p style={{ color: '#b45309', fontSize: 12, marginBottom: 0, marginTop: 10 }}>Format GIF saja, maksimal 8 MB. Posisi 50% / 50% berarti tepat di tengah header. GIF tidak menggeser tulisan, logo, atau jam.</p>
            </div>
            <div className="panel" style={{ marginTop: '22px', padding: '24px', border: '1px solid #dbe7f3', borderRadius: '18px', background: '#fff' }}>
              <h3 style={{ marginTop: 0 }}>Atur Tampilan Header Dashboard</h3>
              <p style={{ color: '#64748b', fontSize: '13px', marginTop: 4 }}>Ubah tulisan yang tampil di bagian paling atas Dashboard. Tekan Simpan setelah selesai.</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(230px,1fr))', gap: '14px' }}>
                {[
                  ['creator', 'Teks kredit / pembuat'],
                  ['eyebrow', 'Tulisan kecil di atas judul'],
                  ['title', 'Judul utama Dashboard'],
                  ['period', 'Teks periode berjalan'],
                ].map(([key, label]) => (
                  <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: 7, color: '#334155', fontSize: 12, fontWeight: 800 }}>
                    {label}
                    <input value={headerSettings[key]} onChange={e => setHeaderSettings(prev => ({ ...prev, [key]: e.target.value }))} style={{ width: '100%', minHeight: 43, border: '1px solid #cbd5e1', borderRadius: 10, padding: '10px 12px', fontSize: 14, color: '#0f172a', boxSizing: 'border-box' }} />
                  </label>
                ))}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
                <button type="button" className="upload-button" onClick={handleSaveHeaderSettings}>Simpan Pengaturan Header</button>
                <button type="button" className="view-button" onClick={() => setActiveMenu('Data Calon')}>Edit Nama & Foto Calon</button>
              </div>
              <p style={{ color: '#b45309', fontSize: 12, marginBottom: 0 }}>Catatan: perubahan teks saat ini tersimpan di browser/perangkat yang digunakan. Foto calon tetap dikelola melalui menu Data Calon.</p>
            </div>
            {getAdminTeamNumber(role) && (
              <div className="panel" style={{ marginTop: 22, padding: 24, border: '1px solid #dbe7f3', borderRadius: 18, background: '#fff' }}>
                <h3>Download Foto C1 Pleno · Tim {getAdminTeamNumber(role)}</h3>
                <p style={{ color: '#64748b', fontSize: 13 }}>Unduh foto C1 Pleno yang sudah diunggah saksi pada laporan TPS tim ini.</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 10 }}>
                  {dashboardTpsRows.map(tps => (
                    <div key={tps.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: 12, border: '1px solid #e2e8f0', borderRadius: 10 }}>
                      <div><strong>TPS {tps.code}</strong><div style={{ fontSize: 12, color: '#64748b' }}>{tps.name}</div></div>
                      <button type="button" className="view-button" onClick={() => handleDownloadC1Pleno(tps)}><Download size={15}/> Download</button>
                    </div>
                  ))}
                </div>
                {!dashboardTpsRows.length && <p>Belum ada TPS yang ditugaskan untuk tim ini.</p>}
              </div>
            )}
            {(role === 'admin' || getAdminTeamNumber(role)) && <div
  className="panel"
  style={{
    marginTop: '24px',
    padding: '24px',
    border: '1px solid #fecaca',
    borderRadius: '16px',
    background: '#fff'
  }}
>
  <div style={{
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '12px'
  }}>
    <div style={{
      width: '44px',
      height: '44px',
      borderRadius: '12px',
      background: '#fee2e2',
      color: '#b91c1c',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '22px'
    }}>
      ⚠️
    </div>
    <div>
      <h3 style={{ margin: 0, color: '#991b1b' }}>
        {getAdminTeamNumber(role) ? `Reset Data Saksi Tim ${getAdminTeamNumber(role)}` : 'Reset Seluruh Data Saksi'}
      </h3>
      <p style={{
        margin: '5px 0 0',
        color: '#64748b',
        fontSize: '13px'
      }}>
        {getAdminTeamNumber(role) ? `Hapus hanya laporan dan foto C1 milik Tim ${getAdminTeamNumber(role)}.` : 'Hapus seluruh hasil input saksi untuk memulai perhitungan dari awal.'}
      </p>
    </div>
  </div>

  <div style={{
    background: '#fff7ed',
    border: '1px solid #fed7aa',
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '18px'
  }}>
    <strong style={{ color: '#9a3412' }}>
      Data yang akan dihapus:
    </strong>
    <ul style={{
      margin: '10px 0',
      paddingLeft: '20px',
      color: '#7c2d12',
      lineHeight: 1.8
    }}>
      <li>{getAdminTeamNumber(role) ? `Hasil suara calon Tim ${getAdminTeamNumber(role)}.` : 'Seluruh hasil suara calon dari saksi.'}</li>
      <li>{getAdminTeamNumber(role) ? `Laporan/draf Tim ${getAdminTeamNumber(role)}.` : 'Seluruh laporan/draf hasil TPS.'}</li>
      <li>{getAdminTeamNumber(role) ? `Foto C1 Pleno Tim ${getAdminTeamNumber(role)}.` : 'Seluruh foto C1 Pleno yang diunggah.'}</li>
    </ul>

    <strong style={{ color: '#047857' }}>
      Data yang tetap aman:
    </strong>
    <ul style={{
      margin: '10px 0 0',
      paddingLeft: '20px',
      color: '#065f46',
      lineHeight: 1.8
    }}>
      <li>Data calon dan data TPS.</li>
      <li>Akun saksi, username, dan password.</li>
      <li>Penugasan TPS setiap saksi.</li>
      {getAdminTeamNumber(role) && <li>Data laporan dan suara Tim 1, 2, dan 3 lainnya.</li>}
    </ul>
  </div>

  <div className="form-group">
    <label>Konfirmasi Password Admin</label>
    <input
      type="password"
      value={resetPassword}
      onChange={(e) => {
        setResetPassword(e.target.value)
        setResetError('')
        setResetResult('')
      }}
      placeholder="Masukkan password Admin"
      autoComplete="current-password"
      disabled={resetLoading}
      style={{
        width: '100%',
        boxSizing: 'border-box'
      }}
    />
  </div>

  {resetError && (
    <div
      role="alert"
      style={{
        marginTop: '12px',
        padding: '12px',
        background: '#fef2f2',
        color: '#b91c1c',
        borderRadius: '10px'
      }}
    >
      {resetError}
    </div>
  )}

  {resetResult && (
    <div
      role="status"
      style={{
        marginTop: '12px',
        padding: '12px',
        background: '#ecfdf5',
        color: '#047857',
        borderRadius: '10px'
      }}
    >
      {resetResult}
    </div>
  )}

  <button
    type="button"
    onClick={handleResetWitnessData}
    disabled={resetLoading || !resetPassword}
    style={{
      marginTop: '14px',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '9px',
      padding: '13px 20px',
      background: resetLoading || !resetPassword
        ? '#fca5a5'
        : 'linear-gradient(135deg,#dc2626,#991b1b)',
      color: '#fff',
      border: 'none',
      borderRadius: '10px',
      fontWeight: '700',
      cursor: resetLoading || !resetPassword
        ? 'not-allowed'
        : 'pointer'
    }}
  >
    {resetLoading
      ? 'Sedang Mereset Data...'
      : '⚠️ Reset Seluruh Data Saksi'}
  </button>
</div>}
          </section>
        )}

        {activeMenu === 'Data Calon' && (
  <section className="page-content">
    <div className="welcome-section">
      <div>
        <span className="eyebrow">MANAJEMEN PEMILIHAN</span>
        <h1>Data Calon Kepala Desa</h1>
        <p>Kelola daftar calon kepala desa.</p>
      </div>

      <button
        className="view-button"
        onClick={() => {
          setCandidateForm({
            id: null,
            ballot_number: '',
            full_name: '',
            photo_url: ''
          })
          setShowCandidateForm(true)
        }}
      >
        <Plus size={18} /> Tambah Calon
      </button>
    </div>

    {showCandidateForm && (
      <div className="panel">
        <h3>
          {candidateForm.id ? 'Edit Calon' : 'Tambah Calon Baru'}
        </h3>

        <form onSubmit={handleCandidateSubmit}>
          <div className="form-group">
            <label>Nomor Urut</label>
            <input
              type="number"
              min="1"
              required
              value={candidateForm.ballot_number}
              onChange={e =>
                setCandidateForm({
                  ...candidateForm,
                  ballot_number: e.target.value
                })
              }
            />
          </div>

          <div className="form-group">
            <label>Nama Lengkap Calon</label>
            <input
              type="text"
              required
              value={candidateForm.full_name}
              onChange={e =>
                setCandidateForm({
                  ...candidateForm,
                  full_name: e.target.value
                })
              }
              placeholder="Masukkan nama calon"
            />
          </div>

          <div className="form-group">
  <label>Foto Calon (Opsional)</label>
  <input
    type="file"
    accept="image/jpeg,image/png,image/webp"
    onChange={(e) => {
      const file = e.target.files?.[0] || null

      if (file && file.size > 5 * 1024 * 1024) {
        alert('Ukuran foto maksimal 5 MB.')
        e.target.value = ''
        setCandidatePhotoFile(null)
        return
      }

      setCandidatePhotoFile(file)
    }}
  />
  <small>
    Format JPG, PNG, atau WebP. Maksimal 5 MB.
  </small>
  {candidatePhotoFile && (
    <small>
      Foto dipilih: {candidatePhotoFile.name}
    </small>
  )}
</div>

          <button type="submit" className="view-button">
            Simpan Calon
          </button>

          <button
            type="button"
            className="remove-button"
            onClick={() => setShowCandidateForm(false)}
          >
            Batal
          </button>
        </form>
      </div>
    )}

    <div className="panel candidate-panel">
      {candidateLoading ? (
        <p>Memuat data calon...</p>
      ) : candidates.length === 0 ? (
        <div className="empty-panel">
          <Users size={42} />
          <h3>Belum ada data calon</h3>
          <p>Silakan tambahkan calon kepala desa.</p>
        </div>
      ) : (
        candidates.map(candidate => (
          <div className="candidate-row" key={candidate.id}>
            <div
  className="candidate-avatar"
  style={{
    background: candidate.color,
    overflow: 'hidden'
  }}
>
  {candidate.photo_url ? (
    <img
      src={candidate.photo_url}
      alt={candidate.name}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        borderRadius: '50%'
      }}
    />
  ) : (
    candidate.number
  )}
</div>

            <div className="candidate-info">
              <strong>{candidate.name}</strong>
              <span>Nomor urut {candidate.number}</span>
            </div>

            <div className="candidate-result">
              <button
                className="view-button"
                onClick={() => handleEditCandidate(candidate)}
              >
                <Pencil size={15} /> Edit
              </button>

              <button
                className="remove-button"
                onClick={() => handleDeleteCandidate(candidate)}
              >
                <Trash2 size={15} /> Hapus
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  </section>
)}
{activeMenu === 'Data TPS' && (
  <section className="page-content">
    <div className="welcome-section">
      <div>
        <span className="eyebrow">
          MANAJEMEN TEMPAT PEMUNGUTAN SUARA
        </span>
        <h1>Data TPS</h1>
        <p>Kelola tempat pemungutan suara Pilkades Pelangan.</p>
      </div>

      <button
        className="primary-button"
        onClick={() => {
          setTpsForm({
            id: null,
            code: '',
            name: '',
            registered_voters: ''
          })
          setShowTpsForm(true)
        }}
      >
        <Plus size={17} /> Tambah TPS
      </button>
    </div>

    {showTpsForm && (
      <div className="panel">
        <h3>{tpsForm.id ? 'Edit Data TPS' : 'Tambah TPS Baru'}</h3>

        <form onSubmit={handleTpsSubmit}>
          <div className="form-group">
            <label>Kode TPS</label>
            <input
              type="text"
              value={tpsForm.code}
              onChange={(e) =>
                setTpsForm({
                  ...tpsForm,
                  code: e.target.value
                })
              }
              placeholder="Contoh: TPS-01"
              required
            />
          </div>

          <div className="form-group">
            <label>Nama TPS</label>
            <input
              type="text"
              value={tpsForm.name}
              onChange={(e) =>
                setTpsForm({
                  ...tpsForm,
                  name: e.target.value
                })
              }
              placeholder="Masukkan nama TPS"
              required
            />
          </div>

          <div className="form-group">
            <label>Jumlah Pemilih Terdaftar</label>
            <input
              type="number"
              min="0"
              step="1"
              value={tpsForm.registered_voters}
              onChange={(e) =>
                setTpsForm({
                  ...tpsForm,
                  registered_voters: e.target.value
                })
              }
              placeholder="Contoh: 250"
            />
          </div>

          <button type="submit">
            Simpan TPS
          </button>

          <button
            type="button"
            onClick={() => {
              setShowTpsForm(false)
              setTpsForm({
                id: null,
                code: '',
                name: '',
                registered_voters: ''
              })
            }}
          >
            Batal
          </button>
        </form>
      </div>
    )}

    <div className="panel">
      <h3>Daftar Tempat Pemungutan Suara</h3>

      {tpsLoading ? (
        <p>Memuat data TPS...</p>
      ) : pollingStations.length === 0 ? (
        <div className="empty-panel">
          <MapPin size={42} />
          <h3>Belum ada data TPS</h3>
          <p>Silakan tambahkan data TPS terlebih dahulu.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>No.</th>
                <th>Kode TPS</th>
                <th>Nama TPS</th>
                <th>Jumlah Pemilih</th>
                <th>Aksi</th>
                <th>Foto C1 Pleno</th>
              </tr>
            </thead>

            <tbody>
               {pollingStations.map((tps, index) => (
                <tr key={tps.id}>
                  <td>{index + 1}</td>

                  <td>{tps.code}</td>

                  <td>{tps.name}</td>

                  <td>
                    {Number(tps.registered_voters || 0)
                      .toLocaleString('id-ID')}
                  </td>

                  <td>
                    <button
                      type="button"
                      onClick={() => handleEditTps(tps)}
                      title="Edit TPS"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteTps(tps)}
                      title="Hapus TPS"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>

                  <td>
      <button
  type="button"
  onClick={() => handleDownloadC1Pleno(tps)}
  style={{
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    minWidth: '155px',
    padding: '10px 14px',
    background: 'linear-gradient(135deg, #2563eb, #4338ca)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    boxShadow: '0 4px 10px rgba(37, 99, 235, 0.20)',
    transition: 'all 0.2s ease',
    textAlign: 'left',
    whiteSpace: 'nowrap'
  }}
  onMouseEnter={(e) => {
    e.currentTarget.style.transform = 'translateY(-2px)'
    e.currentTarget.style.boxShadow =
      '0 7px 15px rgba(37, 99, 235, 0.30)'
  }}
  onMouseLeave={(e) => {
    e.currentTarget.style.transform = 'translateY(0)'
    e.currentTarget.style.boxShadow =
      '0 4px 10px rgba(37, 99, 235, 0.20)'
  }}
>
  <span
    style={{
      width: '34px',
      height: '34px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'rgba(255,255,255,0.18)',
      borderRadius: '8px',
      flexShrink: 0
    }}
  >
    <Download size={18} strokeWidth={2.4} />
  </span>

  <span
    style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      gap: '3px',
      lineHeight: '1.2'
    }}
  >
    <span style={{ fontSize: '13px', fontWeight: '700' }}>
      Download C1
    </span>
    <span style={{ fontSize: '10px', opacity: 0.85 }}>
      Foto C1 Pleno
    </span>
  </span>
</button>
                  </td>
                  </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  </section>
)}

{activeMenu === 'Data Saksi' && (
  <section className="page-content">
    <div className="welcome-section">
      <div>
        <span className="eyebrow">MANAJEMEN PENGAWAS TPS</span>
        <h3>Data Saksi</h3>
        <p>Kelola akun saksi untuk menginput hasil suara di TPS.</p>
      </div>

      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
  <button
    className="primary-button"
    onClick={() => setShowWitnessForm(!showWitnessForm)}
  >
    <Plus size={18} />
    Tambah Saksi
  </button>

</div>
     </div>

    {showWitnessForm && (
  <div className="panel">
    <div className="panel-header">
      <div>
        <h3>Tambah Akun Saksi</h3>
        <p>Masukkan username dan password untuk akun saksi baru.</p>
      </div>
    </div>

    <form onSubmit={handleWitnessSubmit} className="witness-form-layout">

  {/* KOLOM KIRI: USERNAME DAN PASSWORD */}
  <div className="witness-credentials">

    <div className="form-group">
      <label>Username Saksi</label>
      <input
        type="text"
        placeholder="Masukkan username saksi"
        value={witnessForm.username}
        onChange={(e) =>
          setWitnessForm({
            ...witnessForm,
            username: e.target.value
          })
        }
        required
      />
    </div>

    <div className="form-group">
      <label>Password Saksi</label>
      <input
        type="password"
        placeholder="Masukkan password saksi"
        value={witnessForm.password}
        onChange={(e) =>
          setWitnessForm({
            ...witnessForm,
            password: e.target.value
          })
        }
        minLength={3}
        maxLength={6}
        required
      />
    </div>

    <div className="form-group">
      <label>Tim Saksi</label>
      <select
        value={witnessForm.team_number}
        onChange={(e) => setWitnessForm({ ...witnessForm, team_number: e.target.value })}
        required
      >
        <option value="1">Tim 1</option>
        <option value="2">Tim 2</option>
        <option value="3">Tim 3</option>
      </select>
    </div>

  </div>

  {/* KOLOM KANAN: PILIH TPS */}
  <div className="witness-tps-field">

    <label className="witness-tps-label">
      <span>📍</span>
      Pilih TPS Penugasan
    </label>

    <div style={{
  position: 'relative',
  width: '100%'
}}>
  <select
    value={witnessForm.tps_id}
    onChange={(e) =>
      setWitnessForm({
        ...witnessForm,
        tps_id: e.target.value
      })
    }
    required
    style={{
      width: '100%',
      height: '54px',
      padding: '0 48px 0 16px',
      appearance: 'none',
      WebkitAppearance: 'none',
      border: '1px solid #dbeafe',
      borderRadius: '14px',
      background: '#ffffff',
      color: witnessForm.tps_id ? '#1e293b' : '#64748b',
      fontSize: '14px',
      fontWeight: '600',
      outline: 'none',
      cursor: 'pointer',
      boxSizing: 'border-box',
      boxShadow: '0 3px 10px rgba(37,99,235,0.06)'
    }}
  >
    <option value="">📍 Pilih TPS Penugasan</option>

    {pollingStations.map((tps) => (
      <option key={tps.id} value={tps.id}>
        TPS {tps.code} — {tps.name}
      </option>
    ))}
  </select>

  <span style={{
    position: 'absolute',
    right: '17px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#2563eb',
    fontSize: '17px',
    pointerEvents: 'none'
  }}>
    ▼
  </span>
</div>

    <p>
      Tentukan tim dan TPS yang menjadi tanggung jawab akun saksi ini.
    </p>

  </div>

  {/* TOMBOL */}
  <div className="witness-form-actions">

    <button
      type="submit"
      className="primary-button"
      disabled={witnessLoading}
    >
      {witnessLoading ? 'Menyimpan...' : 'Simpan Akun Saksi'}
    </button>

    <button
      type="button"
      className="secondary-button"
      onClick={() => setShowWitnessForm(false)}
    >
      Batal
    </button>

  </div>

</form>
  </div>
)}
    <div className="panel" style={{
  borderRadius: '18px',
  padding: '24px',
  border: '1px solid #e2e8f0',
  boxShadow: '0 5px 20px rgba(15, 23, 42, 0.04)'
}}>
  <div style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
    marginBottom: '22px'
  }}>
    <div>
      <h3 style={{
        margin: 0,
        fontSize: '18px',
        fontWeight: '700',
        color: '#1e293b'
      }}>
        <span style={{ marginRight: '9px' }}>📋</span>
        Daftar Penugasan TPS
      </h3>
      <p style={{
        margin: '7px 0 0',
        fontSize: '13px',
        color: '#64748b'
      }}>
        Daftar saksi dan lokasi TPS yang menjadi tanggung jawabnya.
      </p>
    </div>

    <div style={{
      background: '#ecfdf5',
      color: '#047857',
      padding: '10px 16px',
      borderRadius: '12px',
      fontSize: '13px',
      fontWeight: '700'
    }}>
      {assignments.length} Total Penugasan
    </div>
  </div>

      {showAssignmentForm && (
        <div className="panel" style={{
          marginBottom: '20px',
          padding: '22px',
          border: '1px solid #bfdbfe',
          borderRadius: '16px',
          background: '#f8fbff'
        }}>
          <h3 style={{ marginTop: 0, color: '#1e3a8a' }}>
            {assignmentForm.id ? 'Ubah Penugasan TPS Saksi' : 'Atur Penugasan TPS Saksi'}
          </h3>
          <form onSubmit={handleAssignmentSubmit}>
            <div className="form-group">
              <label>Akun Saksi</label>
              <select
                value={assignmentForm.user_id}
                onChange={(e) => setAssignmentForm({
                  ...assignmentForm,
                  user_id: e.target.value
                })}
                required
                disabled={Boolean(assignmentForm.id)}
                style={{ width: '100%', padding: '12px', borderRadius: '10px' }}
              >
                <option value="">Pilih akun saksi</option>
                {witnesses.map((witness) => (
                  <option key={witness.user_id} value={witness.user_id}>
                    {witness.username || witness.user_id}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>TPS Penugasan</label>
              <select
                value={assignmentForm.tps_id}
                onChange={(e) => setAssignmentForm({
                  ...assignmentForm,
                  tps_id: e.target.value
                })}
                required
                style={{ width: '100%', padding: '12px', borderRadius: '10px' }}
              >
                <option value="">Pilih TPS tujuan</option>
                {pollingStations.map((tps) => (
                  <option key={tps.id} value={tps.id}>
                    TPS {tps.code} — {tps.name}
                  </option>
                ))}
              </select>
              <small style={{ color: '#64748b' }}>
                TPS yang sudah ditugaskan kepada saksi lain tidak dapat dipilih.
              </small>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button type="submit" className="primary-button" disabled={witnessLoading}>
                {witnessLoading ? 'Menyimpan...' : 'Simpan Penugasan'}
              </button>
              <button
                type="button"
                className="secondary-button"
                disabled={witnessLoading}
                onClick={() => {
                  setShowAssignmentForm(false)
                  setAssignmentForm({ id: null, user_id: '', tps_id: '' })
                }}
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="panel">
  <div className="panel-header">
    <div>
      <h3>Daftar Akun Saksi</h3>
      <p>Total akun saksi: {witnesses.length}</p>
    </div>
  </div>

      {witnessLoading ? (
        <p>Memuat data saksi...</p>
      ) : witnesses.length === 0 ? (
        <p>Belum ada akun saksi.</p>
      ) : (
        <div className="table-responsive">
          <table className="witness-table">
  <thead>
    <tr>
      <th>No.</th>
      <th>Username</th>
      <th>Penugasan TPS</th>
      <th>Tanggal Dibuat</th>
      <th>Aksi</th>
  </tr>
</thead>
<tbody>
  {witnesses.map((witness, index) => (
    <tr key={witness.user_id}>
      <td>{index + 1}</td>
      <td>{witness.username || '-'}</td>
      <td>
        {(() => {
          const assignment = assignments.find(
            (item) => item.user_id === witness.user_id
          )
          const assignedTps = assignment
            ? pollingStations.find((tps) => tps.id === assignment.tps_id)
            : null

          return assignedTps ? (
            <div style={{ minWidth: '170px' }}>
              <strong style={{ display: 'block', color: '#0f172a' }}>
                TPS {assignedTps.code} — {assignedTps.name}
              </strong>
              <small style={{ color: '#64748b' }}>
                {assignedTps.address || 'Alamat TPS belum diisi'}
              </small>
            </div>
          ) : (
            <span style={{
              display: 'inline-block',
              padding: '5px 9px',
              borderRadius: '8px',
              background: '#fff7ed',
              color: '#c2410c',
              fontSize: '12px',
              fontWeight: '600'
            }}>
              Belum ditugaskan
            </span>
          )
        })()}
      </td>
      <td>
        {witness.created_at
          ? new Date(witness.created_at).toLocaleDateString('id-ID')
          : '-'}
      </td>
      <td>
      <div className="witness-action-menu">
  <button
    className="witness-action-btn"
    onClick={() => {
      const assignment = assignments.find(
        (item) => item.user_id === witness.user_id
      )
      setAssignmentForm({
        id: assignment?.id || null,
        user_id: witness.user_id,
        tps_id: assignment?.tps_id || ''
      })
      setShowAssignmentForm(true)
    }}
    disabled={witnessLoading}
    title="Ubah Penugasan TPS"
    style={{ background: '#e0f2fe', color: '#0369a1' }}
  >
    📍
  </button>
  <button
    className="witness-action-btn edit"
    onClick={() => handleEditWitness(witness)}
    disabled={witnessLoading}
    title="Edit Username"
  >
    ✏️
  </button>

  <button
    className="witness-action-btn password"
    onClick={() => handleEditWitnessPassword(witness)}
    disabled={witnessLoading}
    title="Ubah Password"
  >
    🔑
  </button>

  <button
    className="witness-action-btn delete"
    onClick={() => handleDeleteWitness(witness)}
    disabled={witnessLoading}
    title="Hapus Akun"
  >
    🗑️
  </button>
</div>
</td>
</tr>
))}
</tbody>
           </table>
        </div>
      )}
    </div>

  </div>

  </section>
)}
{activeMenu === 'Akses Input Suara Saksi' && role === 'admin' && (
  <section className="page-content">
    <div className="welcome-section">
      <div>
        <span className="eyebrow">AKSES KHUSUS SUPERADMIN</span>
        <h1>Input Data Suara Saksi</h1>
        <p>Superadmin dapat membantu menginput hasil untuk TPS yang belum mengirim laporan, sesuai penugasan saksi Tim 1, 2, atau 3.</p>
      </div>
    </div>

    <div className="content-card" style={{ padding: '24px', borderRadius: '16px', marginBottom: '20px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div className="form-group">
          <label>1. PILIH TIM SAKSI</label>
          <select value={adminInputTeam} onChange={e => handleAdminInputTeamChange(e.target.value)} style={{ width: '100%', padding: '13px', borderRadius: '10px' }}>
            <option value="1">TIM 1</option>
            <option value="2">TIM 2</option>
            <option value="3">TIM 3</option>
          </select>
        </div>
        <div className="form-group">
          <label>2. PILIH TPS YANG BELUM TERKIRIM</label>
          <select value={adminInputAssignmentId} onChange={e => handleAdminInputAssignmentChange(e.target.value)} style={{ width: '100%', padding: '13px', borderRadius: '10px' }} disabled={adminInputLoading}>
            <option value="">Pilih TPS dan akun saksi</option>
            {assignments.filter(item => Number(item.team_number) === Number(adminInputTeam) && !adminInputReports.some(report => report.tps_id === item.tps_id && report.status === 'submitted')).map(item => {
              const tps = pollingStations.find(row => row.id === item.tps_id)
              const witness = witnesses.find(row => row.user_id === item.user_id)
              if (!tps) return null
              return <option key={item.id} value={item.id}>TPS {tps.code} — {tps.name} | {witness?.username || 'Akun saksi'}</option>
            })}
          </select>
          <small style={{ color: '#64748b' }}>TPS yang sudah memiliki laporan terkirim tidak ditampilkan agar tidak tertimpa.</small>
        </div>
      </div>
      {adminInputLoading && <p style={{ color: '#64748b' }}>Memeriksa laporan Tim {adminInputTeam}...</p>}
      {adminInputAssignmentId && (() => {
        const assignment = assignments.find(item => item.id === adminInputAssignmentId)
        const tps = pollingStations.find(item => item.id === assignment?.tps_id)
        const witness = witnesses.find(item => item.user_id === assignment?.user_id)
        return <div style={{ marginTop: '16px', padding: '15px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px' }}>
          <strong>Penugasan yang dipilih</strong>
          <p style={{ margin: '7px 0 0' }}>Tim {adminInputTeam} · {tps?.code} — {tps?.name}</p>
          <p style={{ margin: '4px 0 0', color: '#475569' }}>Akun saksi: {witness?.username || assignment?.user_id}</p>
        </div>
      })()}
    </div>

    {adminInputAssignmentId && <div className="content-card" style={{ padding: '24px', borderRadius: '16px' }}>
      <h3 style={{ marginTop: 0 }}>INPUT SUARA MASING-MASING CALON</h3>
      <p style={{ color: '#64748b', fontSize: '13px' }}>Masukkan angka sesuai dokumen hasil penghitungan. Isi 0 apabila tidak ada suara.</p>
      {candidates.map(candidate => <div key={candidate.id} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '15px', marginBottom: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', flexWrap: 'wrap' }}>
        <img src={candidate.photo_url || '/placeholder.png'} alt={candidate.full_name} onError={e => { e.currentTarget.src = '/placeholder.png' }} style={{ width: '66px', height: '66px', objectFit: 'cover', borderRadius: '10px' }} />
        <div style={{ flex: 1, minWidth: '150px' }}><strong>NOMOR URUT {candidate.ballot_number}</strong><h3 style={{ margin: '5px 0 0' }}>{candidate.full_name}</h3></div>
        <div style={{ width: '180px', maxWidth: '100%' }}><label>JUMLAH SUARA</label><input type="number" min="0" step="1" value={adminInputCandidateVotes[candidate.id] ?? ''} onChange={e => setAdminInputCandidateVotes(prev => ({ ...prev, [candidate.id]: e.target.value }))} placeholder="0" style={{ width: '100%', boxSizing: 'border-box', padding: '12px', fontSize: '19px', fontWeight: 'bold', textAlign: 'center', border: '1px solid #cbd5e1', borderRadius: '9px' }} /></div>
      </div>)}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginTop: '20px' }}>
        <div className="form-group"><label>SUARA TIDAK SAH</label><input type="number" min="0" step="1" value={adminInputVoteForm.invalid_votes} onChange={e => setAdminInputVoteForm(prev => ({ ...prev, invalid_votes: e.target.value }))} placeholder="0" /></div>
        <div className="form-group"><label>SURAT SUARA TAMBAHAN</label><input type="number" min="0" step="1" value={adminInputVoteForm.additional_votes} onChange={e => setAdminInputVoteForm(prev => ({ ...prev, additional_votes: e.target.value }))} placeholder="0" /></div>
        <div className="form-group"><label>SUARA TIDAK TERPAKAI</label><input type="number" min="0" step="1" value={adminInputVoteForm.unused_votes} onChange={e => setAdminInputVoteForm(prev => ({ ...prev, unused_votes: e.target.value }))} placeholder="0" /></div>
      </div>
      <div style={{ marginTop: '18px', padding: '14px', background: '#f1f5f9', borderRadius: '10px' }}>
        <strong>Jumlah suara sah: {candidates.reduce((sum, candidate) => sum + (Number(adminInputCandidateVotes[candidate.id]) || 0), 0).toLocaleString('id-ID')}</strong>
        <p style={{ margin: '5px 0 0', color: '#475569' }}>Total seluruh suara: {(candidates.reduce((sum, candidate) => sum + (Number(adminInputCandidateVotes[candidate.id]) || 0), 0) + (Number(adminInputVoteForm.invalid_votes) || 0) + (Number(adminInputVoteForm.additional_votes) || 0) + (Number(adminInputVoteForm.unused_votes) || 0)).toLocaleString('id-ID')}</p>
      </div>
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '22px' }}>
        <button type="button" onClick={handleSaveAdminWitnessResult} disabled={adminInputSaving} className="primary-button">{adminInputSaving ? 'MENGIRIM HASIL...' : '💾 SIMPAN & KIRIM HASIL SUARA'}</button>
        <button type="button" onClick={() => { setAdminInputAssignmentId(''); setAdminInputVoteForm({ invalid_votes: '', additional_votes: '', unused_votes: '' }); setAdminInputCandidateVotes({}) }} className="secondary-button" disabled={adminInputSaving}>BATAL</button>
      </div>
      <p style={{ color: '#64748b', fontSize: '12px', marginTop: '16px' }}>Catatan: laporan disimpan untuk akun saksi yang ditugaskan. Sistem juga mencatat ID Superadmin sebagai penginput. Upload foto C1 tetap dapat dilakukan melalui proses penyimpanan dokumen yang akan kita aktifkan terpisah.</p>
    </div>}
  </section>
)}

{activeMenu === 'Input Hasil Suara' && (
  <section className="page-content">
    <div className="welcome-section">
      <div>
        <span className="eyebrow">PELAPORAN HASIL PEMUNGUTAN SUARA</span>
        <h1>Input Hasil Suara TPS</h1>
        <p>
          Masukkan hasil penghitungan surat suara di TPS yang ditugaskan.
        </p>
      </div>
    </div>

    <div className="content-card" style={{
      padding: '24px',
      borderRadius: '16px',
      marginBottom: '24px'
    }}>
      <h3 style={{ marginTop: 0, marginBottom: '18px' }}>
        <span style={{ marginRight: '8px' }}>📍</span>
        INFORMASI TPS
      </h3>

      {myAssignment ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '14px'
        }}>
          <div style={{
            background: '#f1f5f9',
            padding: '16px',
            borderRadius: '12px'
          }}>
            <span style={{ color: '#64748b', fontSize: '12px' }}>
              KODE TPS
            </span>
            <h2 style={{ margin: '6px 0 0', color: '#1e293b' }}>
              {myAssignment.polling_stations?.code || '-'}
            </h2>
          </div>

          <div style={{
            background: '#f1f5f9',
            padding: '16px',
            borderRadius: '12px'
          }}>
            <span style={{ color: '#64748b', fontSize: '12px' }}>
              NAMA TPS
            </span>
            <h2 style={{ margin: '6px 0 0', color: '#1e293b', fontSize: '20px' }}>
              {myAssignment.polling_stations?.name || '-'}
            </h2>
          </div>
        </div>
      ) : (
        <p>Belum ada TPS yang ditugaskan kepada akun ini.</p>
      )}
    </div>

    <div className="content-card" style={{
      padding: '24px',
      borderRadius: '16px'
    }}>
      <div style={{ marginBottom: '22px' }}>
        <h3 style={{ margin: 0 }}>INPUT SUARA MASING-MASING CALON</h3>
        <p style={{ color: '#64748b', fontSize: '13px', marginTop: '7px' }}>
          Masukkan jumlah suara sesuai hasil penghitungan di TPS.
        </p>
      </div>

      {candidates.map((candidate) => (
        <div
          key={candidate.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '18px',
            padding: '18px',
            marginBottom: '14px',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '14px',
            flexWrap: 'wrap'
          }}
        >
          <img
            src={candidate.photo_url || '/placeholder.png'}
            alt={candidate.full_name}
            onError={(e) => {
              e.currentTarget.src = '/placeholder.png'
            }}
            style={{
              width: '82px',
              height: '82px',
              objectFit: 'cover',
              borderRadius: '12px',
              border: '2px solid #e2e8f0'
            }}
          />

          <div style={{ flex: 1, minWidth: '160px' }}>
            <span style={{
              display: 'inline-block',
              background: '#dbeafe',
              color: '#1d4ed8',
              padding: '5px 10px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 'bold'
            }}>
              NOMOR URUT {candidate.ballot_number}
            </span>

            <h3 style={{
              margin: '9px 0 0',
              color: '#1e293b'
            }}>
              {candidate.full_name}
            </h3>
          </div>

          <div style={{ width: '190px', maxWidth: '100%' }}>
            <label style={{
              display: 'block',
              fontSize: '12px',
              fontWeight: 'bold',
              color: '#475569',
              marginBottom: '8px'
            }}>
              JUMLAH SUARA
            </label>

            <input
              type="number"
              min="0"
              step="1"
              value={candidateVoteForm[candidate.id] ?? ''}
              onChange={(e) =>
                setCandidateVoteForm({
                  ...candidateVoteForm,
                  [candidate.id]: e.target.value
                })
              }
              placeholder="0"
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '13px',
                fontSize: '20px',
                fontWeight: 'bold',
                textAlign: 'center',
                border: '1px solid #cbd5e1',
                borderRadius: '10px',
                background: '#fff'
              }}
            />
          </div>
        </div>
      ))}

{/* UPLOAD FOTO C1 PLENO */}
<div style={{
  marginTop: '28px',
  padding: '22px',
  background: '#fff7ed',
  border: '1px solid #fed7aa',
  borderRadius: '14px'
}}>
  <h3 style={{ marginTop: 0, color: '#9a3412' }}>
    📷 UPLOAD FOTO C1 PLENO
  </h3>

  <p style={{ color: '#64748b', fontSize: '13px' }}>
    Pilih foto dokumen C1 Pleno sebagai bukti hasil penghitungan suara TPS.
  </p>

  <input
    type="file"
    accept="image/jpeg,image/png,image/webp"
    onChange={(e) => {
      const file = e.target.files?.[0]
      if (!file) return

      if (file.size > 10 * 1024 * 1024) {
        alert('Ukuran foto maksimal 10 MB.')
        e.target.value = ''
        return
      }

      setC1PlenoFile(file)
      setC1PlenoPreview(URL.createObjectURL(file))
    }}
    style={{
      display: 'block',
      width: '100%',
      marginTop: '14px'
    }}
  />

  {c1PlenoPreview && (
    <div style={{ marginTop: '18px' }}>
      <p style={{ fontWeight: 'bold' }}>Pratinjau Foto:</p>
      <img
        src={c1PlenoPreview}
        alt="Pratinjau C1 Pleno"
        style={{
          width: '100%',
          maxWidth: '450px',
          maxHeight: '400px',
          objectFit: 'contain',
          borderRadius: '10px',
          border: '1px solid #fed7aa',
          background: '#fff'
        }}
      />
    </div>
  )}

  <button
    type="button"
    onClick={handleUploadC1Pleno}
    style={{
      marginTop: '18px',
      padding: '13px 24px',
      background: '#ea580c',
      color: '#fff',
      border: 'none',
      borderRadius: '10px',
      fontWeight: 'bold',
      cursor: 'pointer'
    }}
  >
    📤 UPLOAD FOTO C1 PLENO
  </button>
</div>

      <div style={{
        marginTop: '26px',
        padding: '20px',
        background: '#ecfdf5',
        border: '1px solid #a7f3d0',
        borderRadius: '14px'
      }}>
        <label style={{
          display: 'block',
          color: '#047857',
          fontWeight: 'bold',
          marginBottom: '10px'
        }}>
          ✓ TOTAL SUARA SAH (OTOMATIS)
        </label>

        <input
          type="text"
          value={totalCandidateVotes.toLocaleString('id-ID')}
          readOnly
          style={{
            width: '100%',
            boxSizing: 'border-box',
            padding: '15px',
            fontSize: '26px',
            fontWeight: 'bold',
            color: '#047857',
            background: '#fff',
            border: '1px solid #a7f3d0',
            borderRadius: '10px'
          }}
        />

        <p style={{
          color: '#047857',
          fontSize: '12px',
          marginBottom: 0
        }}>
          Jumlah suara sah dihitung otomatis dari seluruh suara calon.
        </p>
      </div>

      <div style={{
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: '16px',
  marginTop: '18px'
}}>

  {/* SUARA TIDAK SAH */}
  <div>
    <label style={{
      display: 'block',
      fontWeight: 'bold',
      fontSize: '13px',
      marginBottom: '9px'
    }}>
      SUARA TIDAK SAH / BATAL
    </label>

    <input
      type="number"
      min="0"
      step="1"
      value={voteForm.invalid_votes}
      onChange={(e) =>
        setVoteForm({
          ...voteForm,
          invalid_votes: e.target.value
        })
      }
      placeholder="Masukkan jumlah"
      style={{
        width: '100%',
        boxSizing: 'border-box',
        padding: '14px',
        fontSize: '18px',
        border: '1px solid #cbd5e1',
        borderRadius: '10px'
      }}
    />
  </div>

  {/* SUARA TAMBAHAN */}
  <div>
    <label style={{
      display: 'block',
      fontWeight: 'bold',
      fontSize: '13px',
      marginBottom: '9px'
    }}>
      SUARA TAMBAHAN
    </label>

    <input
      type="number"
      min="0"
      step="1"
      value={voteForm.additional_votes ?? ''}
      onChange={(e) =>
        setVoteForm({
          ...voteForm,
          additional_votes: e.target.value
        })
      }
      placeholder="Masukkan jumlah"
      style={{
        width: '100%',
        boxSizing: 'border-box',
        padding: '14px',
        fontSize: '18px',
        border: '1px solid #cbd5e1',
        borderRadius: '10px'
      }}
    />
  </div>

  {/* SUARA TIDAK TERPAKAI */}
  <div>
    <label style={{
      display: 'block',
      fontWeight: 'bold',
      fontSize: '13px',
      marginBottom: '9px'
    }}>
      SUARA TIDAK TERPAKAI
    </label>

    <input
      type="number"
      min="0"
      step="1"
      value={voteForm.unused_votes}
      onChange={(e) =>
        setVoteForm({
          ...voteForm,
          unused_votes: e.target.value
        })
      }
      placeholder="Masukkan jumlah"
      style={{
        width: '100%',
        boxSizing: 'border-box',
        padding: '14px',
        fontSize: '18px',
        border: '1px solid #cbd5e1',
        borderRadius: '10px'
      }}
    />
  </div>

</div>

      <div style={{
  marginTop: '26px',
  padding: '24px',
  background: 'linear-gradient(135deg, #eff6ff 0%, #f0fdfa 100%)',
  border: '1px solid #bfdbfe',
  borderRadius: '18px',
  boxShadow: '0 6px 18px rgba(30, 64, 175, 0.08)'
}}>
  <div style={{
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '16px'
  }}>
    <div style={{
      width: '42px',
      height: '42px',
      borderRadius: '12px',
      background: '#dbeafe',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '22px'
    }}>
      📊
    </div>

    <div>
      <div style={{ color: '#1e40af', fontWeight: '800', fontSize: '14px' }}>
        TOTAL SUARA KESELURUHAN
      </div>
      <div style={{ color: '#64748b', fontSize: '12px', marginTop: '3px' }}>
        Akumulasi seluruh kategori suara
      </div>
    </div>
  </div>

  <div style={{
    background: '#fff',
    padding: '22px',
    borderRadius: '14px',
    border: '1px solid #dbeafe',
    textAlign: 'center',
    marginBottom: '16px'
  }}>
    <div style={{
      color: '#64748b',
      fontSize: '12px',
      fontWeight: '700',
      marginBottom: '5px'
    }}>
      JUMLAH SELURUH SUARA
    </div>

    <div style={{
      fontSize: '42px',
      lineHeight: '1.2',
      fontWeight: '900',
      color: '#1d4ed8'
    }}>
      {(
        totalCandidateVotes +
        Number(voteForm.invalid_votes || 0) +
        Number(voteForm.additional_votes || 0) +
        Number(voteForm.unused_votes || 0)
      ).toLocaleString('id-ID')}
    </div>

    <div style={{ color: '#64748b', fontSize: '12px', marginTop: '5px' }}>
      Total suara dari seluruh kategori
    </div>
  </div>

  <div style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '12px'
  }}>
    <div style={{
      background: '#fff',
      padding: '16px',
      borderRadius: '12px',
      border: '1px solid #a7f3d0'
    }}>
      <div style={{
        color: '#047857',
        fontSize: '12px',
        fontWeight: '700',
        marginBottom: '8px'
      }}>
        ✓ TOTAL SUARA SAH
      </div>

      <div style={{ fontSize: '25px', fontWeight: '800', color: '#047857' }}>
        {totalCandidateVotes.toLocaleString('id-ID')}
      </div>

      <div style={{ color: '#64748b', fontSize: '11px', marginTop: '4px' }}>
        Jumlah seluruh suara calon
      </div>
    </div>

    <div style={{
      background: '#fff',
      padding: '16px',
      borderRadius: '12px',
      border: '1px solid #fed7aa'
    }}>
      <div style={{
        color: '#c2410c',
        fontSize: '12px',
        fontWeight: '700',
        marginBottom: '8px'
      }}>
        SELISIH DENGAN SUARA SAH
      </div>

      <div style={{ fontSize: '25px', fontWeight: '800', color: '#ea580c' }}>
        {(
          Number(voteForm.invalid_votes || 0) +
          Number(voteForm.additional_votes || 0) +
          Number(voteForm.unused_votes || 0)
        ).toLocaleString('id-ID')}
      </div>

      <div style={{ color: '#64748b', fontSize: '11px', marginTop: '4px' }}>
        Total selain suara sah
      </div>
    </div>
  </div>
</div>

      <div style={{
        marginTop: '26px',
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '12px',
        flexWrap: 'wrap'
      }}>
        {myAssignment && !isEditingSubmitted && (
          <button
            type="button"
            onClick={handleStartEditSubmitted}
            style={{
              padding: '15px 28px',
              background: '#f59e0b',
              color: '#fff',
              border: 'none',
              borderRadius: '10px',
              fontSize: '15px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 4px 10px rgba(245,158,11,0.2)'
            }}
          >
            ✏️ EDIT HASIL
          </button>
        )}

        {isEditingSubmitted && (
          <button
            type="button"
            onClick={handleCancelEditSubmitted}
            style={{
              padding: '15px 24px',
              background: '#64748b',
              color: '#fff',
              border: 'none',
              borderRadius: '10px',
              fontSize: '15px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            BATAL EDIT
          </button>
        )}

        <button
          type="button"
          onClick={handleSaveDraft}
          style={{
            padding: '15px 36px',
            background: isEditingSubmitted ? '#2563eb' : '#0d9488',
            color: '#fff',
            border: 'none',
            borderRadius: '10px',
            fontSize: '15px',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: '0 4px 10px rgba(13,148,136,0.2)'
          }}
        >
          {isEditingSubmitted ? '💾 SIMPAN PERUBAHAN' : '💾 SIMPAN HASIL SUARA'}
        </button>
      </div>
    </div>
  </section>
)}
</main>
    </div>
  )
}

export default App