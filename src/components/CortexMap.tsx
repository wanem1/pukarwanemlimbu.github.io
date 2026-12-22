import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Grid2X2, List, Minus, Plus, RotateCcw, X } from 'lucide-react'
import { site, type Project } from '../data/site'
import { caseStudyUrl } from '../data/projectSlugs'

const FIELD_W = 2360
const FIELD_H = 1460

function layoutFor(projects: Project[]) {
  const cols = 5
  const gapX = 420
  const gapY = 340
  const ox = 220
  const oy = 160
  return projects.map((project, i) => {
    const col = i % cols
    const row = Math.floor(i / cols)
    const stagger = row % 2 === 1 ? 120 : 0
    return {
      project,
      i,
      x: ox + col * gapX + stagger,
      y: oy + row * gapY + (col % 2 === 0 ? 0 : 54),
      w: 270,
      h: i % 4 === 0 ? 210 : 178,
    }
  })
}

export default function CortexMap() {
  const nodes = useMemo(() => layoutFor(site.projects), [])
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [focused, setFocused] = useState<number | null>(null)
  const [active, setActive] = useState<number | null>(null)
  const [shot, setShot] = useState(0)
  const [mode, setMode] = useState<'map' | 'index'>('map')
  const [reduced, setReduced] = useState(false)
  const [scope, setScope] = useState({ x: 0, y: 0 })
  const fieldRef = useRef<HTMLDivElement | null>(null)
  const dragRef = useRef<{ sx: number; sy: number; px: number; py: number; moved: boolean } | null>(null)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mobile = window.matchMedia('(max-width: 767px)')
    const sync = () => {
      setReduced(mq.matches)
      if (mobile.matches) setMode('index')
    }
    sync()
    mq.addEventListener('change', sync)
    mobile.addEventListener('change', sync)
    return () => {
      mq.removeEventListener('change', sync)
      mobile.removeEventListener('change', sync)
    }
  }, [])

  useEffect(() => {
    const host = fieldRef.current
    if (!host || mode !== 'map') return
    const z = window.innerWidth >= 1200 ? 0.82 : 1
    setZoom(z)
    setPan({ x: (host.clientWidth - FIELD_W * z) / 2, y: 24 })
  }, [mode])

  useEffect(() => {
    if (active === null) return
    setShot(0)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActive(null)
      if (event.key === 'ArrowRight') setActive((v) => (v === null ? null : (v + 1) % site.projects.length))
      if (event.key === 'ArrowLeft') setActive((v) => (v === null ? null : (v - 1 + site.projects.length) % site.projects.length))
    }
    window.addEventListener('keydown', onKey)
    document.documentElement.classList.add('artefact-open')
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('artefact-open')
    }
  }, [active])

  const indexAt = (clientX: number, clientY: number) => {
    const host = fieldRef.current
    if (!host) return null
    const rect = host.getBoundingClientRect()
    const x = (clientX - rect.left - pan.x) / zoom
    const y = (clientY - rect.top - pan.y) / zoom
    setScope({ x: Math.round(x), y: Math.round(y) })
    let best: number | null = null
    let bestD = 190
    nodes.forEach((n) => {
      const cx = n.x + n.w / 2
      const cy = n.y + n.h / 2
      const d = Math.hypot(cx - x, cy - y)
      if (d < bestD) {
        bestD = d
        best = n.i
      }
    })
    return best
  }

  const onFieldPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button')) return
    dragRef.current = { sx: event.clientX, sy: event.clientY, px: pan.x, py: pan.y, moved: false }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const onFieldPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current) {
      const dx = event.clientX - dragRef.current.sx
      const dy = event.clientY - dragRef.current.sy
      if (Math.hypot(dx, dy) > 3) dragRef.current.moved = true
      setPan({ x: dragRef.current.px + dx, y: dragRef.current.py + dy })
      return
    }
    setFocused(indexAt(event.clientX, event.clientY))
  }

  const onFieldPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const project = active === null ? null : site.projects[active]
  const images = project?.images ?? []
  const current = nodes[focused ?? -1]
  const threads = useMemo(() => {
    const out: { from: [number, number]; to: [number, number]; signal: boolean }[] = []
    nodes.forEach((a, i) => {
      nodes.forEach((b, j) => {
        if (j <= i) return
        const shared = a.project.tags.split(',').map((t) => t.trim()).filter((t) => b.project.tags.includes(t))
        if (shared.length >= 2 || a.project.type === b.project.type && (i + j) % 7 === 0) {
          out.push({
            from: [a.x + a.w / 2, a.y + a.h / 2],
            to: [b.x + b.w / 2, b.y + b.h / 2],
            signal: shared.length >= 2,
          })
        }
      })
    })
    return out
  }, [nodes])

  return (
    <section id="top" className="cortex" aria-label="Digital consciousness — interactive archive">
      <div className="cortex__intro">
        <div className="cortex__intro-top">
          <span className="label">Digital consciousness / Artefact 001</span>
          <span className="label">Pukar Wanem Limbu — {site.role}</span>
        </div>
        <h1 className="cortex__title">
          <span data-hero-line>A LIVING</span>
          <span data-hero-line className="cortex__title-outline">INDEX OF</span>
          <span data-hero-line className="cortex__title-signal">IDEAS</span>
        </h1>
        <div className="cortex__intro-foot">
          <p>
            Not a list of sections. A field of {String(site.projects.length).padStart(2, '0')} artefacts.
            Drag to pan, hover to focus, click to inspect — scroll normally to move down the site.
          </p>
          <div className="cortex__controls">
            <a className="cortex__btn" href="/archive/" data-cursor="ENTER">Enter archive <ArrowRight size={13} /></a>
            <button type="button" className="cortex__btn" onClick={() => setMode(mode === 'map' ? 'index' : 'map')} data-cursor="SWITCH">
              {mode === 'map' ? <List size={13} /> : <Grid2X2 size={13} />}
              <span>{mode === 'map' ? 'Text index' : 'Spatial map'}</span>
            </button>
            {mode === 'map' && (
              <>
                <button type="button" className="cortex__btn cortex__btn--icon" onClick={() => setZoom((z) => Math.min(1.8, z + 0.15))} aria-label="Zoom in"><Plus size={13} /></button>
                <button type="button" className="cortex__btn cortex__btn--icon" onClick={() => setZoom((z) => Math.max(0.62, z - 0.15))} aria-label="Zoom out"><Minus size={13} /></button>
                <button type="button" className="cortex__btn cortex__btn--icon" onClick={() => {
                  const host = fieldRef.current
                  const z = window.innerWidth >= 1200 ? 0.82 : 1
                  setZoom(z)
                  setPan({ x: host ? (host.clientWidth - FIELD_W * z) / 2 : 0, y: 24 })
                }} aria-label="Reset view"><RotateCcw size={13} /></button>
              </>
            )}
          </div>
        </div>
      </div>

      {mode === 'map' ? (
        <div
          ref={fieldRef}
          className="cortex__field"
          onPointerDown={onFieldPointerDown}
          onPointerMove={onFieldPointerMove}
          onPointerUp={onFieldPointerUp}
          onPointerCancel={onFieldPointerUp}
          onPointerLeave={() => { if (!dragRef.current) setFocused(null) }}
          data-cursor="DRAG"
          tabIndex={0}
          role="application"
          aria-label="Interactive spatial archive. Drag to pan, use arrow keys to select an artefact, Enter to open."
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
              event.preventDefault()
              setFocused((v) => (v === null ? 0 : (v + 1) % nodes.length))
            }
            if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
              event.preventDefault()
              setFocused((v) => (v === null ? nodes.length - 1 : (v - 1 + nodes.length) % nodes.length))
            }
            if (event.key === 'Enter' && focused !== null) setActive(focused)
          }}
        >
          <div
            className="cortex__plane"
            style={{
              width: FIELD_W,
              height: FIELD_H,
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
              transition: reduced || dragRef.current ? 'none' : undefined,
            }}
          >
            <svg className="cortex__threads" viewBox={`0 0 ${FIELD_W} ${FIELD_H}`} aria-hidden="true">
              {threads.map((t, i) => (
                <line key={i} x1={t.from[0]} y1={t.from[1]} x2={t.to[0]} y2={t.to[1]} className={t.signal ? 'is-signal' : ''} />
              ))}
              <line x1={0} y1={160} x2={FIELD_W} y2={160} className="cortex__datum" />
              <line x1={0} y1={850} x2={FIELD_W} y2={850} className="cortex__datum" />
            </svg>

            <div className="cortex__origin" style={{ left: 40, top: 60 }}>
              <span className="label">3D PRACTICE</span>
            </div>
            <div className="cortex__origin" style={{ left: 40, top: 900 }}>
              <span className="label">GRAPHIC PRACTICE</span>
            </div>

            {nodes.map((n) => (
              <button
                key={n.i}
                type="button"
                className={`cortex__node ${focused === n.i ? 'is-focused' : ''} ${active === n.i ? 'is-open' : ''}`}
                style={{ left: n.x, top: n.y, width: n.w }}
                onClick={() => setActive(n.i)}
                onFocus={() => setFocused(n.i)}
                data-cursor="OPEN"
                aria-label={`Open artefact ${String(n.i + 1).padStart(2, '0')}: ${n.project.title}`}
              >
                <span className="cortex__node-img">
                  <img src={`/images/${n.project.images[0]}`} alt="" loading="lazy" draggable={false} />
                </span>
                <span className="cortex__node-meta">
                  <span className="cortex__node-index">{String(n.i + 1).padStart(2, '0')}</span>
                  <span className="cortex__node-title">{n.project.title}</span>
                  <span className="cortex__node-type">{n.project.type}</span>
                </span>
              </button>
            ))}
          </div>

          <div className="cortex__scope" aria-hidden="true">
            <span data-cursor-label>
              {current ? `${String(current.i + 1).padStart(2, '0')} / ${current.project.title}` : `X ${String(scope.x).padStart(4, '0')} / Y ${String(scope.y).padStart(4, '0')}`}
            </span>
          </div>
        </div>
      ) : (
        <div className="cortex__index">
          {site.projects.map((p, i) => (
            <button key={p.title} type="button" className="cortex__index-row" onClick={() => setActive(i)} data-cursor="OPEN">
              <span className="cortex__node-index">{String(i + 1).padStart(2, '0')}</span>
              <span className="cortex__index-thumb"><img src={`/images/${p.images[0]}`} alt="" loading="lazy" /></span>
              <span className="cortex__index-title">{p.title}</span>
              <span className="cortex__index-tags">{p.tags}</span>
              <span className="cortex__index-type">{p.type}</span>
              <ArrowRight size={14} />
            </button>
          ))}
        </div>
      )}

      {project && (
        <div className="artefact" role="dialog" aria-modal="true" aria-label={project.title}>
          <div className="artefact__bar">
            <span className="label">Specimen {String((active ?? 0) + 1).padStart(2, '0')} / {String(site.projects.length).padStart(2, '0')} — {project.type}</span>
            <div className="artefact__nav">
              <button type="button" className="cortex__btn cortex__btn--icon" onClick={() => setActive((v) => (v === null ? null : (v - 1 + site.projects.length) % site.projects.length))} aria-label="Previous artefact"><ArrowLeft size={13} /></button>
              <button type="button" className="cortex__btn cortex__btn--icon" onClick={() => setActive((v) => (v === null ? null : (v + 1) % site.projects.length))} aria-label="Next artefact"><ArrowRight size={13} /></button>
              <button type="button" className="cortex__btn cortex__btn--icon" onClick={() => setActive(null)} aria-label="Close artefact"><X size={14} /></button>
            </div>
          </div>
          <div className="artefact__body">
            <div className="artefact__stage">
              <img src={`/images/${images[shot] || images[0]}`} alt={project.title} />
              {images.length > 1 && (
                <div className="artefact__shots">
                  {images.map((img, i) => (
                    <button key={img} type="button" className={shot === i ? 'is-active' : ''} onClick={() => setShot(i)} aria-label={`View image ${i + 1}`}>
                      <img src={`/images/${img}`} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="artefact__info">
              <h2>{project.title}</h2>
              <dl>
                <div><dt>Classification</dt><dd>{project.type}</dd></div>
                <div><dt>Markers</dt><dd>{project.tags}</dd></div>
                <div><dt>Plates</dt><dd>{String(images.length).padStart(2, '0')}</dd></div>
              </dl>
              <a className="cortex__btn" href={caseStudyUrl(project.title)}>Open case study <ArrowRight size={13} /></a>
              <a className="cortex__btn" href="#work" onClick={() => setActive(null)}>Open full archive <ArrowRight size={13} /></a>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
