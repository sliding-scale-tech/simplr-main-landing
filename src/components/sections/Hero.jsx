import WorkOrderStory from '../story/WorkOrderStory'

export default function Hero() {
  return (
    <>
      <WorkOrderStory />
      <section className="portfolio-preview" id="portfolio-preview" aria-label="Portfolio preview">
      <div className="hero-card-wrap reveal delay-3">
        <div className="prompt-bar">
          <div className="prompt-text-row">
            <svg width="14" height="14" viewBox="0 0 24 24"><use href="#ic-star" /></svg>
            <span>AI Assistant: 24 inquiries answered and 12 leads qualified this week.</span>
          </div>
          <div className="prompt-tags-row">
            <div className="prompt-tags">
              <span className="tag tag-blue"><svg viewBox="0 0 24 24"><use href="#ic-filter" /></svg>Lead Management</span>
              <span className="tag"><svg viewBox="0 0 24 24"><use href="#ic-phone" /></svg>AI Assistant</span>
              <span className="tag"><svg viewBox="0 0 24 24"><use href="#ic-star" /></svg>Property Operations</span>
              <span className="tag"><svg viewBox="0 0 24 24"><use href="#ic-home" /></svg>Financials</span>
            </div>
            <button className="mic-btn" type="button" aria-label="Voice input"><svg viewBox="0 0 24 24"><use href="#ic-wave" /></svg></button>
          </div>
        </div>

        <div className="activity-card">
          <div className="activity-head">
            <h2>Your portfolio at a glance</h2>
            <span className="badge-live">Illustrative data</span>
          </div>
          <div className="activity-grid">
            <div className="stat-tile blue"><strong>4</strong><span>tours booked this week</span></div>
            <div className="stat-tile blue"><strong>6</strong><span>work orders awaiting approval</span></div>
            <div className="stat-tile orange"><strong>8</strong><span>rent payments pending review</span></div>
            <div className="stat-tile green"><strong>3</strong><span>owner reports ready for review</span></div>
          </div>
        </div>
      </div>
      </section>
    </>
  )
}
