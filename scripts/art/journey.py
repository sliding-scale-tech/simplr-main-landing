"""Render the scroll film from the editable miniature exported by property.py.
Run using blender -b -t 8 -P scripts/art/journey.py. The image names are
timeline positions (0–1000). Static holds only need one source image.
"""
import bpy, math, json
from pathlib import Path
from mathutils import Vector
base=Path(__file__).resolve().parents[2]/'public/story'
out=base/'frames';out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(base/'maple-house.glb'))
objects=bpy.data.objects
house=objects['Residence'];office=objects['Studio'];people=objects['Residents'];crack=objects['Fracture']
shine=objects['Glints'];mgr=objects['AssetManager'];tech=objects['OfficeTech'];stamp=objects['ApprovalStamp']
paper=objects['Document'];arm=objects['StampArm']
def hide(o,state):
    for c in o.children_recursive:
        if c.type=='MESH':c.hide_render=state
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=8
scene.cycles.use_denoising=False
world=bpy.data.worlds.new('Studio daylight');scene.world=world;world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.82,.89,1,1)
world.node_tree.nodes['Background'].inputs[1].default_value=.78
def aim(obj,p):obj.rotation_euler=(Vector(p)-obj.location).to_track_quat('-Z','Y').to_euler()
def area(position,power,size):
    bpy.ops.object.light_add(type='AREA',location=position);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;aim(o,(0,0,1.5))
area((-4,-6,9),1000,6);area((4,4,7),750,5)
bpy.ops.object.camera_add();cam=bpy.context.object;scene.camera=cam;cam.data.type='ORTHO'
scene.render.resolution_x=736;scene.render.resolution_y=640;scene.render.resolution_percentage=100
scene.render.film_transparent=True;scene.render.image_settings.file_format='WEBP'
scene.render.image_settings.color_mode='RGBA';scene.render.image_settings.quality=83
# The approval mark is attached to the paper so it travels to the recipient.
ink=bpy.data.materials.new('Approval ink');ink.diffuse_color=(.04,.21,.13,1)
text=bpy.data.curves.new('Approval lettering','FONT');text.body='APPROVED';text.font=bpy.data.fonts.load(str(base.parent/'fonts/inter-latin.woff2'));text.size=.085;text.align_x='CENTER'
mark=bpy.data.objects.new('Approval on document',text);bpy.context.collection.objects.link(mark)
mark.parent=paper;mark.location=(0,.01,.027);mark.data.materials.append(ink)
def ease(a,b,t):
    x=max(0,min(1,(t-a)/(b-a)));return x*x*(3-2*x)
def mix(a,b,x):return a+(b-a)*x
def vec(a,b,x):return Vector(a).lerp(Vector(b),x)
def pose(p):
    inspect=ease(.008,.174,p);away=ease(.36,.537,p);enter=ease(.455,.60,p)
    return_home=ease(.81,.964,p)
    home=p<.537 or p>.81
    in_office=.455<p<.964
    hide(house,not home);hide(office,not in_office)
    hide(people,not home or p<.81);hide(crack,not home or p>=.81);hide(shine,not home or p<.918)
    house.location.x=-9*away*(1-return_home);house.location.z=-.70*away*(1-return_home)
    house.rotation_euler.z=.34*inspect+.34*away if p<.81 else 1.08-1.21*return_home
    office.location=(9*(1-enter)+9*return_home,0,-.42*(1-enter+return_home))
    office.rotation_euler.z=-.18*(1-enter)+.19*return_home
    rise=ease(.636,.674,p);press=ease(.668,.710,p)*(1-ease(.716,.75,p))
    handoff=ease(.74,.81,p)
    paper.location=(.45+1.02*handoff,-.57-.10*handoff,1.99+.24*(1-rise)+.28*math.sin(math.pi*handoff)-.29*handoff)
    paper.rotation_euler=(.88*(1-rise)+.69*handoff,0,.13*(1-rise)-.30*handoff)
    hide(paper,not in_office or p<.635);mark.hide_render=not in_office or p<.709
    stamp.location=(.47,-.57-.03*press,2.01+.44*(1-press));stamp.rotation_euler.y=.17*(1-press)
    mgr.rotation_euler=(.065*press,0,.12-.50*handoff);arm.rotation_euler.x=-.13*(1-press)+.12*handoff
    tech.rotation_euler.z=-.20-.38*handoff
    shine.scale=(.75+.34*ease(.918,.974,p),)*3
    eye=vec((8,-13,8.9),(3.0,-11,4.4),inspect);target=vec((0,0,2),(1,-.8,2.12),inspect)
    width=10.9-4.94*inspect+2.74*away
    office_cam=enter*(1-return_home)
    eye=vec(eye,(3.3,-11,6.45),office_cam);target=vec(target,(0,0,1.49),office_cam);width=mix(width,8.5,office_cam)
    eye=vec(eye,(5,-13,8.0),return_home);target=vec(target,(0,-.2,1.90),return_home);width=mix(width,10.4,return_home)
    cam.location=eye;aim(cam,target);cam.data.ortho_scale=width
frames=sorted(set([0,174,240,296,360,600,616,635,650,668,675,710,716,735,740,810,860,918,964,985,1000]+list(range(8,174,6))+list(range(360,600,5))+list(range(635,810,6))+list(range(810,965,5))))
# Sharing renders at static holds avoids shipping duplicate frames.
points=[];last=None
for f in frames:
    source=f
    if 174<f<=360:source=174
    if 600<f<635:source=600
    if f>964:source=964
    points.append([f,source])
    file=out/('%04d.webp'%source)
    if last==source or file.exists():continue
    last=source;pose(source/1000)
    scene.render.filepath=str(file);bpy.ops.render.render(write_still=True)
(out/'index.json').write_text(json.dumps(points,separators=(',',':')))
