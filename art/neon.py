from pathlib import Path
src=Path(__file__).with_name('forge.py').read_text(encoding='utf8')
exec(src[:src.index('s.frame_set(106)')])
parent=None
s.cycles.samples=10;s.cycles.use_denoising=True
cam.data.ortho_scale=36
g.mix=-.28
for i in [-1,1]:
 for j in range(-16,17):
  if abs(j)>1:
   box(j,i*1.43,.052,.77,.046,.023,ice if j<0 else violet)
   if not j%3:box(i*1.41,j,.06,.048,.8,.04,acid)
for x,y,t,c in [(-4.9,2.86,'NEXUS   /   01',ice),(-10.95,3.01,'STORE   02',violet),(5,3.2,'F O R G E',warm),(-5.8,-8.6,'TRANSIT',acid)]:
 box(x,y,2.96,3.67,.85,.2,black,B=.07)
 label(x,y,3.08,t,.41,c)
 for j in [-1,1]:cy(x+j*1.68,y,1.61,.065,2.6,steel)
for x in [-12,12]:
 for i in range(3):
  box(x+i*.3,-2.4,1.8,.14,.12,3.5,black)
  box(x+i*.3,-2.4,2.57,.17,.15,1.9,ice if x<0 else violet)
rain=group('Weather / Rain',0,0)
parent=rain
mist=mat('Raindrops','8197b3',emit=.64)
for j in range(1350):
 x,y,z=U(-21,21),U(-17,15),U(.3,8)
 rod((x,y,z),(x+.11,y-.09,z-U(.22,.71)),.011,mist)
parent=None
for f in [1,100,150,170,200,240]:
 wet=f>=170
 rain.location.z=0 if wet else -50;rain.keyframe_insert(data_path='location',frame=f)
 for material,dry,water in [(road,.71,.115),(ground,.88,.36),(roof,.47,.21),(concrete,.68,.26)]:
  p=material.node_tree.nodes.get('Principled BSDF')
  for key,val in [('Roughness',water if wet else dry),('Coat Weight',.81 if wet else .05)]:
   inp=p.inputs[key];inp.default_value=val;inp.keyframe_insert(data_path='default_value',frame=f)
for f,name in [(65,'Day'),(145,'Night'),(191,'Rain')]:s.timeline_markers.new(name,frame=f)
s.frame_set(191)
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('art/Neon-Dusk.blend'))
for f,name in [(65,'Day'),(145,'Night'),(191,'Rain')]:
 s.frame_set(f);s.render.filepath=os.path.abspath('../Neon-Dusk-'+name+'.png');b.ops.render.render(write_still=True)
