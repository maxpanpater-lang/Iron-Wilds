import {BUILDINGS,ITEMS} from './data'
import type {Building,Simulation,Unit,Pos} from './sim'
import type {View} from './render'
import {hash} from './world'
type C=CanvasRenderingContext2D
const tau=Math.PI*2
const plate=['','#a86b40','#9baeb3','#23ffed','#e6b24e','#ea76ff']
export function lamp(c:C,x:number,y:number,on:boolean){
 c.fillStyle='#13222b';c.fillRect(x-9,y+8,18,8);c.fillRect(x-4,y-22,8,33)
 c.fillStyle='#73848d';c.fillRect(x-2,y-22,2,31);c.fillRect(x-3,y-24,18,4)
 c.fillStyle=on?'#ffedac':'#40464a';c.fillRect(x+5,y-20,12,5)
}
export function trim(c:C,b:Building,s:Simulation,v:View){
 const d=BUILDINGS[b.type],t=s.s.time,q=v.effectsLevel??1
 if(!d||['bridge','streetlamp','pole','pylon'].includes(b.type))return
 const r=d.size*22,run=b.on&&b.power&&b.status==='working',a=run?t*2+b.id:0
 c.save();c.translate(b.x*48,b.y*48);c.rotate(b.facing||0)
 const color=plate[b.level]
 // Keep the roof and the gun's firing arc clear. Add armor along the flanks.
 if(v.zoom>.25&&r>=22){
  const len=Math.min(34,r*.64),w=b.level>=4?10:7
  for(const dir of [-1,1]){
   c.save();c.scale(dir,dir);c.translate(-r,-len/2)
   c.fillStyle='#0c161e';c.beginPath();c.moveTo(0,4);c.lineTo(w,-2);c.lineTo(w,len+2);c.lineTo(0,len-4);c.fill()
   if(b.level===1){
    c.fillStyle='#89543b';c.fillRect(1,5,4,len-9);c.fillStyle='#d08a54';c.fillRect(1,5,2,4)
   }else{
    c.fillStyle=b.level>=4?'#384653':'#758c93';c.fillRect(1,4,w-2,len-8)
    c.fillStyle='#c2d2ce';c.fillRect(1,4,1,len-8)
    for(const y of [4,len-6]){c.fillStyle='#14232f';c.fillRect(w-4,y,2,2)}
    if(b.level>=3){
     c.fillStyle=b.on&&b.power?color:'#526773';c.fillRect(2,5,2,len-10)
     if(b.level>=4)for(let y=6;y<len-5;y+=5){c.fillStyle='#101822';c.fillRect(5,y,5,3);c.fillStyle='#819294';c.fillRect(5,y,4,1)}
     if(b.level===5&&b.on&&b.power){
      c.fillStyle='#c270ff';c.fillRect(-3,2,2,len-4)
      c.fillStyle='#fff0ff';c.fillRect(-3,2+(len-8)*(q?(1+Math.sin(t*3))*.5:.5),3,4)
     }
    }
   }
   c.restore()
  }
 }
 for(const k of [-1,1]){
  c.save();c.scale(k,k);c.fillStyle='#0a161c';c.fillRect(-r,-r,15,6);c.fillRect(-r,-r,6,14)
  c.fillStyle=color;c.fillRect(1-r,1-r,12,3);c.fillRect(1-r,1-r,3,11)
  if(b.level>=4){c.fillStyle='#465358';c.fillRect(-r+5,-r+5,16,6);c.fillStyle=color;for(let i=0;i<3;i++)c.fillRect(-r+6+i*5,-r+6,2,4)}
  if(b.level===5&&b.on&&b.power){c.fillStyle='#ffdcff';c.fillRect(-r,Math.sin(t*3)*r*.5*q,3,7)}
  c.restore()
 }
 if(d.power>0){
  c.fillStyle=!b.on?'#77797a':!b.power?(q&&Math.sin(t*17+b.id)>.25?'#75231d':'#ff5323'):run?'#50ffbb':'#ffd886'
  c.fillRect(r-10,-r+3,7,4)
 }
 if(q&&v.zoom>.3&&d.size>=2&&(d.category==='production'||b.type==='logistics'||b.type==='miner')){
  c.fillStyle='#09161c';c.fillRect(-22,r-12,44,10)
  for(let i=0;i<5;i++){const x=-21+(i*8+a*8)%40;c.fillStyle=run&&i%2?'#b18454':'#445159';c.fillRect(x,r-11,6,7)}
  c.save();c.translate(13-r,13-r);c.rotate(a)
  c.fillStyle='#25333c';for(let j=0;j<8;j++){c.rotate(tau/8);c.fillRect(6,-2,5,4)}
  c.fillStyle='#95a7a5';for(let i=0;i<4;i++){c.rotate(tau/8);c.fillRect(-9,-2,18,4)}
  c.fillStyle='#142328';c.beginPath();c.arc(0,0,5,0,tau);c.fill();c.restore()
  if(b.type==='miner'||b.type==='logistics'){
   c.save();c.translate(r-13,6);c.rotate(-1.9+.55*Math.sin(a));c.fillStyle='#19282a';c.fillRect(-4,-5,35,10);c.fillStyle='#cd8b30';c.fillRect(0,-3,27,5);c.fillStyle='#8caaa8';c.fillRect(26,-5,5,11);c.restore()
  }
  if(run&&(b.type==='smelter'||b.type==='steelworks'))for(let i=0;i<7*q;i++){
   const f=(t*2+i*.137)%1;c.fillStyle=i%2?'#ff8b3c':'#ffe681';c.globalAlpha=1-f;c.fillRect(6+Math.sin(i*12.3)*18*f,-6-30*f+16*f*f,2,3)
  }
 }
 c.restore()
}
export function freight(c:C,u:Unit,p:Pos,v:View,night:number){
 const item=Object.keys(u.cargo).find(k=>u.cargo[k]>0),q=v.effectsLevel??1
 if(!item&&!q)return
 c.save();c.translate(p.x*48,p.y*48);c.rotate(u.angle)
 if(item){for(const y of [-7,1]){c.fillStyle='#101920';c.fillRect(-12,y,11,7);c.fillStyle=ITEMS[item]?.c||'#bb935c';c.fillRect(-11,y+1,9,5);c.fillStyle='#24282b';c.fillRect(-7,y+1,1,5)}}
 if(q&&night>.05)for(const y of [-6,6]){
  c.globalAlpha=Math.min(1,night*q);c.fillStyle='#fff4c4';c.fillRect(13,y,3,3)
  const g=c.createLinearGradient(15,0,108,0);g.addColorStop(0,'#ffecab55');g.addColorStop(1,'#ffeeaa00');c.fillStyle=g;c.beginPath();c.moveTo(15,y);c.lineTo(108,y-21);c.lineTo(108,y+21);c.fill()
 }
 c.restore()
}
export function remnants(c:C,s:Simulation,v:View,l:number,r:number,top:number,bot:number){
 c.save()
 const q=v.effectsLevel??1,t=s.s.time
 for(const a of s.scars){
  const age=t-a.time;if(!q||age>60||age<0||a.x<l||a.x>r||a.y<top||a.y>bot)continue
  c.globalAlpha=Math.min(1,(1-age/60)*q);c.fillStyle='#130e10ac';c.beginPath();c.ellipse(a.x*48,a.y*48,28,21,.3,0,tau);c.fill()
 }
 c.globalAlpha=1
 for(const a of s.s.sites){
  if(a.x<l-9||a.x>r+9||a.y<top-9||a.y>bot+9||!(a.type==='ruin'||a.fortified))continue
  const city=a.type==='ruin',vertical=a.id%2
  for(let i=-8;i<=8;i++){
   const x=Math.floor(a.x)+(vertical?0:i),y=Math.floor(a.y)+(vertical?i:0)
   if(!s.explored.has(Math.floor(x/8)+','+Math.floor(y/8)))continue
   const tile=s.world.cache.get(x+','+y)
   if(!tile||tile.node||tile.biome==='water'||s.buildingAt(x+.5,y+.5))continue
   const h=hash(x,y,s.world.seed);if(h<.13)continue
   c.save();c.translate(x*48+24,y*48+24);if(vertical)c.rotate(Math.PI/2)
   c.fillStyle='#272c32a8';c.fillRect(-24,-19,48,38);c.fillStyle='#cebc826b';c.fillRect(-20,-1,22,2)
   c.fillStyle='#11191dbb';c.fillRect(2,-19,3,8+h*17)
   if(i&&Math.abs(i)%3===0){
    c.rotate(h-.5)
    if(!city){c.fillStyle='#202329';c.fillRect(-20,-10,40,16);c.fillStyle='#697053';c.fillRect(-18,-12,36,13);c.fillStyle='#e2b344';for(let j=-15;j<18;j+=8)c.fillRect(j,-12,3,12)}
    else if(h>.65){c.strokeStyle='#7d7265';c.lineWidth=2;c.beginPath();c.moveTo(-22,-9);c.lineTo(19,1);c.lineTo(-22,8);c.moveTo(11,-13);c.lineTo(11,14);c.moveTo(-13,-7);c.lineTo(1,4);c.lineTo(1,-4);c.lineTo(-13,6);c.stroke()}
    else {c.fillStyle='#111b1f';c.fillRect(-19,-11,35,24);c.fillStyle='#885139';c.fillRect(-20,-9,36,18);c.fillStyle='#213434';c.fillRect(3,-8,6,16);c.fillStyle='#52623c';for(let j=0;j<7;j++)c.fillRect(-20+j*3,Math.sin(j)*6,6,6)}
   }else if(city&&Math.abs(i)===1){c.fillStyle='#171d21';c.fillRect(-19,-18,36,34);c.fillStyle='#515056';c.fillRect(-19,-18,6,35);c.fillRect(-18,-18,31,5);c.fillRect(12,1,6,15);c.fillStyle='#967763';for(let j=0;j<6;j++)c.fillRect(j*5-15,Math.sin(j*4)*10,4,5)}
   c.restore()
  }
 }
 if(q&&v.cast!==false){
  const lights:Pos[]=s.bursts.filter(a=>a.kind==='explosion'&&t-a.time<.32).slice(-4)
  for(const a of s.s.sites)if(a.type==='ruin'&&a.x>l&&a.x<r&&a.y>top&&a.y<bot&&lights.length<6)lights.push(a)
  c.fillStyle='#08091655'
  for(const a of lights)for(const b of s.s.buildings){
   const dx=b.x-a.x,dy=b.y-a.y,d=dx*dx+dy*dy;if(d>25||d<.01)continue
   c.save();c.translate(b.x*48,b.y*48);c.rotate(Math.atan2(dy,dx));c.globalAlpha=Math.min(1,q*(1-d/25));c.fillRect(0,-16,60,32);c.restore()
  }
 }
 c.restore()
}
export function flyover(c:C,s:Simulation,v:View){
 const t=s.s.time,q=v.effectsLevel??1,f=(t%53)/13
 if(!q)return
 c.save()
 for(const e of s.effects.slice(-24)){
  if(e.side!=='friendly')continue
  c.strokeStyle='#ffe2a0';c.lineWidth=1.6;c.beginPath();c.moveTo((e.x*.2+e.tx*.8)*48,(e.y*.2+e.ty*.8)*48);c.lineTo(e.tx*48,e.ty*48);c.stroke()
 }
 if(v.weatherEffects==='off'||f>1){c.restore();return}
 c.translate(v.cx*48+(f-.5)*(v.width/v.zoom+320),v.cy*48-v.height*.22/v.zoom+Math.sin(f*5)*45)
 if(Math.floor(t/53)%2){c.fillStyle='#122031';c.fillRect(-14,-4,28,8);c.fillRect(-6,-17,9,34);c.fillStyle='#35ffdf';c.fillRect(-14,-2,6,4)}
 else for(let i=0;i<5*q;i++){const x=-13*i,y=(i%2?1:-1)*10*i,w=6*Math.sin(t*9+i);c.strokeStyle='#101923';c.lineWidth=2;c.beginPath();c.moveTo(x+w,y-8);c.lineTo(x,y);c.lineTo(x+w,y+8);c.stroke()}
 c.restore()
}
