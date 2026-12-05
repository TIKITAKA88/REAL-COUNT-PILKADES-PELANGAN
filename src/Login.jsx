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
              autoComplete="username"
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
  )
}

export default Login