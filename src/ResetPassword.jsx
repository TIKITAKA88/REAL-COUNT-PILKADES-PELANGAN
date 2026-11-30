import { useState } from 'react'
import { supabase } from './supabase'

export default function ResetPassword({ onComplete }) {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')

    if (password.length < 8) {
      setMessage('Password minimal 8 karakter.')
      return
    }

    if (password !== confirmPassword) {
      setMessage('Konfirmasi password tidak sama.')
      return
    }

    setLoading(true)

    const { error } = await supabase.auth.updateUser({
      password
    })

    setLoading(false)

    if (error) {
      setMessage('Gagal mengubah password: ' + error.message)
      return
    }

    setSuccess(true)
    setMessage('Password berhasil diperbarui. Silakan masuk kembali.')

  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#f4f7fb',
      padding: 20,
      fontFamily: 'Arial, sans-serif'
    }}>
      <form onSubmit={handleSubmit} style={{
        width: '100%',
        maxWidth: 420,
        background: '#fff',
        padding: 32,
        borderRadius: 16,
        boxShadow: '0 8px 30px rgba(0,0,0,0.08)'
      }}>
        <h2 style={{ color: '#1e293b', marginBottom: 8 }}>
          Buat Password Baru
        </h2>

        <p style={{ color: '#64748b', marginBottom: 24 }}>
          REAL COUNT PILKADES PELANGAN
        </p>

        {!success && (
          <>
            <label>Password Baru</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              required
              minLength={8}
              autoComplete="new-password"
              style={inputStyle}
            />

            <label>Konfirmasi Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Ulangi password baru"
              required
              autoComplete="new-password"
              style={inputStyle}
            />
          </>
        )}

        {message && (
          <p style={{
            color: success ? '#15803d' : '#dc2626',
            margin: '16px 0'
          }}>
            {message}
          </p>
        )}

        {!success ? (
          <button type="submit" disabled={loading} style={buttonStyle}>
            {loading ? 'Menyimpan...' : 'Simpan Password Baru'}
          </button>
        ) : (
          <button type="button" onClick={onComplete} style={buttonStyle}>
            Kembali ke Login
          </button>
        )}
      </form>
    </div>
  )
}

const inputStyle = {
  display: 'block',
  width: '100%',
  boxSizing: 'border-box',
  padding: 12,
  margin: '8px 0 20px',
  border: '1px solid #cbd5e1',
  borderRadius: 8,
  fontSize: 15
}

const buttonStyle = {
  width: '100%',
  padding: 14,
  background: '#2563eb',
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  fontSize: 15,
  fontWeight: 'bold',
  cursor: 'pointer'
}