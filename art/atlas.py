from pathlib import Path
src=Path(__file__).with_name('forge.py').read_text(encoding='utf8')
exec(src[:src.index('box(0,0,-.25')] + src[src.index('def wall'):src.index('for sign in [-1,1]')] +src[src.index('def pad'):src.index("hall('01")] +src[src.index('def turret'):src.index('turret(11.45')])
import sys,json
mode=sys.argv[-1]
def isolate(x,y,name):
 global parent
 parent=None
 root=group(name,x,y);return root
# Orthographic atlas. Correct Y foreshortening with the projection aspect.
s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=2048
s.cycles.samples=10;s.cycles.max_bounces=2
sky.inputs[0].default_value=(.68,.82,1,1);sky.inputs[1].default_value=.79
b.ops.object.light_add(type='SUN');sun=b.context.object;sun.data.energy=3.45;sun.data.angle=.22;sun.data.color=(1,.91,.76);sun.rotation_euler=(.4,-.54,-.27)
tilt=.42
b.ops.object.camera_add(location=(0,-sin(tilt)*100,cos(tilt)*100));cam=b.context.object;cam.rotation_euler=(tilt,0,0);cam.data.type='ORTHO';cam.data.ortho_scale=80;s.camera=cam
s.render.pixel_aspect_x=1/cos(tilt)
keys=[]
def slot(name,scale=1,dy=-.75):
 global parent
 i=len(keys);keys.append(name);parent=isolate((i%8-3.5)*10,(3.5-i//8)*10+dy,name);parent.scale=(scale,)*3
 return parent
def use(k,stop,name,scale):
 global parent
 a=src.index(k);q=src[a:src.index(stop,a)];p=slot(name,scale);parent=None;old=set(s.objects);exec(q,globals())
 for o in set(s.objects)-old:
  if not o.parent:o.parent=p;o.location.x=o.location.y=0
 parent=None
def ribs(w,d,z):
 for i in range(-2,3):box(i*w/5,0,z,.06,d,.06,edge)
def structure(k):
 global parent
 root=slot(k)
 color=rust if k in ['steelworks','depot','chemical'] else white if k in ['lab','clinic','borewell','electronics','repair','waterpump'] else green
 parent=None;hall(k+' hull',0,0,6.6,6.4,2,color,yellow if color!=white else mint);parent.parent=root
 door(0,-3.23,2.4);z=2.57
 if k in ['lab','clinic','repair','bunker']:
  cy(0,0,z+.31,2.25,.62,steel,8);cy(0,0,z+.68,2,.19,color,8)
  if k=='clinic':
   for i in range(2):box(0,0,z+.81,2.7,.78,.1,rust,pi/2*i)
  if k=='lab':
   stone(0,0,z+.9,1.66,1.66,1.5,glass);cy(0,0,z+1,.0+.32,.42,mint)
   for i in range(6):cy(2*cos(i*pi/3),2*sin(i*pi/3),z+.85,.16,.28,mint)
  if k=='repair':
   for i in range(2):box(0,0,z+.81,3,.43,.12,yellow,pi/4+i*pi/2)
  if k=='bunker':
   for i in range(-3,4):box(0,i*.41,z+.86,2.7,.29,.17,black)
 elif k in ['solar','electronics','accumulator','advanced']:
  for i in [-1,1]:
   for j in [-1,1]:
    box(i*1.52,j*1.46,z+.24,2.92,2.74,.47,steel,B=.07)
    box(i*1.52,j*1.46,z+.49,2.67,2.56,.09,glass if k=='solar' else green if k=='electronics' else black)
    for h in range(-2,3):box(i*1.52+h*.5,j*1.46,z+.55,.052,2.48,.06,edge if k=='solar' else yellow if k=='advanced' else mint)
  if k!='solar':box(0,0,z+.6,2.3,1.72,.38,black);label(0,0,z+.81,{'electronics':'IC','advanced':'A','accumulator':'±'}[k],1.65,mint)
 elif k in ['carrier','deploy','depot','freight','foundryUAV','habitat']:
  box(0,0,z+.2,5.64,4.24,.39,steel,B=.16)
  for i in [-1,1]:
   box(0,i*1.9,z+.46,5.4,.15,.13,yellow)
   for j in [-1,1]:vent(i*2.35,j*2.5,z,1)
  label(0,0,z+.42,{'carrier':'H','deploy':'V','depot':'III','freight':'F','foundryUAV':'X','habitat':'B'}[k],3,white)
  if k in ['freight','foundryUAV']:
   for j in [-1,1]:
    for i in [-1,0,1]:crate(j*2.12,i,z+.4,rust if k=='freight' else yellow)
 elif k in ['radar21','scanner','scouttower','shield','reclaimer','wind','dronehub']:
  for j in [-1,1]:vent(j*2.28,-2.14,z,1.32)
  cy(0,0,z+.4,2.16,.83,steel,12);cy(0,0,z+.91,1.93,.19,edge);cy(0,0,z+1.05,1.74,.12,black)
  if k in ['radar21','scanner','scouttower']:
   for j in range(-4,5):box(j*.47,j*j*.043,z+1.48,.45,.54,1.32,white if abs(j)<4 else yellow,j*.13)
   rod((0,0,z+1),(0,-1.7,z+1.7),.12,edge);cy(0,-1.7,z+1.7,.19,.3,mint)
   if k=='scouttower':cy(1.7,0,4,.09,3,steel);cy(1.7,0,5.6,.19,.25,red)
  else:
   cy(0,0,z+1.23,1.35,.2,mint if k!='wind' else green)
   stone(0,0,z+1.36,1.22,1.22,1.3,glass if k=='shield' else yellow if k=='reclaimer' else edge)
   if k=='dronehub':
    for i in [-1,1]:
     for j in [-1,1]:cy(i,j,z+1.62,.61,.32,black);cy(i,j,z+1.81,.49,.09,mint)
 else:
  n=3 if k in ['chemical','steelworks','workshop'] else 2
  for i in range(n):
   x=(i-(n-1)/2)*(5.7/n);vent(x,-1.66,z,1.68)
   cy(x,.98,z+.64,2.62/n,1.24,steel);cy(x,.98,z+1.34,2.7/n,.16,yellow if k in ['steelworks','workshop'] else mint)
   cy(x,.98,z+1.51,2.25/n,.22,green if k=='workshop' else rust if k=='chemical' else glass)
   if k in ['steelworks','reactor','borewell']:cy(x,.98,z+1.92,.56,.64,black);cy(x,.98,z+2.3,.57,.16,rust if k=='steelworks' else edge)
  for j in [-1,1]:rod((j*2.86,-2.4,z+.23),(j*2.86,2.4,z+.23),.19,yellow)
  if k in ['waterpump','borewell','reactor']:box(0,-.33,z+.3,4,.42,.3,mint)
if mode=='works':
 for params in [("hall('01","hall('02",'hq',1.09),("hall('02","hall('03",'warehouse',1.12),("hall('03","pad('04",'smelter',1.04),("pad('04","hall('05",'generator',1.15),("hall('05","for i in range(3):\n for j",'logistics',1.11),("pad('07","def truck",'miner',1.13)]:use(*params)
 for k in 'workshop lab deploy solar wind accumulator steelworks electronics chemical advanced reactor repair reclaimer scanner waterpump borewell dronehub scouttower shield freight habitat carrier depot clinic foundryUAV bunker radar21'.split():structure(k)
 for i,k in enumerate('turret gatling flametower mortar railgun tesla cryo plasma pulse batteryHQ searchlight'.split()):
  root=slot(k,1,-.48);parent=None;pad('Plinth',0,0,6.5,6.5);parent.parent=root
  for z,r,a in [(.75,3.21,steel),(1.2,2.86,green),(1.53,2.68,[yellow,rust,mint,white][i%4]),(1.78,2.52,black),(1.9,2.11,roof)]:cy(0,0,z,r,.42,a,12)
  for j in range(8):
   x,y=2.69*cos(j*pi/4),2.69*sin(j*pi/4);cy(x,y,2.04,.21,.23,[warm,red,ice,violet,acid][i%5],6)
  for q in range(4):
   a=q*pi/2+.38;box(2.69*cos(a),2.69*sin(a),2.08,.22,1.3,.16,[warm,red,ice,violet,acid][i%5],a)
  if i%2:
   for j in [-1,1]:box(j*2.84,0,1.88,.8,2.66,.57,rust if i==1 else green,B=.14)
 for k in 'wall gate heavygate bridge spikes landmine pole pylon'.split():
  slot(k,1,-.28)
  if k in ['pole','pylon']:
   cy(0,0,.4,1.9,.8,steel)
   for j in [-1,1]:
    for i in [-1,1]:rod((i*1.42,j*1.42,.4),(i*.42,j*.42,5),.24,edge)
   box(0,0,5,6,.86,.54,steel)
   for x in [-2.4,0,2.4]:cy(x,0,5.61,.39,.83,ice if k=='pole' else mint)
  elif k in ['landmine','spikes']:
   cy(0,0,.34,3,.68,black,8);cy(0,0,.78,2.52,.23,steel,8)
   for j in range(6):obj('cone',2*cos(j*pi/3),2*sin(j*pi/3),1.53,.61,.61,2.1,edge,N=9)
   cy(0,0,1,.75,.3,red if k=='landmine' else yellow)
  else:
   box(0,0,.6,8.35,7.86,1.2,steel,B=.16)
   for j in range(-3,4):box(0,j,1.55,7.5,.9,.72,concrete if k=='wall' else green if k=='bridge' else roof,B=.07)
   for j in [-1,1]:
    box(j*3.5,0,1.8,.82,8.2,.87,steel,B=.09)
    for i in range(-3,4,2):box(j*3.5,i,2.27,.77,.68,.11,yellow if k!='gate' else mint)
   if k in ['gate','heavygate']:box(0,0,2,1.12,7,.34,black);box(0,0,2.25,.35,6,.14,ice)
else:exec(Path(__file__).with_name('field.py').read_text(encoding='utf8'))
for o in list(s.objects):
 if o.type=='LIGHT' and o!=sun or o.animation_data and o.type=='MESH':b.data.objects.remove(o,do_unlink=True)
s.frame_set(1)
s.render.filepath=os.path.abspath('public/assets/'+mode+'-v3.png')
for a in b.context.screen.areas:
 if a.type=='VIEW_3D':a.spaces.active.region_3d.view_perspective='CAMERA';a.spaces.active.overlay.show_overlays=False;a.spaces.active.shading.color_type='MATERIAL'
Path('src/'+mode+'-atlas.ts').write_text('export const '+mode+'='+json.dumps(keys)+';\n')
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('art/Iron-Wilds-'+mode+'.blend'))
b.ops.render.render(write_still=True)
