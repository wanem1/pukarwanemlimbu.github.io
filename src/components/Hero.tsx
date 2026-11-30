import { useEffect, useState } from 'react'
import { site } from '../data/site'

const facts = [
  ['25', 'Selected works'],
  ['05', 'Render passes'],
  ['02', 'Live models'],
  ['04', 'Years teaching'],
]

const slides = [
  { src: '/images/pukar-wanem-2.webp', label: 'Atlas Vanguard / Maya' },
  { src: '/images/pukar-wanem-3.webp', label: 'Atlas Vanguard / Detail' },
  { src: '/images/pukar-wanem-6.webp', label: 'Atlas Vanguard / Render' },
  { src: '/images/cygnus-1.webp', label: 'Optycygnus / Character' },
  { src: '/images/galaxy-1.webp', label: 'Galaxy / Simulation' },
]

export default function Hero() {
  const [order] = useState(() => [...slides].sort(() => Math.random() - 0.5))
  const [frame, setFrame] = useState(0)

  useEffect(() => {
    order.forEach((slide) => {
      const image = new Image()
      image.src = slide.src
    })
    const timer = window.setInterval(() => setFrame((value) => (value + 1) % order.length), 5600)
    return () => window.clearInterval(timer)
  }, [order])

  return (
    <section id="top" className="relative overflow-hidden px-5 pb-10 pt-24 sm:px-8 sm:pb-14 sm:pt-28 lg:px-12 lg:pb-16 lg:pt-36">
      <div className="mx-auto grid max-w-7xl items-center gap-10 sm:gap-14 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div className="enter mb-6 flex items-center gap-3 sm:mb-8">
            <span className="font-mono text-xs text-accent">01</span>
            <span className="h-px w-8 bg-accent" />
            <span className="label">Introduction / Portfolio 2026</span>
          </div>

          <h1 className="enter enter-1 text-balance text-[clamp(2.9rem,12vw,7.2rem)] leading-[0.88] tracking-[-0.045em]">
            Pukar <span className="font-display italic text-accent">Wanem</span>
            <br />
            Limbu
          </h1>

          <p className="enter enter-2 mt-6 max-w-xl text-[15px] leading-7 text-muted sm:mt-8 sm:text-base sm:leading-8">
            Multimedia generalist working across 3D, character and jewelry design, branding and motion. I build assets that
            hold up in the render and in the room.
          </p>

          <div className="enter enter-3 mt-7 flex flex-wrap items-center gap-3 sm:mt-9">
            <a href="#work" className="btn-primary">
              See the work <span aria-hidden="true">↓</span>
            </a>
            <a href="#contact" className="btn-ghost">
              Start a project <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div className="enter enter-3 mt-8 grid max-w-xl grid-cols-2 gap-px border border-line bg-line sm:mt-10 sm:grid-cols-4">
            {facts.map(([value, label]) => (
              <div key={label} className="bg-ink px-3 py-4 sm:px-4 sm:py-5">
                <div className="font-display text-2xl leading-none sm:text-3xl">{value}</div>
                <div className="label mt-2 text-[9px]">{label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="enter enter-2 relative mx-auto w-full max-w-[360px] sm:max-w-[440px]">
          <div className="corner-brackets relative aspect-[4/5] overflow-hidden border border-line bg-panel">
            <img
              key={order[frame].src}
              src={order[frame].src}
              alt={order[frame].label}
              className="fade-in h-full w-full object-cover object-top"
              fetchPriority="high"
            />
            <div className="absolute left-4 top-4 label text-paper">Fig. 01 — From the archive</div>
            <div className="absolute right-4 top-4 font-mono text-[10px] text-paper/80">
              {String(frame + 1).padStart(2, '0')} / {String(order.length).padStart(2, '0')}
            </div>
            <div className="absolute inset-x-4 bottom-4 flex flex-col items-start gap-1 border-t border-paper/30 pt-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
              <span className="label text-paper">{order[frame].label}</span>
              <button type="button" onClick={() => setFrame((value) => (value + 1) % order.length)} className="label shrink-0 text-paper transition-colors hover:text-accent">
                Next frame →
              </button>
            </div>
          </div>
          <div className="absolute -bottom-5 -left-5 hidden border border-line bg-ink px-4 py-3 sm:block">
            <div className="label text-[9px]">Open for work</div>
            <div className="mt-1 text-xs">Commissions & collaborations</div>
          </div>
        </div>
      </div>

      <div className="mt-12 overflow-hidden border-y border-line py-2.5 sm:mt-16 sm:py-3">
        <div className="ticker-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0">
              {site.taglines.map((tagline) => (
                <span key={`${copy}-${tagline}`} className="label px-8 text-paper/70">
                  {tagline} <span className="px-8 text-accent">—</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <a href="#work" className="mx-auto mt-6 flex w-fit flex-col items-center gap-2 pb-1 sm:mt-8 sm:gap-3" aria-label="Scroll to selected work">
        <span className="label">Scroll to explore</span>
        <span className="relative block h-12 w-px overflow-hidden bg-line">
          <span className="scroll-dot absolute left-[-2px] top-0 h-1 w-1 bg-accent" />
        </span>
      </a>
    </section>
  )
}
