import { useState } from 'react'
import { supabase } from './supabase'
import {
  Vote,
  LockKeyhole,
  UserRound,
  Eye,
  EyeOff
} from 'lucide-react'

function Login({ onLogin, onBack }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { data, error: loginError } =
        await supabase.functions.invoke('login-with-username', {
          body: {
            username: username.trim().toLowerCase(),
            password
          }
        })

      if (loginError) throw loginError

      if (!data?.access_token || !data?.refresh_token) {
        throw new Error(
          data?.error || 'Login gagal. Periksa username dan password.'
        )
      }

      const { error: sessionError } =
        await supabase.auth.setSession({
          access_token: data.access_token,
          refresh_token: data.refresh_token
        })

      if (sessionError) throw sessionError

      const { data: userData, error: userError } =
        await supabase.auth.getUser()

      if (userError) throw userError

      if (!userData.user || !['admin', 'witness', 'admin_tim_1', 'admin_tim_2', 'admin_tim_3'].includes(data.role)) {
        await supabase.auth.signOut()
        throw new Error('Akun ini belum memiliki hak akses aplikasi.')
      }

      onLogin(userData.user, data.role)

    } catch (err) {
      console.error('Login gagal:', err)
      setError(
        err.message || 'Login gagal. Silakan coba kembali.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <style>{`
        .login-page{min-height:100vh;width:100%;display:flex;align-items:center;justify-content:center;padding:28px 18px;background:radial-gradient(ellipse at 18% 12%,rgba(38,91,160,.24),transparent 36%),radial-gradient(ellipse at 84% 88%,rgba(199,158,76,.15),transparent 34%),linear-gradient(135deg,#071426 0%,#102944 52%,#071321 100%);font-family:inherit}
        .login-card{width:min(440px,100%);padding:38px 34px 27px;border:1px solid rgba(221,190,125,.42);border-radius:25px;background:linear-gradient(155deg,rgba(255,255,255,.11),rgba(255,255,255,.055));box-shadow:0 28px 75px rgba(0,0,0,.38),inset 0 1px 0 rgba(255,255,255,.14);color:#f8fafc;backdrop-filter:blur(16px)}
        .login-logo{width:68px;height:68px;margin:0 auto 19px;display:grid;place-items:center;border-radius:21px;color:#f2d38a;background:linear-gradient(145deg,rgba(255,255,255,.17),rgba(255,255,255,.04));border:1px solid rgba(230,197,128,.55);box-shadow:0 12px 30px rgba(0,0,0,.22)}
        .login-eyebrow{display:block;text-align:center;color:#e5c77f;font-size:9px;font-weight:900;letter-spacing:2.8px}
        .login-card h1{margin:10px 0 4px;text-align:center;color:#fff;font-size:34px;font-weight:950;letter-spacing:2px;text-shadow:0 4px 18px rgba(112,166,226,.22)}
        .login-description{text-align:center;margin:0 0 29px;color:#b8c8da;font-size:11px;font-weight:800;letter-spacing:2px}
        .login-card form>label{display:block;margin:17px 0 8px;color:#dbe6f2;font-size:11px;font-weight:800;letter-spacing:.5px}
        .login-input{display:flex;align-items:center;gap:11px;min-height:49px;padding:0 14px;border:1px solid rgba(207,220,237,.22);border-radius:12px;background:transparent;color:#d8bd7e}
        .login-input:focus-within{border-color:rgba(207,220,237,.22);box-shadow:none}
        .login-input input{width:100%;min-width:0;border:0;outline:0;background:transparent !important;color:#fff;font:inherit;font-size:13px}
        .login-input input::placeholder{color:#C4D2E2;opacity:1}
        /* Paksa kolom tetap transparan, termasuk saat Chrome melakukan autofill */
        .login-input input,
        .login-input input:focus{
          color:#FFFFFF !important;
          -webkit-text-fill-color:#FFFFFF !important;
          caret-color:#F2D38A !important;
          background:transparent !important;
          background-color:transparent !important;
          background-image:none !important;
          box-shadow:none !important;
          -webkit-box-shadow:none !important;
          color-scheme:dark;
        }
        /* Chrome dapat memaksa latar autofill. Tutup warna putih bawaan
           dengan warna navy yang menyatu dengan panel login. */
        .login-input input:-webkit-autofill,
        .login-input input:-webkit-autofill:hover,
        .login-input input:-webkit-autofill:focus,
        .login-input input:-webkit-autofill:active{
          color:#FFFFFF !important;
          -webkit-text-fill-color:#FFFFFF !important;
          caret-color:#F2D38A !important;
          background-color:#102944 !important;
          background-image:none !important;
          box-shadow:0 0 0 1000px #102944 inset !important;
          -webkit-box-shadow:0 0 0 1000px #102944 inset !important;
          transition:background-color 99999s ease-out 0s;
          color-scheme:dark;
        }
        .password-toggle{display:grid;place-items:center;border:0;background:transparent;color:#c8d4e2;cursor:pointer;padding:5px}
        .login-submit{width:100%;min-height:49px;margin-top:23px;border:1px solid #e0c17d;border-radius:12px;background:linear-gradient(135deg,#b98b3e,#e3c77f 52%,#a97930);color:#14243a;font-size:11px;font-weight:950;letter-spacing:1px;cursor:pointer;box-shadow:0 9px 22px rgba(0,0,0,.2);transition:transform .18s ease,filter .18s ease}
        .login-submit:hover{transform:translateY(-2px);filter:brightness(1.06)}
        .login-submit:disabled{opacity:.65;cursor:wait;transform:none}
        .login-error{margin-top:14px;padding:11px 12px;border:1px solid rgba(248,113,113,.4);border-radius:10px;background:rgba(127,29,29,.2);color:#fecaca;font-size:11px;line-height:1.5}
        .login-back{width:100%;margin-top:13px;padding:12px;border:1px solid rgba(219,230,242,.2);border-radius:11px;background:rgba(255,255,255,.055);color:#d8e3ef;font-size:10px;font-weight:850;letter-spacing:.4px;cursor:pointer}
        .login-back:hover{background:rgba(255,255,255,.11);border-color:rgba(216,189,126,.5)}
        .login-footer{margin-top:25px;padding-top:19px;border-top:1px solid rgba(255,255,255,.1);text-align:center;color:#aab9ca;font-size:9px;font-weight:800;letter-spacing:1.2px;line-height:1.8}
        .login-footer .created-by{color:#d8bd7e;font-size:9px;letter-spacing:2px}
        @media(max-width:480px){.login-card{padding:31px 23px 23px;border-radius:20px}}
      `}</style>
      <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <Vote size={34} />
        </div>

        <span className="login-eyebrow">
          SISTEM INFORMASI PILKADES
        </span>

        <h1>REAL COUNT</h1>
        <p className="login-description">
          PILKADES DESA PELANGAN
        </p>

        <form onSubmit={handleLogin}>
          <label htmlFor="login-username">Username</label>

          <div className="login-input">
            <UserRound size={18} />
            <input
              id="login-username"
              type="text"
              placeholder="Masukkan username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="off"
              required
            />
          </div>

          <label htmlFor="login-password">Password</label>

          <div className="login-input">
            <LockKeyhole size={18} />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Masukkan password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword
                  ? 'Sembunyikan password'
                  : 'Lihat password'
              }
            >
              {showPassword
                ? <EyeOff size={18} />
                : <Eye size={18} />}
            </button>
          </div>

          {error && (
            <div className="login-error">{error}</div>
          )}

          <button
            className="login-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Memeriksa akun...' : 'Masuk ke Sistem'}
          </button>
        </form>

        <button
          type="button"
          className="login-back"
          onClick={onBack}
        >
          Kembali ke Dashboard Publik
        </button>

        <div className="login-footer">
          REAL COUNT PILKADES PELANGAN
          <div className="created-by">
            CREATED BY AFANDI
          </div>
        </div>
      </div>
      </div>
    </>
  )
}

export default Login