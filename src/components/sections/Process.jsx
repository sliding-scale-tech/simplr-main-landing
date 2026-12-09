import { useEffect, useRef } from 'react'

// "Go From Call to Live": a pinned, scroll-driven clay 3D story with one station per step.
// The WebGL scene (../pilot/pilotWorld.js) loads lazily as the section nears the viewport.
// The step list, cards and counters are plain DOM, so the copy stays readable and accessible
// without WebGL (the cards then sit in the stage on their own) and under reduced motion
// (the scene follows the scroll without idle animation).

const STEPS = [
  { tag: 'STEP 1', title: 'Book a Demo Call', at: .2,
    body: "Tell us about your portfolio. We'll show you exactly what a recovered lead looks like for your properties." },
  { tag: 'STEP 2', title: 'We Build Your Pilot Agent', at: .53,
    body: 'No months long setup, we configure and launch a working AI agent trained on your listings and workflows.' },
  { tag: 'STEP 3', title: 'Watch It Work, Live', at: .84,
    body: 'Every call, text, and lead shows up in your dashboard from day one, see it working before you commit to anything more.' },
]
// Where each step starts and ends on the scroll timeline (0..1), and when its card shows.
const SPANS = [[0, .34], [.34, .67], [.67, 1]]
const CARDS = [[.13, .31], [.46, .63], [.76, .93]]
const COUNTS = [42, 9, 0]

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ramp = (a, b, p) => clamp((p - a) / (b - a))

export default function Process() {
  const runway = useRef(null)
  const sticky = useRef(null)
  const stage = useRef(null)
  const canvas = useRef(null)
  const steps = useRef([])
  const cards = useRef([])
  const counts = useRef([])

  useEffect(() => {
    const run = runway.current, stick = sticky.current, box = stage.current
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const mobile = matchMedia('(max-width: 900px)'), mid = matchMedia('(max-width: 1180px)')
    let world = null, requested = false, raf = 0, visible = false, closed = false, shown = 0, last = 0, active = -1, navH = 0

    const progress = () => {
      const nav = document.getElementById('nav')?.offsetHeight || 72
      if (nav !== navH) { navH = nav; run.style.setProperty('--nav-h', nav + 'px') }
      const r = run.getBoundingClientRect()
      const len = run.offsetHeight - stick.offsetHeight
      return len > 0 ? clamp((nav - r.top) / len) : 0
    }

    function placeCard(el, pt, i, k) {
      el.style.opacity = k
      el.style.visibility = k > .01 ? 'visible' : 'hidden'
      el.style.setProperty('--k', k)
      if (!pt || mid.matches || !world) { el.style.left = el.style.top = ''; return }
      const W = box.clientWidth, H = box.clientHeight, w = el.offsetWidth, h = el.offsetHeight
      // The camera keeps each station right of centre, so the card sits in the open space on the left.
      let x = Math.min(W * .05, pt[0] - w - 40)
      let y = pt[1] - h * .5 + (i - 1) * 20
      x = clamp(x, 8, W - w - 8); y = clamp(y, 8, H - h - 8)
      el.style.left = x + 'px'; el.style.top = y + 'px'
    }

    function update(p, pts) {
      const step = p < SPANS[1][0] ? 0 : p < SPANS[2][0] ? 1 : 2
      if (step !== active) {
        active = step
        steps.current.forEach((s, i) => { s.classList.toggle('is-active', i === step); s.setAttribute('aria-current', i === step ? 'step' : 'false') })
      }
      steps.current.forEach((s, i) => s.style.setProperty('--fill', ramp(SPANS[i][0], SPANS[i][1], p)))
      const anchors = [pts?.cal, pts?.bot, pts?.mon]
      cards.current.forEach((c, i) => {
        const [a, b] = CARDS[i]
        const k = world ? ramp(a, a + .035, p) * (1 - ramp(b - .035, b, p)) : (i === step ? 1 : 0)
        placeCard(c, anchors[i], i, k)
      })
      const b = ramp(.4, .6, p), c1 = cards.current[1]
      c1.style.setProperty('--b', b); c1.dataset.done = Math.floor(b * 3.01)
      const n = ramp(.76, .9, p)
      counts.current.forEach((el, i) => { if (el) el.textContent = Math.round(COUNTS[i] * (i === 2 ? 1 : n)) })
    }

    function frame(now) {
      raf = 0
      if (closed) return
      const t = now / 1000, dt = Math.min(.1, t - (last || t)); last = t
      const target = progress()
      shown = reduce.matches ? target : shown + (target - shown) * (1 - Math.exp(-dt / .28))
      if (Math.abs(target - shown) < .0004) shown = target
      const pts = world ? world.draw(shown, t, !reduce.matches, mobile.matches || (mid.matches && 'mid')) : null
      update(shown, pts)
      if (visible) raf = requestAnimationFrame(frame)
    }
    const kick = () => { if (!raf && !closed) raf = requestAnimationFrame(frame) }

    // Render only while on screen; load and warm the scene well before it arrives.
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick() })
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || world || requested || box.classList.contains('no-gl')) return
      requested = true; near.disconnect()
      import('../pilot/pilotWorld').then(({ createPilotWorld }) => {
        if (closed) return
        const made = createPilotWorld(canvas.current)
        if (!made) { box.classList.add('no-gl'); kick(); return }
        made.warm().finally(() => {
          if (closed) { made.dispose(); return }
          world = made; box.classList.add('has-gl'); kick()
        })
      }).catch(() => box.classList.add('no-gl'))
    }, { rootMargin: '1600px 0px' })
    io.observe(run); near.observe(run)
    shown = progress(); update(shown, null)
    addEventListener('scroll', kick, { passive: true })
    addEventListener('resize', kick)
    return () => {
      closed = true; io.disconnect(); near.disconnect(); cancelAnimationFrame(raf)
      removeEventListener('scroll', kick); removeEventListener('resize', kick)
      world?.dispose()
    }
  }, [])

  const jump = i => {
    const run = runway.current, stick = sticky.current
    const nav = document.getElementById('nav')?.offsetHeight || 72
    const top = run.getBoundingClientRect().top + scrollY - nav
    scrollTo({ top: top + STEPS[i].at * (run.offsetHeight - stick.offsetHeight), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  return (
    <section id="how-it-works" className="pilot-section">
      <div className="container pilot-intro">
        <h2>Go From Call to Live</h2>
        <p>No long onboarding. No contract required to start, most pilots start running within a week.</p>
      </div>
      <div className="pilot-runway" ref={runway}>
        <div className="pilot-sticky" ref={sticky}>
          <div className="container pilot-grid">
            <ol className="pilot-steps">
              {STEPS.map((s, i) => (
                <li key={s.tag} ref={el => { steps.current[i] = el }}>
                  <button type="button" onClick={() => jump(i)}>
                    <span className="pilot-num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="pilot-text">
                      <span className="pilot-tag">{s.tag}</span>
                      <strong>{s.title}</strong>
                      <span className="pilot-body">{s.body}</span>
                    </span>
                    <span className="pilot-fill" aria-hidden="true"></span>
                  </button>
                </li>
              ))}
            </ol>

            <div className="pilot-stage" ref={stage}>
              <canvas ref={canvas} aria-hidden="true"></canvas>

              <div className="pilot-card" ref={el => { cards.current[0] = el }}>
                <span className="pc-badge"><i></i>Ready to book</span>
                <div className="pc-head">
                  <span className="pc-icon"><svg width="16" height="16" viewBox="0 0 24 24"><use href="#ic-phone" /></svg></span>
                  <strong>Intro Call: Sunridge Portfolio</strong>
                </div>
                <p>Reviewing current leasing pipeline, tools, and biggest gaps.</p>
                <ul>
                  <li><span>Portfolio size</span><b>240 units</b></li>
                  <li><span>Current tools</span><b>Buildium, Google Sheets</b></li>
                  <li><span>Pilot scope</span><b>Lead Recovery</b></li>
                </ul>
              </div>

              <div className="pilot-card" ref={el => { cards.current[1] = el }}>
                <span className="pc-badge blue"><i></i>Configuring</span>
                <div className="pc-head">
                  <span className="pc-icon"><svg width="16" height="16" viewBox="0 0 24 24"><use href="#ic-logo" /></svg></span>
                  <strong>Your Pilot Agent</strong>
                </div>
                <p>Trained on your listings and workflows, not a generic script.</p>
                <ul className="pc-checks">
                  <li><i></i><span>Listings and unit details</span></li>
                  <li><i></i><span>Tour times and booking rules</span></li>
                  <li><i></i><span>Your FAQs and handoffs</span></li>
                </ul>
                <div className="pc-meter"><span></span></div>
              </div>

              <div className="pilot-card" ref={el => { cards.current[2] = el }}>
                <span className="pc-badge green"><i></i>Live in your dashboard</span>
                <div className="pc-head"><strong>This Week's Activity</strong></div>
                <div className="pc-stats">
                  <div><strong ref={el => { counts.current[0] = el }}>42</strong><span>inquiries answered</span></div>
                  <div><strong className="purple" ref={el => { counts.current[1] = el }}>9</strong><span>tours booked</span></div>
                  <div><strong className="green" ref={el => { counts.current[2] = el }}>0</strong><span>missed calls</span></div>
                </div>
                <ul>
                  <li><span>Avg. response time</span><b>38 sec</b></li>
                  <li><span>Coverage</span><b>24/7</b></li>
                </ul>
                <span className="pc-note">Illustrative data</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
