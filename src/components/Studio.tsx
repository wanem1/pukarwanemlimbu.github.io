import { Award, ArrowUpRight, Briefcase, GraduationCap, MapPin, Sparkles } from 'lucide-react'
import { site } from '../data/site'
import { Reveal, Section, SectionHeading } from './ui'

const skillGroups = [
  { title: 'Software', items: site.skills.software },
  { title: 'Technical', items: site.skills.technical },
  { title: 'Interpersonal', items: site.skills.soft },
]

export default function Studio() {
  return (
    <Section id="studio">
      <SectionHeading
        index="04"
        eyebrow="The person behind the pixels"
        title={
          <>
            Studio, <span className="font-display italic text-accent">practice</span> and process
          </>
        }
        description="A multidisciplinary background spanning 3D, design education and HR operations — with a soft spot for technical precision."
      />

      <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
        <Reveal className="panel overflow-hidden">
          <div className="relative h-52 overflow-hidden sm:h-80">
            <img src="/images/pukar-wanem-6.webp" alt="3D character work by Pukar Wanem Limbu" className="h-full w-full object-cover object-top" />
            <div className="absolute inset-0 bg-gradient-to-t from-panel to-transparent" />
          </div>
          <div className="p-5 sm:p-8">
            <div className="label">About</div>
            <h3 className="mt-3 text-2xl font-semibold">{site.about.role}</h3>
            <div className="mt-4 space-y-3 text-[13px] leading-6 text-muted sm:space-y-4 sm:text-sm sm:leading-7">
              {site.about.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="pill">
                <MapPin size={11} className="text-accent" /> {site.about.location}
              </span>
              <span className="pill">
                <Sparkles size={11} className="text-accent" /> {site.about.availability}
              </span>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="panel p-5 sm:p-8">
          <div className="mb-6 flex items-center gap-2 sm:mb-8">
            <Briefcase size={15} className="text-accent" />
            <span className="label">Experience</span>
          </div>
          <div className="relative space-y-6 border-l border-line pl-5 sm:space-y-8 sm:pl-6">
            {site.experience.map((item, index) => (
              <div key={`${item.org}-${item.role}`} className="relative">
                <span className={`absolute -left-[23px] top-1.5 h-2.5 w-2.5 rounded-none sm:-left-[27px] ${index === 0 ? 'bg-accent' : 'bg-line'}`} />
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="text-base font-semibold">{item.role}</h4>
                  {item.years && <span className="font-mono text-[10px] uppercase tracking-widest text-accent">{item.years}</span>}
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{item.org}</div>
                <p className="mt-2 text-[13px] leading-5 text-muted sm:mt-3 sm:text-sm sm:leading-6">{item.details}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      <Reveal className="mt-5 panel p-5 sm:p-8">
        <div className="mb-5 flex items-baseline justify-between border-b border-line pb-4">
          <div className="flex items-center gap-2">
            <GraduationCap size={15} className="text-accent" />
            <span className="label">Education</span>
          </div>
          <span className="font-mono text-[10px] text-accent">{String(site.education.length).padStart(2, '0')} entries</span>
        </div>
        <div className="border-t border-line">
          {site.education.map((item, index) => (
            <div key={item.qualification} className="grid gap-2 border-b border-line py-4 sm:grid-cols-[48px_1fr_200px] sm:gap-6 sm:py-6">
              <span className="font-mono text-[11px] text-accent">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h4 className="font-display text-xl leading-snug sm:text-3xl">{item.qualification}</h4>
                <div className="mt-2 text-xs text-muted sm:text-sm">{item.institution}</div>
              </div>
              <div className="sm:text-right">
                <div className="font-mono text-[11px] uppercase tracking-widest text-paper">{item.years}</div>
                {item.notes && (
                  <div className="mt-3 inline-block border border-accent px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest text-accent">{item.notes}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <Reveal className="panel p-5 sm:p-8">
          <div className="mb-5 flex items-baseline justify-between border-b border-line pb-4 sm:mb-6">
            <span className="label">Toolkit / capabilities</span>
            <span className="font-mono text-[10px] text-accent">
              {site.skills.software.length + site.skills.technical.length + site.skills.soft.length} listed
            </span>
          </div>
          <div className="grid gap-px bg-line sm:grid-cols-3">
            {skillGroups.map((group, groupIndex) => (
              <div key={group.title} className="bg-panel p-3 sm:p-5">
                <div className="flex items-baseline justify-between border-b border-line pb-3">
                  <span className="font-display text-xl sm:text-2xl">{group.title}</span>
                  <span className="font-mono text-[10px] text-accent">{String(groupIndex + 1).padStart(2, '0')}</span>
                </div>
                <ul className="mt-3">
                  {group.items.map((item) => (
                    <li key={item} className="group flex items-center justify-between gap-2 border-b border-line/60 py-1.5 text-xs text-muted transition-colors hover:text-paper sm:py-2 sm:text-[13px]">
                      <span>{item}</span>
                      <span className="font-mono text-[10px] text-accent opacity-0 transition-opacity group-hover:opacity-100">↗</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.1} className="panel p-5 sm:p-8">
          <div className="mb-6 flex items-center gap-2">
            <Award size={15} className="text-accent" />
            <span className="label">Certificates</span>
          </div>
          <div className="space-y-3">
            {site.certificates.map((item) => (
              <div key={item.title} className="flex items-start justify-between gap-4 border border-line bg-panel p-3 sm:p-4">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-accent">{item.provider}</div>
                  <div className="mt-2 text-sm font-medium">{item.title}</div>
                </div>
                <ArrowUpRight size={15} className="mt-1 shrink-0 text-muted" />
              </div>
            ))}
          </div>
          <div className="mt-8 border-t border-line pt-5">
            <div className="font-display text-3xl italic text-accent-soft">“Create with intent.”</div>
            <div className="label mt-2">Working note / 2026</div>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}
