import { useEffect } from 'react'
import { site } from '../data/site'

const items = [
  { id: 'work', label: 'Work' },
  { id: 'viewer', label: 'Viewer' },
  { id: 'studio', label: 'Studio' },
  { id: 'journal', label: 'Journal' },
  { id: 'discussion', label: 'Discuss' },
  { id: 'contact', label: 'Contact' },
]

export default function MenuOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <div
      data-menu="true"
      className={`fixed inset-0 z-[95] flex h-[100dvh] w-screen flex-col overflow-y-auto bg-ink transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        open ? 'pointer-events-auto translate-y-0' : 'pointer-events-none -translate-y-full'
      }`}
      aria-hidden={!open}
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5 sm:px-8 lg:px-12">
        <span className="label">Index / 2026</span>
        <button type="button" onClick={onClose} className="label border border-line px-3 py-2 transition-colors hover:border-accent hover:text-accent" tabIndex={open ? 0 : -1}>
          Close ×
        </button>
      </div>

      <nav className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-5 py-6 sm:px-8 sm:py-10" aria-label="Menu">
        {items.map((item, index) => (
          <a key={item.id} href={`#${item.id}`} onClick={onClose} className="menu-link" tabIndex={open ? 0 : -1}>
            <span className="font-mono text-xs text-accent">{String(index + 1).padStart(2, '0')}</span>
            <span className="font-display text-4xl leading-tight sm:text-7xl">{item.label}</span>
          </a>
        ))}
        <div className="mt-10 flex items-center justify-between border-t border-line pt-5">
          <span className="label">{site.role}</span>
          <span className="label">{site.location}</span>
        </div>
      </nav>
    </div>
  )
}
