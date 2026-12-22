import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import { site, type Project } from '../data/site'
import { caseStudyUrl } from '../data/projectSlugs'
import { Reveal, Section, SectionHeading } from './ui'

type Category = 'all' | '3d' | 'material' | 'jewelry' | 'graphic' | 'uiux' | 'teaching'

const categoryOptions: Array<{ id: Category; label: string; full: string }> = [
  { id: 'all', label: 'All', full: 'All projects' },
  { id: '3d', label: '3D & characters', full: '3D assets and characters' },
  { id: 'material', label: 'Material & surface', full: 'Material and surface work' },
  { id: 'jewelry', label: 'Jewelry', full: 'Jewelry designs' },
  { id: 'graphic', label: 'Social & posters', full: 'Social media and posters' },
  { id: 'uiux', label: 'UI/UX', full: 'Event Management System' },
  { id: 'teaching', label: 'Teaching', full: 'Teaching and production' },
]

function categoryOf(project: Project): Category {
  if (project.type === 'Graphics') return 'graphic'
  if (project.tags.includes('Character')) return '3d'
  return 'material'
}

const layout = [
  { span: 'md:col-span-7', media: 'aspect-[4/3] md:aspect-auto md:h-[26rem] lg:h-[32rem]' },
  { span: 'md:col-span-5', media: 'aspect-[4/5] md:aspect-auto md:h-[26rem] lg:h-[32rem]' },
  { span: 'md:col-span-5', media: 'aspect-[4/5] md:aspect-auto md:h-[26rem] lg:h-[32rem]' },
  { span: 'md:col-span-7', media: 'aspect-[4/3] md:aspect-auto md:h-[26rem] lg:h-[32rem]' },
  { span: 'md:col-span-6', media: 'aspect-[5/4] md:aspect-auto md:h-[22rem] lg:h-[26rem]' },
  { span: 'md:col-span-6', media: 'aspect-[5/4] md:aspect-auto md:h-[22rem] lg:h-[26rem]' },
]

const lastLayout = {
  span: 'md:col-span-12',
  media: 'aspect-[16/9] md:aspect-auto md:h-[28rem] lg:h-[36rem]',
}

function countFor(id: Category) {
  return id === 'all'
    ? site.projects.length
    : site.projects.filter((project) => categoryOf(project) === id).length
}

export default function WorkGallery() {
  const [filter, setFilter] = useState<Category>('all')
  const [selected, setSelected] = useState<number | null>(null)
  const [expandedImage, setExpandedImage] = useState<number | null>(null)
  const [hovered, setHovered] = useState<number | null>(null)
  const [view, setView] = useState<'grid' | 'index'>('grid')
  const peekRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    const onMove = (event: PointerEvent) => {
      if (peekRef.current) {
        peekRef.current.style.transform = `translate3d(${event.clientX + 24}px, ${event.clientY - 90}px, 0)`
      }
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  const projects = useMemo(
    () => site.projects.filter((project) => filter === 'all' || categoryOf(project) === filter),
    [filter],
  )

  const activeProject: Project | null = selected === null ? null : projects[selected] ?? null
  const activeLabel = categoryOptions.find((option) => option.id === filter)?.full ?? 'This category'

  useEffect(() => {
    setSelected(null)
  }, [filter])

  useEffect(() => {
    if (activeProject === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (expandedImage !== null) setExpandedImage(null)
        else setSelected(null)
      }
      if (event.key === 'ArrowRight') {
        if (expandedImage !== null) setExpandedImage((expandedImage + 1) % activeProject.images.length)
        else setSelected((value) => (value === null ? null : (value + 1) % projects.length))
      }
      if (event.key === 'ArrowLeft') {
        if (expandedImage !== null) setExpandedImage((expandedImage - 1 + activeProject.images.length) % activeProject.images.length)
        else setSelected((value) => (value === null ? null : (value - 1 + projects.length) % projects.length))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeProject, expandedImage, projects.length])

  useEffect(() => {
    setExpandedImage(null)
  }, [selected])

  return (
    <Section id="work" className="section--work">
      <SectionHeading
        eyebrow="Selected work"
        title={
          <>
            A catalogue of <span className="text-accent">things made</span>
          </>
        }
        description="Graphics, 3D assets and visual experiments — a running index of commissions, studies and collaborations. Open any piece for a closer look."
        action={
          <div className="work-view-toggle">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              <span className="text-accent">{String(projects.length).padStart(2, '0')}</span> projects
            </span>
            <div className="work-view-switch" role="group" aria-label="Work layout">
              <button type="button" className={view === 'grid' ? 'is-active' : ''} aria-pressed={view === 'grid'} onClick={() => setView('grid')}>Grid</button>
              <button type="button" className={view === 'index' ? 'is-active' : ''} aria-pressed={view === 'index'} onClick={() => setView('index')}>Index</button>
            </div>
          </div>
        }
      />

      <div className="work-spotlight" aria-live="polite">
        <div className="work-spotlight__meta">
          <span className="label">Now viewing</span>
          <strong className="work-spotlight__title">
            {hovered !== null && projects[hovered]
              ? projects[hovered].title
              : 'Hover a piece to inspect · Click to open'}
          </strong>
        </div>
        <div className="work-spotlight__tags font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          {hovered !== null && projects[hovered]
            ? `${projects[hovered].type} · ${projects[hovered].tags}`
            : `${activeLabel}`}
        </div>
      </div>

      <Reveal className="work-filters">
        {categoryOptions.map((option) => {
          const active = filter === option.id
          return (
            <button
              key={option.id}
              type="button"
              title={option.full}
              aria-pressed={active}
              onClick={() => setFilter(option.id)}
              className={`work-filter ${active ? 'is-active' : ''}`}
            >
              <span className="work-filter__label">{option.label}</span>
              <span className="work-filter__count">{String(countFor(option.id)).padStart(2, '0')}</span>
            </button>
          )
        })}
      </Reveal>

      {projects.length === 0 ? (
        <div className="panel grid min-h-64 place-items-center px-6 text-center">
          <div>
            <p className="font-display text-lg font-medium">{activeLabel}</p>
            <p className="mt-1 text-sm text-muted">No projects in this category yet.</p>
          </div>
        </div>
      ) : (
        <div className={view === 'grid'
          ? 'work-grid grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-12 lg:gap-x-8 lg:gap-y-14'
          : 'work-index'}>
          {projects.map((project, index) => {
            const isLast = index === projects.length - 1 && projects.length % 2 === 1
            const tile = isLast ? lastLayout : layout[index % layout.length]
            const isHovered = hovered === index

            return (
              <Reveal key={`${project.images[0]}-${index}`} className={view === 'grid' ? tile.span : 'work-index__row-wrap'} delay={(index % 3) * 0.04}>
                <button
                  type="button"
                  onClick={() => setSelected(index)}
                  onPointerEnter={() => setHovered(index)}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={() => setHovered(index)}
                  onBlur={() => setHovered(null)}
                  className={`group block w-full text-left work-card ${isHovered ? 'is-hovered' : ''}`}
                >
                  <div className={`work-media work-card__media relative w-full overflow-hidden bg-panel ${tile.media}`}>
                    <div className="work-media__inner">
                      <img
                        src={`${site.imageFolder}${project.images[0]}`}
                        alt={project.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
                      />
                    </div>
                    {project.images.length > 1 && (
                      <span className="absolute bottom-4 left-4 rounded-full border border-white/20 bg-ink/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-paper backdrop-blur">
                        {String(project.images.length).padStart(2, '0')} images
                      </span>
                    )}
                    <span className="pointer-events-none absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-accent text-accent-ink opacity-0 shadow-[0_0_24px_var(--accent)] transition-opacity duration-300 group-hover:opacity-100">
                      <ArrowUpRight size={16} />
                    </span>
                  </div>

                  <div className="mt-3 flex items-baseline justify-between gap-4 border-t border-line pt-2.5">
                    <div className="flex min-w-0 flex-1 items-baseline gap-3">
                      <span className="shrink-0 font-mono text-[10px] text-muted">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h3 className="font-display text-lg font-medium leading-tight tracking-[-0.02em] transition-colors group-hover:text-accent lg:text-xl">
                        {project.title}
                      </h3>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                      {project.type}
                    </span>
                  </div>
                  <p className="work-tags mt-1 pl-[1.7rem] font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    {project.tags}
                  </p>
                  <span className="work-index__arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
                </button>
              </Reveal>
            )
          })}
        </div>
      )}

      <div ref={peekRef} className={`work-peek ${hovered !== null && view === 'grid' ? 'is-visible' : ''}`} aria-hidden="true">
        {hovered !== null && projects[hovered] && (
          <img src={`${site.imageFolder}${projects[hovered].images[0]}`} alt="" loading="lazy" />
        )}
      </div>

      {activeProject && selected !== null && (
        <div
          className="fade-in fixed inset-0 z-[80] flex items-center justify-center bg-ink/95 p-4"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeProject.title}
        >
          <div className="fade-in relative max-h-[90vh] w-full max-w-6xl overflow-y-auto border border-line bg-panel shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="sticky right-4 top-4 z-10 float-right -mb-9 mr-4 mt-4 grid h-9 w-9 place-items-center border border-line bg-ink text-paper hover:text-accent"
              aria-label="Close preview"
              autoFocus
            >
              <X size={16} />
            </button>
            <header className="border-b border-line px-6 pb-6 pt-8 sm:px-8">
              <div className="label">
                Fig. {String(selected + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')} · {activeProject.type}
              </div>
              <h3 className="mt-3 pr-10 font-display text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl">{activeProject.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{activeProject.tags}</p>
            </header>
            <div className="grid grid-cols-12 gap-px bg-line">
              {activeProject.images.map((image, index) => {
                const span = activeProject.images.length === 1
                  ? 'md:col-span-12'
                  : activeProject.images.length === 2
                    ? 'md:col-span-6'
                    : activeProject.images.length === 3
                      ? index === 0 ? 'md:col-span-7' : index === 1 ? 'md:col-span-5' : 'md:col-span-12'
                      : index === 0 ? 'md:col-span-8' : 'md:col-span-4'

                return (
                  <figure key={image} className={`col-span-12 bg-panel ${span}`}>
                    <button
                      type="button"
                      onClick={() => setExpandedImage(index)}
                      className="group grid aspect-[4/3] w-full place-items-center bg-ink p-3 transition-colors hover:bg-ink/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent sm:p-5"
                      aria-label={`Open ${activeProject.title}, image ${index + 1}`}
                    >
                      <img
                        src={`${site.imageFolder}${image}`}
                        alt={`${activeProject.title} — image ${index + 1}`}
                        loading="lazy"
                        decoding="async"
                        className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </button>
                    <figcaption className="flex items-baseline justify-between gap-4 border-t border-line px-4 py-3">
                      <span className="font-display text-sm font-medium">{activeProject.title}</span>
                      <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                        {String(index + 1).padStart(2, '0')} / {String(activeProject.images.length).padStart(2, '0')}
                      </span>
                    </figcaption>
                  </figure>
                )
              })}
            </div>
            <footer className="flex items-center justify-between border-t border-line px-6 py-4 sm:px-8">
              <div className="flex flex-wrap items-center gap-4">
                <span className="label">Selected work / {activeProject.type}</span>
                <a className="cortex__btn" href={caseStudyUrl(activeProject.title)} data-cursor="CASE">Open case study →</a>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelected((selected - 1 + projects.length) % projects.length)}
                  className="grid h-9 w-9 place-items-center border border-line text-muted hover:border-accent hover:text-accent"
                  aria-label="Previous project"
                >
                  <ArrowLeft size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setSelected((selected + 1) % projects.length)}
                  className="grid h-9 w-9 place-items-center border border-line text-muted hover:border-accent hover:text-accent"
                  aria-label="Next project"
                >
                  <ArrowRight size={15} />
                </button>
              </div>
            </footer>
            {expandedImage !== null && (
              <div
                className="fade-in fixed inset-0 z-[90] flex items-center justify-center bg-ink/95 p-4"
                onClick={() => setExpandedImage(null)}
                role="dialog"
                aria-modal="true"
                aria-label={`${activeProject.title}, image ${expandedImage + 1}`}
              >
                <div className="relative flex max-h-full max-w-full flex-col items-center gap-3" onClick={(event) => event.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => setExpandedImage(null)}
                    className="absolute right-0 top-0 z-10 grid h-10 w-10 place-items-center border border-line bg-ink text-paper hover:text-accent"
                    aria-label="Close enlarged image"
                    autoFocus
                  >
                    <X size={16} />
                  </button>
                  <img
                    src={`${site.imageFolder}${activeProject.images[expandedImage]}`}
                    alt={`${activeProject.title} — image ${expandedImage + 1}`}
                    className="max-h-[82vh] max-w-[94vw] object-contain"
                  />
                  <div className="flex w-full items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.12em] text-paper">
                    <span>{activeProject.title}</span>
                    <span>{String(expandedImage + 1).padStart(2, '0')} / {String(activeProject.images.length).padStart(2, '0')}</span>
                  </div>
                  {activeProject.images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => setExpandedImage((expandedImage - 1 + activeProject.images.length) % activeProject.images.length)}
                        className="absolute left-0 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center border border-line bg-ink/80 text-paper hover:text-accent sm:-left-12"
                        aria-label="Previous image"
                      >
                        <ArrowLeft size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedImage((expandedImage + 1) % activeProject.images.length)}
                        className="absolute right-0 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center border border-line bg-ink/80 text-paper hover:text-accent sm:-right-12"
                        aria-label="Next image"
                      >
                        <ArrowRight size={16} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </Section>
  )
}
