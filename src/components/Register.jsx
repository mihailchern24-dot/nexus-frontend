import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, Link } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Register() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password !== confirm) { setError(t('passwordMismatch')); return }
    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Registration failed')
      navigate('/verify', { state: { email } })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="nexus-card w-full max-w-md">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold">{t('createAccount')}</h2>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t('email')}</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="nexus-input" required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('password')}</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="nexus-input" required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('confirmPassword')}</label>
            <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} className="nexus-input" required />
          </div>
          {error && <p className="text-red-500 text-sm bg-red-500/10 p-3 rounded-lg">{error}</p>}
          <button type="submit" disabled={loading} className="nexus-btn-primary w-full">
            {loading ? '...' : t('register')}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-6">
          {t('alreadyHaveAccount')} <Link to="/login" className="text-sky-500 hover:underline">{t('login')}</Link>
        </p>
      </div>
    </div>
  )
}
