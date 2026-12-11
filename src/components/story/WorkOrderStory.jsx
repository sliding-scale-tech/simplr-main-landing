import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { centred, chapters, clamp, ramp } from './chapters'

function HeroCopy() {
  return (
    <div className="opening-copy">
      <h1>From answering your next lead to managing your <em>entire portfolio.</em></h1>
      <p>Let your AI assistant answer inquiries, qualify leads, and book tours while your team manages properties, maintenance, rent payments, and owner reports in one connected workspace.</p>
      <div className="opening-actions">
        <a href="#contact" className="btn btn-black">Book a Call</a>
      </div>
    </div>
  )
}

// Where the journey lands: the same hero slot, now summing up what the story showed.
function SummaryCopy({ active }) {
  return (
    <div className="summary-copy" aria-hidden={!active} inert={active ? undefined : true}>
      <h2>From the first call to the <em>finished job.</em></h2>
      <p>Simplr’s AI answers inquiries and tenant calls around the clock. Your team runs leasing, properties, work orders, technicians, payment approvals and owner reports in one place.</p>
      <ul className="summary-points">
        <li>AI leasing</li><li>Property records</li><li>Work orders</li><li>Technician app</li><li>Payment approvals</li><li>Owner reports</li>
      </ul>
      <div className="opening-actions">
        <a href="#contact" className="btn btn-black">Book a Call</a>
      </div>
    </div>
  )
}

function CallPhone({ phoneRef }) {
  return (
    <div className="call-phone" ref={phoneRef} aria-hidden="true">
      <div className="call-head">
        <span className="call-avatar">S</span>
        <span className="call-who"><strong>Simplr AI</strong><span>Maple House line · 2:14 AM</span></span>
        <span className="call-live"><i />Live</span>
      </div>
      <div className="call-screen" />
      <div className="call-foot"><span className="call-wave"><i /><i /><i /><i /><i /></span><span className="call-end" /></div>
    </div>
  )
}

function Paper({ paperRef }) {
  return (
    <div className="story-paper" ref={paperRef} aria-hidden="true">
      <div className="paper-body"><i className="wing left"/><i className="wing right"/><i className="fold"/></div>
      <div className="transcript-face">
        <span className="issue-index">Live transcript</span>
        <p className="bubble ai b1">Hi, this is Simplr for Maple House. How can I help?</p>
        <p className="bubble tenant b2">The living-room window in 2B is cracked.</p>
        <p className="bubble ai b3">Thanks, Maya. I’ve logged it for Unit 2B and sent it for review.</p>
      </div>
      <div className="issue-face">
        <span className="issue-index">Work order · 014</span>
        <strong>Broken window</strong>
        <p>Cracked living-room pane, reported by phone.</p>
        <dl>
          <div><dt>Property</dt><dd>Maple House · 2B</dd></div>
          <div><dt>Tenant</dt><dd>Maya Chen</dd></div>
          <div><dt>Status</dt><dd className="wo-status">Asset Manager Review</dd></div>
        </dl>
      </div>
    </div>
  )
}

function TechApp({ techRef }) {
  return (
    <div className="tech-app" ref={techRef} aria-hidden="true">
      <span className="tech-app-head">Simplr technician app</span>
      <strong>My jobs</strong>
      <div className="tech-job">
        <span className="tech-job-id">WO-014</span>
        <span className="tech-job-title">Broken window</span>
        <span className="tech-job-where">Maple House · 2B</span>
        <span className="tech-job-state">✓ Completed, needs sign-off</span>
      </div>
    </div>
  )
}

// Positions follow the objects on screen. Fallbacks (fractions of the stage box) cover the
// poster and film views, which have no live 3D positions to report.
const fallbackPoints = {
  window: [.62, .47], phone: [.36, .42], stamp: [.48, .44], doc: [.5, .48], tenant: [.38, .3], tech: [.62, .34],
}

const lerp = (a, b, t) => a + (b - a) * t
function relRect(el, origin) {
  const r = el.getBoundingClientRect()
  return { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height }
}

export default function WorkOrderStory() {
  const story = useRef(null), pin = useRef(null), stage = useRef(null), api = useRef(null)
  const anchor = useRef(null), dock = useRef(null), centre = useRef(null), filmMount = useRef(null)
  const phoneEl = useRef(null), paperEl = useRef(null), techEl = useRef(null), caption = useRef(null)
  const position = useRef(0), frameRef = useRef(null), points = useRef(null)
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

  // Layout effect: the stage is placed before the first paint, so it never jumps into place.
  useLayoutEffect(() => {
    let frame=0, closed=false, loading=false, lastKey='', shown=null, lastTime=0, warm=false
    let lastNav=-1, lastIndex=-1, lastOpening='', velocity=0, resting=true
    // Warm the 3D world before the first scroll: on the visitor's first sign of activity, or
    // a few seconds after the page settles, so the first journey into the story no longer
    // waits on downloads and shader compiles (and first paint never competes with them).
    const arm=()=>{if(warm||closed)return;warm=true;lastKey='';schedule()}
    const wake=['pointermove','pointerdown','touchstart','keydown','wheel']
    const opts={passive:true,once:true}
    let idleTimer=0
    const settle=()=>{
      idleTimer=setTimeout(()=>('requestIdleCallback' in window?requestIdleCallback(arm,{timeout:1500}):arm()),3000)
    }
    if (document.readyState==='complete') settle(); else addEventListener('load',settle,{once:true})
    for (const type of wake) addEventListener(type,arm,opts)
    // The story eases toward the scroll position instead of jumping to it, so a key press
    // or wheel notch glides through the scene (scrolling itself is never hijacked).
    const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
    const el=story.current, scene=stage.current, sticky=pin.current
    const outer=el.querySelector('.story-runway')
    const nav=document.querySelector('#nav')
    // Smoothness: every frame reads nothing from the page. Sizes are measured once (and again
    // whenever something resizes), then each frame only writes. Values are written to the
    // element that uses them, and only when they change, so the browser restyles a few small
    // boxes instead of the whole stage, with no forced layouts mid-frame.
    const overlays=sticky.querySelector('.story-overlays'), summary=sticky.querySelector('.summary-copy')
    const targets={ax:anchor.current,ay:anchor.current,aw:anchor.current,ah:anchor.current,centred:anchor.current,
      'stage-bottom':scene,'caption-alpha':caption.current,'summary-alpha':summary}
    const written=new Map()
    const set=(name,value)=>{
      const target=targets[name.slice(2)]||overlays
      if (typeof value==='number') value=String(Math.round(value*10000)/10000)
      else if (value.endsWith('px')) value=(Math.round(parseFloat(value)*100)/100)+'px'
      if (written.get(name)===value) return
      written.set(name,value);target.style.setProperty(name,value)
    }
    const m={}
    function measure() {
      const box=sticky.getBoundingClientRect()
      m.W=sticky.clientWidth;m.H=sticky.clientHeight
      m.navHeight=Math.round(nav?.getBoundingClientRect().height||64)
      m.runway=Math.max(1,outer.offsetHeight-sticky.offsetHeight)
      m.dock=relRect(dock.current,box);m.centre=relRect(centre.current,box)
      const cap=caption.current?.getBoundingClientRect()
      m.cap=cap?{top:cap.top-box.top,left:cap.left-box.left,height:cap.height}:null
      const ph=phoneEl.current, screen=ph.querySelector('.call-screen')
      m.phone={w:ph.offsetWidth,h:ph.offsetHeight}
      m.screen={x:screen.offsetLeft,y:screen.offsetTop,w:screen.offsetWidth,h:screen.offsetHeight}
      m.tech={w:techEl.current.offsetWidth,h:techEl.current.offsetHeight}
    }

    function layoutOverlays(p, f, W, H) {
      const pts=points.current||Object.fromEntries(Object.entries(fallbackPoints).map(([k,[x,y]])=>[k,[f.x+x*f.w,f.y+y*f.h]]))
      const mobile=W<761
      const gutter=Math.max(16,Math.min(84,W*.05))
      const cap=m.cap
      const captionTop=mobile?H-90:Math.min(cap&&cap.height?cap.top-18:H,H-90-Math.max(cap?.height||0,H<700?150:190))
      const bottom=mobile?f.y+f.h-8:H-90
      const fit=(x,y,w,h,limit=bottom)=>[Math.min(Math.max(x,gutter),W-gutter-w),Math.max(12,Math.min(y,limit-h))]

      // Broken-window pin, top right of the pane.
      const [wx,wy]=pts.window
      set('--wm-x',wx+'px');set('--wm-y',wy+'px')
      set('--pin-alpha',1-ramp(.17,.2,p))
      set('--done-alpha',ramp(.82,.85,p)*(1-ramp(.885,.91,p)))

      // The phone sits beside Maya; the paper rides in its screen until the call ends.
      const pw=m.phone.w, phh=m.phone.h
      const [tx]=pts.tenant, [,py]=pts.phone
      // Desktop: left of Maya, but never over the caption card: if it would overlap,
      // it moves to the centre-left, just right of the caption, at full height.
      let side=mobile?gutter:tx-pw-Math.max(36,W*.035), limit=mobile?bottom:captionTop
      if (!mobile) {
        const capRight=(cap?cap.left:gutter)+Math.min(410,W*.32)
        // Blend between the two placements over 60px instead of switching, so the card never
        // teleports when Maya drifts across the boundary.
        const k=ramp(capRight+80,capRight+20,side)
        side=lerp(side,Math.max(side,capRight+28),k);limit=lerp(captionTop,H-92,k)
      }
      const [phx,phy]=fit(side,py-phh*.45,pw,phh,limit)
      const phoneIn=ramp(.2,.228,p), phoneOut=ramp(.34,.375,p)
      set('--phone-x',phx+'px');set('--phone-y',(phy+(1-phoneIn)*24)+'px')
      set('--phone-alpha',phoneIn*(1-phoneOut))
      set('--b1',ramp(.232,.245,p));set('--b2',ramp(.26,.273,p));set('--b3',ramp(.29,.303,p))

      const screen={offsetWidth:m.screen.w,offsetHeight:m.screen.h}
      const sx=phx+m.screen.x, sy=phy+(1-phoneIn)*24+m.screen.y
      const size=mobile?Math.min(200,W*.5):Math.min(260,Math.max(210,W*.17))
      const morph=ramp(.345,.40,p)
      const cx=f.x+f.w/2, cy=f.y+f.h*(mobile?.48:.46)
      // While the plane glides, the world scrolls up past it (house out, office in), so it
      // reads as flying down into the office. It then settles onto the desk's sheet.
      const flight=ramp(.47,.585,p), land=ramp(.55,.585,p)
      const [dx,dy]=pts.doc
      const sway=Math.sin(flight*Math.PI)
      const px=lerp(lerp(sx+screen.offsetWidth/2,cx,morph)+sway*W*.07,dx,land)
      const pyy=lerp(lerp(sy+screen.offsetHeight/2,cy,morph)+H*.12*flight,dy,land)
      set('--paper-x',px+'px');set('--paper-y',pyy+'px')
      set('--paper-w',lerp(screen.offsetWidth,size,morph)+'px')
      set('--paper-h',lerp(screen.offsetHeight,size,morph)+'px')
      updatePaper(p)

      // Approval seal and label beside the stamp.
      const [stx,sty]=pts.stamp
      const [ax,ay]=fit(stx+Math.min(70,W*.05),sty-150,230,96)
      set('--seal-x',ax+'px');set('--seal-y',ay+'px')
      set('--seal-alpha',ramp(.655,.672,p)*(1-ramp(.735,.755,p)))

      // The technician's app beside him at the finish.
      const tw=m.tech.w, th=m.tech.h
      const [kx,ky]=pts.tech
      const [tax,tay]=fit(mobile?W-gutter-tw:Math.max(kx+Math.max(40,W*.04),f.x+f.w*.7),mobile?f.y+f.h-th-6:ky-th*.35,tw,th)
      set('--tech-x',tax+'px');set('--tech-y',tay+'px')
      set('--tech-alpha',ramp(.81,.845,p)*(1-ramp(.885,.91,p)))
    }

    function update(now=performance.now()) {
      frame=0
      if (closed) return
      if (!m.W) measure()
      const navHeight=m.navHeight
      if (navHeight!==lastNav) {lastNav=navHeight;el.style.setProperty('--nav-h',navHeight+'px')}
      // The only read per frame: where the runway is. Nothing has been written yet this
      // frame, so this never forces a layout.
      const rect=outer.getBoundingClientRect()
      const target=still ? chapters[manual].position : clamp((navHeight-rect.top)/m.runway)
      if (shown===null||still||calm) {shown=target;velocity=0}
      else {
        // A critically damped spring (position and speed both ease), not a plain lerp. A lerp
        // jumps to full speed on each wheel notch, which reads as stutter here because one notch
        // moves the camera a long way. The spring ramps speed up and down, so the glide stays
        // continuous. When the loop wakes from rest the elapsed time is idle time, not a frame:
        // count it as one frame so the first step never leaps.
        const dt=resting?1/60:Math.min(.05,Math.max(.001,(now-lastTime)/1000))
        const omega=2/.38, x=omega*dt, decay=1/(1+x+.48*x*x+.235*x*x*x)
        const change=shown-target, temp=(velocity+omega*change)*dt
        velocity=(velocity-omega*temp)*decay
        shown=target+(change+temp)*decay
        if (Math.abs(target-shown)<.00015&&Math.abs(velocity)<.0005) {shown=target;velocity=0}
      }
      resting=shown===target
      lastTime=now
      if (shown!==target) schedule()
      const p=shown
      const W=m.W, H=m.H
      const key=p+':'+W+'x'+H
      if (key===lastKey) return
      lastKey=key
      position.current=p
      const active=chapters.findLastIndex(item=>p>=item.start)
      if (active!==lastIndex) {lastIndex=active;setIndex(active)}
      const opening=String(Math.round((1-ramp(.012,.06,p))*10000)/10000)
      if (opening!==lastOpening) {lastOpening=opening;el.style.setProperty('--opening-alpha',opening)}

      // Glide the stage box between the docked hero slot and the centred stage.
      const a=m.dock, b=m.centre, c=centred(p)
      const f={x:lerp(a.x,b.x,c),y:lerp(a.y,b.y,c),w:lerp(a.w,b.w,c),h:lerp(a.h,b.h,c)}
      frameRef.current=f
      set('--ax',f.x+'px');set('--ay',f.y+'px');set('--aw',f.w+'px');set('--ah',f.h+'px')
      set('--stage-bottom',Math.max(0,H-(f.y+f.h))+'px')
      set('--centred',c)
      set('--caption-alpha',ramp(.075,.1,p)*(1-ramp(.885,.9,p)))
      set('--summary-alpha',ramp(.935,.985,p))

      if (!still && !loading && (p>0||warm) && p<1 && rect.bottom>navHeight) {
        loading=true
        const canvas=document.createElement('canvas')
        const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})
        const film=()=>import('./film').then(({createFilm})=>closed?null:createFilm(filmMount.current,()=>position.current,()=>closed))
        const prepare=context
          ? import('./renderWorld').then(({createWorld})=>closed?null:createWorld(scene,()=>position.current,()=>closed,canvas,context,pts=>{points.current=pts})).then(world=>world||film()).catch(film)
          : film()
        prepare.then(world=>{
          if (!world) return
          if (closed) world.dispose()
          else {api.current=world;lastKey='';schedule()}
        }).catch(()=>{}) // The chapter art remains usable without accelerated graphics.
      }
      if (rect.bottom>=navHeight && rect.top<innerHeight) api.current?.draw(p,f,W,H)
      layoutOverlays(p,f,W,H)
    }

    function updatePaper(p) {
      const fold=ramp(.42,.46,p)
      const plane=ramp(.455,.485,p)
      const flight=ramp(.47,.585,p)
      const scale=(1-.18*fold)*(1-.55*flight)
      set('--paper-alpha',ramp(.205,.23,p)*(1-ramp(.568,.592,p)))
      set('--paper-scale',scale)
      set('--paper-roll',(-14*plane+16*Math.sin(flight*2*Math.PI))+'deg')
      set('--paper-tilt',(28*plane*(1-flight*.4))+'deg')
      set('--paper-height',(100-33*fold)+'%')
      set('--screen-alpha',1-ramp(.355,.385,p))
      set('--face-alpha',ramp(.37,.4,p)*(1-ramp(.42,.44,p)))
      set('--flap-alpha',fold)
      set('--plane-form',plane)
      set('--wing-top',(6*plane)+'%')
      set('--wing-notch',(27*plane)+'%')
      set('--wing-tail',(20*plane)+'%')
      set('--plane-tip',(100-100*plane)+'%')
      set('--plane-crease',(53+35*plane)+'%')
      set('--plane-tail',(100-41*plane)+'%')
    }

    function schedule(){if (!frame) frame=requestAnimationFrame(update)}
    if (scrollToChapter.current !== null) {
      const active=scrollToChapter.current
      scrollToChapter.current=null
      const top=scrollY+outer.getBoundingClientRect().top-(nav?.offsetHeight||64)
      window.scrollTo({top:top+(still?0:chapters[active].position*(outer.offsetHeight-sticky.offsetHeight)),behavior:'instant'})
    }
    update()
    // Re-measure only when something actually changes size (viewport, fonts, chapter copy,
    // the mobile dock easing between heights). The callback runs after layout, so it is cheap.
    const observer=new ResizeObserver(()=>{measure();lastKey='';schedule()})
    for (const node of [outer,sticky,nav,dock.current,centre.current,caption.current,phoneEl.current,techEl.current]) if (node) observer.observe(node)
    window.addEventListener('scroll',schedule,{passive:true})
    window.addEventListener('resize',schedule)
    return ()=>{
      closed=true;cancelAnimationFrame(frame);observer.disconnect();clearTimeout(idleTimer)
      removeEventListener('load',settle);for (const type of wake) removeEventListener(type,arm,opts)
      window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)
      api.current?.dispose();api.current=null;points.current=null
    }
  },[still,manual])

  function jump(i) {
    if(still) {scrollToChapter.current=i;setManual(i);return}
    const runway=story.current.querySelector('.story-runway')
    const y=window.scrollY+runway.getBoundingClientRect().top-document.querySelector('#nav').offsetHeight
    window.scrollTo({top:y+chapters[i].position*(runway.offsetHeight-pin.current.offsetHeight),behavior:'instant'})
  }
  const last=index===chapters.length-1
  return (
    <section className={'work-story'+(still?' still-story':'')} id="top" ref={story} data-chapter={index}>
      <div className="opening-sleeve"><div className="opening-grid"><HeroCopy /></div></div>
      <div className="story-runway">
        <div className="story-sticky" ref={pin}>
          <div className="slot-centre" ref={centre} aria-hidden="true" />
          <figure className="property-stage" ref={anchor} aria-label={chapter.alt}>
            <div className="studio-ring" aria-hidden="true"/>
            <div className="model-ground" aria-hidden="true"/>
            <img className="model-poster" src={'/story/'+chapter.image+'.webp'} srcSet={`/story/${chapter.image}-480.webp 480w, /story/${chapter.image}-640.webp 640w, /story/${chapter.image}.webp 920w`} sizes="(max-width: 760px) 88vw, 46vw" width="920" height="800" alt="" fetchPriority={index===0?'high':'auto'} />
            <div className="film-mount" ref={filmMount} aria-hidden="true"/>
          </figure>
          <div className="world-canvas" ref={stage} aria-hidden="true"/>
          <div className="story-main">
            <div className="story-left">
              <div className="beat-caption" ref={caption} aria-live={still ? 'polite' : 'off'}>
                {index===0 && <div className="beat-intro" key="intro"><span className="beat-step">One repair, start to finish</span><p>Scroll to follow a broken window from the tenant’s call to the finished job.</p></div>}
                {index>0 && !last && <div key={chapter.label}>
                  <span className="beat-step">{String(index).padStart(2,'0')} / {String(chapters.length-2).padStart(2,'0')}<i aria-hidden="true"/>{chapter.eyebrow}</span>
                  <h2>{chapter.title}</h2>
                  <p>{chapter.body}</p>
                </div>}
              </div>
              <SummaryCopy active={last} />
            </div>
            <div className="slot-dock" ref={dock} aria-hidden="true" />
          </div>
          <div className="story-overlays" aria-hidden="true">
            <div className="window-marker"><span/>Broken window</div>
            <div className="completion-pin">✓ New pane fitted</div>
            <CallPhone phoneRef={phoneEl} />
            <Paper paperRef={paperEl} />
            <div className="approval-seal"><span className="seal-mark">Approved</span><span className="seal-note">Signed off by the asset manager</span></div>
            <TechApp techRef={techEl} />
          </div>
          <div className="story-bar">
            <div className="story-guide"><span className="scroll-glyph" aria-hidden="true"/><span className="story-hint">{still?'Explore the repair':'Scroll the repair'}</span><span className="story-now">{chapter.short}</span></div>
            <nav className="chapter-nav" aria-label="Work order chapters">
              {chapters.map((item,i)=><button key={item.label} type="button" aria-current={index===i?'step':undefined} onClick={()=>jump(i)}><span>{item.short}</span></button>)}
            </nav>
          </div>
        </div>
      </div>
    </section>
  )
}
