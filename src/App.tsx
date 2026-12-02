import { useCallback, useEffect, useRef, useState } from 'react'
import Scene, { type Mode } from './components/Scene'
import { Menu, Hud } from './components/UI'

export default function App() {
  const [mode, setMode] = useState<Mode>('menu')
  const [fps, setFps] = useState(0)
  const frames = useRef(0)
  const last = useRef(performance.now())

  useEffect(() => {
    let raf = 0
    const tick = () => {
      frames.current++
      const now = performance.now()
      if (now - last.current >= 500) {
        setFps(Math.round((frames.current * 1000) / (now - last.current)))
        frames.current = 0; last.current = now
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    const plc = () => {
      if (document.pointerLockElement === null && mode === 'fps') setMode('menu')
    }
    document.addEventListener('pointerlockchange', plc)
    return () => document.removeEventListener('pointerlockchange', plc)
  }, [mode])

  const onFps = useCallback(() => setMode('fps'), [])
  const onAerial = useCallback(() => setMode('aerial'), [])

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Scene mode={mode} onEnterFps={onFps} />
      <Menu mode={mode} onAerial={onAerial} onFps={onFps} />
      <Hud mode={mode} fps={fps} />
      {mode === 'aerial' && (
        <button
          onClick={() => setMode('menu')}
          style={{
            position: 'fixed', right: 16, bottom: 16, zIndex: 20, padding: '9px 16px',
            borderRadius: 8, border: '1px solid rgba(240,201,74,.5)', background: 'rgba(16,20,26,.85)',
            color: '#f0c94a', fontWeight: 700, fontSize: 12.5, cursor: 'pointer',
          }}
        >
          MENU
        </button>
      )}
    </div>
  )
}
