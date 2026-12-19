import {dist,noise,hash} from './world'
import type {Pos,Simulation,Site} from './sim'
import type {UI} from './ui'
export function region(s:Simulation,x:number,y:number){
 if(Math.hypot(x,y)<48)return ''
 const v=noise(x/34,y/34,s.world.seed+8301)
 if(v>=.32&&v<=.68||s.world.biome(x,y)==='water')return ''
 return v<.32?'ash':'glass'
}
export function eventAt(s:Simulation,p:Pos){
 return region(s,p.x,p.y)||(['relay','aid','archive'][Math.floor(hash(Math.floor(p.x),Math.floor(p.y),s.world.seed+27)*3)]||'archive')
}
export function recover(s:Simulation,t:Site){
 if(t.cacheOpened||t.type!=='ruin'||dist(t,{x:0,y:0})<48)return
 const event=eventAt(s,t)
 const add=(id:string,q:number)=>t.inv[id]=(t.inv[id]||0)+q
 if(event==='glass'){add('glass',16);add('circuits',5)}
 if(event==='ash'){add('steel',10);add('coal',15)}
 if(event==='relay'){s.s.signalUntil=s.s.time+150}
 if(event==='aid'){s.s.player.hp=Math.min(100,s.s.player.hp+40);add('water',15)}
 if(event==='archive'){add('data',8);s.fortress.director.state.attention=Math.max(0,s.fortress.director.state.attention-12)}
 s.emit('ruin_'+event)
}
const shades:Record<string,string>={ash:'#ff9959',glass:'#8ae9ff',relay:'#abfcbe',archive:'#ffdc80',aid:'#f9a5c1'}
// Reuse sampled terrain across frames and keep each world's cache bounded.
const samples=new WeakMap<Simulation,Map<string,string>>()
function sampled(s:Simulation,x:number,y:number){
 let cache=samples.get(s)
 if(!cache){cache=new Map();samples.set(s,cache)}
 const key=x+','+y
 const old=cache.get(key)
 if(old!==undefined)return old
 const value=region(s,x,y)
 if(cache.size>=16384)cache.clear()
 cache.set(key,value)
 return value
}
export function terrainBands(c:CanvasRenderingContext2D,s:Simulation,l:number,r:number,t:number,b:number){
 for(let y=Math.floor(t/4)*4;y<=b;y+=4)for(let x=Math.floor(l/4)*4;x<=r;x+=4){
  if(!s.explored.has(Math.floor(x/8)+','+Math.floor(y/8)))continue
  const k=sampled(s,x+2,y+2);if(!k)continue
  const a=hash(x,y,s.world.seed),X=(x+.75+a*2.5)*48,Y=(y+1+hash(y,x,s.world.seed)*2)*48
  c.fillStyle=k==='ash'?'#9c492637':'#4cb6d12b';c.beginPath();c.ellipse(X,Y,72+30*a,54+32*a,a*4,0,Math.PI*2);c.fill()
  c.fillStyle='#19282d88';c.beginPath();c.ellipse(X,Y+3,17,6,0,0,Math.PI*2);c.fill()
  for(let i=-1;i<=1;i++){
   const h=k==='ash'?4:9+12*hash(i,x,y)
   c.fillStyle=i===0?shades[k]:k==='ash'?'#6a5246':'#488c9e'
   c.beginPath();c.moveTo(X+i*8-5,Y);c.lineTo(X+i*11,Y-h);c.lineTo(X+i*8+5,Y+2);c.fill()
  }
 }
}
export function ruins(c:CanvasRenderingContext2D,s:Simulation,t:Site){
 if(t.looted||Math.hypot(t.x,t.y)<48)return
 c.save();c.translate(t.x*48,t.y*48)
 const type=eventAt(s,t)
 c.fillStyle='#192023';c.fillRect(-53,-52,10,55);c.fillRect(-53,-52,55,9);c.fillRect(40,-27,11,45)
 c.fillStyle='#73776b';for(let i=0;i<4;i++)c.fillRect(-52+i*13,-55,11,6)
 c.fillStyle=shades[type];c.fillRect(-51,-43,5,16);c.fillRect(42,-30,6,9)
 c.strokeStyle=shades[type];c.lineWidth=2;c.beginPath();c.arc(45,-25,7+5*Math.sin(s.s.time*2),0,Math.PI*2);c.stroke();c.restore()
}
export function badlandsPanel(u:UI){
 const s=u.sim(),p=s.s.player,k=region(s,p.x,p.y),remaining=Math.ceil((s.s.signalUntil||0)-s.s.time)
 const list=s.s.sites.filter(t=>t.type==='ruin'&&!t.looted&&Math.hypot(t.x,t.y)>=48&&s.explored.has(Math.floor(t.x/8)+','+Math.floor(t.y/8))).sort((a,b)=>dist(a,p)-dist(b,p))
 return `<section class="iw-command"><div class="eyebrow">${u.n(['FIELD SIGNALS','FUNKSIGNALE'])} · ${list.length} ${remaining>0?' · RADAR '+remaining+'s':''}</div>
 <p>${k==='ash'?u.n(['Ash fields','Aschefelder']):k==='glass'?u.n(['Glass barrens','Glaswüste']):u.n(['Beyond 48 tiles','Ab 48 Feldern'])} · ${u.n(['Hold E at a ruin, then collect its contents.','An einer Ruine E halten, dann Inhalt bergen.'])}</p>
 ${list.slice(0,20).map(t=>`<button class="wide secondary small" data-action="focus22" data-id="${t.id}"><span style="color:${shades[eventAt(s,t)]}">◆</span> ${u.t('signal_'+eventAt(s,t))} · ${Math.floor(dist(p,t))}</button>`).join('')}</section>`
}
