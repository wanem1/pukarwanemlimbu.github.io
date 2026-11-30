import { useEffect, useRef } from 'react'

export default function BlueprintCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let phase = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      canvas.width = Math.max(1, Math.round(rect.width * dpr))
      canvas.height = Math.max(1, Math.round(rect.height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      phase += reduced ? 0 : 0.006
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#0a0e14'
      ctx.fillRect(0, 0, w, h)

      ctx.strokeStyle = 'rgba(120,160,200,0.10)'
      ctx.lineWidth = 1
      for (let x = 0; x < w; x += 16) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
        ctx.stroke()
      }
      for (let y = 0; y < h; y += 16) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }

      const cx = w / 2
      const cy = h / 2
      const scale = Math.min(w, h) * 0.3
      const rotate = 0.6 + phase
      const points: { x: number; y: number }[] = []
      for (let i = 0; i <= 200; i++) {
        const u = (i / 200) * Math.PI * 2
        const r = 0.62 + 0.2 * Math.cos(3 * u)
        const x = r * Math.cos(2 * u)
        const y = r * Math.sin(2 * u)
        const z = 0.22 * Math.sin(3 * u)
        const x1 = x * Math.cos(rotate) + z * Math.sin(rotate)
        const z1 = -x * Math.sin(rotate) + z * Math.cos(rotate)
        const y1 = y * Math.cos(rotate * 0.6) - z1 * Math.sin(rotate * 0.6)
        const z2 = y * Math.sin(rotate * 0.6) + z1 * Math.cos(rotate * 0.6)
        const perspective = 1.9 / (1.9 - z2)
        points.push({ x: cx + x1 * scale * perspective, y: cy + y1 * scale * perspective })
      }

      ctx.strokeStyle = 'rgba(232,240,255,0.9)'
      ctx.lineWidth = 1
      ctx.beginPath()
      points.forEach((point, index) => (index === 0 ? ctx.moveTo(point.x, point.y) : ctx.lineTo(point.x, point.y)))
      ctx.stroke()

      ctx.strokeStyle = 'rgba(216,255,62,0.6)'
      ctx.setLineDash([3, 4])
      ctx.beginPath()
      ctx.moveTo(cx - scale * 1.2, cy + scale * 1.05)
      ctx.lineTo(cx + scale * 1.2, cy + scale * 1.05)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = 'rgba(255,176,102,0.8)'
      ctx.font = '9px "IBM Plex Mono", monospace'
      ctx.fillText('Ø 3.40', cx - 16, cy + scale * 1.05 - 5)
      ctx.fillText('A', cx + scale * 0.95, cy - scale * 0.85)

      const scanY = reduced ? h * 0.4 : ((phase * 140) % (h + 40)) - 20
      const gradient = ctx.createLinearGradient(0, scanY - 12, 0, scanY + 12)
      gradient.addColorStop(0, 'rgba(216,255,62,0)')
      gradient.addColorStop(0.5, 'rgba(216,255,62,0.12)')
      gradient.addColorStop(1, 'rgba(216,255,62,0)')
      ctx.fillStyle = gradient
      ctx.fillRect(0, scanY - 12, w, 24)

      if (!reduced) raf = requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    draw()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={canvasRef} className="h-32 w-full" aria-label="Animated blueprint wireframe" role="img" />
}
