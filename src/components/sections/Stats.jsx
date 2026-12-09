import { useRef, useState } from 'react'

// Same claims as before, each paired with a picture of what it means.
// Hourly inquiry bars are an illustrative pattern, not data.
const HOURS = [5, 4, 3, 2, 2, 3, 4, 5, 3, 2, 2, 2, 2, 2, 2, 2, 3, 6, 8, 9, 9, 8, 7, 6]
const OPEN = (h) => h >= 9 && h < 17
const clock = (h) => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`
const LEVEL = (v) => (v >= 8 ? 'Peak hour' : v >= 5 ? 'Busy hour' : 'Quiet hour')

// Spotlight that follows the pointer inside a card.
const spot = (e) => {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

function Tip({ tip }) {
  if (!tip) return null
  return (
    <div className={'sg-tip ' + (tip.tone || '')} style={{ left: tip.x, top: tip.y }} key={tip.id} role="status">
      <b>{tip.title}</b>
      <span>{tip.body}</span>
    </div>
  )
}

export default function Stats() {
  const [hour, setHour] = useState(null)
  const [ringTip, setRingTip] = useState(null)
  const [raceTip, setRaceTip] = useState(null)
  const bars = useRef(null)
  const ringCard = useRef(null)
  const raceCard = useRef(null)

  const pickHour = (e) => {
    const r = bars.current.getBoundingClientRect(), card = bars.current.closest('.sg-card').getBoundingClientRect()
    const h = Math.max(0, Math.min(23, Math.floor(((e.clientX - r.left) / r.width) * 24)))
    if (hour?.id === h) return
    const open = OPEN(h)
    setHour({
      id: h, tone: open ? 'blue' : 'coral',
      x: r.left - card.left + (h + .5) / 24 * r.width,
      y: r.bottom - card.top - (HOURS[h] / 9) * r.height - 14,
      title: `${clock(h)} to ${clock((h + 1) % 24)}`,
      body: open ? `${LEVEL(HOURS[h])} · office open, team on shift` : `${LEVEL(HOURS[h])} · after hours, Simplr picks up`,
    })
  }

  const at = (ref, e, extra) => {
    const c = ref.current.getBoundingClientRect()
    return { x: e.clientX - c.left, y: e.clientY - c.top - 18, ...extra }
  }

  return (
    <section className="stats-section">
      <div className="container">
        <div className="section-head">
          <h2 className="reveal">The silence is costing you a property a year</h2>
        </div>

        <div className="silence-grid">
          <article className="sg-card sg-hours reveal" onPointerMove={spot}>
            <div className="sg-copy">
              <h3>73 to 78%</h3>
              <p>of inquiries arrive after business hours, when no one is watching.</p>
            </div>
            <figure className="sg-day">
              <div className={'sg-day-bars' + (hour ? ' is-hovering' : '')} ref={bars}
                onPointerMove={pickHour} onPointerLeave={() => setHour(null)} aria-hidden="true">
                {HOURS.map((v, h) => <i key={h} className={(OPEN(h) ? 'open' : '') + (hour?.id === h ? ' is-hot' : '')} style={{ '--v': v, '--i': h }} />)}
              </div>
              <div className="sg-day-axis">
                <span>12 AM</span><span className="sg-open-label">9 AM to 5 PM, office open</span><span>11 PM</span>
              </div>
              <figcaption className="sg-hint">Hover the day to see who picks up · illustrative pattern</figcaption>
            </figure>
            <Tip tip={hour} />
          </article>

          <article className="sg-card sg-ring-card reveal delay-1" ref={ringCard} onPointerMove={spot} onPointerLeave={() => setRingTip(null)}>
            <div className="sg-ring-wrap">
              <svg className="sg-ring" viewBox="0 0 120 120" aria-hidden="true">
                <circle cx="60" cy="60" r="50" className="sg-ring-rest" pathLength="100"
                  onPointerMove={e => setRingTip(at(ringCard, e, { id: 'a', tone: 'blue', title: '33 in 100', body: 'get a reply the same day' }))} />
                <circle cx="60" cy="60" r="50" className="sg-ring-fill" pathLength="100"
                  onPointerMove={e => setRingTip(at(ringCard, e, { id: 'u', tone: 'coral', title: '67 in 100', body: 'still waiting after 24 hours' }))} />
              </svg>
              <span className="sg-ring-mid" aria-hidden="true"><b>67</b>/100</span>
            </div>
            <div className="sg-copy">
              <h3>67%</h3>
              <p>of rental inquiries go unanswered within 24 hours.</p>
            </div>
            <Tip tip={ringTip} />
          </article>

          <article className="sg-card sg-speed reveal delay-2" ref={raceCard} onPointerMove={spot} onPointerLeave={() => setRaceTip(null)}>
            <div className="sg-copy">
              <h3>21×</h3>
              <p>more likely to convert with a five minute response than a 30 minute response.</p>
            </div>
            <div className="sg-race" aria-hidden="true">
              <div onPointerMove={e => setRaceTip(at(raceCard, e, { id: 'f', tone: 'blue', title: '5 minute reply', body: '21× the conversion of a 30 minute reply' }))}>
                <span>Replied in 5 min</span><i className="fast"><em /></i>
              </div>
              <div onPointerMove={e => setRaceTip(at(raceCard, e, { id: 's', tone: 'coral', title: '30 minute reply', body: 'the lead has usually moved on' }))}>
                <span>Replied in 30 min</span><i className="slow" />
              </div>
            </div>
            <Tip tip={raceTip} />
          </article>
        </div>

        <div className="timeline-block reveal">
          <h3>Every inquiry needs a clear path from first contact to follow-through.</h3>
          <div className="timeline">
            <div className="tl-item"><span className="dot black"></span>Inquiry lands</div>
            <div className="tl-item"><span className="dot green"></span>Assigned</div>
            <div className="tl-item"><span className="dot orange"></span>Completed</div>
            <div className="tl-item tl-reviewed"><span className="dot blue"></span>Reviewed</div>
          </div>
          <p className="muted">Whether a prospect wants to book a tour or a tenant reports a maintenance issue, keep every handoff clear. Assign the inquiry to the right person, complete the booking or repair, and review the outcome with the details in one place.</p>
        </div>
      </div>
    </section>
  )
}
