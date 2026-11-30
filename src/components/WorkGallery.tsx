import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Search, X } from 'lucide-react'
import { site, type Project, type ProjectType } from '../data/site'
import { Reveal, Section, SectionHeading } from './ui'

const MOBILE_perPage = 6
const DESKTOP_perPage = 9
const filters: Array<'All' | ProjectType> = ['All', 'Graphics', '3D']

export default function WorkGallery() {
  const [filter, setFilter] = useState<'All' | ProjectType>('All')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [perPage, setPerPage] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? MOBILE_perPage : DESKTOP_perPage,
  )

  const projects = useMemo(() => {
    const term = query.trim().toLowerCase()
    return site.projects.filter((project) => {
      const matchesType = filter === 'All' || project.type === filter
      const matchesTerm = !term || `${project.title} ${project.tags} ${project.type}`.toLowerCase().includes(term)
      return matchesType && matchesTerm
    })
  }, [filter, query])

  useEffect(() => setPage(0), [filter, query])

  useEffect(() => {
    const update = () => setPerPage(window.innerWidth < 640 ? MOBILE_perPage : DESKTOP_perPage)
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const pageCount = Math.max(1, Math.ceil(projects.length / perPage))
  const currentPage = Math.min(page, pageCount - 1)
  const visible = projects.slice(currentPage * perPage, currentPage * perPage + perPage)
  const activeProject: Project | null = selected === null ? null : projects[selected] ?? null

  useEffect(() => {
    if (activeProject === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelected(null)
      if (event.key === 'ArrowRight') setSelected((value) => (value === null ? null : (value + 1) % projects.length))
      if (event.key === 'ArrowLeft') setSelected((value) => (value === null ? null : (value - 1 + projects.length) % projects.length))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeProject, projects.length])

  return (
    <Section id="work">
      <SectionHeading
        index="02"
        eyebrow="Selected work"
        title={
          <>
            A catalogue of <span className="font-display italic text-accent">things made</span>
          </>
        }
        description="Graphics, 3D assets and visual experiments. Filter by discipline or search by tag, then open any piece for a closer look."
        action={
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            <span className="text-accent">{String(projects.length).padStart(2, '0')}</span> results
          </div>
        }
      />

      <Reveal className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
              className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors sm:px-4 sm:py-2 ${
                filter === item ? 'border-accent bg-accent text-ink' : 'border-line text-muted hover:border-paper hover:text-paper'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        <label className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search title or tag..." className="field pl-9 font-mono text-xs" aria-label="Search work" />
        </label>
      </Reveal>

      {visible.length === 0 ? (
        <div className="panel grid min-h-64 place-items-center text-sm text-muted">Nothing matched that search. Try another tag.</div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((project, index) => (
            <Reveal key={`${project.image}-${index}`} delay={(index % 3) * 0.05}>
              <button
                type="button"
                onClick={() => setSelected(currentPage * perPage + index)}
                className="group relative block aspect-square w-full overflow-hidden border border-line bg-panel text-left sm:aspect-[4/5]"
              >
                <img
                  src={`${site.imageFolder}${project.image}`}
                  alt={project.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
                <div className="absolute left-4 top-4 font-mono text-[10px] text-paper/70">{String(currentPage * perPage + index + 1).padStart(2, '0')}</div>
                <div className="absolute right-4 top-4 border border-paper/30 bg-ink/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest text-paper">{project.type}</div>
                <div className="absolute inset-x-4 bottom-4">
                  <h3 className="text-base font-semibold leading-tight text-paper">{project.title}</h3>
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">{project.tags}</p>
                </div>
                <span className="absolute bottom-4 right-4 grid h-8 w-8 translate-y-2 place-items-center bg-accent text-ink opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100">
                  <ArrowRight size={15} />
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      )}

      {pageCount > 1 && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <button type="button" onClick={() => setPage((value) => Math.max(0, value - 1))} disabled={currentPage === 0} className="grid h-9 w-9 place-items-center border border-line text-muted hover:border-accent hover:text-accent disabled:opacity-30" aria-label="Previous page">
            <ArrowLeft size={15} />
          </button>
          {Array.from({ length: pageCount }, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setPage(index)}
              aria-current={currentPage === index ? 'page' : undefined}
              className={`h-9 min-w-9 px-3 font-mono text-xs transition-colors ${currentPage === index ? 'bg-accent text-ink' : 'border border-line text-muted hover:border-paper'}`}
            >
              {index + 1}
            </button>
          ))}
          <button type="button" onClick={() => setPage((value) => Math.min(pageCount - 1, value + 1))} disabled={currentPage === pageCount - 1} className="grid h-9 w-9 place-items-center border border-line text-muted hover:border-accent hover:text-accent disabled:opacity-30" aria-label="Next page">
            <ArrowRight size={15} />
          </button>
        </div>
      )}

      {activeProject && selected !== null && (
        <div className="fade-in fixed inset-0 z-[80] flex items-center justify-center bg-ink/95 p-4" onClick={() => setSelected(null)} role="dialog" aria-modal="true" aria-label={activeProject.title}>
          <div className="fade-in w-full max-w-4xl border border-line bg-panel shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <button type="button" onClick={() => setSelected(null)} className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center border border-line bg-ink text-paper hover:text-accent" aria-label="Close preview" autoFocus>
              <X size={16} />
            </button>
            <div className="grid md:grid-cols-[1.4fr_1fr]">
              <div className="relative max-h-[70vh] min-h-[280px] overflow-hidden bg-ink">
                <img src={`${site.imageFolder}${activeProject.image}`} alt={activeProject.title} className="h-full w-full object-contain" />
              </div>
              <div className="flex flex-col justify-between gap-6 p-6 sm:p-8">
                <div>
                  <div className="label">Fig. {String(selected + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</div>
                  <h3 className="mt-4 text-2xl font-semibold leading-tight">{activeProject.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted">{activeProject.tags}</p>
                </div>
                <div className="flex items-center justify-between border-t border-line pt-4">
                  <span className="label">{activeProject.type} / Selected work</span>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setSelected((selected - 1 + projects.length) % projects.length)} className="grid h-9 w-9 place-items-center border border-line text-muted hover:border-accent hover:text-accent" aria-label="Previous project">
                      <ArrowLeft size={15} />
                    </button>
                    <button type="button" onClick={() => setSelected((selected + 1) % projects.length)} className="grid h-9 w-9 place-items-center border border-line text-muted hover:border-accent hover:text-accent" aria-label="Next project">
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Section>
  )
}
