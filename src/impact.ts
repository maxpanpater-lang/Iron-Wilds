import {ITEMS} from './data'
import type {Enemy,EnemyRemains,Simulation,Pos} from './sim'
import {hash} from './world'
import {paint} from './visual3'
type C=CanvasRenderingContext2D
const tau=2*Math.PI
const clamp=(v:number)=>Math.min(1,Math.max(0,v))
const crystal=new Set(['diamond','quartz','salt','rareOre','lithiumOre'])
const powder=new Set(['sulfur','sand','clay','limestone','graphite','coal'])
export function treeKey(v:number,biome:string){return biome==='desert'?'dry':biome==='tundra'||v>.82?'frost':v<.25?'bush':'pine'}
export type Strike={x:number,y:number,time:number,key:string,finish:boolean,source?:Pos,seed:number}
export function strike(s:Simulation,x:number,y:number,key:string,finish=false,source?:Pos){
 const list=s.strikes
 if(list.length>=128)list.shift()
 list.push({x,y,key,finish,time:s.s.time,seed:x*73+y*37+s.s.time*51,source:source&&{x:source.x,y:source.y}})
}
function disk(c:C,x:number,y:number,r:number,color:string){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function ring(c:C,r:number,color:string,w=1.6){
 c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
}
// Ballistic fragments are sampled from event time. No simulation RNG or per-frame particle objects.
function scatter(c:C,t:number,seed:number,count:number,color:string,light:string,r:number,kind:string){
 if(t<0||t>=1)return
 c.save();c.globalAlpha*=clamp((1-t)*3)
 for(let i=0;i<count;i++){
  const a=seed+i*2.4,f=.5+.5*Math.sin(i*37+seed),d=r*(.38+.62*f)*t
  const x=Math.cos(a)*d,y=Math.sin(a)*d*.72,h=Math.sin(Math.PI*t)*r*(.18+.32*f)
  c.fillStyle='#10191655';c.fillRect(x-2,y,4,2)
  c.save();c.translate(x,y-h);c.rotate(a+t*(3+f*6))
  const k=1+f*2
  if(kind==='spark'&&i%2){c.fillStyle=light;c.fillRect(-k*2,0,k*4,1.5)}
  else if(kind==='liquid')disk(c,0,0,k,i%3?color:light)
  else{
   c.fillStyle=i%3?color:light;c.beginPath();c.moveTo(-k,0);c.lineTo(0,kind==='shard'?-k*2.6:-k);c.lineTo(k,-k*.3);c.lineTo(k*.4,k);c.closePath();c.fill()
   c.fillStyle='#ffffff88';c.fillRect(-k*.35,-k*.7,k,1)
  }
  c.restore()
 }
 c.restore()
}
function plume(c:C,t:number,color:string,r:number){
 if(t<0||t>=1)return
 c.save();c.globalAlpha*=.46*(1-t)
 for(let i=-1;i<=1;i++)disk(c,i*t*r*.8,-t*r*(i===0?1.6:.8),r*(.22+t*.6),color)
 c.restore()
}
export function extraction(c:C,s:Simulation,left:number,right:number,top:number,bottom:number,full:boolean){
 for(const a of s.strikes){
  const {x,y,key,finish,seed,source}=a,t=(s.s.time-a.time)/(finish?.88:.52)
  if(t<0||t>=1||x<left-2||x>right+2||y<top-2||y>bottom+2||!s.explored.has(Math.floor(x/8)+','+Math.floor(y/8)))continue
  const wood=key==='wood',fluid=key==='water'||key==='oil',soft=powder.has(key),gem=crystal.has(key),color=ITEMS[key]?.c||'#918e83'
  c.save();c.translate(x*48,y*48-(wood?10:4))
  if(source&&t<.42){
   const dx=(source.x-x)*48,dy=(source.y-y)*48,d=Math.hypot(dx,dy)
   if(d>22&&d<160){
    c.save();c.rotate(Math.atan2(dy,dx));c.globalAlpha*=1-t/.42
    c.fillStyle='#182722';c.fillRect(0,-3,d-15,6);c.fillStyle=fluid?'#9ae4ef':'#ffc977';c.fillRect(0,-1,d-15,2)
    c.translate(t*27,0);c.fillStyle='#d5dad3';c.fillRect(-2,-7,4,14);c.restore()
   }
  }
  if(fluid){c.save();c.scale(1,.55);c.globalAlpha*=1-t;ring(c,5+23*t,key==='oil'?'#bc9bc3':'#abedff');if(t>.22)ring(c,3+19*(t-.22),'#c4deed');c.restore()}
  else if(soft||finish||key==='rock')plume(c,t,wood?'#73885a':color,finish?29:17)
  if(wood&&finish){c.save();c.rotate(Math.sign(Math.sin(seed))*t*1.52);c.globalAlpha*=1-t*t;paint(c,treeKey(hash(x-.5,y-.5,s.world.seed+567),s.world.biome(x-.5,y-.5)),0,-18,62);c.restore()}
  if(gem||(!soft&&!fluid&&!wood)){
   c.save();c.globalAlpha*=clamp(1-t*3);c.rotate(seed);c.fillStyle=gem?'#c5fbff':'#ffe6ac';c.fillRect(-10,-1,20,2);c.fillRect(-1,-10,2,20);c.restore()
  }
  scatter(c,t,seed,(full?8:4)+(finish?4:0),color,wood?'#ced88a':fluid?'#c2e9ee':gem?'#deffff':soft?'#dbc9a7':'#ffc568',finish?45:28,fluid?'liquid':wood||gem?'shard':soft?'dust':'spark')
  c.restore()
 }
}
export function injury(c:C,e:Enemy,p:Pos,time:number,full:boolean){
 const age=time-(e.hitAt??-10),metal=e.type==='machine'||e.role==='emplacement'
 if(age<0)return
 if(age>.33&&(!metal||e.hp>e.maxHp*.32))return
 c.save();c.translate(p.x*48,p.y*48)
 const scale=e.boss?1.65:e.role==='swarm'?.68:1
 c.scale(scale,scale)
 if(metal&&e.hp<e.maxHp*.32){
  c.save();c.translate(-6,-7);plume(c,(time*1.5+e.id*.31)%1,'#363b3d',15)
  disk(c,0,0,1.7+Math.sin(time*23),'#ff923f');c.restore()
 }
 if(age>=0&&age<.33){
  c.translate(Math.cos(e.angle)*8,Math.sin(e.angle)*8)
  scatter(c,age/.33,e.id+(e.hitAt||0),full?8:4,metal?'#ed9137':e.type==='animal'?'#985d47':'#89755d',metal?'#fff5b3':'#e6bb86',25,metal?'spark':'dust')
 }
 c.restore()
}
export function collapse(c:C,d:EnemyRemains,time:number,full:boolean){
 if(time<d.time)return
 const age=time-d.time,metal=d.type==='machine'||d.role==='emplacement',animal=d.type==='animal'
 const size=(d.role==='emplacement'?72:metal?58:54)*(d.boss?1.8:d.elite?1.17:1)*(d.role==='heavy'?1.38:d.role==='swarm'?.66:d.role==='scout'?.82:1)
 const t=clamp(age/(d.boss?.78:animal?.36:.46)),fall=1-(1-t)**3,sign=d.id%2?1:-1
 c.save();c.translate(d.x*48,d.y*48);c.globalAlpha*=clamp((30-age)/9)
 c.save();c.rotate(d.angle)
 if(!metal)c.translate(-fall*size*.24,sign*fall*4)
 c.rotate(sign*fall*(metal?.38:animal?.93:1.55))
 c.scale(1,1-fall*(metal?.24:animal?.46:.57))
 c.fillStyle='#11191a80';c.beginPath();c.ellipse(0,4,size*.36,size*.27,0,0,tau);c.fill()
 if(metal&&t>.24)paint(c,'wreck',0,0,size)
 if(!metal||t<.6&&d.role!=='emplacement'){
  c.globalAlpha*=metal?clamp(1-t/.6):1-.49*t
  paint(c,d.bossKind||d.type+'0',0,0,size)
 }else if(d.role==='emplacement'&&t<=.24)paint(c,'wreck',0,0,size)
 c.restore()
 if(metal){
  if(age<1.6)plume(c,age/1.6,'#484b49',size*.46)
  for(let i=0;i<(d.boss?3:1);i++){
   const k=(age-i*.21)/.52
   if(k<0||k>=1)continue
   c.save();c.translate(i?Math.cos(i*3)*size*.23:0,-i*size*.09);c.globalAlpha*=1-k
   ring(c,4+k*size*.55,d.tint||'#ffb163',3-k*2)
   disk(c,0,0,size*.23*(1-k),'#ff8738');disk(c,0,0,size*.13*(1-k),'#ffefb4')
   scatter(c,k,d.id+i,full?14:6,'#606f68',d.tint||'#ffdc86',size*.79,'spark');c.restore()
  }
 }else{
  plume(c,t,'#a39175',size*.33)
  scatter(c,t,d.id,full?8:4,animal?'#634d41':'#495652','#b19874',size*.54,'dust')
  if(!animal){c.save();c.translate(sign*size*.36*fall,-size*.19*fall-12*Math.sin(t*Math.PI));c.rotate(sign*fall*4);c.fillStyle='#1b2728';c.fillRect(-9,-2,19,4);c.fillRect(-6,0,4,6);c.fillStyle='#9baba2';c.fillRect(-4,-2,8,1);c.restore()}
 }
 c.restore()
}
