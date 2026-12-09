export default function Stats() {
  return (
    <section className="stats-section">
      <div className="container">
        <div className="section-head">
          <h2 className="reveal">The silence is costing you a property a year</h2>
        </div>

        <div className="stats-row">
          <div className="stat-card reveal">
            <h3>67%</h3>
            <p>of rental inquiries go unanswered within 24 hours.</p>
          </div>
          <div className="stat-card reveal delay-1">
            <h3>73 to 78%</h3>
            <p>of inquiries arrive after business hours, when no one is watching.</p>
          </div>
          <div className="stat-card featured reveal delay-2">
            <h3>21×</h3>
            <p>more likely to convert with a five minute response than a 30 minute response.</p>
          </div>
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
