import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

export default function SplashScreen({ onDone }) {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const t1 = setTimeout(() => setVisible(false), 1800)
    const t2 = setTimeout(onDone, 2400)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [onDone])

  return (
    <div className={`fixed inset-0 z-[9999] bg-nexus-950 flex flex-col items-center justify-center transition-opacity duration-700 ${visible ? 'opacity-100' : 'opacity-0'}`}>
      <svg width="80" height="80" viewBox="0 0 100 100" className="mb-6">
        <defs><linearGradient id="sg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#38bdf8"/><stop offset="100%" stopColor="#818cf8"/></linearGradient></defs>
        <circle cx="50" cy="50" r="10" fill="url(#sg)"/>
        <line x1="50" y1="50" x2="22" y2="22" stroke="url(#sg)" strokeWidth="5" strokeLinecap="round"/>
        <line x1="50" y1="50" x2="78" y2="22" stroke="url(#sg)" strokeWidth="5" strokeLinecap="round"/>
        <line x1="50" y1="50" x2="22" y2="78" stroke="url(#sg)" strokeWidth="5" strokeLinecap="round"/>
        <line x1="50" y1="50" x2="78" y2="78" stroke="url(#sg)" strokeWidth="5" strokeLinecap="round"/>
        <circle cx="22" cy="22" r="6" fill="#0f172a" stroke="url(#sg)" strokeWidth="3"/>
        <circle cx="78" cy="22" r="6" fill="#0f172a" stroke="url(#sg)" strokeWidth="3"/>
        <circle cx="22" cy="78" r="6" fill="#0f172a" stroke="url(#sg)" strokeWidth="3"/>
        <circle cx="78" cy="78" r="6" fill="#0f172a" stroke="url(#sg)" strokeWidth="3"/>
      </svg>
      <h1 className="text-2xl font-extrabold tracking-widest bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent">NEXUS REMOTE</h1>
      <p className="mt-2 text-xs text-gray-500 tracking-[0.2em] uppercase">{t('appName')}</p>
    </div>
  )
}
