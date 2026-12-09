// "Go From Call to Live": a clay miniature island with one station per step.
// Step 1 (left):   a desk, a wall calendar and a ringing phone. A date pops out and a pin drops on it.
// Step 2 (centre): the pilot agent assembles itself while listing cards slide in on a conveyor.
// Step 3 (right):  a dashboard monitor fills with bars while inquiries fly in from phones around it.
// A small "lead" token hops from station to station so the eye follows one continuous story.
// draw(p, t) renders scroll progress p (0..1) at time t (seconds) and returns the projected
// anchor points that the page pins its cards to.
import {
  ACESFilmicToneMapping, AmbientLight, Color, ConeGeometry, CylinderGeometry, DirectionalLight,
  DoubleSide, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  OrthographicCamera, PCFSoftShadowMap, RingGeometry, Scene, SphereGeometry, TorusGeometry,
  Vector3, WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
const ramp=(a,b,p)=>clamp((p-a)/(b-a))
const smooth=t=>t*t*(3-2*t)
const back=t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)}
const lerp=(a,b,t)=>a+(b-a)*t

const C={cream:0xf4efe6,sand:0xe8e0d1,white:0xfbfaf7,sky:0xdfe7f3,sky2:0xaec3e0,blue:0x2c3ea3,
  blue2:0x5a78e0,navy:0x26305c,green:0x7fbf8e,leaf:0x9ccf8f,yellow:0xe8b64e,coral:0xe98a63,tile:0xeef1f6}

const mats=new Map()
const mat=(color,extra={})=>{
  const k=color+JSON.stringify(extra)
  if(!mats.has(k))mats.set(k,new MeshStandardMaterial({color,roughness:.62,metalness:0,...extra}))
  return mats.get(k)
}
const rb=(w,h,d,color,r=Math.min(w,h,d)*.28)=>new Mesh(new RoundedBoxGeometry(w,h,d,3,r),mat(color))
const cyl=(rt,rb_,h,color,seg=32)=>new Mesh(new CylinderGeometry(rt,rb_,h,seg),mat(color))
const ball=(r,color,extra)=>new Mesh(new SphereGeometry(r,28,20),mat(color,extra))
const at=(m,x,y,z)=>{m.position.set(x,y,z);return m}

export const X1=-4.6,X2=0,X3=4.6

function tree(x,z,s=1){
  const g=new Group()
  g.add(at(cyl(.06*s,.08*s,.4*s,0xb98a5e),0,.2*s,0))
  g.add(at(ball(.34*s,C.leaf),0,.62*s,0),at(ball(.24*s,C.green),.14*s,.86*s,.04*s))
  return at(g,x,0,z)
}

function phoneMesh(){
  const g=new Group()
  g.add(rb(.24,.44,.035,C.navy,.03))
  const screen=at(rb(.2,.36,.01,C.sky2,.004),0,.01,.018)
  g.add(screen)
  return g
}

export function createPilotWorld(canvas){
  let renderer
  try{renderer=new WebGLRenderer({canvas,alpha:true,antialias:true})}catch{return null}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75))
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFSoftShadowMap
  renderer.toneMapping=ACESFilmicToneMapping;renderer.toneMappingExposure=1.05
  renderer.setClearColor(new Color(0xffffff),0)

  const scene=new Scene()
  scene.add(new HemisphereLight(0xfff9e9,0xcfdbe6,2.1),new AmbientLight(0xffffff,.3))
  const key=new DirectionalLight(0xffe9cf,2.6)
  key.position.set(-6,10,8);key.castShadow=true;key.shadow.mapSize.set(2048,1024)
  Object.assign(key.shadow.camera,{left:-9,right:9,top:5,bottom:-5,near:.5,far:30})
  key.shadow.normalBias=.02;key.shadow.radius=4
  scene.add(key)
  const rim=new DirectionalLight(0xdcecff,1.1);rim.position.set(6,5,-5);scene.add(rim)

  // ---------- island ----------
  const island=new Group();scene.add(island)
  island.add(at(rb(15.4,.5,4.4,C.cream,.22),0,-.25,0))
  island.add(at(rb(15.6,.18,4.6,C.sand,.08),0,-.52,0))
  for(const x of [X1,X2,X3])island.add(at(cyl(1.75,1.75,.05,C.sky,56),x,.025,0))
  for(let x=X1+1.9;x<X3-1.7;x+=.42){if(Math.abs(x-X2)<1.9)continue;island.add(at(rb(.26,.05,.34,C.white,.02),x,.03,.95))}
  island.add(tree(-7,-1.5,1.1),tree(-6.8,1.4,.8),tree(-2.3,-1.6,.9),tree(2.4,-1.5,1),tree(7,-1.3,1.15),tree(6.9,1.5,.75))
  for(const [x,z,s] of [[-2.2,1.6,.16],[2.3,1.7,.13],[-7,.1,.12],[7.1,.2,.15]])island.add(at(ball(s,C.green),x,s*.6,z))

  // ---------- station 1: book the call ----------
  const s1=at(new Group(),X1,0,0);scene.add(s1)
  s1.add(at(rb(1.9,.62,.95,C.sand,.08),.15,.31,.45))
  s1.add(at(rb(1.98,.08,1.02,C.white,.03),.15,.65,.45))
  const pot=at(new Group(),.88,.69,.2);pot.add(at(cyl(.09,.07,.16,C.coral),0,.08,0),at(ball(.13,C.green),0,.24,0));s1.add(pot)
  const cup=at(cyl(.06,.05,.12,C.white),-.55,.75,.7);s1.add(cup)
  // calendar board on an easel
  const cal=at(new Group(),-.1,0,-.75);s1.add(cal)
  cal.add(at(rb(.08,1.2,.08,C.navy),-.55,.6,-.05),at(rb(.08,1.2,.08,C.navy),.55,.6,-.05))
  cal.add(at(rb(1.55,1.12,.08,C.white,.04),0,1.6,0))
  cal.add(at(rb(1.55,.24,.1,C.blue,.04),0,2.07,.01))
  for(const x of [-.45,.45])cal.add(at(cyl(.035,.035,.14,C.yellow),x,2.22,.02))
  const tiles=[]
  for(let r=0;r<3;r++)for(let c=0;c<5;c++){
    const t=at(rb(.24,.2,.05,C.tile,.03),-.56+c*.28,1.76-r*.27,.06)
    t.material=t.material.clone();cal.add(t);tiles.push(t)
  }
  const chosen=tiles[8],chosenRest=chosen.position.clone()
  const pin=new Group();pin.add(at(ball(.07,C.coral),0,.2,0));const needle=at(new Mesh(new ConeGeometry(.03,.16,16),mat(C.navy)),0,.08,0);needle.rotation.x=Math.PI;pin.add(needle)
  cal.add(pin)
  const handset=phoneMesh();s1.add(handset)
  const rings=[0,1,2].map(()=>{const m=new Mesh(new RingGeometry(.2,.23,48),new MeshBasicMaterial({color:C.blue,transparent:true,depthWrite:false,side:DoubleSide}));scene.add(m);return m})

  // ---------- station 2: build the pilot agent ----------
  const s2=at(new Group(),X2,0,0);scene.add(s2)
  const bot=at(new Group(),.2,0,-.2);s2.add(bot)
  const parts=[]
  const part=(mesh,x,y,z,seed)=>{
    bot.add(mesh);mesh.position.set(x,y,z)
    const a=seed*2.399
    parts.push({mesh,rest:new Vector3(x,y,z),from:new Vector3(x+Math.cos(a)*2.1,y+2.6+seed%3*.5,z+Math.sin(a)*1.4),spin:new Vector3(seed%2?2.4:-2,seed*.7,seed%3-1)})
  }
  part(cyl(.42,.48,.22,C.navy),0,.11,0,1)
  part(rb(.86,.74,.62,C.blue,.16),0,.62,0,2)
  const armL=rb(.18,.56,.18,C.blue2,.08),armR=rb(.18,.56,.18,C.blue2,.08)
  part(armL,-.56,.62,0,3);part(armR,.56,.62,0,4)
  part(rb(.8,.58,.58,C.white,.18),0,1.3,0,5)
  part(rb(.62,.28,.05,C.navy,.06),0,1.32,.29,6)
  const eyes=[ball(.06,0x9ad1ff,{emissive:0x5aa8ff,emissiveIntensity:.6}),ball(.06,0x9ad1ff,{emissive:0x5aa8ff,emissiveIntensity:.6})]
  part(eyes[0],-.15,1.33,.32,7);part(eyes[1],.15,1.33,.32,8)
  part(cyl(.025,.025,.26,C.navy,12),0,1.72,0,9)
  const bulb=ball(.08,C.yellow,{emissive:0xe8b64e,emissiveIntensity:.25});part(bulb,0,1.88,0,10)
  part(ball(.07,C.yellow,{emissive:0xe8b64e,emissiveIntensity:.3}),0,.68,.32,11)
  const halo=new Mesh(new TorusGeometry(1.15,.03,12,80),new MeshBasicMaterial({color:C.blue2,transparent:true}));halo.rotation.x=Math.PI/2;bot.add(halo)
  const halo2=new Mesh(new TorusGeometry(1.35,.02,12,80),new MeshBasicMaterial({color:C.sky2,transparent:true}));halo2.rotation.x=Math.PI/2;bot.add(halo2)
  // conveyor of listings
  s2.add(at(rb(1.9,.14,.5,C.sky2,.06),-1.05,.07,.85))
  for(let i=0;i<6;i++){const r=at(cyl(.05,.05,.5,C.navy,12),-1.85+i*.32,.07,.85);r.rotation.x=Math.PI/2;s2.add(r)}
  const listings=[0,1,2].map(i=>{
    const g=new Group()
    g.add(at(rb(.3,.24,.26,i===1?C.white:C.cream,.04),0,.12,0))
    const roof=at(new Mesh(new ConeGeometry(.25,.18,4),mat(i===1?C.blue:C.blue2)),0,.33,0);roof.rotation.y=Math.PI/4;g.add(roof)
    s2.add(g);return g
  })

  // ---------- station 3: watch it work ----------
  const s3=at(new Group(),X3,0,0);scene.add(s3)
  s3.add(at(cyl(.36,.42,.06,C.navy),0,.03,-.45),at(rb(.12,.75,.12,C.navy),0,.42,-.5))
  const mon=at(new Group(),0,1.42,-.45);s3.add(mon)
  mon.add(rb(2.1,1.34,.12,C.navy,.06))
  mon.add(at(rb(1.94,1.18,.02,C.white,.01),0,0,.062))
  mon.add(at(rb(1.94,.16,.025,C.sky,.01),0,.51,.066))
  for(const [i,c] of [C.coral,C.yellow,C.green].entries())mon.add(at(ball(.025,c),-.88+i*.07,.51,.08))
  const bars=[.42,.62,.5,.78,.66,.92].map((v,i)=>{const b=rb(.16,1,.05,i===5?C.blue:C.blue2,.02);b.position.set(-.7+i*.24,-.48,.09);mon.add(b);return {b,v}})
  const check=new Group();check.add(ball(.2,C.green));check.add(at(rb(.08,.2,.04,C.white,.015),.03,-.01,.18));check.children[1].rotation.z=-.7
  const tick2=at(rb(.06,.12,.04,C.white,.015),-.06,-.04,.18);tick2.rotation.z=.8;check.add(tick2)
  at(check,.95,.6,.12);mon.add(check)
  const sources=[[-1.5,.9],[1.45,.95],[-1.2,1.25],[1.25,-.15]].map(([x,z],i)=>{
    const ph=phoneMesh();ph.scale.setScalar(.8);at(ph,x,.22,z);ph.rotation.y=Math.atan2(-x,.4-z)*.6;s3.add(ph)
    const bub=rb(.34,.22,.08,i%2?C.blue2:C.white,.07);s3.add(bub)
    return {ph,bub,from:new Vector3(x,.6,z),seed:i/4}
  })
  const token=ball(.13,C.blue,{emissive:0x3b57d6,emissiveIntensity:.35});scene.add(token)
  const tokenRing=new Mesh(new RingGeometry(.18,.24,40),new MeshBasicMaterial({color:C.blue2,transparent:true,opacity:.5,side:DoubleSide,depthWrite:false}));tokenRing.rotation.x=-Math.PI/2;scene.add(tokenRing)

  scene.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial){o.castShadow=true;o.receiveShadow=true}})

  const camera=new OrthographicCamera(-5,5,5,-5,.1,80)
  const dir=new Vector3(.62,.78,1.25).normalize()
  const target=new Vector3(),tmp=new Vector3(),proj=new Vector3()
  const pts={}
  const tileBase=new Color(C.tile),tileHot=new Color(C.blue)
  let W=0,H=0,ring=0

  // camera keyframes: [p, target x, target y, view height in world units (desktop)]
  const keys=[[0,0,.5,'all'],[.1,X1+.15,1,3.6],[.29,X1+.15,1,3.6],[.39,X2+.15,1,3.6],[.62,X2+.15,1,3.6],[.72,X3,1,3.6],[.9,X3,1,3.6],[1,0,.5,'all']]
  // `narrow` (mobile) keeps the station in the upper part of the stage, so the card can sit below it.
  // On desktop the station sits right of centre, leaving room for the card on the left.
  function cam(p,aspect,narrow){
    let i=0;while(i<keys.length-2&&p>keys[i+1][0])i++
    const a=keys[i],b=keys[i+1],t=smooth(ramp(a[0],b[0],p))
    const all=Math.max(7,14.5/aspect)
    const near=narrow===true?Math.max(4.4,5.4/aspect):Math.max(3.9,5.6/aspect)
    const vh=v=>v==='all'?all:near
    const z=k=>k[3]==='all'?0:1
    const zoom=lerp(z(a),z(b),t),h=lerp(vh(a[3]),vh(b[3]),t)
    const sx=narrow==='mid'?-.1*h*aspect*zoom:narrow?0:-.17*h*aspect*zoom, sy=narrow?-.2*h*zoom:0
    return [lerp(a[1],b[1],t)+sx,lerp(a[2],b[2],t)+sy,h]
  }

  function place(p,t,motion){
    // station 1
    const pop=back(ramp(.12,.17,p)),drop=ramp(.16,.22,p)
    ring=ramp(.2,.23,p)*(1-ramp(.33,.37,p))
    chosen.position.copy(chosenRest);chosen.position.z+=.1*pop;chosen.scale.setScalar(1+.18*pop)
    chosen.material.color.copy(tileBase).lerp(tileHot,clamp(pop))
    for(const [i,tile] of tiles.entries())if(tile!==chosen)tile.material.color.set(i%5>3?0xe3e9f3:C.tile)
    const d=drop<1?drop*drop:1
    pin.position.set(chosenRest.x,chosenRest.y+.07+1.3*(1-d),chosenRest.z+.16)
    pin.visible=drop>0
    const wob=motion?Math.sin(t*38)*.09*ring:0
    handset.position.set(-.4,.71+.32*ring,.6+.1*ring)
    handset.rotation.set(-Math.PI/2*(1-ring)-.35*ring,.3*ring,wob)
    // station 2
    for(const [i,pt] of parts.entries()){
      const k=back(ramp(.4+i*.016,.47+i*.016,p))
      pt.mesh.position.lerpVectors(pt.from,pt.rest,k)
      pt.mesh.rotation.set(pt.spin.x*(1-k),pt.spin.y*(1-k),pt.spin.z*(1-k))
      pt.mesh.visible=p>.36
    }
    const built=ramp(.58,.62,p)
    const bob=motion?Math.sin(t*2)*.04*built:0
    bot.position.y=bob
    const blink=motion&&built>0&&(t%3.2)<.12?.15:1
    for(const e of eyes)e.scale.set(1,blink,1)
    bulb.material.emissiveIntensity=.25+(motion?.5*(.5+.5*Math.sin(t*4)):.3)*built
    armL.rotation.z=.25+(motion?Math.sin(t*2.2)*.15*built:0);armR.rotation.z=-.25-(motion?Math.sin(t*2.2+1)*.15*built:0)
    const hv=ramp(.4,.45,p)*(1-ramp(.6,.66,p))
    for(const [i,h] of [halo,halo2].entries()){h.visible=hv>0;h.material.opacity=.7*hv;h.position.y=.4+.5*i+(motion?Math.sin(t*3+i)*.15:0);h.rotation.z=t*(i?-.6:.9);h.scale.setScalar(.7+.3*hv)}
    for(const [i,l] of listings.entries()){
      const k=ramp(.47+i*.04,.56+i*.04,p)
      l.position.set(-1.85+1.35*smooth(k),.14,.85)
      l.scale.setScalar(k>.85?Math.max(.001,(1-k)/.15):1)
      l.visible=p>.36&&k<1
    }
    // station 3
    for(const [i,{b,v}] of bars.entries()){
      const k=back(ramp(.74+i*.018,.8+i*.018,p))
      const hgt=Math.max(.04,v*.82*k)
      b.scale.y=hgt;b.position.y=-.5+hgt/2
    }
    const ck=back(ramp(.85,.89,p));check.scale.setScalar(Math.max(.001,ck));check.visible=ck>0
    const live=ramp(.72,.76,p)
    for(const s of sources){
      const ph=(motion?t*.38:p*6)+s.seed
      const c=ph%1
      s.bub.visible=live>0&&c<.92
      const end=tmp.set(-.2+s.seed*.5,1.5,-.32)
      s.bub.position.lerpVectors(s.from,end,smooth(c))
      s.bub.position.y+=Math.sin(c*Math.PI)*.8
      s.bub.scale.setScalar(live*(c<.82?1:Math.max(.001,(.92-c)/.1)))
      s.bub.rotation.set(0,0,Math.sin(c*6)*.2)
      s.ph.position.y=.22+(c<.12&&live>0?Math.sin(c/.12*Math.PI)*.12:0)
    }
    // lead token travels between stations
    const hop1=ramp(.29,.39,p),hop2=ramp(.62,.72,p)
    let x=X1+1.45,arc=0
    if(p>=.29&&p<.62){x=lerp(X1+1.45,X2-1.55,smooth(hop1));arc=Math.sin(hop1*Math.PI)}
    if(p>=.62){x=lerp(X2-1.55,X3-1.5,smooth(hop2));arc=Math.sin(hop2*Math.PI)}
    if(p>=.39&&p<.62)x=X2-1.55
    const bounce=Math.abs(Math.sin(arc*Math.PI*2))*.25
    token.position.set(x,.14+bounce+arc*.3,.95)
    tokenRing.position.set(x,.04,.95);tokenRing.scale.setScalar(1+(motion?.25*Math.sin(t*3):0))
  }

  function draw(p,t,motion=true,narrow=false){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return pts
    if(w!==W||h!==H){renderer.setSize(w,h,false);W=w;H=h}
    place(p,t,motion)
    const aspect=w/h
    const [tx,ty,vh]=cam(p,aspect,narrow)
    target.set(tx,ty,0)
    camera.top=vh/2;camera.bottom=-vh/2;camera.left=-vh*aspect/2;camera.right=vh*aspect/2
    camera.position.copy(target).addScaledVector(dir,24);camera.lookAt(target);camera.updateProjectionMatrix()
    for(const r of rings)r.quaternion.copy(camera.quaternion)
    handset.updateMatrixWorld(true)
    const hp=handset.getWorldPosition(new Vector3())
    for(const [i,r] of rings.entries()){
      const c=((motion?t*1.4:p*30)+i/3)%1
      r.visible=ring>0
      r.position.copy(hp);r.scale.setScalar(.6+1.8*c);r.material.opacity=.55*(1-c)*ring
    }
    renderer.render(scene,camera)
    scene.updateMatrixWorld()
    const sp=v=>{proj.copy(v).project(camera);return [(proj.x+1)/2*w,(1-proj.y)/2*h]}
    pts.cal=sp(chosen.getWorldPosition(tmp));pts.bot=sp(parts[4].mesh.getWorldPosition(tmp));pts.mon=sp(check.getWorldPosition(tmp))
    pts.token=sp(token.getWorldPosition(tmp))
    return pts
  }

  function dispose(){
    const g=new Set(),m=new Set()
    scene.traverse(o=>{if(o.isMesh){g.add(o.geometry);m.add(o.material)}})
    g.forEach(x=>x.dispose());m.forEach(x=>x.dispose());mats.clear()
    key.shadow.map?.dispose();renderer.dispose();renderer.forceContextLoss()
  }
  // Compile all shaders before the first visible frame (parallel where supported).
  async function warm(){
    const w=canvas.clientWidth||800,h=canvas.clientHeight||600
    renderer.setSize(w,h,false);W=w;H=h
    camera.position.set(0,10,20);camera.lookAt(0,0,0);camera.updateProjectionMatrix()
    await renderer.compileAsync(scene,camera).catch(()=>{})
  }
  return {draw,dispose,warm}
}
