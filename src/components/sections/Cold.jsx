// Three costs of disconnected operations, each with a small illustrative scene.
// Figures and messages in the scenes are illustrative; the $140K claim is the brief's, still unsourced.
const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']
const VACANT = new Set([2, 3, 8])
const PILE = ['Leak · Unit 4A', 'Tour request', 'Rent question', 'Owner update', 'Lockout · Unit 1C', 'Noise complaint']

const tilt = (e) => {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

export default function Cold() {
  return (
    <section className="cold-section ops-section">
      <div className="container">
        <div className="ops-head">
          <h2 className="reveal">Disconnected operations cost you revenue, time, and tenant trust.</h2>
          <p className="reveal delay-1">Missed leasing opportunities, constant follow-ups, and unresolved maintenance put pressure on your entire portfolio. Your team feels the workload, your tenants feel the delays, and your business bears the cost.</p>
        </div>

        <div className="ops-grid">
          <article className="ops-card ops-revenue reveal" onPointerMove={tilt}>
            <div className="ops-scene" aria-hidden="true">
              <div className="ops-ledger">
                <div className="ops-ledger-head"><span>Unit 12 · rent roll</span><b>3 vacant months</b></div>
                <div className="ops-months">
                  {MONTHS.map((m, i) => <span key={i} className={VACANT.has(i) ? 'gap' : ''} style={{ '--i': i }}>{m}</span>)}
                </div>
                <div className="ops-drain"><i /><span className="drop d1" /><span className="drop d2" /><span className="drop d3" /></div>
              </div>
            </div>
            <div className="ops-body">
              <span className="ops-kicker coral">Revenue</span>
              <h3>$140K lost</h3>
              <ul>
                <li>200 unit portfolio loses roughly $140K</li>
                <li>one property manager's salary, gone</li>
                <li>Lost silently, in the gap between leases no one's tracking</li>
              </ul>
            </div>
          </article>

          <article className="ops-card ops-team reveal delay-1" onPointerMove={tilt}>
            <div className="ops-scene" aria-hidden="true">
              <div className="ops-inbox"><span>Team inbox</span><b>47 unread</b></div>
              <div className="ops-pile">
                {PILE.map((t, i) => <span key={t} style={{ '--i': i }}><i />{t}</span>)}
              </div>
            </div>
            <div className="ops-body">
              <span className="ops-kicker orange">Time</span>
              <h3>Team burnout</h3>
              <ul>
                <li>Team drowns in reactive triage</li>
                <li>Owners get overwhelmed instead of closing leases</li>
                <li>Lost to exhaustion, not to a better offer.</li>
              </ul>
            </div>
          </article>

          <article className="ops-card ops-trust reveal delay-2" onPointerMove={tilt}>
            <div className="ops-scene" aria-hidden="true">
              <div className="ops-calls">
                {['Unit 2B · 9:42 PM', 'Unit 2B · 10:15 PM', 'Unit 2B · 7:03 AM'].map((t, i) => (
                  <span key={t} style={{ '--i': i }}><i>↙</i>Missed call<em>{t}</em></span>
                ))}
              </div>
              <div className="ops-review">
                <span className="stars">★<s>★★★★</s></span>
                <p>"Nobody called me back about the leak."</p>
              </div>
            </div>
            <div className="ops-body">
              <span className="ops-kicker blue">Trust</span>
              <h3>Tenant gaps</h3>
              <ul>
                <li>Unorganized maintenance calls get missed</li>
                <li>Identifying damages after they've already cost you</li>
                <li>Tenant leaves a review before you even hear about it</li>
              </ul>
            </div>
          </article>
        </div>
        <p className="ops-note">Scenes are illustrative.</p>
      </div>
    </section>
  )
}
