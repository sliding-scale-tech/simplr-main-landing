import WorkOrderStory from '../story/WorkOrderStory'

// Illustrative dashboard: one product window instead of loose chips and tiles.
const NAV = [
  { label: 'Dashboard', icon: 'ic-chart', active: true },
  { label: 'Calls', icon: 'ic-phone' },
  { label: 'Leasing', icon: 'ic-cal' },
  { label: 'Maintenance', icon: 'ic-shield' },
  { label: 'Reports', icon: 'ic-home' },
]
const TOURS = [1, 0, 1, 0, 0, 2, 0] // tours booked per day, Mon to Sun (sums to 4)
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

export default function Hero() {
  return (
    <>
      <WorkOrderStory />
      <section className="portfolio-preview" id="portfolio-preview" aria-label="Portfolio preview">
        <div className="pp-wrap">
          <div className="pp-intro reveal">
            <span className="pp-eyebrow"><i aria-hidden="true" />Inside Simplr</span>
            <h2>Your portfolio at a glance</h2>
            <p>Leasing, maintenance, payments and owner reports share one dashboard, and your AI assistant sums up the week.</p>
            <span className="badge-live">Illustrative data</span>
          </div>

          <div className="pp-window reveal delay-1">
            <div className="pp-bar" aria-hidden="true">
              <span className="traffic"><span /><span /><span /></span>
              <span className="pp-title">Simplr · Dashboard</span>
            </div>
            <div className="pp-body">
              <nav className="pp-side" aria-label="Dashboard sections (illustration)">
                {NAV.map((item) => (
                  <span key={item.label} className={item.active ? 'is-active' : undefined}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><use href={`#${item.icon}`} /></svg>
                    {item.label}
                  </span>
                ))}
              </nav>

              <div className="pp-main">
                <div className="pp-ai">
                  <span className="pp-ai-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#ic-star" /></svg></span>
                  <p><b>AI Assistant:</b> 24 inquiries answered and 12 leads qualified this week.</p>
                  <button className="mic-btn" type="button" aria-label="Voice input"><svg viewBox="0 0 24 24"><use href="#ic-wave" /></svg></button>
                </div>

                <div className="pp-tabs" aria-hidden="true">
                  <span className="is-active"><svg viewBox="0 0 24 24"><use href="#ic-filter" /></svg>Lead Management</span>
                  <span><svg viewBox="0 0 24 24"><use href="#ic-phone" /></svg>AI Assistant</span>
                  <span><svg viewBox="0 0 24 24"><use href="#ic-star" /></svg>Property Operations</span>
                  <span><svg viewBox="0 0 24 24"><use href="#ic-home" /></svg>Financials</span>
                </div>

                <div className="pp-grid">
                  <div className="pp-tile">
                    <span className="pp-k">Leasing</span>
                    <strong>4</strong>
                    <span className="pp-l">tours booked this week</span>
                    <div className="pp-bars" aria-hidden="true">
                      {TOURS.map((n, i) => <span key={i} style={{ '--n': n }}><i />{DAYS[i]}</span>)}
                    </div>
                  </div>
                  <div className="pp-tile">
                    <span className="pp-k">Maintenance</span>
                    <strong>6</strong>
                    <span className="pp-l">work orders awaiting approval</span>
                    <div className="pp-split" aria-hidden="true"><i className="a" /><i className="b" /></div>
                    <ul className="pp-legend">
                      <li><i className="a" />Asset Manager Review <b>4</b></li>
                      <li><i className="b" />Admin Review <b>2</b></li>
                    </ul>
                  </div>
                  <div className="pp-tile">
                    <span className="pp-k">Payments</span>
                    <strong className="orange">8</strong>
                    <span className="pp-l">rent payments pending review</span>
                    <ul className="pp-queue">
                      <li><span>Unit 2B · Bank transfer</span><em>Verify</em></li>
                      <li><span>Unit 4A · Bank transfer</span><em>Verify</em></li>
                    </ul>
                  </div>
                  <div className="pp-tile">
                    <span className="pp-k">Owner reports</span>
                    <strong className="green">3</strong>
                    <span className="pp-l">owner reports ready for review</span>
                    <ul className="pp-reports">
                      <li>Maple House<em>Pending Review</em></li>
                      <li>Cedar Court<em>Pending Review</em></li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
