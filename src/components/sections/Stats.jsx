// Same claims as before, each paired with a picture of what it means.
// Hourly inquiry bars are an illustrative pattern, not data.
const HOURS = [5, 4, 3, 2, 2, 3, 4, 5, 3, 2, 2, 2, 2, 2, 2, 2, 3, 6, 8, 9, 9, 8, 7, 6]
const OPEN = (h) => h >= 9 && h < 17

export default function Stats() {
  return (
    <section className="stats-section">
      <div className="container">
        <div className="section-head">
          <h2 className="reveal">The silence is costing you a property a year</h2>
        </div>

        <div className="silence-grid">
          <article className="sg-card sg-hours reveal">
            <div className="sg-copy">
              <h3>73 to 78%</h3>
              <p>of inquiries arrive after business hours, when no one is watching.</p>
            </div>
            <figure className="sg-day" aria-hidden="true">
              <div className="sg-day-bars">
                {HOURS.map((v, h) => <i key={h} className={OPEN(h) ? 'open' : undefined} style={{ '--v': v, '--i': h }} />)}
              </div>
              <div className="sg-day-axis">
                <span>12 AM</span><span className="sg-open-label">9 AM to 5 PM, office open</span><span>11 PM</span>
              </div>
            </figure>
          </article>

          <article className="sg-card sg-ring-card reveal delay-1">
            <svg className="sg-ring" viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="50" />
              <circle cx="60" cy="60" r="50" className="sg-ring-fill" pathLength="100" />
            </svg>
            <div className="sg-copy">
              <h3>67%</h3>
              <p>of rental inquiries go unanswered within 24 hours.</p>
            </div>
          </article>

          <article className="sg-card sg-speed reveal delay-2">
            <div className="sg-copy">
              <h3>21×</h3>
              <p>more likely to convert with a five minute response than a 30 minute response.</p>
            </div>
            <div className="sg-race" aria-hidden="true">
              <div><span>Replied in 5 min</span><i className="fast" /></div>
              <div><span>Replied in 30 min</span><i className="slow" /></div>
            </div>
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
