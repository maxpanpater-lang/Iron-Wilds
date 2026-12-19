import bpy as b, math as m,random as R,os
from mathutils import Vector
from math import pi,cos,sin
R.seed(95)
U=R.uniform
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES';s.cycles.samples=14;s.cycles.use_denoising=False;s.cycles.max_bounces=3
s.render.resolution_x=1600;s.render.resolution_y=1000;s.render.resolution_percentage=100;s.render.fps=24;s.frame_end=240
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new('Overcast');s.world.use_nodes=True;sky=s.world.node_tree.nodes.get('Background')
def mat(name,h,rough=.7,metal=0,emit=0,tex=0):
 a=b.data.materials.new(name);a.use_nodes=True;n=a.node_tree.nodes;l=a.node_tree.links.new;p=n.get('Principled BSDF')
 c=tuple((int(h[i:i+2],16)/255)**2.2 for i in [0,2,4])+(1,)
 a.diffuse_color=c;p.inputs['Base Color'].default_value=c;p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 if emit:p.inputs['Emission Color'].default_value=c;p.inputs['Emission Strength'].default_value=emit
 if tex:
  t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=tex;t.inputs['Detail'].default_value=6;coord=n.new('ShaderNodeTexCoord');l(coord.outputs['Object'],t.inputs['Vector'])
  q=n.new('ShaderNodeValToRGB');q.color_ramp.elements[0].position=.28;q.color_ramp.elements[1].position=.72
  for e,v in zip(q.color_ramp.elements,[.42,1.35]):e.color=tuple(x*v for x in c[:3])+(1,)
  l(t.outputs[0],q.inputs[0]);l(q.outputs[0],p.inputs['Base Color'])
  bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.34;bump.inputs['Distance'].default_value=.065;l(t.outputs[0],bump.inputs['Height']);l(bump.outputs[0],p.inputs['Normal'])
 return a
steel=mat('Gunmetal','35425b',.52,.42,tex=3);black=mat('Carbon','10182c');edge=mat('Brushed aluminium','93b6c8',.43,.5);white=mat('Ivory enamel','e4ddbf',tex=2);green=mat('Field green','274956',tex=2);roof=mat('Plate','425675',.5,.28,tex=1.6);yellow=mat('Ochre','fc873e',tex=3);rust=mat('Oxide','9d3750',tex=2)
mint=mat('Signal','42ffda',emit=2);warm=mat('Sodium','ff873a',emit=3);red=mat('Beacon','ff174a',emit=5);glass=mat('Smoked glass','163565',.14,.6)
ground=mat('Loam','494c45',tex=.47);road=mat('Aggregate','282e42',tex=4);concrete=mat('Concrete','62687a',tex=2)
pine=[mat('Fir',c) for c in ('203d33','315443','45664c','567052')];grass=[mat('Heath',c) for c in ('717841','9b914f','535d36')];rocks=[mat('Basalt',c,tex=2) for c in ['535758','73736a','80796b']]
ice=mat('Arc blue','26dfff',emit=3.4);violet=mat('Ultraviolet','c66aff',emit=3);acid=mat('Jade','54ffbc',emit=3.4)
parent=None
def put(o,x,y,z,a,angle=0):
 o.location=(x,y,z);o.parent=parent;o.rotation_euler.z=angle
 if a:o.data.materials.append(a)
 return o
def group(name,x,y,z=0):
 o=b.data.objects.new(name,None);s.collection.objects.link(o);return put(o,x,y,z,None)
# Reuse primitive meshes to keep the scene portable
cache={}
def mesh(k,N=0):
 if k in cache:return cache[k]
 if k=='block':b.ops.mesh.primitive_cube_add(size=1)
 elif k=='rock':b.ops.mesh.primitive_ico_sphere_add(subdivisions=1)
 else:b.ops.mesh.primitive_cone_add(vertices=N,radius1=1,radius2=0 if k=='cone' else 1,depth=1)
 o=b.context.object;cache[k]=o.data;b.data.objects.remove(o,do_unlink=True);return cache[k]
def obj(k,x,y,z,w,d,h,a,r=0,B=0,N=0):
 key=(k,a)
 if key not in cache:
  data=mesh(k,N).copy();data.materials.append(a);cache[key]=data
 o=b.data.objects.new(k,cache[key]);s.collection.objects.link(o);put(o,x,y,z,None,r);o.scale=(w,d,h)
 if B:
  key=(w,d,h,a,B)
  if key not in cache:
   from mathutils import Matrix
   data=o.data.copy();data.transform(Matrix.Diagonal((w,d,h,1)));cache[key]=data
  o.data=cache[key];o.scale=(1,1,1);mod=o.modifiers.new('Rolled edge','BEVEL');mod.width=B;mod.segments=2
 return o
def box(x,y,z,w,d,h,a,r=0,B=0):return obj('block',x,y,z,w,d,h,a,r,B)
def cy(x,y,z,w,h,a,N=16):return obj('pipe'+str(N),x,y,z,w,w,h,a,N=N)
def stone(x,y,z,w,d,h,a):return obj('rock',x,y,z,w,d,h,a,U(0,6))
def rod(A,D,r,a):
 v=Vector(D)-Vector(A);o=cy(*((Vector(A)+Vector(D))*.5),r,v.length,a,10);o.rotation_euler=v.to_track_quat('Z','Y').to_euler();return o
def label(x,y,z,text,size,a):
 t=b.data.curves.new('Stencil','FONT');t.body=text;t.size=size;t.align_x='CENTER';t.align_y='CENTER';o=b.data.objects.new(text,t);s.collection.objects.link(o);put(o,x,y,z,a)
def animate(o,path,idx,values):
 for frame,val in values:
  getattr(o,path)[idx]=val;o.keyframe_insert(data_path=path,index=idx,frame=frame)
def light(x,y,z,color,power,r=.6):
 a=b.data.lights.new('Task light','POINT');a.energy=power;a.color=color;a.shadow_soft_size=r;o=b.data.objects.new('Light',a);s.collection.objects.link(o);put(o,x,y,z,None);return a
def crate(x,y,z,a):
 box(x,y,z+.38,.88,.86,.75,a,B=.055)
 for i in [-.26,.26]:box(x+i,y,z+.38,.07,.9,.79,steel)
 box(x,y-.438,z+.4,.27,.02,.15,white)
def vent(x,y,z,w=1):
 box(x,y,z+.09,w,w,.2,steel,B=.06);cy(x,y,z+.2,w*.43,.08,black)
 for i in range(5):box(x,y,z+.25,w*.7,.085,.03,roof,i*pi/5)
 cy(x,y,z+.27,.11,.08,edge)
def lamp(x,y,z):
 cy(x,y,z/2,.055,z,steel);cy(x,y,z,.17,.24,ice if x<0 else violet);cy(x,y,z+.16,.23,.09,black);light(x,y,z-.18,((.06,.7,1) if x<0 else (.72,.09,1)),105)
box(0,0,-.25,74,60,.44,ground)
for y in range(-16,17):
 for x in range(-26,27):
  if abs(y)<2 or abs(x)<2 and abs(y)<12:
   box(x,y,0,.996,.996,.08,road)
   if (y==0 and x%2==0 and abs(x)>2) or (x==0 and y%2==0 and abs(y)>2):box(x,y,.045,.78 if y==0 else .09,.09 if y==0 else .78,.01,white)
  elif abs(x)<=14 and abs(y)<11:box(x,y,-.035,.989,.989,.09,ground)
for i in range(380):
 x=U(-24,24);y=U(-18,17)
 if abs(y)<2 or abs(x)<15.2 and abs(y)<11.6 or (x-18)**2+(y+5)**2<21:continue
 if R.random()<.54:
  h=U(1.7,5.1);cy(x,y,h*.33,.12,h*.66,black,7)
  for j in range(4):
   w=h*(.26-.034*j);obj('cone',x,y,h*(.42+.14*j),w,w,h*.48,pine[j],U(0,3),N=9)
 else:
  w=U(.3,1.8);stone(x,y,.18,w,w*.8,w*.86,R.choice(rocks))
for i in range(900):
 x=U(-22,22);y=U(-15,15)
 if abs(y)<1.6 or abs(x)<2:continue
 if R.random()<.4:stone(x,y,.01,.14,.12,.08,R.choice(rocks))
 else:
  for j in range(3):obj('cone',x+U(-.15,.15),y+U(-.15,.15),.13,.08,.08,U(.22,.6),R.choice(grass),U(0,6),N=4)
for i in range(45):
 x,y=U(16,21),U(-8,-3);w=U(.25,1.4);stone(x,y,.32,w,w*.8,w*.85,rust if i%5==0 else R.choice(rocks))
def wall(x,y,r):
 global parent
 parent=group('Rampart',x,y);parent.rotation_euler.z=r
 box(0,0,.68,1.94,.72,1.38,concrete,B=.09);box(0,0,1.39,1.98,.8,.18,steel,B=.04);box(-.77,0,.78,.26,.95,1.54,steel);box(-.77,0,1.57,.19,.68,.04,yellow)
 parent=None
for sign in [-1,1]:
 for x in range(-13,14,2):
  if abs(x)>1:wall(x,sign*10.6,0)
 for y in [-9,-7,-5,-3,3,5,7,9]:
  if sign==1 and y in [-5,-7]:continue
  wall(sign*14.1,y,pi/2)
 for y in [-2,2]:lamp(sign*14,y,2.4)
def pad(name,x,y,w,d):
 global parent
 parent=group(name,x,y)
 box(0,0,.1,w+.65,d+.65,.32,concrete,B=.12)
 box(0,0,.35,w+.25,d+.25,.32,black,B=.08)
 for i in [-1,1]:
  for j in [-1,1]:box(i*w*.48,j*d*.48,.53,.52,.52,.16,yellow,B=.04)
 tint=violet if any(k in name.lower() for k in ['lab','storage','advanced','scanner','radar']) else warm if any(k in name.lower() for k in ['smelt','gener','steel','workshop','extract','chem']) else ice
 for sign in (-1,1):
  box(sign*w*.48,-d*.13,.56,.14,d*.53,.13,tint)
  box(sign*w*.36,-d*.49,.56,w*.16,.16,.13,tint)
def hall(name,x,y,w,d,h,a,trim):
 pad(name,x,y,w,d)
 box(0,0,h/2+.42,w,d,h,a,B=.15)
 for i in [-1,1]:
  box(i*(w/2-.16),0,h+.5,.25,d,.32,steel)
  for j in [-1,1]:box(i*(w/2-.16),j*d*.49,h/2+.45,.35,.34,h,steel)
 glow=violet if any(k in name.lower() for k in ['storage','lab','scanner','advanced']) else warm if a==rust else ice if a==green else acid
 box(0,-d/2,h+.19,w,.18,.28,black)
 box(0,-d/2-.04,h+.29,w*.88,.18,.09,glow)
 for side in (-1,1):
  x=side*(w*.5-.16)
  box(x,0,h+.68,.29,d*.86,.11,black)
  box(x,.08*d,h+.75,.12,d*.59,.06,glow)
  for tick in range(3):box(x,-d*.39+.35*tick,h+.76,.22,.17,.07,glow)
  box(x,-d*.49-.19,h*.5+.53,.15,.13,h*.81,glow)
 box(-w*.26,-d*.33,h+.67,w*.29,.75,.22,black,B=.05)
 for i in range(4):box(-w*.37+i*.26,-d*.33,h+.8,.11,.44,.08,glow,-.22)
 box(0,0,h+.44,w-.5,d-.1,.1,roof)
 for i in range(int(w*2)-1):box(i*.5-w/2+.5,0,h+.51,.043,d-.18,.055,edge)
 for i in range(int(w)-1):box(i-w/2+1,-d/2-.02,h-.23,.68,.06,.36,glass);box(i-w/2+1,-d/2-.06,h-.11,.63,.03,.075,warm)
 light(0,-d/2-.55,1.6,(1,.52,.22),85)
def door(x,y,w):
 box(x,y,1.43,w,.19,1.98,steel)
 for i in range(8):box(x,y-.12,.6+i*.23,w-.2,.09,.16,roof)
 box(x,y-.12,2.46,w+.1,.22,.11,mint)
def stack(x,y,h):
 cy(x,y,h/2,.47,h,steel)
 for z in [h-.12,h-.7,h-1.6]:cy(x,y,z,.52,.18,rust)
 cy(x,y,h,.38,.06,black)
 for j in range(6):
  o=stone(x,y,h,.24,.25,.3,smoke)
  for k in range(4):
   f=1+j*10+(k-1)*60
   for dt in [0,15,40,59]:
    o.location=(x+dt*.036,y+dt*.014,h+.15+dt*.068);o.scale=(max(.001,sin(pi*dt/59)*(.35+dt*.012)),)*3
    for p in ['location','scale']:o.keyframe_insert(data_path=p,frame=f+dt)
smoke=mat('Exhaust','78807e')
n=smoke.node_tree.nodes;p=n.get('Principled BSDF');p.inputs['Alpha'].default_value=.22
hall('01 • Command',-4.9,5.7,5.5,5,2.6,green,mint)
box(0,0,3.35,4.7,4.1,.5,steel,B=.22);box(0,0,3.65,4.3,3.8,.18,green,B=.1)
box(0,-2.62,2.37,4.6,.37,.73,black,B=.09)
for i in range(6):box(-1.85+i*.74,-2.83,2.39,.66,.08,.46,mint)
door(0,-2.61,1.65);label(-.7,-.85,3.76,'HQ',1.22,white);vent(1.4,-.86,3.78,1.1)
cy(-.65,.63,4.05,.86,.58,black);cy(-.65,.63,4.4,.63,.23,edge)
origin=parent;parent=group('Radar sweep',-.65,.63,4.55);animate(parent,'rotation_euler',2,[(1,0),(241,4*pi)])
for j in range(-4,5):box(j*.28,j*j*.022,.43,.27,.2,.9,white if abs(j)<4 else yellow,j*.13)
rod((0,0,.2),(0,-.88,.9),.065,steel);cy(0,-.88,.91,.1,.15,mint)
parent=origin;cy(1.6,1,4.88,.055,2.6,steel);cy(1.6,1,6.21,.11,.22,red)
light(0,-3.15,2.8,(.15,1,.75),160);parent=None
hall('02 • Storage',-10.95,6,4.6,5.4,2.1,steel,yellow);door(0,-2.8,2.9)
box(0,0,2.65,2.9,2.4,.15,green);label(0,0,2.735,'02',1.45,white)
for x in [-1.4,0,1.4]:vent(x,1.95,2.62,.8)
parent=None
hall('03 • Smelter',5,6.2,5.6,5.5,2.2,rust,yellow)
for x in [-1.65,0,1.65]:
 vent(x,-1.32,2.73,1.4);stack(x,1,4.7+x*.33)
 rod((x,-.55,3),(x,1,3),.19,yellow)
 box(x,-2.81,1.21,1.34,.16,1.46,black)
 for j in range(3):box(x,-2.93,.75+j*.35,1.1,.09,.22,warm)
light(0,-3.3,1,(1,.23,.04),360);parent=None
pad('04 • Generator',10.9,6.15,4.5,5.3)
for i in [-1,1]:
 x=i*1.03;cy(x,.8,1.86,.94,2.82,steel);cy(x,.8,3.32,.97,.16,edge);cy(x,.8,3.44,.78,.15,green);cy(x,.8,3.57,.37,.13,black)
 for z in [1.9,2.72]:cy(x,.8,z,.96,.14,yellow)
 box(x,-1.53,1.23,1.76,1.84,1.53,green,B=.12);vent(x,-1.53,2,1.46)
 rod((x,-.5,1.8),(x,.9,1.8),.16,rust)
parent=None
hall('05 • Dispatch',-5.8,-6.2,6,4.4,2.1,green,yellow)
for x in [-1.4,1.4]:door(x,-2.27,2.35);box(x,0,2.66,2.25,3.8,.14,steel);label(x,0,2.75,'L',2.45,yellow)
parent=None
for i in range(3):
 for j in range(5):crate(-12.4+i*1.03,-7.8+j,0,[green,rust,yellow][(i+j)%3])
def turret(x,y):
 global parent
 pad('06 • Sentry',x,y,2.6,2.6)
 for z,r,a in [(.8,1.34,steel),(1.24,1.13,green),(1.57,.96,black),(1.79,1.1,yellow)]:cy(0,0,z,r,.42,a,10)
 parent=group('Azimuth',0,0,2);animate(parent,'rotation_euler',2,[(1,-.46),(121,.85),(241,-.46)])
 box(0,0,.37,1.8,1.56,.86,green,B=.19)
 for i in [-1,1]:
  rod((.5,.4*i,.35),(2.3,.4*i,.35),.14,black);rod((2.08,.4*i,.35),(2.47,.4*i,.35),.2,steel)
  box(-.12,i*.83,.37,1.14,.28,.7,steel,B=.07)
 box(0,0,.87,.94,.52,.18,black);box(.41,0,.96,.13,.43,.09,red);parent=None
turret(11.45,-3.15);turret(11.45,3.25)
pad('07 • Extraction',5.65,-6,5.1,5.4)
for i in [-1,1]:
 for j in [-1,1]:
  rod((i*1.9,j*1.85,.45),(i*.84,j*.85,4.63),.18,yellow)
  rod((i*1.9,j*1.85,.45),(-i*1.35,j*1.35,2.42),.095,steel)
for z,r in [(2.4,1.43),(4.5,.99)]:
 for i in [-1,1]:box(i*r,0,z,.21,2*r,.24,steel);box(0,i*r,z,2*r,.22,.26,steel)
cy(0,0,2.62,.45,4.66,steel);cy(0,0,4.94,1,.45,yellow,8);cy(0,0,5.22,.72,.24,black,8)
for i in range(8):cy(0,0,.6+i*.34,.57,.13,edge,10)
for x in [-1.72,1.72]:box(x,-2,1.01,1.4,.85,1.2,green,B=.09);box(x,-2.45,1.2,1,.05,.13,mint)
light(0,-1.7,1.6,(.15,1,.77),130);parent=None
def truck():
 global parent
 parent=group('Hauler',0,-.7,.1)
 animate(parent,'location',0,[(1,-23),(241,23)])
 for f in parent.animation_data.action.fcurves:
  for k in f.keyframe_points:k.interpolation='LINEAR'
 box(0,0,.5,3.95,1.35,.42,black,B=.08)
 for x in [-1.44,-.52,1.3]:
  for i in [-1,1]:
   rod((x,i*.58,.35),(x,i*.93,.35),.41,black);rod((x,i*.93,.35),(x,i*.95,.35),.21,roof)
 box(1.25,0,1.03,1.34,1.52,1.22,yellow,B=.14);box(1.39,0,1.32,1.13,1.58,.44,glass,B=.09)
 for j in [-1,1]:box(1.97,j*.51,.8,.1,.33,.2,warm);light(2.4,j*.5,.76,(1,.85,.58),34)
 for x in [-1.4,-.54,.25]:box(x,0,1.18,.74,1.44,.95,green,B=.065);box(x,0,1.18,.12,1.47,.99,edge)
 parent=None
truck()
parent=group('Crawler',11,-7.2,.1)
for j in [-1,1]:
 box(0,j*.84,.38,3.27,.55,.77,black,B=.2)
 for i in range(11):box(-1.42+i*.28,j*.84,.76,.16,.56,.11,steel)
cy(0,0,.84,1,.43,steel);parent=group('Hydraulics',0,0,1.1)
animate(parent,'rotation_euler',2,[(1,-.32),(121,.98),(241,-.32)])
box(-.43,0,.45,1.97,1.75,.97,yellow,B=.18);box(0,.52,1,1.12,.88,1.12,glass,B=.09);box(0,.52,1.62,1.2,.96,.13,yellow)
rod((0,-.39,.38),(1.8,-.39,2.62),.27,yellow);rod((1.8,-.39,2.62),(3.1,-.39,.21),.22,yellow);rod((.65,-.42,.37),(1.87,-.42,2.27),.1,edge);box(3,-.4,.04,.96,1.19,.67,steel,B=.14);parent=None
for x in [-9,-2,2,9]:
 for y in [-2.27,2.27]:lamp(x,y,2.15)
for i in range(5):crate(2.45+i,2.25,.04,steel if i%2 else rust)
for x,y in [(-2,-4),(2,2),(-9,2)]:
 cy(x,y,.45,.24,.8,green);stone(x,y,.97,.32,.32,.31,yellow);box(x,y-.25,.98,.44,.17,.16,glass)
sun=b.data.lights.new('Sun','SUN');o=b.data.objects.new('Sun',sun);s.collection.objects.link(o);o.rotation_euler=(.56,-.58,-.38);sun.angle=.14
b.ops.object.camera_add(location=(4,-30,49));cam=b.context.object;cam.rotation_euler=(Vector((0,0,1))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=42;s.camera=cam
s.use_nodes=True;n=s.node_tree.nodes;n.clear();rl=n.new('CompositorNodeRLayers');g=n.new('CompositorNodeGlare');g.glare_type='FOG_GLOW';g.quality='HIGH';g.threshold=1.6;g.size=7;g.mix=-.53;out=n.new('CompositorNodeComposite');s.node_tree.links.new(rl.outputs[0],g.inputs[0]);s.node_tree.links.new(g.outputs[0],out.inputs[0])
for f,day in [(1,True),(70,True),(138,False),(211,False),(241,True)]:
 sun.energy=3.6 if day else .28;sun.color=(1,.88,.68) if day else (.46,.67,1)
 for prop in ['energy','color']:sun.keyframe_insert(data_path=prop,frame=f)
 for idx,v in [(0,(.58,.75,1,1) if day else (.16,.35,.72,1)),(1,.62 if day else .22)]:
  i=sky.inputs[idx];i.default_value=v;i.keyframe_insert(data_path='default_value',frame=f)
s.frame_set(106);s.render.filepath='//renders/atlas_'
for a in b.context.screen.areas:
 if a.type=='VIEW_3D':a.spaces.active.region_3d.view_perspective='CAMERA';a.spaces.active.overlay.show_overlays=False;a.spaces.active.shading.color_type='MATERIAL'
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('Iron-Wilds-V3-Base.blend'))
for f,name in [(82,'Day'),(153,'Night')]:
 s.frame_set(f);s.render.filepath=os.path.abspath('Iron-Wilds-'+name+'.png');b.ops.render.render(write_still=True)
