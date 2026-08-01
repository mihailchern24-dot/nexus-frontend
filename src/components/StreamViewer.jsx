import { useState, useEffect, useRef, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams, useNavigate } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function StreamViewer() {
  const { peerId } = useParams()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const canvasRef = useRef(null)
  const containerRef = useRef(null)
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState('')
  const [agentOnline, setAgentOnline] = useState(false)
  const wsRef = useRef(null)
  const imgRef = useRef(new Image())
  const scaleRef = useRef({ x: 1, y: 1 })

  useEffect(() => {
    const wsUrl = API_URL.replace('https://', 'wss://').replace('http://', 'ws://')
    const ws = new WebSocket(`${wsUrl}/ws/view/${peerId}`)
    wsRef.current = ws
    ws.binaryType = 'blob'

    ws.onopen = () => {
      setConnected(true)
      setError('')
      console.log('[WS] Viewer connected')
    }
    ws.onclose = () => {
      setConnected(false)
      console.log('[WS] Viewer disconnected')
    }
    ws.onerror = () => setError('Connection error')
    ws.onmessage = (event) => {
      if (event.data instanceof Blob) {
        setAgentOnline(true)
        const reader = new FileReader()
        reader.onload = () => {
          imgRef.current.onload = () => {
            const canvas = canvasRef.current
            if (!canvas) return
            const ctx = canvas.getContext('2d')
            canvas.width = imgRef.current.width
            canvas.height = imgRef.current.height
            ctx.drawImage(imgRef.current, 0, 0)
          }
          imgRef.current.src = reader.result
        }
        reader.readAsDataURL(event.data)
      }
    }

    return () => ws.close()
  }, [peerId])

  const updateScale = useCallback(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return
    const rect = container.getBoundingClientRect()
    scaleRef.current = {
      x: canvas.width / rect.width,
      y: canvas.height / rect.height
    }
  }, [])

  useEffect(() => {
    window.addEventListener('resize', updateScale)
    return () => window.removeEventListener('resize', updateScale)
  }, [updateScale])

  const sendCmd = (cmd) => {
    if (wsRef.current && wsRef.current.readyState === 1) {
      wsRef.current.send(JSON.stringify(cmd))
    }
  }

  const handleMouseMove = (e) => {
    const rect = containerRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) * scaleRef.current.x
    const y = (e.clientY - rect.top) * scaleRef.current.y
    sendCmd({ type: 'mouse_move', x: Math.round(x), y: Math.round(y) })
  }

  const handleMouseDown = (e) => {
    e.preventDefault()
    sendCmd({ type: 'mouse_down', button: e.button })
  }

  const handleMouseUp = (e) => {
    e.preventDefault()
    sendCmd({ type: 'mouse_up', button: e.button })
  }

  const handleClick = (e) => {
    e.preventDefault()
    sendCmd({ type: 'mouse_click', button: e.button })
  }

  const handleWheel = (e) => {
    e.preventDefault()
    sendCmd({ type: 'scroll', dx: e.deltaX, dy: e.deltaY })
  }

  const handleContextMenu = (e) => e.preventDefault()

  const handleKeyDown = (e) => {
    if (['input', 'textarea'].includes(e.target.tagName.toLowerCase())) return
    e.preventDefault()
    sendCmd({ type: 'key_down', key: e.key, code: e.code })
  }

  const handleKeyUp = (e) => {
    if (['input', 'textarea'].includes(e.target.tagName.toLowerCase())) return
    e.preventDefault()
    sendCmd({ type: 'key_up', key: e.key, code: e.code })
  }

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/devices')} className="nexus-btn-secondary text-xs">
            ← {t('back')}
          </button>
          <h1 className="text-xl font-bold">{t('streaming')}</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${connected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
          <span className="text-xs text-gray-500">{connected ? t('connected') : t('disconnected')}</span>
          {agentOnline && <span className="text-xs text-sky-500 font-semibold ml-2">AGENT LIVE</span>}
        </div>
      </div>

      {error && <p className="text-red-500 text-sm mb-4 bg-red-500/10 p-3 rounded-xl">{error}</p>}

      <div
        ref={containerRef}
        className="relative rounded-2xl overflow-hidden border border-gray-200 dark:border-nexus-700 bg-black cursor-none"
        style={{ aspectRatio: '16/9' }}
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onClick={handleClick}
        onWheel={handleWheel}
        onContextMenu={handleContextMenu}
        tabIndex={0}
      >
        <canvas ref={canvasRef} className="w-full h-full object-contain" />
        {!agentOnline && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80">
            <div className="text-center">
              <div className="w-10 h-10 border-2 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-gray-400 text-sm">{t('waitingAgent')}</p>
              <p className="text-gray-600 text-xs mt-1">Peer: {peerId}</p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <div className="text-xs text-gray-500 bg-gray-100 dark:bg-nexus-800 px-3 py-1.5 rounded-lg">
          🖱 Mouse: click + move
        </div>
        <div className="text-xs text-gray-500 bg-gray-100 dark:bg-nexus-800 px-3 py-1.5 rounded-lg">
          ⌨ Keyboard: type
        </div>
        <div className="text-xs text-gray-500 bg-gray-100 dark:bg-nexus-800 px-3 py-1.5 rounded-lg">
          🖱 Right-click: context menu
        </div>
        <div className="text-xs text-gray-500 bg-gray-100 dark:bg-nexus-800 px-3 py-1.5 rounded-lg">
          🔄 Scroll: wheel
        </div>
      </div>
    </div>
  )
}
