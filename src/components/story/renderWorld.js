// The WebGL module loads on the first journey into the model. The ray-traced
// chapter posters use the same miniature and are already on screen at that point.
//
// The canvas covers the whole sticky stage. `draw(p, frame)` fits the miniature into
// `frame` (a box in canvas pixels that the page moves from the docked hero slot to the
// centred stage and back), so the model glides across the screen without resizing the
// canvas. After each frame it reports where the key objects landed on screen, so the
// page can pin its labels next to them.
import {
  ACESFilmicToneMapping, AmbientLight, Box3, CanvasTexture, Color, DirectionalLight,
  DoubleSide, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  OrthographicCamera, PCFSoftShadowMap, PlaneGeometry, RingGeometry, Scene, SRGBColorSpace,
  Vector3, WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { ramp } from './chapters'

function seal() {
  const canvas=document.createElement('canvas')
  canvas.width=384;canvas.height=112
  const ctx=canvas.getContext('2d')
  ctx.strokeStyle='#24634f';ctx.lineWidth=8;ctx.strokeRect(5,5,374,102)
  ctx.fillStyle='#24634f';ctx.font='700 56px Inter, sans-serif';ctx.textAlign='center'
  ctx.fillText('APPROVED',192,77)
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace
  const mesh=new Mesh(new PlaneGeometry(.47,.14),new MeshBasicMaterial({map,transparent:true,side:DoubleSide,depthWrite:false}))
  mesh.rotation.x=-Math.PI/2;mesh.position.set(.05,.031,.055)
  return mesh
}

// A clay phone in the tenant's hand, matching the miniature's soft, rounded look.
function phone() {
  const group=new Group()
  const body=new Mesh(new RoundedBoxGeometry(.1,.19,.026,3,.02),new MeshStandardMaterial({color:0x26305c,roughness:.45}))
  const screen=new Mesh(new PlaneGeometry(.082,.165),new MeshBasicMaterial({color:0x9ab4d8}))
  screen.position.z=.0135
  body.castShadow=true
  group.add(body,screen)
  return group
}

function callRing() {
  const ring=new Mesh(new RingGeometry(.15,.17,48),new MeshBasicMaterial({color:0x2c3ea3,transparent:true,depthWrite:false,side:DoubleSide}))
  ring.renderOrder=5
  return ring
}

const lerp=(a,b,t)=>a+(b-a)*t

export async function createWorld(mount, getProgress, aborted, canvas, context, onPoints) {
  let renderer
  try {renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:true})} catch {return null}
  const releaseRenderer=()=>{renderer.dispose();renderer.forceContextLoss()}
  const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/story/maple-house.glb').catch(()=>null)
  if (!gltf) {releaseRenderer();return null}
  const scene=new Scene()
  const model=gltf.scene
  scene.add(model)
  const camera=new OrthographicCamera(-6,6,5,-5,.1,65)
  const house=model.getObjectByName('Residence'),office=model.getObjectByName('Studio')
  const people=model.getObjectByName('Residents'),crack=model.getObjectByName('Fracture')
  const shine=model.getObjectByName('Glints'),stamp=model.getObjectByName('ApprovalStamp')
  const paper=model.getObjectByName('Document'),manager=model.getObjectByName('AssetManager')
  const tech=model.getObjectByName('OfficeTech'),arm=model.getObjectByName('StampArm')
  const approval=seal();paper.add(approval)
  const paperStart=paper.position.clone(),stampStart=stamp.position.clone()
  const managerStart=manager.position.clone()

  // Split the two residents so Maya can appear on her own for the call.
  const tenant=new Group(),fixer=new Group()
  // The model is meshopt-quantized, so leaf transforms carry the dequantization: split by where
  // each part actually sits, not by its raw position.
  const side=new Box3(),mid=new Vector3();model.updateMatrixWorld(true)
  for (const child of [...people.children]) (side.setFromObject(child).getCenter(mid).x<0?tenant:fixer).add(child)
  people.add(tenant,fixer)
  const handset=phone()
  handset.position.set(-.72,1.6,2.5);handset.rotation.set(-.15,.35,-.35)
  tenant.add(handset)
  const rings=[callRing(),callRing()]
  scene.add(...rings)

  scene.add(new HemisphereLight(0xfff9e9,0xcfdbdc,2.05),new AmbientLight(0xffffff,.25))
  const key=new DirectionalLight(0xffe7ca,2.7)
  key.position.set(-5,9,7);key.castShadow=true;key.shadow.mapSize.set(2048,2048)
  Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.2,far:30})
  key.shadow.normalBias=.022;key.shadow.bias=-.00018
  scene.add(key)
  const rim=new DirectionalLight(0xddefff,1.17);rim.position.set(5,5,-4);scene.add(rim)
  model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFSoftShadowMap
  renderer.toneMapping=ACESFilmicToneMapping;renderer.toneMappingExposure=1.07
  renderer.setClearColor(new Color(0xffffff),0)
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5))

  const crackMesh=crack.children[0]||crack
  crackMesh.geometry?.computeBoundingBox()
  const crackLocal=crackMesh.geometry?.boundingBox?.getCenter(new Vector3())||new Vector3()
  const box=new Box3()
  const eye=new Vector3(),target=new Vector3(),dest=new Vector3(),aim=new Vector3()
  const windowAt=new Vector3(),phoneAt=new Vector3(),stampAt=new Vector3(),docAt=new Vector3()
  const techAt=new Vector3(),tenantAt=new Vector3(),projected=new Vector3()
  const closeView=new Vector3(2.35,2.38,10.98),officeView=new Vector3(3.3,4.96,11)
  let lastW=0,lastH=0,lost=false,shown=false

  function place(p) {
    const inspect=ramp(.03,.13,p)
    const call=ramp(.19,.235,p)*(1-ramp(.335,.39,p))
    const draft=ramp(.335,.40,p)*(1-ramp(.47,.55,p))
    const depart=ramp(.47,.565,p),arrive=depart
    const open=ramp(.575,.61,p)
    const close=ramp(.59,.625,p)*(1-ramp(.70,.745,p))
    const press=ramp(.632,.655,p)*(1-ramp(.665,.69,p))
    const take=ramp(.705,.75,p)
    const back=ramp(.755,.84,p),done=ramp(.80,.86,p),final=ramp(.885,.975,p)

    // The house lifts out of frame while the office rises from below: the paper plane
    // seems to fly down into the asset manager's office. The return plays it backwards.
    house.visible=p<.565||p>.755
    house.position.set(0,9*depart*(1-back),0)
    house.rotation.y=p>.755?-.55*(1-back):-.35*inspect-.08*call
    office.visible=p>.47&&p<.86
    office.position.set(0,-9*(1-arrive)-9*back,0)
    office.rotation.y=.18*(1-arrive)-.24*back

    people.position.copy(house.position)
    people.position.y+=.07*Math.abs(Math.sin(done*Math.PI*2))*(1-final)
    people.rotation.y=house.rotation.y
    people.visible=(p>.185&&p<.47)||p>.755
    tenant.visible=people.visible
    fixer.visible=p>.755
    tenant.position.y=p<.5?.35*(1-ramp(.185,.215,p)):0
    handset.visible=p>.19&&p<.41
    crack.visible=p<.79;shine.visible=p>.8
    shine.scale.setScalar(.65+.40*Math.sin(done*Math.PI*.67))

    paper.visible=p>.575
    paper.position.copy(paperStart)
    paper.position.x+=1.04*take
    paper.position.y+=.18*(1-open)+.34*Math.sin(take*Math.PI)-.30*take
    paper.position.z+=.20*take
    paper.rotation.set(-.80*(1-open)-.77*take,.18*take,-.1*(1-open))
    stamp.position.copy(stampStart);stamp.position.y+=.47*(1-press)
    stamp.position.z+=.03*press
    stamp.rotation.z=.17*(1-press)
    manager.position.copy(managerStart);manager.rotation.y=-.18+.48*take
    manager.rotation.x=.085*press
    if(arm)arm.rotation.x=.18*(1-press)-.12*take
    tech.rotation.y=-.22-.48*take
    approval.visible=p>=.655

    model.updateMatrixWorld(true)
    crackMesh.localToWorld(windowAt.copy(crackLocal))
    handset.getWorldPosition(phoneAt)
    stamp.getWorldPosition(stampAt)
    paper.getWorldPosition(docAt)
    box.setFromObject(tenant);box.getCenter(tenantAt);tenantAt.y=box.max.y
    box.setFromObject(p>.755?fixer:tech);box.getCenter(techAt);techAt.y=box.max.y

    // Camera: one continuous move through every beat.
    eye.set(8,8.9,13);target.set(0,2.0,0);let width=10.9
    eye.lerp(dest.copy(windowAt).add(closeView),inspect);target.lerp(windowAt,inspect);width=lerp(width,5.5,inspect)
    aim.copy(windowAt).lerp(phoneAt,1.6)
    eye.lerp(dest.copy(aim).add(closeView),call);target.lerp(aim,call);width=lerp(width,6.9,call)
    aim.set(.3,2.1,.9)
    eye.lerp(dest.copy(aim).add(closeView),draft);target.lerp(aim,draft);width=lerp(width,7.8,draft)
    eye.lerp(dest.set(3.3,6.45,11),arrive);target.lerp(dest.set(0,1.49,0),arrive);width=lerp(width,8.5,arrive)
    eye.lerp(dest.copy(stampAt).add(officeView),close);target.lerp(stampAt,close);width=lerp(width,3.4,close)
    eye.lerp(dest.set(5,8.0,13),back);target.lerp(dest.set(.1,1.95,.6),back);width=lerp(width,8.2,back)
    eye.lerp(dest.set(8,8.9,13),final);target.lerp(dest.set(0,2.0,0),final);width=lerp(width,10.9,final)

    for (const [i,ring] of rings.entries()) {
      const cycle=((p-.215)*26+i*.5)%1
      ring.visible=p>.215&&p<.335
      ring.position.copy(phoneAt)
      ring.scale.setScalar(.6+1.9*cycle)
      ring.material.opacity=.6*(1-cycle)*ramp(.215,.23,p)*(1-ramp(.32,.335,p))
    }
    return width
  }

  // Frame budget guard: the canvas covers the whole stage, so on a slow GPU (or a 4K screen)
  // the pixel ratio steps down a notch rather than dropping frames. Fast machines never change.
  const maxRatio=Math.min(devicePixelRatio||1,1.5)
  let ratio=maxRatio,lastDraw=0,slow=0,fast=0,refresh=16.7
  function pace(now) {
    const gap=now-lastDraw;lastDraw=now
    if (gap<=0||gap>120) return // idle, or the first frame after a pause
    // Judge against this display's own refresh (60, 120 Hz ProMotion, 144 Hz...), not a fixed
    // 60 Hz budget: a frame counts as slow when it takes clearly longer than one refresh.
    refresh=Math.min(refresh*1.01,gap)
    if (gap>refresh*1.6){slow++;fast=0}else{fast++;if(fast>240)slow=0}
    if (slow>=20&&ratio>1){ratio=Math.max(1,ratio-.25);slow=0;renderer.setPixelRatio(ratio);lastW=0}
  }

  function draw(p, frame, width, height) {
    if(lost||aborted())return
    const w=width||mount.clientWidth,h=height||mount.clientHeight
    if (!w||!h)return
    pace(performance.now())
    if (w!==lastW||h!==lastH){renderer.setSize(w,h,false);lastW=w;lastH=h}
    const f=frame&&frame.w>0&&frame.h>0?frame:{x:0,y:0,w,h}
    const span=place(p)
    const worldWidth=span*Math.max(1,(f.w/f.h)/1.16)
    const upp=worldWidth/f.w,cx=f.x+f.w/2,cy=f.y+f.h/2
    camera.left=-cx*upp;camera.right=(w-cx)*upp
    camera.top=cy*upp;camera.bottom=-(h-cy)*upp
    camera.position.copy(eye);camera.lookAt(target);camera.updateProjectionMatrix()
    for (const ring of rings) ring.quaternion.copy(camera.quaternion)
    renderer.render(scene,camera)
    if (!shown){shown=true;mount.parentElement.classList.add('has-world')}
    if (onPoints) {
      const at=v=>{projected.copy(v).project(camera);return [(projected.x+1)/2*w,(1-projected.y)/2*h]}
      onPoints({window:at(windowAt),phone:at(phoneAt),stamp:at(stampAt),doc:at(docAt),tenant:at(tenantAt),tech:at(techAt)})
    }
  }
  function contextLost(e){e.preventDefault();lost=true;shown=false;mount.parentElement?.classList.remove('has-world')}
  function contextRestored(){lost=false;draw(getProgress())}
  function dispose(){
    renderer.domElement.removeEventListener('webglcontextlost',contextLost)
    renderer.domElement.removeEventListener('webglcontextrestored',contextRestored)
    mount.parentElement?.classList.remove('has-world')
    renderer.domElement.remove()
    const geometries=new Set(),materials=new Set()
    scene.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);for(const m of [].concat(o.material))materials.add(m)}})
    for(const g of geometries)g.dispose()
    for(const m of materials){m.map?.dispose();m.dispose()}
    key.shadow.dispose();releaseRenderer()
  }
  // Compile every shader up front (in parallel where the browser allows), so the first
  // scroll into the story doesn't stall on shader compilation.
  camera.position.set(8,8.9,13);camera.lookAt(0,2,0);camera.updateProjectionMatrix()
  const hidden=[];scene.traverse(o=>{if(!o.visible){hidden.push(o);o.visible=true}})
  await renderer.compileAsync(scene,camera).catch(()=>{})
  for(const o of hidden)o.visible=false
  if(aborted()){dispose();return null}
  renderer.domElement.addEventListener('webglcontextlost',contextLost)
  renderer.domElement.addEventListener('webglcontextrestored',contextRestored)
  mount.appendChild(renderer.domElement)
  return {draw,dispose}
}
