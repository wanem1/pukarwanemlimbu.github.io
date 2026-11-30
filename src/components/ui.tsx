import { useEffect, useRef, type ReactNode } from 'react'

export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (!('IntersectionObserver' in window)) {
      element.classList.add('is-visible')
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          element.classList.add('is-visible')
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -60px 0px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={`reveal ${className}`} style={delay ? { transitionDelay: `${delay}s` } : undefined}>
      {children}
    </div>
  )
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  action,
}: {
  index: string
  eyebrow: string
  title: ReactNode
  description?: string
  action?: ReactNode
}) {
  return (
    <Reveal className="mb-7 flex flex-col gap-5 border-t border-line pt-5 sm:mb-10 sm:gap-6 sm:pt-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <div className="mb-4 flex items-center gap-3">
          <span className="font-mono text-xs text-accent">{index}</span>
          <span className="h-px w-8 bg-accent" />
          <span className="label">{eyebrow}</span>
        </div>
        <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">{title}</h2>
        {description && <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-muted sm:mt-4 sm:text-sm">{description}</p>}
      </div>
      {action}
    </Reveal>
  )
}

export function Section({ id, children, className = '' }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`scroll-mt-20 px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-24 ${className}`}>
      <div className="mx-auto max-w-7xl">{children}</div>
    </section>
  )
}
