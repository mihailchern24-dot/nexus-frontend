import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useLocation, Link } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Verify() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const email = location.state?.email || ''
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/auth/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Verification failed')
      navigate('/login')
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
          <h2 className="text-2xl font-bold">{t('verifyEmail')}</h2>
          <p className="text-sm text-gray-500 mt-1">{t('checkConsole')}</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t('email')}</label>
            <input type="email" value={email} readOnly className="nexus-input opacity-60" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('verificationCode')}</label>
            <input type="text" value={code} onChange={e => setCode(e.target.value)} maxLength={6} className="nexus-input text-center tracking-[0.5em] font-mono text-lg" required />
          </div>
          {error && <p className="text-red-500 text-sm bg-red-500/10 p-3 rounded-lg">{error}</p>}
          <button type="submit" disabled={loading} className="nexus-btn-primary w-full">
            {loading ? '...' : t('verify')}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-6">
          <Link to="/login" className="text-sky-500 hover:underline">{t('back')}</Link>
        </p>
      </div>
    </div>
  )
}
