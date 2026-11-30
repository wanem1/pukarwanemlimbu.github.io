import { ArrowUp } from 'lucide-react'
import { site } from '../data/site'

export default function Footer() {
  return (
    <footer className="border-t border-line px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-accent font-mono text-xs font-bold text-ink">P.</span>
            <span className="text-sm font-semibold">{site.name}</span>
          </div>
          <p className="mt-4 max-w-md text-xs leading-6 text-muted">
            Designed and built with attention to detail. Everything on this site is hand-maintained — from the geometry to the
            grid lines.
          </p>
        </div>
        <div className="flex items-end gap-8">
          <div>
            <div className="label">Say hello</div>
            <a href={`mailto:${site.email}`} className="mt-2 inline-flex items-center gap-1 text-sm text-paper hover:text-accent">
              {site.email} <ArrowUp size={12} />
            </a>
          </div>
          <div className="text-right">
            <div className="label">Last edited</div>
            <div className="mt-2 font-mono text-sm text-paper">2026</div>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-10 flex max-w-7xl justify-between border-t border-line pt-5 font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
        <span>© {new Date().getFullYear()} {site.name}</span>
        <a href="#top" className="hover:text-accent">Back to top ↑</a>
      </div>
    </footer>
  )
}
