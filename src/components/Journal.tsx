import { ArrowUpRight, BookOpen, Clock } from 'lucide-react'
import { articles, articlesIndex } from '../data/articles.generated'
import { Reveal, Section, SectionHeading } from './ui'

export default function Journal() {
  const recent = [...articles].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)

  return (
    <Section id="journal">
      <SectionHeading
        index="05"
        eyebrow="Writing & research"
        title={
          <>
            Notes from the <span className="font-display italic text-accent">desk</span>
          </>
        }
        description="Longer-form thinking on HR, design practice and the systems behind creative work."
        action={
          <a href={`/${articlesIndex}`} className="btn-ghost">
            View all articles <ArrowUpRight size={15} />
          </a>
        }
      />

      {recent.length === 0 ? (
        <div className="panel grid min-h-48 place-items-center text-sm text-muted">No published articles yet.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {recent.map((article, index) => (
            <Reveal key={article.slug} delay={index * 0.08}>
                <a href={`/${article.url}`} className="group flex h-full flex-col justify-between border border-line bg-panel p-5 transition-colors hover:border-accent sm:p-6">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="label flex items-center gap-1.5">
                      <BookOpen size={11} className="text-accent" /> {article.category}
                    </span>
                    <ArrowUpRight size={15} className="text-muted transition-colors group-hover:text-accent" />
                  </div>
                  <h3 className="mt-6 text-xl font-semibold leading-snug">{article.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted">{article.summary}</p>
                </div>
                <div className="mt-8 flex items-center gap-4 border-t border-line pt-4 font-mono text-[10px] uppercase tracking-widest text-muted">
                  <span>{new Date(`${article.date}-01`).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</span>
                  <span className="flex items-center gap-1">
                    <Clock size={11} /> {article.mins} min read
                  </span>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      )}
    </Section>
  )
}
