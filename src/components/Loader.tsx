import { useEffect, useState } from 'react'

const stages = [
  { label: 'Setting the type', code: '01' },
  { label: 'Inking the page', code: '02' },
  { label: 'Ready', code: '03' },
]

export default function Loader({ onDone }: { onDone: () => void }) {
  const [stage, setStage] = useState(0)
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setStage(1), 520),
      window.setTimeout(() => setStage(2), 1050),
      window.setTimeout(() => setExiting(true), 1550),
      window.setTimeout(onDone, 2050),
    ]
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [onDone])

  return (
    <div className={`fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden bg-ink px-6 py-6 sm:px-10 sm:py-8 ${exiting ? 'loader-exit' : ''}`} role="status" aria-live="polite">
      <div className="grid-fine pointer-events-none absolute inset-0 opacity-[0.12]" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-[clamp(7rem,26vw,24rem)] leading-none text-paper/[0.035]" aria-hidden="true">
        PWL
      </div>

      <div className="relative z-10 flex items-start justify-between">
        <span className="label">PWL / Edition 2026</span>
        <span className="label">Lalitpur, NP</span>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center text-center">
        <div className="corner-brackets relative px-8 py-8 sm:px-14 sm:py-10">
          <svg viewBox="0 0 200 200" className="h-44 w-44 sm:h-72 sm:w-72" aria-hidden="true">
            <circle className="draw-line" cx="100" cy="100" r="92" fill="none" stroke="#d8ff3e" strokeWidth="0.9" />
            <circle cx="100" cy="100" r="66" fill="none" stroke="#f1efe8" strokeOpacity="0.28" strokeWidth="0.7" />
            <circle className="spin-slow" cx="100" cy="100" r="80" fill="none" stroke="#f1efe8" strokeOpacity="0.35" strokeWidth="1.4" strokeDasharray="2 13" />
            <rect className="orbit" x="52" y="52" width="96" height="96" fill="none" stroke="#f1efe8" strokeOpacity="0.45" strokeWidth="0.7" />
            <path d="M100 8V192M8 100H192" stroke="#f1efe8" strokeOpacity="0.16" strokeWidth="0.7" />
            <circle cx="100" cy="8" r="3" fill="#d8ff3e" />
          </svg>
        </div>
        <div className="enter font-display text-[clamp(2.5rem,8vw,6.5rem)] leading-none tracking-[-0.04em]">Pukar Wanem Limbu</div>
        <div className="enter enter-2 label mt-5 text-accent">Multimedia generalist</div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-2xl">
        <div className="mb-3 flex justify-between">
          <span className="label text-paper">{stages[stage].label}</span>
          <span className="label">{stages[stage].code} / 03</span>
        </div>
        <div className="h-px w-full bg-line">
          <div className="load-fill h-full bg-accent" />
        </div>
        <div className="mt-5 flex items-center justify-between">
          <span className="label">Portfolio / one moment</span>
          <button type="button" onClick={onDone} className="label border border-line px-3 py-2 transition-colors hover:border-accent hover:text-accent">
            Skip intro
          </button>
        </div>
      </div>
    </div>
  )
}
