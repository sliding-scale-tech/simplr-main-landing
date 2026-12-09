import { useEffect, useRef } from 'react'

// Mock cards turn to face the pointer. Fine pointers only, and never with reduced motion.
function useTilt(ref) {
  useEffect(() => {
    const root = ref.current
    if (!root || !matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rows = [...root.querySelectorAll('.answered-row')]
    const off = []
    for (const row of rows) {
      let frame = 0, x = 0, y = 0
      const apply = () => { frame = 0; row.style.setProperty('--tx', x.toFixed(3)); row.style.setProperty('--ty', y.toFixed(3)) }
      const move = (e) => {
        const card = row.querySelector('.mock-card'); if (!card) return
        const r = card.getBoundingClientRect(), box = row.getBoundingClientRect()
        // Normalised offset of the pointer from the card centre, measured across the whole row.
        x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (box.width / 2)))
        y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (box.height / 1.2)))
        row.classList.add('is-tilting')
        if (!frame) frame = requestAnimationFrame(apply)
      }
      const leave = () => { cancelAnimationFrame(frame); frame = 0; row.classList.remove('is-tilting'); row.style.removeProperty('--tx'); row.style.removeProperty('--ty') }
      row.addEventListener('pointermove', move); row.addEventListener('pointerleave', leave)
      off.push(() => { cancelAnimationFrame(frame); row.removeEventListener('pointermove', move); row.removeEventListener('pointerleave', leave) })
    }
    return () => off.forEach((f) => f())
  }, [ref])
}

export default function Answered() {
  const section = useRef(null)
  useTilt(section)
  return (
    <section className="answered-section" ref={section}>
      <div className="container">
        <div className="section-head">
          <h2 className="reveal">Leasing Meets Property Operations</h2>
          <p className="reveal delay-1">Turn inquiries into booked tours, bring every lead into one place, and keep property records, maintenance, owner reports, and finances connected as your portfolio grows.</p>
        </div>

        <div className="answered-row reveal">
          <div className="answered-text">
            <div className="dot-icon blue" data-pattern="diamond"></div>
            <h3>AI Powered Tour Scheduling</h3>
            <p>The moment a lead qualifies, the tour gets booked and confirmed by text, no back and forth, no cooling off overnight.</p>
            <span className="tagline">Instant Booking | Text Confirmation | Calendar Synced</span>
          </div>
          <div className="answered-visual">
            <div className="mock-card">
              <div className="mock-row head">
                <span className="ic"><svg width="18" height="18" viewBox="0 0 24 24"><use href="#ic-cal"/></svg></span>
                <div><strong>Tour Booked</strong><span>42 Oakwood Ave, Saturday, 2:00 PM</span></div>
              </div>
              <div className="mock-row">
                <span className="ic"><svg width="18" height="18" viewBox="0 0 24 24"><use href="#ic-home"/></svg></span>
                <div><strong>Saturday, 2:00 PM</strong><span>42 Oakwood Ave</span></div>
              </div>
              <div className="mock-list">
                <div className="mock-list-item"><span>Confirmation texted</span><b className="blue">Instant</b></div>
                <div className="mock-list-item"><span>Reminder scheduled</span><b className="purple">1 hour prior</b></div>
                <div className="mock-list-item"><span>Lead status</span><b className="green">Tour Confirmed</b></div>
              </div>
            </div>
          </div>
        </div>

        <div className="answered-row reverse reveal">
          <div className="answered-visual">
            <div className="mock-card inbox">
              <div className="mock-inbox-head">
                <span className="ic"><svg width="16" height="16" viewBox="0 0 24 24"><use href="#ic-chat"/></svg></span>
                <div className="grow"><strong>Today's Inbox</strong><span>42 leads across 6 platforms in the last 24 hours</span></div>
                <svg width="15" height="15" viewBox="0 0 24 24" style={{color:"#b7bcc7"}}><use href="#ic-filter"/></svg>
              </div>
              <div className="mock-sources">
                <span>Rent.ca</span><span>RF</span><span>Kijiji</span><span>FB</span><span>Zillow</span><span>Web</span>
              </div>
              <div className="mock-list">
                <div className="mock-list-item"><span>Duplicates removed</span><b>7</b></div>
                <div className="mock-list-item"><span>Top match</span><b className="green">2BR, $1,550 budget</b></div>
                <div className="mock-list-item"><span>Follow up status</span><b className="purple">In progress</b></div>
              </div>
            </div>
          </div>
          <div className="answered-text">
            <div className="dot-icon purple" data-pattern="diamond"></div>
            <h3>Multi Channel Lead Aggregation</h3>
            <p>Every lead from Rentals.ca, RentFaster, Kijiji, Facebook Marketplace, Zillow, and your own site, deduped, ranked, and tracked in one place.</p>
            <span className="tagline">Deduplicated | Auto Ranked</span>
          </div>
        </div>

        <div className="answered-row reveal">
          <div className="answered-text">
            <div className="dot-icon blue" data-pattern="diamond"></div>
            <h3>Connected Property Operations</h3>
            <p>Manage properties and tenants, coordinate maintenance, track rent and expenses, and prepare owner reports with clear visibility across your portfolio.</p>
            <span className="tagline">Property Management | Maintenance | Financials | Owner Reports</span>
          </div>
          <div className="answered-visual">
            <div className="mock-card">
              <div className="mock-row head">
                <span className="ic"><svg width="18" height="18" viewBox="0 0 24 24"><use href="#ic-home"/></svg></span>
                <div><strong>Property Overview</strong><span>42 Oakwood Ave · Illustrative data</span></div>
              </div>
              <div className="mock-list">
                <div className="mock-list-item"><span>Units occupied</span><b className="blue">18 of 20</b></div>
                <div className="mock-list-item"><span>Maintenance</span><b className="blue">3 work orders open</b></div>
                <div className="mock-list-item"><span>Rent collected</span><b className="green">$27,000</b></div>
                <div className="mock-list-item"><span>Property expenses</span><b>$4,200</b></div>
                <div className="mock-list-item"><span>Owner report</span><b className="blue">Pending Review</b></div>
              </div>
            </div>
          </div>
        </div>
        <div className="answered-row reverse reveal">
          <div className="answered-visual">
            <div className="mock-card tech-mock">
              <div className="mock-inbox-head">
                <span className="ic"><svg width="16" height="16" viewBox="0 0 24 24"><use href="#ic-person"/></svg></span>
                <div className="grow"><strong>My Jobs</strong><span>Technician app · Illustrative data</span></div>
                <span className="tech-count">3 assigned</span>
              </div>
              <div className="tech-list">
                <div className="tech-row active"><div><b>WO-014 · Broken window</b><span>Maple House · Unit 2B</span></div><em className="blue">Work in Progress</em></div>
                <div className="tech-row"><div><b>WO-021 · Leaking tap</b><span>Cedar Court · Unit 4A</span></div><em className="purple">Up next</em></div>
                <div className="tech-row"><div><b>WO-009 · Door lock</b><span>Maple House · Unit 1A</span></div><em className="green">Done · needs sign-off</em></div>
              </div>
            </div>
          </div>
          <div className="answered-text">
            <div className="dot-icon purple" data-pattern="diamond"></div>
            <h3>Dedicated Technician App</h3>
            <p>Technicians get a focused app that shows the work orders assigned to them, so they can find each job quickly, complete it and send it back for sign-off.</p>
            <span className="tagline">Assigned Work Orders | Job Progress | Completion Sign-off</span>
          </div>
        </div>
      </div>
    </section>
  )
}
