import { useEffect, useRef, useState } from 'react'
import { CONTACT_EMAIL } from '../../config/site'

// FormSubmit.co delivers each request to CONTACT_EMAIL. No account: the inbox owner clicks the
// one-time "Activate Form" email that the first live submission triggers.
const ENDPOINT = 'https://formsubmit.co/ajax/' + CONTACT_EMAIL

// Confetti for the success burst: brand blue, sky, sage, sun, lilac. Angles spread around a circle.
const BURST = Array.from({ length: 26 }, (_, i) => {
  const a = (i / 26) * Math.PI * 2 + (i % 2 ? 0.12 : -0.08)
  const r = 120 + ((i * 37) % 70)
  return {
    '--dx': `${Math.cos(a) * r}px`,
    '--dy': `${Math.sin(a) * r - 30}px`,
    '--rot': `${(i * 83) % 360}deg`,
    '--delay': `${(i % 5) * 0.03}s`,
    background: ['#2c3ea3', '#aec3e0', '#7fbf8e', '#e0b34d', '#a99bd6'][i % 5],
    borderRadius: i % 3 === 0 ? '50%' : '2px',
  }
})

const EMPTY = { name: '', email: '', subject: '', message: '', _honey: '' }

const CTA_FLOATS = [
  { top: '-18px', left: '38%', color: '#e0b34d', animationDelay: '.3s' },
  { top: '28px', left: '4%', color: '#7fbf8e', animationDelay: '0s' },
  { top: '18px', right: '2%', color: '#a99bd6', animationDelay: '.6s' },
  { bottom: '-6px', left: '10%', color: '#a99bd6', animationDelay: '.9s' },
  { bottom: '-16px', right: '12%', color: '#7fbf8e', animationDelay: '.4s' },
]

export default function Contact() {
  const [values, setValues] = useState(EMPTY)
  const [status, setStatus] = useState('idle')
  const [sent, setSent] = useState(null)
  const doneRef = useRef(null)
  const formRef = useRef(null)
  const [holdHeight, setHoldHeight] = useState(0)
  const [reduced] = useState(() => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const head = doneRef.current
    if (!sent || !head) return
    head.focus({ preventScroll: true })
    // Bring the whole success card into view if the badge sits under the nav or off screen.
    const box = head.closest('.book-success').getBoundingClientRect()
    if (box.top < 90 || box.bottom > innerHeight) {
      head.closest('.book-success').scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' })
    }
  }, [sent, reduced])

  const onChange = (e) => {
    const { name, value } = e.target
    setValues((v) => ({ ...v, [name]: value }))
    if (status === 'invalid' || status === 'error') setStatus('idle')
  }

  const mailto =
    'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(values.subject || 'Book a call') +
    '&body=' + encodeURIComponent('Name: ' + values.name + '\nEmail: ' + values.email + '\n\n' + values.message)

  const onSubmit = async (e) => {
    e.preventDefault()
    const v = Object.fromEntries(Object.entries(values).map(([k, x]) => [k, x.trim()]))
    if (!v.name || !v.subject || !v.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) {
      setStatus('invalid')
      return
    }
    const done = () => {
      setHoldHeight(formRef.current?.offsetHeight || 0) // keep the card from collapsing
      setSent({ first: v.name.split(/\s+/)[0], email: v.email, subject: v.subject })
      setValues(EMPTY)
      setStatus('idle')
    }
    if (v._honey) return done() // a bot filled the hidden field: pretend it worked, send nothing
    setStatus('sending')
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: v.name,
          email: v.email,
          subject: v.subject,
          message: v.message,
          _subject: 'Simplr: book a call, ' + v.subject,
          _replyto: v.email,
          _template: 'table',
          _captcha: 'false',
        }),
      })
      const data = await res.json().catch(() => ({}))
      // FormSubmit answers HTTP 200 even when it did not deliver (e.g. a form not activated yet):
      // the JSON body's `success` is the real signal.
      if (!res.ok || String(data.success) !== 'true') throw new Error(data.message || 'Send failed')
      done()
    } catch {
      setStatus('error')
    }
  }

  return (
    <section id="contact" className="contact-section">
      <div className="contact-clouds" aria-hidden="true">
        <span className="c1"></span>
        <span className="c2"></span>
        <span className="c3"></span>
      </div>
      <span className="contact-cross x1" aria-hidden="true">+</span>
      <span className="contact-cross x2" aria-hidden="true">+</span>
      <div className="container">
        <div className="section-head">
          {CTA_FLOATS.map((style, i) => (
            <div className="cta-float" style={style} key={i}>
              <svg viewBox="0 0 24 24">
                <use href="#ic-logo" />
              </svg>
            </div>
          ))}
          <h2 className="reveal">
            Your next lead is coming in right now.
            <br />
            Who's answering it?
          </h2>
          <p className="reveal delay-1">Book a demo call. See a working pilot agent live in your dashboard within a week.</p>
        </div>

        <div className="contact-shell reveal delay-2">
          <div className="contact-card">
            <div className="contact-copy">
              <h3>Tell us what you're building</h3>
              <p>
                Share a few details and the Simplr team will point you toward the fastest way to recover leads, qualify
                renters, and book more tours.
              </p>
              <div className="contact-email-block">
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </div>
            </div>

            {sent ? (
              <div className="book-success" role="status" style={holdHeight ? { minHeight: holdHeight } : undefined}>
                <div className="book-badge" aria-hidden="true">
                  <span className="book-ring"></span>
                  <span className="book-ring r2"></span>
                  {!reduced && BURST.map((style, i) => <i className="book-bit" style={style} key={i}></i>)}
                  <svg viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="30" />
                    <path d="M19 33.5l8.5 8.5L45.5 24" />
                  </svg>
                </div>
                <h3 ref={doneRef} tabIndex={-1}>
                  You're on the list, <em>{sent.first}.</em>
                </h3>
                <p>
                  Your call request is in. The Simplr team will email <strong>{sent.email}</strong> to pick a time that
                  suits you.
                </p>
                <div className="book-ticket" aria-hidden="true">
                  <span className="book-ticket-ico">
                    <svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
                  </span>
                  <span className="book-ticket-copy">
                    <b>Call requested</b>
                    <small>{sent.subject}</small>
                  </span>
                  <span className="book-ticket-tag">Sent</span>
                </div>
                <button type="button" className="book-again" onClick={() => setSent(null)}>
                  Send another request
                </button>
              </div>
            ) : (
              <form ref={formRef} className={'contact-form' + (status === 'sending' ? ' is-sending' : '')} id="contactForm" noValidate onSubmit={onSubmit}>
                <div className="contact-field">
                  <label htmlFor="contactName">Full Name</label>
                  <input id="contactName" name="name" type="text" placeholder="Jane Smith" autoComplete="name" required value={values.name} onChange={onChange} />
                </div>
                <div className="contact-field">
                  <label htmlFor="contactEmail">Email Address</label>
                  <input id="contactEmail" name="email" type="email" placeholder="jane@email.com" autoComplete="email" required value={values.email} onChange={onChange} />
                </div>
                <div className="contact-field">
                  <label htmlFor="contactSubject">Subject</label>
                  <input id="contactSubject" name="subject" type="text" placeholder="How can we help?" required value={values.subject} onChange={onChange} />
                </div>
                <div className="contact-field">
                  <label htmlFor="contactMessage">Message</label>
                  <textarea id="contactMessage" name="message" placeholder="Tell us a little about what you need..." required value={values.message} onChange={onChange}></textarea>
                </div>
                <input className="book-honey" name="_honey" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={values._honey} onChange={onChange} />
                <button className="contact-submit" type="submit" disabled={status === 'sending'}>
                  {status === 'sending' ? (
                    <span className="book-sending">Sending<i></i><i></i><i></i></span>
                  ) : (
                    'Book a Call'
                  )}
                </button>
                <div className={'contact-form-note' + (status === 'error' || status === 'invalid' ? ' is-error' : '')} id="contactFormNote" aria-live="polite">
                  {status === 'invalid' && 'Please fill in all fields with a valid email.'}
                  {status === 'error' && (
                    <>
                      We couldn't send that just now. Email us at <a href={mailto}>{CONTACT_EMAIL}</a> instead.
                    </>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
