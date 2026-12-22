import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { site } from '../data/site'

interface Node {
  id: string
  label: string
  detail: string
  x: number
  y: number
}

const initial: Node[] = [
  { id: 'design', label: 'DESIGN', detail: 'Branding, posters, UI', x: 14, y: 16 },
  { id: 'motion', label: 'MOTION', detail: 'After Effects, video', x: 58, y: 10 },
  { id: 'technology', label: 'TECHNOLOGY', detail: 'Maya, Substance, Unreal', x: 36, y: 44 },
  { id: '3d', label: '3D', detail: 'Characters, jewelry, worlds', x: 72, y: 50 },
  { id: 'games', label: 'GAME DEV', detail: 'Game-ready assets, maps', x: 12, y: 74 },
  { id: 'visual', label: 'EXPERIMENT', detail: 'Rendering, composition', x: 54, y: 78 },
]

export default function IdentityField() {
  const [nodes, setNodes] = useState<Node[]>(initial)
  const hostRef = useRef<HTMLDivElement | null>(null)
  const dragRef = useRef<{ id: string; offsetX: number; offsetY: number } | null>(null)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const move = useCallback((event: PointerEvent) => {
    const drag = dragRef.current
    const host = hostRef.current
    if (!drag || !host) return
    const rect = host.getBoundingClientRect()
    const x = Math.min(84, Math.max(0, ((event.clientX - rect.left - drag.offsetX) / rect.width) * 100))
    const y = Math.min(84, Math.max(0, ((event.clientY - rect.top - drag.offsetY) / rect.height) * 100))
    setNodes((prev) => prev.map((n) => (n.id === drag.id ? { ...n, x, y } : n)))
  }, [])

  const up = useCallback(() => { dragRef.current = null }, [])

  useEffect(() => {
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [move, up])

  const links = useMemo(() => {
    const out: { a: Node; b: Node; d: number }[] = []
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        out.push({ a: nodes[i], b: nodes[j], d: Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y) })
      }
    }
    return out.filter((l) => l.d < 52).sort((a, b) => a.d - b.d).slice(0, 8)
  }, [nodes])

  const density = Math.round(links.reduce((sum, l) => sum + (52 - l.d), 0))

  return (
    <div className="identity-field">
      <div className="identity-field__bar">
        <span className="label">Multidisciplinary identity / drag the nodes</span>
        <div className="identity-field__tools">
          <span className="label">COHESION {String(density).padStart(3, '0')}</span>
          <button type="button" className="cortex__btn cortex__btn--icon" onClick={() => setNodes(initial)} aria-label="Reset composition" data-cursor="RESET"><RotateCcw size={13} /></button>
        </div>
      </div>
      <div ref={hostRef} className="identity-field__stage" data-cursor="DRAG">
        <svg className="identity-field__links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {links.map((l, i) => (
            <line key={i} x1={l.a.x + 7} y1={l.a.y + 5} x2={l.b.x + 7} y2={l.b.y + 5} strokeWidth={0.18} opacity={0.25 + (52 - l.d) / 100} />
          ))}
        </svg>
        {nodes.map((node) => (
          <button
            key={node.id}
            type="button"
            className="identity-field__node"
            style={{ left: `${node.x}%`, top: `${node.y}%`, transition: reduced ? 'none' : undefined }}
            data-cursor="MOVE"
            onPointerDown={(event) => {
              const rect = hostRef.current?.getBoundingClientRect()
              if (!rect) return
              event.currentTarget.setPointerCapture(event.pointerId)
              dragRef.current = {
                id: node.id,
                offsetX: event.clientX - (rect.left + (node.x / 100) * rect.width),
                offsetY: event.clientY - (rect.top + (node.y / 100) * rect.height),
              }
            }}
          >
            <span className="identity-field__label">{node.label}</span>
            <span className="identity-field__detail">{node.detail}</span>
          </button>
        ))}
      </div>
      <p className="identity-field__note">
        {site.about.role} — {site.skills.technical.slice(0, 4).join(' · ')} and more.
      </p>
    </div>
  )
}
