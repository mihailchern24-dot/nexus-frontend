import { useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import SplashScreen from './components/SplashScreen'
import Navbar from './components/Navbar'
import Login from './components/Login'
import Register from './components/Register'
import Verify from './components/Verify'
import Devices from './components/Devices'
import StreamViewer from './components/StreamViewer'

export default function App() {
  const [splash, setSplash] = useState(true)
  const { token, user, login, logout, authHeaders, isAuth } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-nexus-950 transition-colors">
      {splash && <SplashScreen onDone={() => setSplash(false)} />}
      <Navbar user={user} onLogout={logout} />
      <Routes>
        <Route path="/login" element={!isAuth ? <Login onLogin={login} /> : <Navigate to="/devices" />} />
        <Route path="/register" element={!isAuth ? <Register /> : <Navigate to="/devices" />} />
        <Route path="/verify" element={!isAuth ? <Verify /> : <Navigate to="/devices" />} />
        <Route path="/devices" element={isAuth ? <Devices authHeaders={authHeaders} user={user} /> : <Navigate to="/login" />} />
        <Route path="/stream/:peerId" element={isAuth ? <StreamViewer /> : <Navigate to="/login" />} />
        <Route path="*" element={<Navigate to={isAuth ? "/devices" : "/login"} />} />
      </Routes>
    </div>
  )
}
