import { useState, type FormEvent } from 'react'
import { Check, Mail, Send } from 'lucide-react'
import { site } from '../data/site'
import { Reveal, Section, SectionHeading } from './ui'

export default function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [bot, setBot] = useState(false)
  const [status, setStatus] = useState('')
  const [ok, setOk] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (bot) return
    if (!name.trim() || !email.trim() || !message.trim()) {
      setOk(false)
      setStatus('Please fill in your name, email and message.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setOk(false)
      setStatus('That email address does not look right.')
      return
    }

    const key = `pwl-last-send`
    const last = Number(localStorage.getItem(key) || 0)
    if (Date.now() - last < 15000) {
      setOk(false)
      setStatus('Please wait a few seconds before sending again.')
      return
    }

    if (!site.contact.accessKey) {
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject || 'Message from your portfolio')}&body=${encodeURIComponent(`${message}\n\n${name} (${email})`)}`
      setOk(null)
      setStatus('Your email app should open instead.')
      return
    }

    setBusy(true)
    setOk(null)
    setStatus('Sending...')
    try {
      const response = await fetch(site.contact.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: site.contact.accessKey,
          subject: `Portfolio message: ${subject || 'no subject'}`,
          from_name: 'Portfolio contact form',
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
        }),
      })
      const result = (await response.json().catch(() => ({}))) as { success?: boolean; message?: string }
      if (response.ok && result.success) {
        localStorage.setItem(key, String(Date.now()))
        setName('')
        setEmail('')
        setSubject('')
        setMessage('')
        setOk(true)
        setStatus('Thank you! Your message was sent. I will reply by email soon.')
      } else {
        setOk(false)
        setStatus(`Sorry, the message could not be sent${result.message ? ` (${result.message})` : ''}. You can email me directly at ${site.email}.`)
      }
    } catch {
      setOk(false)
      setStatus(`Sorry, something went wrong. You can email me directly at ${site.email}.`)
    }
    setBusy(false)
  }

  return (
    <Section id="contact">
      <SectionHeading
        index="07"
        eyebrow="Get in touch"
        title={
          <>
            Let's make something <span className="font-display italic text-accent">worth rendering</span>
          </>
        }
        description="Have a project, a collaboration, or a question about a model? Send a note and I'll get back to you."
      />

      <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal className="panel flex flex-col justify-between p-5 sm:p-8">
          <div>
            <div className="label">Direct line</div>
            <a href={`mailto:${site.email}`} className="group mt-4 flex items-center gap-3 text-xl font-semibold sm:text-2xl">
              <Mail size={19} className="text-accent" />
              <span className="break-all group-hover:text-accent">{site.email}</span>
            </a>
            <p className="mt-6 text-sm leading-7 text-muted">
              {site.availability}. Based in {site.location}, working with clients everywhere.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-px border border-line bg-line">
            <div className="bg-panel p-4">
              <div className="font-display text-2xl">48h</div>
              <div className="label mt-1 text-[9px]">Typical reply</div>
            </div>
            <div className="bg-panel p-4">
              <div className="font-display text-2xl">Remote</div>
              <div className="label mt-1 text-[9px]">Preferred mode</div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="panel p-5 sm:p-8">
          <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="label">Name *</span>
                <input value={name} onChange={(event) => setName(event.target.value)} className="field mt-2" placeholder="Your name" maxLength={60} />
              </label>
              <label className="block">
                <span className="label">Email *</span>
                <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="field mt-2" placeholder="you@example.com" />
              </label>
            </div>
            <label className="block">
              <span className="label">Subject</span>
              <input value={subject} onChange={(event) => setSubject(event.target.value)} className="field mt-2" placeholder="What is this about?" maxLength={100} />
            </label>
            <label className="block">
              <span className="label">Message *</span>
              <textarea value={message} onChange={(event) => setMessage(event.target.value)} className="field mt-2 min-h-36 resize-y" placeholder="Tell me a little about the project..." maxLength={2000} />
            </label>
            <div className="absolute -left-[9999px]" aria-hidden="true">
              <input type="checkbox" tabIndex={-1} autoComplete="off" checked={bot} onChange={(event) => setBot(event.target.checked)} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className={`text-xs ${ok === true ? 'text-mint' : ok === false ? 'text-accent' : 'text-muted'}`} role="status">
                {ok === true && <Check size={13} className="mr-1 inline" />}
                {status}
              </div>
              <button type="submit" disabled={busy} className="btn-primary disabled:opacity-50">
                {busy ? 'Sending...' : 'Send message'} <Send size={14} />
              </button>
            </div>
          </form>
        </Reveal>
      </div>
    </Section>
  )
}
