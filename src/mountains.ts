import {sun} from './neon'
import {paint} from './visual3'
import type {Simulation} from './sim';
import {hash,noise} from './world';
import {rockPattern,rockMaterial,mountainTint,ROCK_PALETTES,type RockMaterial} from './mountain-material';
const T=48;
type Point={x:number;y:number};
/** Marching squares join the rock mass into continuous contours, independently of its mining grid. */
function buildGeometry(sim:Simulation,left:number,right:number,top:number,bottom:number){
 const values=new Map<string,number>(),point=(x:number,y:number)=>({x:(x+.5)*T,y:(y+.5)*T}),value=(x:number,y:number)=>{const key=x+','+y,old=values.get(key);if(old!==undefined)return old;const positive=sim.expansion.isRock(x,y),raw=(sim.world.elevation(x,y)-.635)*5,n=positive?Math.max(.12,raw):Math.min(-.12,raw);values.set(key,n);return n;};
 const surfaces=new Map<RockMaterial,Path2D>(),faces=new Map<RockMaterial,Path2D>(),light=new Path2D(),shade=new Path2D(),rubble=new Path2D(),fractures=new Path2D(),plates=Array.from({length:7},()=>new Path2D());
 const area=new Path2D(),segments:[Point,Point][]=[],marks:{x:number;y:number;node?:string;damage:number;v:number}[]=[];
 const polygons:number[][][]=[[],[[0,4,7]],[[4,1,5]],[[0,1,5,7]],[[5,2,6]],[[0,4,7],[5,2,6]],[[4,1,2,6]],[[0,1,2,6,7]],[[6,3,7]],[[0,4,6,3]],[[4,1,5],[6,3,7]],[[0,1,5,6,3]],[[5,2,3,7]],[[0,4,5,2,3]],[[4,1,2,3,7]],[[0,1,2,3]]];
 const lines:number[][][]=[[],[[4,7]],[[4,5]],[[7,5]],[[5,6]],[[4,7],[5,6]],[[4,6]],[[7,6]],[[6,7]],[[4,6]],[[4,5],[6,7]],[[5,6]],[[5,7]],[[4,5]],[[4,7]],[]];
 for(let y=top-1;y<=bottom;y++)for(let x=left-1;x<=right;x++){if(![0,1].some(dx=>[0,1].some(dy=>sim.explored.has(Math.floor((x+dx)/8)+','+Math.floor((y+dy)/8)))))continue;const f=[value(x,y),value(x+1,y),value(x+1,y+1),value(x,y+1)],mask=f.reduce((m,v,i)=>m+(v>0?1<<i:0),0);if(!mask)continue;const type=rockMaterial(sim.world.biome(x,y));let surface=surfaces.get(type);if(!surface){surface=new Path2D();surfaces.set(type,surface);}let face=faces.get(type);if(!face){face=new Path2D();faces.set(type,face);}
 const p=[point(x,y),point(x+1,y),point(x+1,y+1),point(x,y+1)];for(let i=0;i<4;i++){const j=(i+1)%4,t=f[i]/(f[i]-f[j]||1);p.push({x:p[i].x+(p[j].x-p[i].x)*t,y:p[i].y+(p[j].y-p[i].y)*t});}for(const poly of polygons[mask])for(const path of [area,surface]){path.moveTo(p[poly[0]].x,p[poly[0]].y);for(const k of poly.slice(1))path.lineTo(p[k].x,p[k].y);path.closePath();}
 for(const [a,b]of lines[mask]){const A=p[a],B=p[b];segments.push([A,B]);const gx=(f[1]+f[2]-f[0]-f[3])/2,gy=(f[2]+f[3]-f[0]-f[1])/2,length=Math.hypot(gx,gy)||1,nx=-gx/length,ny=-gy/length,edge=nx*-.6+ny*-.8>0?light:shade;edge.moveTo(A.x,A.y);edge.lineTo(B.x,B.y);
  if(ny>.08){const depth=11+hash(x,y,sim.world.seed+710)*7;face.moveTo(A.x,A.y);face.lineTo(B.x,B.y);face.lineTo(B.x+2,B.y+depth);face.lineTo(A.x+2,A.y+depth);face.closePath();}
  if(hash(x,y,sim.world.seed+712)>.4){const mx=(A.x+B.x)/2+nx*9,my=(A.y+B.y)/2+ny*9,r=2+hash(x,y,sim.world.seed+713)*3;rubble.moveTo(mx-r,my);rubble.lineTo(mx-r*.3,my-r*.6);rubble.lineTo(mx+r,my-r*.2);rubble.lineTo(mx+r*.6,my+r*.6);rubble.lineTo(mx-r*.7,my+r*.5);rubble.closePath();}
 }if(f[0]>0){const tile=sim.world.cache.get(x+','+y);marks.push({x,y,node:tile?.node,damage:sim.expansion.data.rockDamage[x+','+y]||0,v:hash(x,y,sim.world.seed+700)});}}
 const key=(p:Point)=>p.x.toFixed(3)+','+p.y.toFixed(3),adj=new Map<string,Point[]>();for(const[a,b]of segments){const ka=key(a),kb=key(b);adj.set(ka,[...(adj.get(ka)||[]),b]);adj.set(kb,[...(adj.get(kb)||[]),a]);}const used=new Set<string>(),contours=new Path2D();
 for(const pair of segments){if(used.has(key(pair[0])))continue;const points:Point[]=[];let p=pair[0],previous='';for(let n=0;n<segments.length+1;n++){const k=key(p);if(used.has(k))break;points.push(p);used.add(k);const next=adj.get(k)?.find(q=>key(q)!==previous&&!used.has(key(q)));previous=k;if(!next)break;p=next;}if(points.length<2)continue;const closed=!!adj.get(key(points.at(-1)!))?.some(q=>key(q)===key(points[0]));if(closed){const last=points.at(-1)!;contours.moveTo((last.x+points[0].x)/2,(last.y+points[0].y)/2);}else contours.moveTo(points[0].x,points[0].y);for(let i=closed?0:1;i<points.length;i++){const current=points[i],next=points[(i+1)%points.length];if(!closed&&i===points.length-1){contours.lineTo(current.x,current.y);break;}contours.quadraticCurveTo(current.x,current.y,(current.x+next.x)/2,(current.y+next.y)/2);}if(closed)contours.closePath();}
 // A jittered two-tile mesh breaks up broad slabs. It is clipped to the actual rock mass.
 const vertex=(x:number,y:number)=>({x:(x*2+hash(x,y,sim.world.seed+721)*1.15-.55)*T,y:(y*2+hash(x,y,sim.world.seed+722)*1.15-.55)*T});
 for(let y=Math.floor(top/2)-2;y<=Math.ceil(bottom/2)+1;y++)for(let x=Math.floor(left/2)-2;x<=Math.ceil(right/2)+1;x++){
  const a=vertex(x,y),b=vertex(x+1,y),d=vertex(x,y+1),e=vertex(x+1,y+1);for(const triangle of (hash(x,y,sim.world.seed+723)>.5?[[a,b,d],[b,e,d]]:[[a,b,e],[a,e,d]])){const mx=triangle.reduce((n,p)=>n+p.x,0)/3/T,my=triangle.reduce((n,p)=>n+p.y,0)/3/T,level=Math.max(0,Math.min(6,Math.floor(noise(mx*.26,my*.26,sim.world.seed+725)*5+hash(x,y,sim.world.seed+724)*2))),path=plates[level];path.moveTo(triangle[0].x,triangle[0].y);path.lineTo(triangle[1].x,triangle[1].y);path.lineTo(triangle[2].x,triangle[2].y);path.closePath();}
 }
 for(const m of marks){if(m.v<.94)continue;const x=(m.x+.5)*T,y=(m.y+.5)*T,a=-.6+noise(m.x/8,m.y/8,sim.world.seed+726)*1.4,r=19+m.v*24;fractures.moveTo(x-Math.cos(a)*r,y-Math.sin(a)*r);fractures.lineTo(x-5,y-3);fractures.lineTo(x+5,y+4);fractures.lineTo(x+Math.cos(a)*r*.7,y+Math.sin(a)*r*.7);if(m.v>.9){fractures.moveTo(x-5,y-3);fractures.lineTo(x+6,y-18);fractures.lineTo(x+9,y-23);}}
 return{area,contours,marks,surfaces,faces,light,shade,rubble,fractures,plates,tint:marks.length?mountainTint(sim,left,right,top,bottom):undefined};
}
const geometryCache=new WeakMap<Simulation,{stamp:string;entries:Map<string,ReturnType<typeof buildGeometry>>}>();
export function drawMountains(c:CanvasRenderingContext2D,sim:Simulation,left:number,right:number,top:number,bottom:number,cast=true,compact=false){
 // Quantized overscan bounds reuse geometry while walking instead of rebuilding every tile.
 left=Math.floor(left/8)*8-1;right=Math.ceil(right/8)*8+1;top=Math.floor(top/8)*8-1;bottom=Math.ceil(bottom/8)*8+1;
 const stamp=sim.expansion.rockRevision+':'+sim.explored.size;let cache=geometryCache.get(sim);if(!cache||cache.stamp!==stamp){cache={stamp,entries:new Map()};geometryCache.set(sim,cache);}const key=[left,right,top,bottom].join(':');let geometry=cache.entries.get(key);if(!geometry){geometry=buildGeometry(sim,left,right,top,bottom);cache.entries.set(key,geometry);if(cache.entries.size>8)cache.entries.delete(cache.entries.keys().next().value!);}const g=geometry;if(!g.marks.length)return;
 c.save();c.lineJoin='round';c.lineCap='round';
 // Grounded scree, projected cliff faces and narrow contact shadows give height without tall occluders.
 if(cast){c.save();const dir=sun(sim.s.time);c.translate(dir.x*48,dir.y*64);c.globalAlpha=cast?dir.alpha*3:0;c.fillStyle='#0b151352';c.fill(g.area);c.strokeStyle='#0b151344';c.lineWidth=18;c.stroke(g.contours);c.restore()}c.fillStyle='#4d5850';c.fill(g.rubble);
 for(const [type,path]of g.faces){c.fillStyle=ROCK_PALETTES[type].shadow;c.fill(path);c.save();c.translate(0,-2);c.fillStyle=ROCK_PALETTES[type].face;c.fill(path);c.restore();}
 c.fillStyle=rockPattern(c,'slate');c.fill(g.area);
 if(!compact){c.save();c.clip(g.area);if(g.tint){c.imageSmoothingEnabled=true;c.drawImage(g.tint.canvas,g.tint.x,g.tint.y,g.tint.w,g.tint.h);}
 for(let i=0;i<g.plates.length;i++){c.fillStyle=i<3?`rgba(12,24,23,${.008+(3-i)*.006})`:`rgba(210,212,186,${(i-2)*.006})`;c.fill(g.plates[i]);}
 c.strokeStyle='#17252266';c.lineWidth=12;c.stroke(g.shade);c.strokeStyle='#c8d0b72b';c.lineWidth=9;c.stroke(g.light);
 c.save();c.translate(-.8,-1);c.strokeStyle='#c0c6b51c';c.lineWidth=1.1;c.stroke(g.fractures);c.restore();c.strokeStyle='#25332f44';c.lineWidth=1.7;c.stroke(g.fractures);
 c.save();c.globalAlpha=.44
 for(const m of g.marks)if(m.v>.61)paint(c,'rockface',(m.x+.5)*T,(m.y+.5)*T,82+m.v*26,m.v*14)
 c.restore()
 // Patina and mineral staining use geology, never hidden ore IDs.
 for(const m of g.marks){if(m.v<.88)continue;const x=(m.x+.5)*T,y=(m.y+.5)*T,type=rockMaterial(sim.world.biome(m.x,m.y));c.fillStyle=type==='sandstone'?'#aa795127':type==='frost'?'#d2e0d530':'#7e8b6222';c.beginPath();c.ellipse(x-7,y-4,10+m.v*8,3+m.v*4,m.v*3,0,Math.PI*2);c.fill();}
 c.restore()}c.strokeStyle='#172420bb';c.lineWidth=3;c.stroke(g.contours);c.strokeStyle='#b6c1ab9a';c.lineWidth=1.7;c.stroke(g.light);c.strokeStyle='#273b33bb';c.lineWidth=2.5;c.stroke(g.shade);
 // Excavation scars are live even between completed-tile geometry revisions.
 for(const m of g.marks){const damage=sim.expansion.data.rockDamage[m.x+','+m.y]||0;if(!damage||!sim.expansion.isRock(m.x,m.y))continue;const x=(m.x+.5)*T,y=(m.y+.5)*T;c.strokeStyle='#172520';c.lineWidth=2.4;c.beginPath();c.moveTo(x-15,y-15);c.lineTo(x-5,y-3);c.lineTo(x+3,y+1);c.lineTo(x+18,y+13);c.moveTo(x-5,y-3);c.lineTo(x-14,y+12);if(damage>=60){c.moveTo(x+3,y+1);c.lineTo(x+12,y-15);c.moveTo(x-1,y+3);c.lineTo(x+3,y+18);}c.stroke();c.fillStyle='#b5b49b';for(let i=0;i<Math.floor(damage/25);i++)c.fillRect(x-12+hash(i,m.x,sim.world.seed)*24,y-8+hash(i,m.y,sim.world.seed+1)*20,2.5,2);}
 c.restore();
}
