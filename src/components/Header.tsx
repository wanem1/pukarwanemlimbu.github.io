import { useState } from 'react'
import MenuOverlay from './MenuOverlay'

export default function Header() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ink/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <a href="#top" className="whitespace-nowrap font-display text-xl tracking-tight sm:text-3xl" onClick={() => setOpen(false)}>
            Pukar Wanem Limbu
          </a>
          <div className="flex shrink-0 items-center gap-2 sm:gap-5">
            <a href="#contact" className="group flex items-center gap-1.5 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.12em] text-paper hover:text-accent sm:gap-2 sm:text-[11px] sm:tracking-[0.14em]">
              Let's Talk <span className="text-accent transition-transform group-hover:translate-x-1">↗</span>
            </a>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="grid h-9 w-9 shrink-0 place-items-center border border-line text-paper transition-colors hover:border-accent sm:h-10 sm:w-10"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              <span className="flex w-4 flex-col gap-1.5">
                <span className={`block h-px w-full bg-current transition-transform ${open ? 'translate-y-[3.5px] rotate-45' : ''}`} />
                <span className={`block h-px w-full bg-current transition-transform ${open ? '-translate-y-[3.5px] -rotate-45' : ''}`} />
              </span>
            </button>
          </div>
        </div>
      </header>
      <MenuOverlay open={open} onClose={() => setOpen(false)} />
    </>
  )
}
