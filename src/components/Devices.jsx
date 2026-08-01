import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Devices({ authHeaders, user }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [devices, setDevices] = useState([])
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ name: '', peer_id: '', mac_address: '', notes: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchDevices = async () => {
    try {
      const res = await fetch(`${API_URL}/devices`, { headers: authHeaders() })
      if (!res.ok) throw new Error('Failed')
      setDevices(await res.json())
    } catch { setDevices([]) }
  }

  useEffect(() => { fetchDevices() }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/devices`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(form)
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Error')
      setForm({ name: '', peer_id: '', mac_address: '', notes: '' })
      setShowAdd(false)
      fetchDevices()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm(t('delete') + '?')) return
    await fetch(`${API_URL}/devices/${id}`, { method: 'DELETE', headers: authHeaders() })
    fetchDevices()
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{t('myDevices')}</h1>
          <p className="text-sm text-gray-500">{user?.email}</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="nexus-btn-primary">
          + {t('addDevice')}
        </button>
      </div>

      {showAdd && (
        <div className="nexus-card mb-6">
          <h3 className="font-semibold mb-4">{t('addDevice')}</h3>
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input placeholder={t('deviceName')} value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="nexus-input" required />
            <input placeholder={t('peerId')} value={form.peer_id} onChange={e => setForm({...form, peer_id: e.target.value})} className="nexus-input" required />
            <input placeholder={t('macAddress')} value={form.mac_address} onChange={e => setForm({...form, mac_address: e.target.value})} className="nexus-input" />
            <input placeholder={t('notes')} value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="nexus-input" />
            <div className="md:col-span-2 flex gap-3">
              <button type="submit" disabled={loading} className="nexus-btn-primary">{loading ? '...' : t('submit')}</button>
              <button type="button" onClick={() => setShowAdd(false)} className="nexus-btn-secondary">{t('back')}</button>
            </div>
            {error && <p className="md:col-span-2 text-red-500 text-sm">{error}</p>}
          </form>
        </div>
      )}

      {devices.length === 0 ? (
        <div className="nexus-card text-center py-12 text-gray-500">
          <p>{t('noDevices')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {devices.map(d => (
            <div key={d.id} className="nexus-card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${d.is_online ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
                  <div>
                    <h3 className="font-semibold">{d.name}</h3>
                    <p className="text-xs text-gray-500 font-mono">{d.peer_id}</p>
                  </div>
                </div>
                <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${d.is_online ? 'bg-green-500/10 text-green-600 dark:text-green-400' : 'bg-gray-100 dark:bg-nexus-800 text-gray-500'}`}>
                  {d.is_online ? t('online') : t('offline')}
                </span>
              </div>
              {d.mac_address && <p className="text-xs text-gray-500 mt-2 font-mono">MAC: {d.mac_address}</p>}
              {d.notes && <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{d.notes}</p>}
              <div className="flex gap-2 mt-4">
                <button onClick={() => navigate(`/stream/${d.peer_id}`)} className="nexus-btn-primary text-xs flex-1">
                  ▶ {t('stream')}
                </button>
                <button onClick={() => handleDelete(d.id)} className="nexus-btn-secondary text-xs">
                  {t('delete')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
