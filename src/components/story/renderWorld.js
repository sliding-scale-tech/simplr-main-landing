// The WebGL module loads on the first journey into the model. The ray-traced
// chapter posters use the same miniature and are already on screen at that point.
import {
  ACESFilmicToneMapping, AmbientLight, CanvasTexture, Color, DirectionalLight,
  DoubleSide, HemisphereLight, Mesh, MeshBasicMaterial, OrthographicCamera,
  PCFSoftShadowMap, PlaneGeometry, Scene, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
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

export async function createWorld(mount, getProgress, aborted, canvas, context) {
  let renderer
  try {renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:true})} catch {return null}
  const releaseRenderer=()=>{renderer.dispose();renderer.forceContextLoss()}
  const gltf=await new GLTFLoader().loadAsync('/story/maple-house.glb').catch(()=>null)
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
  scene.add(new HemisphereLight(0xfff9e9,0xcfdbdc,2.05),new AmbientLight(0xffffff,.25))
  const key=new DirectionalLight(0xffe7ca,2.7)
  key.position.set(-5,9,7);key.castShadow=true;key.shadow.mapSize.set(1024,1024)
  Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.2,far:30})
  key.shadow.normalBias=.022;key.shadow.bias=-.00018
  scene.add(key)
  const rim=new DirectionalLight(0xddefff,1.17);rim.position.set(5,5,-4);scene.add(rim)
  model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFSoftShadowMap
  renderer.toneMapping=ACESFilmicToneMapping;renderer.toneMappingExposure=1.07
  renderer.setClearColor(new Color(0xffffff),0)
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65))
  const eyeH=new Vector3(),target=new Vector3(),dest=new Vector3()
  let lastW=0,lastH=0,lost=false
  function draw(p) {
    if(lost||aborted())return
    const w=mount.clientWidth,h=mount.clientHeight
    if (!w||!h)return
    if (w!==lastW||h!==lastH){renderer.setSize(w,h,false);lastW=w;lastH=h}
    const inspect=ramp(.015,.174,p),depart=ramp(.35,.563,p),arrive=ramp(.452,.594,p)
    const back=ramp(.811,.958,p),done=ramp(.855,.962,p)
    const officeCamera=arrive*(1-back)
    house.visible=p<.565||p>.816
    house.position.set(-9*depart*(1-back),-1.05*depart*(1-back),0)
    house.rotation.y=-.35*inspect-.38*depart+1.05*back
    if (p>.816) house.rotation.y=-1.08+1.21*back
    office.visible=p>.448&&p<.958
    office.position.set(9*(1-arrive)+9*back,-.5*(1-arrive+back),0)
    office.rotation.y=.18*(1-arrive)-.24*back
    crack.visible=p<.815;people.visible=p>.818;shine.visible=p>.918
    shine.scale.setScalar(.65+.40*Math.sin(done*Math.PI*.67))
    const press=ramp(.675,.710,p)*(1-ramp(.716,.75,p))
    const take=ramp(.744,.816,p)
    const open=ramp(.614,.679,p)
    paper.visible=p>.636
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
    approval.visible=p>=.71
    eyeH.set(8-4.7*inspect,8.9-4.42*inspect,13-1.2*inspect)
    target.set(.95*inspect,2.0+.10*inspect,.82*inspect)
    let width=10.9-4.87*inspect+2.75*depart
    eyeH.lerp(dest.set(3.3,6.45,11),officeCamera);target.lerp(dest.set(0,1.49,0),officeCamera)
    width+=(8.50-width)*officeCamera
    eyeH.lerp(dest.set(5,8.0,13),back);target.lerp(dest.set(0,1.90,.20),back)
    width+=(10.4-width)*back
    const worldWidth=width*Math.max(1,(w/h)/1.16)
    camera.left=-worldWidth/2;camera.right=worldWidth/2
    camera.top=worldWidth*h/w/2;camera.bottom=-camera.top
    camera.position.copy(eyeH);camera.lookAt(target);camera.updateProjectionMatrix()
    renderer.render(scene,camera)
    mount.parentElement.classList.add('has-world')
  }
  function contextLost(e){e.preventDefault();lost=true;mount.parentElement?.classList.remove('has-world')}
  function contextRestored(){lost=false;draw(getProgress())}
  function dispose(){
    renderer.domElement.removeEventListener('webglcontextlost',contextLost)
    renderer.domElement.removeEventListener('webglcontextrestored',contextRestored)
    mount.parentElement?.classList.remove('has-world')
    renderer.domElement.remove()
    const geometries=new Set(),materials=new Set()
    model.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);for(const m of [].concat(o.material))materials.add(m)}})
    for(const g of geometries)g.dispose()
    for(const m of materials){m.map?.dispose();m.dispose()}
    key.shadow.dispose();releaseRenderer()
  }
  if(aborted()){dispose();return null}
  renderer.domElement.addEventListener('webglcontextlost',contextLost)
  renderer.domElement.addEventListener('webglcontextrestored',contextRestored)
  mount.appendChild(renderer.domElement)
  return {draw,dispose}
}
