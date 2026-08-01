import { useTranslation } from 'react-i18next'
import ThemeToggle from './ThemeToggle'

export default function Navbar({ user, onLogout }) {
  const { t, i18n } = useTranslation()

  const toggleLang = () => {
    const next = i18n.language === 'ru' ? 'en' : 'ru'
    i18n.changeLanguage(next)
    localStorage.setItem('lang', next)
  }

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 dark:bg-nexus-950/70 border-b border-gray-200 dark:border-nexus-800">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <svg width="28" height="28" viewBox="0 0 100 100">
            <defs><linearGradient id="ng" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#38bdf8"/><stop offset="100%" stopColor="#818cf8"/></linearGradient></defs>
            <circle cx="50" cy="50" r="10" fill="url(#ng)"/>
            <line x1="50" y1="50" x2="22" y2="22" stroke="url(#ng)" strokeWidth="5" strokeLinecap="round"/>
            <line x1="50" y1="50" x2="78" y2="22" stroke="url(#ng)" strokeWidth="5" strokeLinecap="round"/>
            <line x1="50" y1="50" x2="22" y2="78" stroke="url(#ng)" strokeWidth="5" strokeLinecap="round"/>
            <line x1="50" y1="50" x2="78" y2="78" stroke="url(#ng)" strokeWidth="5" strokeLinecap="round"/>
          </svg>
          <span className="font-bold text-lg tracking-wide">NEXUS</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={toggleLang} className="text-xs font-semibold px-2 py-1 rounded-lg bg-gray-100 dark:bg-nexus-800 hover:bg-gray-200 dark:hover:bg-nexus-700 transition-colors">
            {i18n.language === 'ru' ? 'EN' : 'RU'}
          </button>
          <ThemeToggle />
          {user && (
            <button onClick={onLogout} className="nexus-btn-secondary text-xs">
              {t('logout')}
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}
