import { useEffect, useRef, useState } from 'react'
import { EXTERNAL } from '../../config/site'
import { chapters, clamp, ramp } from './chapters'

function HeroCopy() {
  return (
    <div className="opening-copy">
      <div className="property-label"><i aria-hidden="true" />Property Operations</div>
      <h1>From answering your next lead to managing your <em>entire portfolio.</em></h1>
      <p>Let your AI assistant answer inquiries, qualify leads, and book tours while your team manages properties, maintenance, rent payments, and owner reports in one connected workspace.</p>
      <div className="opening-actions">
        <a href={EXTERNAL.signIn} target="_blank" rel="noopener" className="btn btn-outline">Try Demo</a>
        <a href="#contact" className="btn btn-black">Book a Call</a>
      </div>
    </div>
  )
}

function Paper() {
  return (
    <div className="story-paper" aria-hidden="true">
      <div className="paper-body"><i className="wing left"/><i className="wing right"/><i className="fold"/></div>
      <div className="issue-face">
        <span className="issue-index">Work order · 014</span>
        <strong>Broken window</strong>
        <p>Cracked living-room pane facing the front garden.</p>
        <dl><div><dt>Property</dt><dd>Maple House · 2B</dd></div><div><dt>Tenant</dt><dd>Maya Chen</dd></div></dl>
      </div>
    </div>
  )
}

function flightPoint(t) {
  return [48+9*t+25*Math.sin(t*Math.PI),48+3*t-22*Math.sin(t*Math.PI)]
}
const airPath=Array.from({length:61},(_,i)=>(i?'L':'M')+flightPoint(i/60).map(v=>v.toFixed(2)).join(' ')).join(' ')

function updatePaper(el, p) {
  const popup = ramp(.115,.182,p)
  const fold = ramp(.295,.395,p)
  const plane = ramp(.405,.48,p) * (1 - ramp(.605,.668,p))
  const flight = ramp(.46,.642,p)
  const opened = ramp(.605,.668,p)
  const settle = ramp(.66,.697,p)
  const scale = (.80 + .20*popup + .065*Math.sin(popup*Math.PI)) * (1-.44*fold) * (1-.46*flight)
  el.style.setProperty('--paper-alpha',popup*(1-settle))
  el.style.setProperty('--paper-scale',scale)
  const [x,y]=flightPoint(flight)
  el.style.setProperty('--paper-x',x+'%')
  el.style.setProperty('--paper-y',y+'%')
  el.style.setProperty('--air-length',1-flight)
  el.style.setProperty('--air-alpha',ramp(.46,.50,p)*(1-ramp(.62,.68,p)))
  el.style.setProperty('--paper-roll', (3*(1-popup)-20*plane+19*Math.sin(flight*2*Math.PI))+'deg')
  el.style.setProperty('--paper-height',(100-33*fold+14*opened)+'%')
  el.style.setProperty('--face-alpha',1-ramp(.29,.345,p))
  el.style.setProperty('--flap-alpha',fold*(1-opened))
  el.style.setProperty('--plane-form',plane)
  el.style.setProperty('--wing-top',(6*plane)+'%')
  el.style.setProperty('--wing-notch',(27*plane)+'%')
  el.style.setProperty('--wing-tail',(20*plane)+'%')
  el.style.setProperty('--plane-tip',(100-100*plane)+'%')
  el.style.setProperty('--plane-crease',(53+35*plane)+'%')
  el.style.setProperty('--plane-tail',(100-41*plane)+'%')
}

export default function WorkOrderStory() {
  const story = useRef(null), pin = useRef(null), stage = useRef(null), api = useRef(null)
  const position = useRef(0)
  const [index,setIndex] = useState(0)
  const [still,setStill] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [manual,setManual] = useState(0)
  const chapter = chapters[index]
  const scrollToChapter = useRef(null)

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => {setStill(mq.matches);setManual(0)}
    mq.addEventListener('change',change)
    return () => mq.removeEventListener('change',change)
  }, [])

  useEffect(() => {
    let frame=0, closed=false, loading=false, lastSize=''
    const el=story.current, scene=stage.current, sticky=pin.current
    const outer=el.querySelector('.story-runway')
    const nav=document.querySelector('#nav')
    function update() {
      frame=0
      const navHeight=Math.round(nav?.getBoundingClientRect().height||64)
      el.style.setProperty('--nav-h',navHeight+'px')
      const rect=outer.getBoundingClientRect()
      const p=still ? chapters[manual].position : clamp((navHeight-rect.top)/Math.max(1,outer.offsetHeight-sticky.offsetHeight))
      const size=scene.clientWidth+'x'+scene.clientHeight
      if (p===position.current && size===lastSize) return
      lastSize=size
      position.current=p
      const active=chapters.findLastIndex(item=>p>=item.start)
      setIndex(active)
      el.style.setProperty('--story-progress',p)
      el.style.setProperty('--pin-alpha',1-ramp(.075,.14,p))
      el.style.setProperty('--opening-alpha',1-ramp(.02,.098,p))
      el.style.setProperty('--story-copy-alpha',ramp(.075,.13,p))
      el.style.setProperty('--seal-alpha',ramp(.708,.737,p)*(1-ramp(.815,.858,p)))
      el.style.setProperty('--done-alpha',ramp(.922,.973,p))
      el.style.setProperty('--marker-x',(57-6*ramp(0,.14,p))+'%')
      updatePaper(el,p)
      if (!still && !loading && p>0 && p<1 && rect.bottom>navHeight) {
        loading=true
        const canvas=document.createElement('canvas')
        const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
        const film=()=>import('./film').then(({createFilm})=>closed?null:createFilm(scene,()=>position.current,()=>closed))
        const prepare=context
          ? import('./renderWorld').then(({createWorld})=>closed?null:createWorld(scene,()=>position.current,()=>closed,canvas,context)).then(world=>world||film()).catch(film)
          : film()
        prepare.then(world=>{
          if (!world) return
          if (closed) world.dispose()
          else {api.current=world;world.draw(position.current)}
        }).catch(()=>{}) // The chapter art remains usable without accelerated graphics.
      }
      if (rect.bottom>=navHeight && rect.top<innerHeight) api.current?.draw(p)
    }
    function schedule(){if (!frame) frame=requestAnimationFrame(update)}
    if (scrollToChapter.current !== null) {
      const active=scrollToChapter.current
      scrollToChapter.current=null
      const top=scrollY+outer.getBoundingClientRect().top-(nav?.offsetHeight||64)
      window.scrollTo({top:top+(still?0:chapters[active].position*(outer.offsetHeight-sticky.offsetHeight)),behavior:'instant'})
    }
    update()
    const observer=new ResizeObserver(schedule)
    observer.observe(outer);observer.observe(sticky);if(nav)observer.observe(nav)
    window.addEventListener('scroll',schedule,{passive:true})
    window.addEventListener('resize',schedule)
    return ()=>{
      closed=true;cancelAnimationFrame(frame);observer.disconnect()
      window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)
      api.current?.dispose();api.current=null
    }
  },[still,manual])

  function jump(i) {
    if(still) {scrollToChapter.current=i;setManual(i);return}
    const runway=story.current.querySelector('.story-runway')
    const y=window.scrollY+runway.getBoundingClientRect().top-document.querySelector('#nav').offsetHeight
    window.scrollTo({top:y+chapters[i].position*(runway.offsetHeight-pin.current.offsetHeight),behavior:'instant'})
  }
  return (
    <section className={'work-story'+(still?' still-story':'')} id="top" ref={story} data-chapter={index}>
      <div className="opening-sleeve"><div className="opening-grid"><HeroCopy /></div></div>
      <div className="story-runway">
        <div className="story-sticky" ref={pin}>
          <div className="story-main">
            <div className="story-narrative" aria-live={still ? "polite" : "off"}>
              {index>0 && <div key={chapter.label}><div className="property-label"><i/>Illustrative work order</div><h2>{chapter.title}</h2><p>{chapter.body}</p>
                {index===1 && <span className="story-record">WO–014 &nbsp; / &nbsp; Maya Chen · Maple House, Unit 2B</span>}
              </div>}
            </div>
            <figure className="property-stage" aria-label={chapter.alt}>
              <div className="studio-ring" aria-hidden="true"/>
              <div className="model-ground" aria-hidden="true"/>
              <img className="model-poster" src={'/story/'+chapter.image+'.webp'} alt="" fetchPriority={index===0?'high':'auto'} />
              <div className="world-canvas" ref={stage} aria-hidden="true"/>
              <div className="window-marker" aria-hidden="true"><span/>Broken window</div>
              <svg className="flight-trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <defs><mask id="air-trail"><path d={airPath} pathLength="1" strokeDasharray="1" strokeDashoffset="var(--air-length,1)" stroke="white" strokeWidth="2" fill="none"/></mask></defs>
                <path d={airPath} stroke="var(--blue-text)" strokeWidth=".32" strokeDasharray=".6 1" fill="none" mask="url(#air-trail)"/>
              </svg>
              <Paper />
              <div className="approval-seal" aria-hidden="true">Approved</div>
              <div className="completion-pin" aria-hidden="true">✓ &nbsp; Repair complete</div>
              <figcaption><span>{index===3?'Asset manager’s desk':'Maple House'}</span><i/>{index===3?'Work order 014':'Unit 2B'}</figcaption>
            </figure>
          </div>
          <div className="story-bar">
            <div className="story-guide"><span className="scroll-glyph" aria-hidden="true"/>{still?'Explore the repair':'Scroll the repair'}</div>
            <nav className="chapter-nav" aria-label="Work order chapters">
              {chapters.map((item,i)=><button key={item.label} type="button" aria-current={index===i?'step':undefined} onClick={()=>jump(i)}>{item.label}</button>)}
            </nav>
            <div className="story-options"><button type="button" className="skip-story" aria-pressed={still} onClick={()=>{
              scrollToChapter.current=index;setManual(index);setStill(!still)
            }}>Still view</button><a className="skip-story" href="#portfolio-preview">Skip story</a></div>
          </div>
        </div>
      </div>
    </section>
  )
}
