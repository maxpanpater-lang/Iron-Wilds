import {hash} from './world'
import type {Simulation} from './sim'
import type {View} from './render'
import type {Weather} from './environment'
import type {Presentation} from './presentation'
type C=CanvasRenderingContext2D
const tau=2*Math.PI
const clamp=(x:number)=>Math.max(0,Math.min(x,1))

// All positions and phases are derived from simulation time. Never modify tiles or consume simulation RNG.
export function fallout(c:C,s:Simulation,v:View,w:Weather,p:Presentation){
 if(v.weatherEffects==='off'||v.ash===false)return
 const t=s.s.time,seed=s.world.seed,z=v.zoom,wind=w.wind
 const lite=v.weatherEffects==='reduced'||v.quality==='low'
 const rain=w.kind==='rain'?w.intensity:0
 const cx=v.cx*48,cy=v.cy*48,hw=v.width/(2*z),hh=v.height/(2*z)
 const known=(x:number,y:number)=>s.explored.has(Math.floor(x/384)+','+Math.floor(y/384))
 const visible=(x:number,y:number)=>Math.abs(x-cx)<hw+90&&Math.abs(y-cy)<hh+120&&known(x,y)
 c.save();c.translate(v.width/2,v.height/2);c.scale(z,z);c.translate(-cx,-cy)
 function fire(x:number,y:number,k:number,amount:number){
  const scale=amount*(1-.65*rain)
  if(scale<.04||!visible(x,y))return
  const flicker=.88+.08*Math.sin(13*t+k)+.04*Math.sin(t*23+k)
  c.save();c.translate(x,y);c.scale(scale,scale)
  c.fillStyle='#160f17a8';c.beginPath();c.ellipse(0,2,23,8,0,0,tau);c.fill()
  if(!lite)for(let i=0;i<6;i++){
   const u=(t*.44+i/6+k)%1
   c.fillStyle='rgba(20,15,28,'+(.34*(1-u))+')'
   c.beginPath();c.arc(u*u*wind*64+6*Math.sin(i+t*2),-12-u*74,7+14*u,0,tau);c.fill()
  }
  c.globalCompositeOperation='lighter'
  p.light(c,0,-6,77,'#ff440b',.68*flicker)
  c.scale(1,flicker)
  for(let i=0;i<7;i++){
   const f=(t*1.17+i*.39+k)%1,r=(1-f)*6+1
   const u=15*Math.sin(i*17+k)+wind*f*f*13,h=-f*(24+13*Math.cos(i+k))
   c.globalAlpha=1-f*f;c.fillStyle=i%2?'#ff5009':'#ff9220'
   c.beginPath();c.moveTo(u-r,h);c.quadraticCurveTo(u,h-10,u+wind*8+4*Math.sin(i+t*6),h-r*3);c.lineTo(u+r,h);c.arc(u,h,r,0,Math.PI);c.fill()
  }
  c.restore()
 }
 for(const b of s.expansion.data.wrecks)if(!b.salvaged&&t>=b.born&&t-b.born<175)fire(b.x*48-9,b.y*48+9,b.id,clamp((175-t+b.born)/70))
 for(const b of s.s.sites)if(b.type==='ruin'&&!b.looted&&hash(b.id,2,seed)>.45)fire(b.x*48+14,b.y*48+4,b.id,.83)
 // Debris descends over open, already explored terrain. Only cached cells are sampled.
 const epoch=Math.floor(t/24)
 for(let e=Math.max(0,epoch-1);e<=epoch;e++){
  const age=t-e*24
  if(age>36)continue
  const step=1560
  for(let j=Math.floor((cy-hh-100)/step);j<=Math.floor((cy+hh+640)/step);j++)
  for(let i=Math.floor((cx-hw-500)/step);i<=Math.floor((cx+hw+100)/step);i++){
   const k=hash(i,j,seed+e*41),x=(i+.12+.76*k)*step,y=(j+.1+.8*hash(i,j,seed+e*41+1))*step
   const u=age-k*11-2
   if(u<0||u>20||!known(x,y))continue
   const gx=Math.floor(x/48),gy=Math.floor(y/48),key=gx+','+gy,tile=s.world.cache.get(key)
   if(!tile||tile.biome==='water'||tile.node||s.s.roads?.[key]||s.buildingAt(gx+.5,gy+.5)||s.world.mountain(gx,gy))continue
   if(u<2){
    if(lite)continue
    const a=clamp(u*3),dx=278+wind*30
    c.save();c.translate(x+(2-u)*dx,y-(2-u)*389)
    c.rotate(Math.atan2(-389,dx))
    const tail=c.createLinearGradient(0,0,200,0)
    tail.addColorStop(0,'#ffcf6b');tail.addColorStop(.21,'#ff531ec9');tail.addColorStop(1,'#ed411300')
    c.globalCompositeOperation='lighter';c.globalAlpha=a
    p.light(c,0,0,46,'#ff4a14',.74);c.fillStyle=tail
    c.beginPath();c.moveTo(0,-4);c.lineTo(198,0);c.lineTo(0,4);c.fill()
    c.fillStyle='#ffecac';c.beginPath();c.arc(0,0,4,0,tau);c.fill()
    for(let b=1;b<15;b++)c.fillRect((b*13+t*130)%148,Math.sin(b*76+t)*b*.85,3,1.3)
    c.restore()
   }else if(!lite){
    fire(x,y,k,clamp((20-u)/8)*(.78+.36*k))
    if(u<2.6)p.light(c,x,y,125,'#ff6921',1-(u-2)/.6)
   }
  }
 }
 c.restore()
 if(lite)return
 c.save();c.globalCompositeOperation='lighter'
 const count=Math.min(100,Math.ceil(v.width*v.height/21500))
 for(let i=0;i<count;i++){
  const speed=hash(i,8,seed),u=(t*(.09+.06*speed)+hash(i,63,seed))%1
  const x=hash(i,7,seed)*(v.width+200)+(w.drift??0)*speed*10-cx*z*.12
  const px=((x%(v.width+200)+v.width+200)%(v.width+200))-100
  const py=u*v.height
  c.globalAlpha=Math.sin(Math.PI*u)*(.29+speed*.49)*(1-rain*.8)
  c.fillStyle=i%4?'#ff7137':'#ffc273';c.fillRect(px,py,1+speed,2+speed)
 }
 c.restore()
}

