import {art,worksSize} from './visual3'
import {BUILDINGS} from './data'
import {treeKey} from './impact'
import {hash} from './world'
import type {Simulation} from './sim'
import type {View} from './render'
import type {Weather} from './environment'
import type {Presentation} from './presentation'
type C=CanvasRenderingContext2D
export interface NeonOptions {effectsLevel?:number;ash?:boolean;cloudDensity?:number;cloudShadows?:boolean;quality?:string;cast?:boolean;mirror?:boolean;bloom?:boolean}
export function hue(k:string){
 if(['warehouse','lab','scanner','electronics','advanced','radar21'].includes(k))return '#c282ff'
 if(['smelter','steelworks','generator','miner','workshop','chemical','reactor'].includes(k))return '#ff894a'
 return ['hq','logistics','waterpump','solar','pylon'].includes(k)?'#42dfff':'#5cffc6'
}
export function sun(t:number){
 const a=t*Math.PI/240,h=Math.sin(a)
 return {x:Math.cos(a)*(.65-.31*Math.abs(h)),y:.13+Math.abs(Math.cos(a))*.14,alpha:.09+.22*Math.max(0,h)**.36}
}
export class Neon {
 wet=0;elapsed=0;world?:Simulation;rotor=0
 update(s:Simulation,w:Weather){
  const dt=s.s.time-this.elapsed
  if(this.world!==s||dt<0){this.world=s;this.wet=w.wetness;this.rotor=0}
  else {this.wet=Math.max(w.wetness,this.wet-dt/55);this.rotor+=Math.min(.2,dt)*(.26+Math.abs(w.wind)*1.48)}
  w.wetness=this.wet;this.elapsed=s.s.time
 }
 surfaces(c:C,s:Simulation,v:View,w:Weather,p:Presentation,left:number,right:number,top:number,bottom:number){
  const t=s.s.time,wet=this.wet,detail=v.quality!=='low'&&v.zoom>.4,ultra=v.quality==='ultra'
  const mirror=v.zoom>.4&&(v.mirror??(v.quality!=='low')),shadows=v.cast!==false,night=p.night(t)
  const visible=(x:number,y:number)=>x>=left-2&&x<=right+2&&y>=top-2&&y<=bottom+2&&s.explored.has(Math.floor(x/8)+','+Math.floor(y/8))
  const pool=new Path2D()
  let patches=0
  if(mirror){
   for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
    const k=i+','+j,tile=s.world.cache.get(k)
    if(!tile||!visible(i,j))continue
    const x=i*48,y=j*48
    if(tile.biome==='water'){pool.rect(x,y,48.2,48.2);patches++}
    else if(wet>.06){
     if(s.s.roads?.[k]&&s.s.roads[k]!=='gravelroad'){pool.rect(x+3,y+3,42,42);patches++}
     else if(tile.v>.64){
      const size=(tile.v-.62)*wet*83
      pool.moveTo(x+24+size,y+24);pool.ellipse(x+24,y+24,size,size*.39,0,0,Math.PI*2);patches++
     }
    }
   }
   if(patches){
    c.save();c.clip(pool);c.fillStyle='#192c5245';c.fillRect(left*48,top*48,(right-left+1)*48,(bottom-top+1)*48)
    const reflect=(key:string,x:number,y:number,size:number,angle=0,light='')=>{
     const sprite=art(key);if(!sprite)return
     c.save();c.translate(x*48,y*48+size*.34)
     c.globalAlpha=.39+night*.13
     const n=ultra?9:v.quality==='low'?1:v.quality==='medium'?2:5
     for(let i=0;i<n;i++){
      const dy=size*.69/n
      c.save();c.beginPath();c.rect(-size*.8,i*dy,size*1.6,dy+.25);c.clip()
      c.translate(Math.sin(t*3+i*1.2+x)*1.6*w.wind,size*.34);c.scale(1,-.69);c.rotate(angle)
      c.drawImage(sprite,-size/2,-size/2,size,size);c.restore()
     }
     if(light){
      c.globalCompositeOperation='screen';c.globalAlpha=.45+.51*night;c.fillStyle=light
      for(const sign of [-1,1]){
       c.save();c.translate(sign*size*.29,size*.32);c.scale(.27,1)
       p.light(c,0,0,size*.58,light,.87)
       for(let i=0;i<9;i++)c.fillRect(Math.sin(i+t*2)*9-10,i*size*.045,32,1.9)
       c.restore()
      }
     }
     c.restore()
    }
    for(const b of s.s.buildings)if(visible(b.x,b.y)&&!['bridge','landmine','spikes'].includes(b.type))reflect(b.type,b.x,b.y,worksSize(b.type,BUILDINGS[b.type].size*48),b.facing,b.power&&b.on?hue(b.type):'')
    for(const u of s.s.units)if(visible(u.x,u.y))reflect(u.type,u.x,u.y,54,u.angle,'#a4ecff')
    for(const e of s.s.enemies)if(e.hp>0&&visible(e.x,e.y))reflect(e.bossKind||e.type+'0',e.x,e.y,e.boss?95:52,e.angle)
    reflect('pilot0',s.s.player.x,s.s.player.y,52,s.s.player.angle)
    if(v.quality!=='medium'&&v.quality!=='low')for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
     const k=i+','+j,a=s.world.cache.get(k)
     if(a?.node==='wood'&&visible(i,j)&&(s.s.depleted[k]||0)<a.amount&&!s.expansion.isRock(i,j))reflect(treeKey(hash(i,j,s.world.seed+567),a.biome),i+.5,j+.32,65)
    }
    for(const e of s.effects)if(visible(e.tx,e.ty))p.light(c,e.tx*48,e.ty*48+12,44,'#ffa658',.55)
    for(const b of s.bursts)if(visible(b.x,b.y)&&t-b.time<.38)p.light(c,b.x*48,b.y*48+15,75,b.color,.6*(1-(t-b.time)/.38))
    c.restore()
   }
  }
  if(shadows){
   const actor=(key:string,x:number,y:number,size:number,angle:number)=>{
    if(!visible(x,y))return
    const sprite=art(key)
    if(sprite)p.shadow(c,sprite,x*48,y*48,size,t,false,angle)
   }
   for(const u of s.s.units)actor(u.type,u.x,u.y,u.type==='tank'?72:u.type==='bot'?43:62,u.angle)
   for(const e of s.s.enemies)if(e.hp>0)actor(e.bossKind||e.type+'0',e.x,e.y,e.boss?100:52,e.angle)
   actor('pilot0',s.s.player.x,s.s.player.y,52,s.s.player.angle)
  }
  if(v.weatherEffects==='off'||!detail)return
  const n=ultra?92:v.quality==='medium'||v.weatherEffects==='reduced'?22:52
  c.save()
  const wrap=(v:number,m:number)=>((v%m)+m)%m
  for(let i=0;i<n;i++){
   const x=left+wrap(hash(i,3,s.world.seed)*(right-left)+(w.drift??0)*(.33+i%5*.08)-left,right-left)
   const y=top+wrap(hash(i,7,s.world.seed)*(bottom-top)+Math.sin(t*.8+i)*.38+t*.11-top,bottom-top)
   if(!visible(x,y))continue
   const biome=s.world.cache.get(Math.floor(x)+','+Math.floor(y))?.biome
   if(!biome||biome==='water')continue
   c.save();c.translate(x*48,y*48);c.rotate(t*2+i);c.fillStyle=biome==='tundra'?'#dcf6ffe0':biome==='desert'?'#ffcd965f':i%4?'#a4b17685':'#f1ae6790'
   c.fillRect(-2,-1,biome==='forest'?6:3,2);c.restore()
  }
  c.restore()
 }
}
