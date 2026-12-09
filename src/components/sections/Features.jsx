export default function Features() {
  return (
    <section id="features" className="cards4-section">
      <div className="container">
        <div className="section-head">
          <h2 className="reveal">One workspace for the work behind every property.</h2>
          <p className="reveal delay-1">Keep leasing, property records, maintenance, and financial workflows connected as your portfolio grows.</p>
        </div>

        <div className="cards4">
          <div className="feature-card reveal">
            <div className="pillar-art"><img loading="lazy" width="490" height="330" src="/story/leasing.webp" alt="" /></div>
            <h3>AI Reception &amp; Leasing</h3>
            <p>Capture rental inquiries, qualify prospects, and coordinate tours with around-the-clock AI reception.</p>
            <span className="tagline">Keep your leasing pipeline moving.</span>
          </div>
          <div className="feature-card reveal delay-1">
            <div className="pillar-art"><img loading="lazy" width="490" height="330" src="/story/records.webp" alt="" /></div>
            <h3>Property &amp; Tenant Management</h3>
            <p>Organize properties, units, tenant details, lease information, and assigned managers in one place.</p>
            <span className="tagline">Know what belongs to every unit.</span>
          </div>
          <div className="feature-card reveal delay-2">
            <div className="pillar-art"><img loading="lazy" width="490" height="330" src="/story/maintenance.webp" alt="" /></div>
            <h3>Maintenance &amp; Work Orders</h3>
            <p>Review requests, assign technicians, track progress, and manage completion sign-off.</p>
            <span className="tagline">Keep every job accountable.</span>
          </div>
          <div className="feature-card reveal delay-3">
            <div className="pillar-art"><img loading="lazy" width="490" height="330" src="/story/payments.webp" alt="" /></div>
            <h3>Payments &amp; Owner Reporting</h3>
            <p>Track rent payments, review bank transfers, record expenses, and prepare monthly owner reports.</p>
            <span className="tagline">See what came in and what goes out.</span>
          </div>
        </div>
      </div>
    </section>
  )
}
