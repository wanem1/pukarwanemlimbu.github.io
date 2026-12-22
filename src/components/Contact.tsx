import { useState, type FormEvent } from 'react'
import { ArrowUpRight, Check, Mail, Send } from 'lucide-react'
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
  const [intent, setIntent] = useState('Project')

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
          subject: `[${intent}] Portfolio message: ${subject || 'no subject'}`,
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
        eyebrow="Transmission / 09"
        title={
          <>
            Open a <span className="text-accent">channel</span>
          </>
        }
        description="Have a project, a collaboration, or a question about a model? Send a note and I'll get back to you."
      />

      <div className="contact__grid">
        <Reveal className="panel contact__identity">
          <div>
            <div className="label">Direct line</div>
            <a href={`mailto:${site.email}`} className="contact__email">
              <Mail size={20} aria-hidden="true" />
              <span>{site.email}</span>
            </a>
            <p className="contact__note">
              {site.availability}. Based in {site.location}.
            </p>
          </div>

          <dl className="contact__facts">
            <div>
              <dt>Role</dt>
              <dd>{site.role}</dd>
            </div>
            <div>
              <dt>Based in</dt>
              <dd>{site.location}</dd>
            </div>
            <div>
              <dt>Available for</dt>
              <dd>{site.availability}</dd>
            </div>
          </dl>

          <div className="contact__socials">
            <div className="label">Elsewhere</div>
            <ul>
              {site.socials.map((social) => (
                <li key={social.url}>
                  <a href={social.url} target="_blank" rel="noreferrer">
                    <span>{social.label}</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="panel contact__form-panel">
          <div className="contact__form-head">
            <div className="label">Transmission protocol</div>
            <h3>{intent} / {site.initials}</h3>
          </div>

          <div className="contact__intents" role="group" aria-label="Transmission intent">
            {['Project', 'Collaboration', 'Question', 'Note'].map((item) => (
              <button key={item} type="button" className={intent === item ? 'is-active' : ''} onClick={() => setIntent(item)} data-cursor="SET">
                {item}
              </button>
            ))}
          </div>

          <form onSubmit={submit} noValidate className="contact__form">
            <div className="contact__field-row">
              <label className="contact__field">
                <span className="label">Name *</span>
                <input value={name} onChange={(event) => setName(event.target.value)} className="field" placeholder="Your name" maxLength={60} />
              </label>
              <label className="contact__field">
                <span className="label">Email *</span>
                <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="field" placeholder="you@example.com" />
              </label>
            </div>

            <label className="contact__field">
              <span className="label">Subject</span>
              <input value={subject} onChange={(event) => setSubject(event.target.value)} className="field" placeholder={`${intent} — what is this about?`} maxLength={100} />
            </label>

            <label className="contact__field">
              <span className="label">Message *</span>
              <textarea value={message} onChange={(event) => setMessage(event.target.value)} className="field contact__message" placeholder="Tell me a little about the project..." maxLength={2000} />
            </label>

            <div className="absolute -left-[9999px]" aria-hidden="true">
              <input type="checkbox" tabIndex={-1} autoComplete="off" checked={bot} onChange={(event) => setBot(event.target.checked)} />
            </div>

            <div className="contact__form-foot">
              <div className={`contact__status ${ok === true ? 'is-ok' : ok === false ? 'is-error' : ''}`} role="status">
                {ok === true && <Check size={13} aria-hidden="true" />}
                {status}
              </div>
              <button type="submit" disabled={busy} className="btn-primary disabled:opacity-50">
                {busy ? 'Sending...' : 'Send message'} <Send size={14} aria-hidden="true" />
              </button>
            </div>
          </form>
        </Reveal>
      </div>
    </Section>
  )
}
