import { useState, useEffect } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export function useAuth() {
  const [token, setToken] = useState(localStorage.getItem('nexus_token') || '')
  const [user, setUser] = useState(null)

  useEffect(() => {
    if (token) {
      fetch(`${API_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.ok ? r.json() : null)
        .then(u => u ? setUser(u) : logout())
        .catch(() => logout())
    }
  }, [token])

  const login = (newToken) => {
    localStorage.setItem('nexus_token', newToken)
    setToken(newToken)
  }

  const logout = () => {
    localStorage.removeItem('nexus_token')
    setToken('')
    setUser(null)
  }

  const authHeaders = () => ({ Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' })

  return { token, user, login, logout, authHeaders, isAuth: !!token }
}
