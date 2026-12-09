"""Build Simplr's miniature and chapter posters. Run with Blender 4.3 in background mode."""
import bpy, math, random, os
from mathutils import Vector
from math import sin, cos, pi
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(34)
out=Path(__file__).resolve().parents[2]/'public/story'
out.mkdir(parents=True,exist_ok=True)
mats={}
def mat(hexcolor):
    if hexcolor not in mats:
        c=tuple(int(hexcolor[i:i+2],16)/255 for i in (0,2,4))
        c=tuple(((v+.055)/1.055)**2.4 if v>.04045 else v/12.92 for v in c)+(1,)
        m=bpy.data.materials.new(hexcolor)
        m.diffuse_color=c;m.use_nodes=True
        m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=c
        m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.68
        mats[hexcolor]=m
    return mats[hexcolor]
def group(name, parent=None):
    o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.parent=parent
    return o
house=group('Residence'); office=group('Studio')
root=house
def paint(o,color):
    o.data.materials.append(mat(color));o.parent=root
    return o
def box(x,y,z,w,d,h,c,bev=.035):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
    o=bpy.context.object;o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev:
        mod=o.modifiers.new('Soft edges','BEVEL');mod.width=min(bev,min(w,d,h)*.28);mod.segments=2
        mod=o.modifiers.new('Surface normals','WEIGHTED_NORMAL')
    return paint(o,c)
def ball(x,y,z,w,d,h,c,detail=2):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=detail,radius=1,location=(x,y,z))
    o=bpy.context.object;o.scale=(w,d,h)
    for p in o.data.polygons:p.use_smooth=True
    return paint(o,c)
def cyl(x,y,z,r,h,c,r2=None,n=16):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=h,location=(x,y,z))
    return paint(bpy.context.object,c)
def rod(a,b,r,c,r2=None,n=12):
    a,b=Vector(a),Vector(b);o=cyl(*((a+b)/2),r,(b-a).length,c,r2,n);o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();return o
def mesh(name,pts,faces,c):
    m=bpy.data.meshes.new(name);m.from_pydata(pts,[],faces);m.update()
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);return paint(o,c)
siding = 'E7EBF2'
trim = 'FAFBFE'
shutter = '526D99'
dark = '35466C'
glass = '9AB4D8'
roof = '2C3EA3'
seam = '526AA9'
wood = 'B77848'
ink = '2D354A'
lawn = 'A4B975'
brass = 'E5AF52'
# Layered landscape slab, paving and paths.
box(0,0,.10,8.1,6.75,.28,'B0A596',.16);box(0,0,.28,8.12,6.77,.17,'E7DCC5',.15)
box(0,.2,.42,7.94,5.95,.20,lawn,.13)
box(0,-2.95,.39,8.0,.68,.12,'DED4BD')
for x in [-3,-2,-1,0,1,2,3]:box(x,-2.96,.454,.018,.64,.008,'BFB8A7',0)
for i in range(3):box(-.23,-2.40+i*.31,.54,1.07,.24,.08,'EFE1C8')
# Main clapboard house with a blue standing-seam roof.
box(0,.47,.68,4.86,3.64,.38,'A9987D');box(0,.47,2.13,4.74,3.58,2.65,siding)
for i in range(15):
    z=.91+i*.17
    box(0,-1.326,z,4.74,.035,.025,'B9C7D9',.004);box(2.374,.47,z,.026,3.54,.024,'B9C7D9',.004)
for x in (-2.31,2.31):
    for y in (-1.32,2.24):box(x,y,2.14,.15,.15,2.62,trim)
def gable(x,y,z,w,d,rise,wall,roof):
    a=w/2;b=d/2
    pts=[(x+u,y+v,z+t) for v in (-b,b) for u,t in [(-a,0),(a,0),(0,rise)]]
    mesh('Gable',pts,[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)],wall)
    angle=math.atan2(rise,a);length=math.hypot(a,rise)
    for sign in (-1,1):
        o=box(x+sign*a*.52,y,z+rise*.49,length+.25,d+.43,.14,roof);o.rotation_euler[1]=sign*angle
        for j in range(round((d+.4)/.32)+1):
            t=y-b-.12+j*.32
            rod((x+sign*(a+.11),t,z+.04),(x,t,z+rise+.12),.029,seam)
        for yy in (y-b-.20,y+b+.20):
            rod((x+sign*(a+.1),yy,z-.045),(x,yy,z+rise+.02),.072,trim,n=4)
    rod((x,y-b-.23,z+rise+.11),(x,y+b+.23,z+rise+.11),.09,seam)
gable(0,.47,3.44,4.93,3.75,1.53,siding,roof)
# Chimney, cap and flue.
box(1.33,1.53,4.54,.51,.56,1.26,'C48669');box(1.33,1.53,5.20,.66,.69,.14,'F0D7B7');box(1.33,1.53,5.28,.38,.40,.04,'684D42')
for z in [4.52,4.77,5.01]:box(1.33,1.245,z,.50,.015,.02,'E5B395',0)
# Framed glass, shutters, flower boxes.
def window(x,y,z,w,h,shutters=True,side=False):
    global root
    old=root;g=group('Joinery',root);root=g
    box(0,0,0,w+.15,.14,h+.16,trim);box(0,-.09,0,w,.05,h,dark);box(0,-.13,0,w-.11,.055,h-.11,glass)
    box(0,-.17,0,.04,.045,h-.10,trim);box(0,-.17,.07,w-.10,.045,.047,trim)
    box(0,-.09,-h/2-.09,w+.27,.25,.09,trim)
    if shutters:
        for s in (-1,1):
            sx=s*(w/2+.23);box(sx,.015,0,.26,.13,h+.06,shutter)
            for i in range(6):box(sx,-.065,-h*.37+i*h*.15,.22,.045,.032,'7591B4')
    g.location=(x,y,z);g.rotation_euler[2]=pi/2 if side else 0;root=old
window(-1.54,-1.40,1.96,.87,1.05);window(1.37,-1.40,2.01,1.19,1.12)
window(0,-1.45,3.92,.72,.62,False)
for y in (-.41,1.31):window(2.43,y,2.05,.90,1.12,False,True)
for x in [-1.54,1.37]:
    box(x,-1.58,1.30,1.12,.32,.24,'AF724F')
    for j in range(7):
        xx=x-.47+j*.15;ball(xx,-1.60,1.46,.13,.12,.11,'4E7851',1)
        ball(xx+.02,-1.65,1.53,.065,.056,.07,random.choice(['E5AA55','C55F50','F2DE97']),1)
# Front entry and small porch.
box(-.19,-1.39,1.64,.91,.16,1.9,trim);box(-.19,-1.50,1.62,.74,.13,1.78,'344B88')
box(-.19,-1.58,1.99,.44,.04,.51,glass);box(-.19,-1.61,1.00,.48,.035,.29,'293D72');ball(.08,-1.62,1.59,.049,.042,.05,brass)
for j in range(3):box(-.18,-1.66-j*.18,.82-j*.093,1.18,.74,.16,'CEAD86')
gable(-.19,-1.65,2.73,1.43,.83,.40,trim,'557397')
for x in [-.77,.40]:box(x,-1.97,1.78,.072,.072,1.87,trim)
for x in [-.76,.39]:ball(x,-1.50,2.30,.065,.07,.12,brass)
# Ground foliage, irregular broadleaved trees and tapered cypress.
def tree(x,y,size):
    rod((x,y,.49),(x+.02,y,.50+size*.68),.095*size,'8B7655',.055*size)
    for angle in [.3,2.6,4.9]:
        dx,dy=cos(angle)*size*.18,sin(angle)*size*.18
        rod((x,y,.50+size*.43),(x+dx,y+dy,.5+size*.76),.048*size,'8B7655',.019*size)
    for j in range(12):
        ang=j*2.40;rad=.28*size*(1-j/15)
        o=ball(x+cos(ang)*rad,y+sin(ang)*rad,.53+size*(.67+j*.038),size*.235,size*.23,size*.28,random.choice(['759363','8CA56A','9EB479','ADC084']),2)
        o.rotation_euler[2]=ang
tree(-3.02,.63,2.68);tree(3.03,1.78,2.98)
for x,y,s in [(3.23,-.44,1.72),(-3.22,2.28,2.0)]:
    cyl(x,y,.76,.11,.52,'796D50')
    for j in range(4):ball(x,y,.93+s*j*.20,s*(.28-j*.047),s*(.26-j*.044),s*.32,['607F58','75925D','8DA16C','9CAD71'][j])
for x,y in [(-2.65,-1.34),(2.59,-1.02),(-1.52,-1.96),(2.73,.45),(-3.25,-1.51)]:
    for j in range(3):ball(x+j*.12,y+random.uniform(-.10,.10),.69,.26,.23,.22,random.choice(['659167','8CA76A','B2BE79']))
# Timber fence and gate opening, small mailbox.
for start,end in [(-3.73,-1.05),(1.68,3.65)]:
    for z in [.70,.96]:box((start+end)/2,-2.14,z,end-start,.07,.085,'E9D4AE')
    for j in range(round((end-start)/.26)+1):
        x=start+j*.26; box(x,-2.17,.84,.13,.11,.68,trim,.015); cyl(x,-2.17,1.21,.091,.10,trim,0,4).rotation_euler[2]=pi/4
box(.83,-2.17,.89,.10,.10,.77,wood);box(.83,-2.17,1.34,.37,.34,.25,shutter,.07);box(.83,-2.35,1.33,.27,.03,.042,'283751')
for i in range(21):
    x=random.uniform(-3.7,3.7);y=random.uniform(-2.04,2.9)
    if abs(x)<2.6 and y<2.4:continue
    for j in range(3):rod((x+.06*j,y,.52),(x+.06*j+.03,y,.65+random.random()*.08),.022,'79915C',0,4)
root=group('Fracture',house)
for a,b in [((1.48,2.14),(1.34,2.30)),((1.34,2.30),(1.38,2.48)),((1.48,2.14),(1.71,2.24)),((1.71,2.24),(1.89,2.18)),((1.48,2.14),(1.57,1.97)),((1.57,1.97),(1.51,1.83)),((1.48,2.14),(1.21,2.08)),((1.21,2.08),(1.10,1.99))]:
    rod((a[0],-1.591,a[1]),(b[0],-1.591,b[1]),.014,'304C52',n=5)
root=group('Glints',house)
def sparkle(x,y,z,s):
    mesh('Reflected light',[(x,y,z+s),(x+s*.17,y,z+s*.19),(x+s*.7,y,z),(x+s*.16,y,z-s*.15),(x,y,z-s),(x-s*.15,y,z-s*.15),(x-s*.7,y,z),(x-s*.16,y,z+s*.19)],[(0,1,2,3,4,5,6,7)],'FFFBCD')
sparkle(1.63,-1.66,2.29,.27);sparkle(1.18,-1.67,1.94,.13)
# Friendly painted miniature characters, facing the viewer.
def person(name,parent,position,scale,shirt,skin,hair,tech=False,manager=False):
    global root
    g=group(name,parent);root=g
    for s in (-1,1):
        rod((s*.115,0,.30),(s*.14,.018,.66),.084,ink,n=12)
        ball(s*.135,-.045,.13,.116,.164,.12,'374544')
    ball(0,0,.89,.245,.15,.33,shirt);cyl(0,0,1.18,.095,.12,skin)
    ball(0,-.005,1.40,.223,.198,.246,skin,3);ball(0,.045,1.55,.222,.18,.137,hair)
    for s in [-1,1]:
        ball(s*.205,-.005,1.39,.046,.043,.068,skin);ball(s*.080,-.184,1.427,.023,.020,.030,'2D3333')
    ball(0,-.199,1.39,.044,.038,.042,skin)
    for a,b in [((-.062,-.180,1.338),(0,-.194,1.315)),((0,-.194,1.315),(.061,-.181,1.339))]:rod(a,b,.010,'6E493C',n=8)
    if tech:
        ball(0,.009,1.59,.232,.207,.142,'EDAE4A');box(0,-.132,1.55,.47,.28,.05,'F6BF59')
        for s in [-1,1]:rod((s*.12,-.14,.77),(s*.15,-.115,1.13),.031,'D8B775')
    for s in [-1,1]:
        hand=(s*(.37 if manager or tech else .29),-.19 if manager or tech else -.06,.91 if manager or tech else .69)
        if manager and s==1:hand=(.20,-.62,1.23)
        if manager and s==1:root=group('StampArm',g)
        elbow=(s*.28,-.10,.96);rod((s*.17,0,1.02),elbow,.085,shirt);rod(elbow,hand,.06,skin);ball(*hand,.073,.071,.074,skin);root=g
    if tech:
        rod((.37,-.19,.82),(.43,-.19,1.17),.034,'799199');box(.43,-.19,1.17,.16,.064,.07,'AABBB8')
        for s in [-1,1]:rod((.43+s*.051,-.19,1.17),(.43+s*.074,-.19,1.26),.027,'AABBB8')
        box(-.35,-.17,.65,.36,.22,.23,'BB7647');box(-.35,-.17,.80,.19,.07,.05,ink)
    g.location=position;g.scale=(scale,)*3;root=parent;return g
people=group('Residents',house)
person('Tenant',people,(-.91,-2.31,.45),.87,'BB6957','B67956','4A382D')
person('FieldTech',people,(.99,-2.33,.46),.93,'45629D','E5AF83','5D4937',True)
# Manager's workstation and a second technician for the actual handoff.
root=office
box(0,0,.15,6.6,4.12,.29,'B4BFCB',.17);box(0,0,.36,6.57,4.10,.18,'DBE3EF',.15)
for i in range(10):box(-2.93+i*.63,0,.457,.017,3.96,.008,'BAC6D6',0)
for x in [-1.62,.92]:
    for y in [-.78,.12]:box(x,y,1.15,.11,.11,1.40,'657999')
box(-.34,-.32,1.88,2.97,1.28,.16,'B9895F',.09)
box(-.63,-.28,2.00,.67,.42,.06,ink);box(-.63,-.19,2.18,.12,.11,.34,ink)
box(-.63,-.24,2.52,1.26,.14,.79,'313B52',.065);box(-.63,-.32,2.53,1.13,.025,.65,'9AB4D8')
for i,w in enumerate([.64,.83,.44]):box(-.73,-.34,2.69-i*.13,w,.016,.035,'F0F3FB')
box(-.52,-.75,1.99,.93,.31,.04,'DDD9C6')
for i in range(3):
    for j in range(9):box(-.89+j*.09,-.86+i*.085,2.02,.064,.05,.012,'91A29A',.002)
cyl(-1.51,-.48,2.09,.119,.27,'CD855C');cyl(-1.51,-.48,2.231,.092,.014,'664C3D')
for j in range(3):box(.72,.06,2.04+j*.067,.49,.39,.06,['829780','E9CB99','BA8169'][j])
root=office
# Side shelf and plant give depth to the office set.
for z in [.72,1.40]:box(-2.52,.77,z,.73,.64,.07,'B18258')
for x in [-2.83,-2.22]:
    for y in [.54,1.01]:box(x,y,1.02,.06,.06,1.12,'667E71')
cyl(-2.53,.79,1.63,.19,.39,'C58164',.24)
for j in range(8):
    a=j*2.40; p=(-2.53+.28*cos(a),.79+.23*sin(a),2.07+.20*(j%3))
    rod((-2.53,.79,1.78),p,.019,'618565');o=ball(*p,.12,.10,.26,['61896D','82A078'][j%2]);o.rotation_euler[1]=.48*cos(a)
mgr=person('AssetManager',office,(.37,.50,.47),1.40,'526898','AF7656','483D33',manager=True)
tech=person('OfficeTech',office,(2.0,-.48,.46),1.26,'45629D','E5AF83','5D4937',True)
root=group('ApprovalStamp',office)
box(0,0,.05,.39,.26,.09,'6F4939');cyl(0,0,.16,.072,.16,wood);ball(0,0,.27,.12,.10,.09,wood)
root.location=(.47,-.57,2.01)
root=group('Document',office)
box(0,0,0,.64,.48,.03,'F7F9FF')
for j in range(3):box(-.08,-.11+j*.09,.018,.31,.016,.009,'879AB7',0)
root.location=(.45,-.57,1.99)
# Batch the static parts by material inside their animated root to minimize draw calls.
animated={house,office,people,*[bpy.data.objects[n] for n in ['Fracture','Glints','ApprovalStamp','Document','OfficeTech','AssetManager','StampArm']]}
bpy.context.view_layer.update()
from collections import defaultdict
batch=defaultdict(list)
for o in list(bpy.context.scene.objects):
    if o.type!='MESH':continue
    anchor=o.parent
    while anchor not in animated:anchor=anchor.parent
    world=o.matrix_world.copy();o.parent=anchor;o.matrix_world=world
    batch[(anchor,o.data.materials[0].name)].append(o)
bpy.ops.object.select_all(action='DESELECT')
for (anchor,name),objects in batch.items():
    for o in objects:o.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    bpy.ops.object.convert(target='MESH')
    if len(objects)>1:bpy.ops.object.join()
    bpy.context.object.name=anchor.name+'_'+name
    bpy.ops.object.select_all(action='DESELECT')
for o in list(bpy.context.scene.objects):
    if o.type=='EMPTY' and o not in animated and not o.children:bpy.data.objects.remove(o,do_unlink=True)
bpy.ops.export_scene.gltf(filepath=str(out/'maple-house.glb'),export_format='GLB',export_cameras=False,export_lights=False)
# Transparent ray-traced stills double as a fully illustrated reduced-motion presentation.
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=28;scene.cycles.use_denoising=False
world=bpy.data.worlds.new('Daylight');scene.world=world;world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.82,.89,1,1);world.node_tree.nodes['Background'].inputs[1].default_value=.78
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def light(pos,power,size):
    bpy.ops.object.light_add(type='AREA',location=pos);l=bpy.context.object;l.data.energy=power;l.data.shape='DISK';l.data.size=size;aim(l,(0,0,1.5))
light((-4,-6,9),1000,6);light((4,4,7),750,5)
bpy.ops.object.camera_add();cam=bpy.context.object;scene.camera=cam;cam.data.type='ORTHO'
scene.render.resolution_x=920;scene.render.resolution_y=800;scene.render.resolution_percentage=100;scene.render.film_transparent=True
scene.render.image_settings.file_format='WEBP';scene.render.image_settings.color_mode='RGBA';scene.render.image_settings.quality=90
def hide(o,v):
    o.hide_render=v
    for c in o.children:hide(c,v)
def poster(name,eye,target,width):
    cam.location=eye;aim(cam,target);cam.data.ortho_scale=width;scene.render.filepath=str(out/(name+'.webp'));bpy.ops.render.render(write_still=True)
hide(office,True);hide(people,True);hide(bpy.data.objects['Glints'],True)
poster('residence',(8,-13,8.9),(0,0,2.0),10.9)
poster('window',(3,-11,4.4),(1,-.8,2.12),5.85)
hide(house,True);hide(office,False)
poster('office',(3.3,-11,6.45),(0,0,1.49),8.50)
hide(office,True);hide(house,False);hide(bpy.data.objects['Fracture'],True)
poster('complete',(5,-13,8.0),(0,-.2,1.90),10.4)
# Miniatures for the four product pillars, shot on the same studio setup.
hide(house,True);scene.render.resolution_x=490;scene.render.resolution_y=330
def prop(name):
    global root
    root=group(name)
def product(name):
    poster(name,(3.5,-6,3.7),(0,0,.68),3.9);hide(root,True)
prop('Leasing phone')
box(0,0,.32,1.70,1.08,.41,'39539A',.20)
o=box(0,-.15,.56,1.24,.68,.17,'627FB3',.11);o.rotation_euler[0]=.10
for i in range(3):
    for j in range(3):box(-.26+i*.24,-.36+j*.15,.67+j*.011,.14,.09,.041,'E8DEC5')
box(0,.26,.80,1.35,.25,.18,'324F73',.09)
for x in [-.68,.68]:ball(x,.22,.69,.22,.26,.24,'344F75',3)
for i in range(60):
    t=i/12;a=i*.7;cyl_x=-.92-.17*sin(t*pi/5)
    rod((cyl_x+.048*cos(a),.15-t*.15+.048*sin(a),.34+.035*sin(a)),(cyl_x+.048*cos(a+.7),.15-(t+1/12)*.15+.048*sin(a+.7),.34+.035*sin(a+.7)),.019,'334C68',n=6)
product('leasing')
prop('Property keys')
def ring(x,y,z,r,t,c):
    bpy.ops.mesh.primitive_torus_add(major_segments=40,minor_segments=10,location=(x,y,z),major_radius=r,minor_radius=t)
    return paint(bpy.context.object,c)
ring(-.25,.24,.62,.34,.065,brass)
for i,(x,z,angle) in enumerate([(-.31,.55,-.52),(.17,.48,.45)]):
    g=group('Key',root);old=root;root=g
    ring(0,0,0,.17,.070,'DCA647');box(0,-.49,0,.13,.78,.11,brass)
    for j in range(2):box(.080,-.66-j*.15,0,.21,.076,.10,brass)
    root=old;g.location=(x,.05,z);g.rotation_euler=(.17,-.18,angle)
box(.43,-.19,.46,.69,.63,.16,'5871A0',.10)
mesh('Key fob roof',[(.01,-.5,.55),(.85,-.5,.55),(.43,.02,.55)],[(0,1,2)],'C3D2E8')
product('records')
prop('Technician kit')
box(0,0,.43,1.60,.88,.72,'38568B',.12);box(0,0,.77,1.68,.94,.17,'708EB6',.09)
for x in [-.42,.42]:box(x,.04,.98,.13,.18,.32,'44536C',.04)
box(0,.04,1.15,.93,.18,.13,'44536C',.05)
for x in [-.53,.53]:box(x,-.459,.68,.14,.045,.22,'E5C584')
rod((.38,-.78,.11),(1.0,-.52,.11),.061,'748C90')
for a in [-.40,.55]:rod((1.0,-.52,.11),(1.16,-.52+a*.22,.11),.055,'829A9B')
product('maintenance')
prop('Owner ledger')
for i in range(2):
    z=.18+i*.24;cx=-.18+i*.12
    box(cx,.04,z,1.42,1.56,.17,'F0DCC0');box(cx,.04,z-.11,1.48,1.62,.065,'6884B2');box(cx,.04,z+.11,1.48,1.62,.065,'475F96')
    box(cx-.72,.04,z,.095,1.60,.24,'374872')
box(-.06,.13,.60,.66,.12,.017,'DEBC7D')
for x,y,n in [(.80,-.45,4),(.91,.06,6),(.40,-.85,2)]:
    for j in range(n):
        cyl(x,y,.09+j*.10,.27,.10,'CA9449',n=32);cyl(x,y,.145+j*.10,.22,.012,'E9BA68',n=32)
product('payments')
