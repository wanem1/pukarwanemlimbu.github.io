import { useEffect, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'

type Mode = 'WEAVE' | 'ORBIT' | 'TYPE'

export default function ProceduralLoom() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [mode, setMode] = useState<Mode>('WEAVE')
  const [seed, setSeed] = useState(1)
  const mouseRef = useRef({ x: 0.5, y: 0.5, active: false })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let t = 0
    let w = 0
    let h = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = rect.width
      h = rect.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw()
    }

    const draw = () => {
      const dark = document.documentElement.dataset.theme === 'dark'
      const bg = dark ? '#151412' : '#e8e3d7'
      const ink = dark ? '#e8e3d7' : '#151412'
      const signal = dark ? '#ff4d2e' : '#d9381c'
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)
      const mx = mouseRef.current.x * w
      const my = mouseRef.current.y * h
      const influence = mouseRef.current.active ? 1 : 0

      if (mode === 'WEAVE') {
        const step = 24
        ctx.lineWidth = 1
        for (let x = step; x < w; x += step) {
          const d = Math.hypot(x - mx, (h / 2) - my) / Math.max(w, h)
          ctx.strokeStyle = d < 0.22 ? signal : ink
          ctx.globalAlpha = d < 0.22 ? 0.9 : 0.28
          ctx.beginPath()
          for (let y = 0; y <= h; y += 12) {
            const bend = Math.sin(y * 0.014 + x * 0.009 + seed + t) * (10 + influence * 42 * Math.exp(-d * 8))
            if (y === 0) ctx.moveTo(x + bend, y)
            else ctx.lineTo(x + bend, y)
          }
          ctx.stroke()
        }
        for (let y = step; y < h; y += step * 2) {
          ctx.strokeStyle = ink
          ctx.globalAlpha = 0.12
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke()
        }
      } else if (mode === 'ORBIT') {
        const cx = mouseRef.current.active ? mx : w / 2
        const cy = mouseRef.current.active ? my : h / 2
        const rings = 14
        for (let i = 1; i <= rings; i++) {
          const r = (i / rings) * Math.min(w, h) * 0.52
          const count = 12 + i * 3
          ctx.strokeStyle = i % 4 === 0 ? signal : ink
          ctx.globalAlpha = i % 4 === 0 ? 0.7 : 0.22
          ctx.lineWidth = i % 4 === 0 ? 1.5 : 1
          ctx.beginPath()
          for (let a = 0; a <= count; a++) {
            const angle = (a / count) * Math.PI * 2 + t * (i % 2 ? 0.15 : -0.12) + seed
            const rr = r + Math.sin(angle * 6 + i + t) * (4 + influence * 14)
            const px = cx + Math.cos(angle) * rr
            const py = cy + Math.sin(angle) * rr
            if (a === 0) ctx.moveTo(px, py)
            else ctx.lineTo(px, py)
          }
          ctx.stroke()
        }
        ctx.globalAlpha = 1
        ctx.strokeStyle = signal
        ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.stroke()
      } else {
        const glyphs = 'AELPMRTSW01379/#'
        const cols = Math.max(8, Math.floor(w / 46))
        const rows = Math.max(6, Math.floor(h / 52))
        ctx.font = '700 40px "Space Grotesk Variable", sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = (c + 0.5) * (w / cols)
            const y = (r + 0.5) * (h / rows)
            const d = Math.hypot(x - mx, y - my)
            const near = influence > 0 && d < 180
            const idx = Math.abs(Math.floor(Math.sin(c * 12.9 + r * 78.2 + seed + Math.floor(near ? t * 2 : 0)) * 1000)) % glyphs.length
            ctx.fillStyle = near ? signal : ink
            ctx.globalAlpha = near ? 0.95 : 0.24
            ctx.fillText(glyphs[idx], x, y)
          }
        }
      }
      ctx.globalAlpha = 1
    }

    const loop = () => {
      t += 0.012
      draw()
      raf = requestAnimationFrame(loop)
    }
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouseRef.current = { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height, active: true }
    }
    const onLeave = () => { mouseRef.current.active = false }
    const onTheme = () => draw()

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    canvas.addEventListener('pointermove', onMove, { passive: true })
    canvas.addEventListener('pointerleave', onLeave)
    document.addEventListener('themechange', onTheme)
    new MutationObserver(onTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    resize()
    if (!reduce) raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('themechange', onTheme)
    }
  }, [mode, seed])

  return (
    <div className="signal-lab procedural-loom">
      <div className="signal-lab__head">
        <div>
          <span className="label">Experiment / Procedural composition</span>
          <h3>Generative loom</h3>
        </div>
        <div className="signal-lab__modes" role="group" aria-label="Procedural mode">
          {(['WEAVE', 'ORBIT', 'TYPE'] as Mode[]).map((m) => (
            <button key={m} type="button" className={mode === m ? 'is-active' : ''} onClick={() => setMode(m)} data-cursor="SET">{m}</button>
          ))}
          <button type="button" onClick={() => setSeed((s) => s + 1)} data-cursor="RESEED" aria-label="New seed"><RotateCcw size={13} /></button>
        </div>
      </div>
      <canvas ref={canvasRef} className="procedural-loom__canvas" data-cursor="DRAW" aria-label="Interactive procedural canvas" />
      <div className="signal-lab__foot">
        <span className="label">Move pointer to influence the field / Seed {String(seed).padStart(3, '0')}</span>
      </div>
    </div>
  )
}
