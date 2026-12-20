import {hash,noise} from './world'
import type {Simulation} from './sim'
import type {View} from './render'
import type {Weather} from './environment'

const clamp=(x:number)=>Math.min(1,Math.max(0,x))
const smooth=(x:number)=>clamp(x)**2*(3-2*clamp(x))
type C=CanvasRenderingContext2D

// Bake irregular banks once. No terrain requests or per-frame noise maps.
function bank(seed:number){
 const w=256,h=160
 const make=()=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a}
 const cloud=make(),shadow=make(),dust=make()
 const ctx=cloud.getContext('2d')!,pixels=ctx.createImageData(w,h)
 const field=new Float32Array(w*h)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h,r=(2*u-1)**2+(2*v-1)**2
  let f=0
  for(let i=0;i<6;i++)f+=(noise(u*6*2**i,v*4*2**i,seed+i)-.5)*.57**i
  field[x+y*w]=smooth((.54-r+f*.79)*1.7)*smooth((1-r)*4)
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=x+y*w,k=i*4,a=field[i],rim=a-(field[i-w*4-4]||0)
  const l=183+rim*92+a*22
  pixels.data.set([l-9,l+1,l+9,a*255],k)
 }
 ctx.putImageData(pixels,0,0)
 for(const [canvas,color,blur] of [[shadow,'#071427',6],[dust,'#dda85f',2]] as const){
  const g=canvas.getContext('2d')!
  g.filter='blur('+blur+'px)';g.drawImage(cloud,0,0);g.filter='none'
  g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,w,h)
 }
 return {cloud,shadow,dust}
}
export class Sky {
 private banks=[bank(42),bank(89),bank(312),bank(634)]
 private layer?:HTMLCanvasElement
 private key=''
 private x=0
 private y=0
 private updated=-Infinity
 draw(c:C,s:Simulation,v:View,w:Weather,budget?:import('./visual-budget').VisualBudget){
  if(v.weatherEffects==='off'||v.cloudDensity===0)return
  if(!budget||!budget.tier){this.key='';return this.paint(c,s,v,w)}
  // Rasterize low-frequency light and mist with overscan, anchored in world coordinates.
  const pad=96, width=v.width+2*pad,height=v.height+2*pad
  const key=[s.world.seed,width,height,v.zoom,w.kind,v.cloudDensity,v.cloudShadows,v.weatherEffects,v.quality].join('/')
  const now=performance.now(),scale=Math.min(.33,768/width,768/height)
  const layer=this.layer??=document.createElement('canvas')
  const dx=v.cx*48,dy=v.cy*48
  if(this.key!==key||Math.max(Math.abs(this.x-dx),Math.abs(this.y-dy))*v.zoom>pad-4||
     budget.refresh(now-this.updated,budget.tier===2?120:65,now)){
   this.key=key;this.x=dx;this.y=dy;this.updated=now
   const ww=Math.ceil(width*scale),hh=Math.ceil(height*scale)
   if(layer.width!==ww||layer.height!==hh){layer.width=ww;layer.height=hh}
   const g=layer.getContext('2d')!
   g.resetTransform();g.clearRect(0,0,ww,hh)
   g.translate(ww/2,hh/2);g.scale(ww/width*v.zoom,hh/height*v.zoom);g.translate(-dx,-dy)
   this.paint(g,s,{...v,width,height,quality:'low'},w)
  }
  c.drawImage(layer,this.x-width/2/v.zoom,this.y-height/2/v.zoom,width/v.zoom,height/v.zoom)
 }
 private paint(c:C,s:Simulation,v:View,w:Weather){
  const density=v.cloudDensity??1
  if(v.weatherEffects==='off'||density===0)return
  const t=s.s.time,seed=s.world.seed,wind=w.drift??0
  const lite=v.weatherEffects==='reduced'||v.quality==='low'
  const sun=Math.max(0,Math.sin(t*Math.PI/240)),dawn=Math.max(0,1-Math.abs((t+480)%480-20)/41)
  const storm=w.front??0,wet=w.kind==='rain'?w.intensity:0
  const cover=({clear:.28,cloudy:.84,rain:.91,snow:.79,fog:.53,dust:.66})[w.kind]
  const factor=Math.min(1.25,cover+storm*.6)*density
  const width=v.width/v.zoom,height=v.height/v.zoom
  const left=v.cx*48-width/2,top=v.cy*48-height/2
  const combat=s.s.enemies.some(e=>e.hp>0&&Math.abs(e.x-v.cx)<width/96&&Math.abs(e.y-v.cy)<height/96)
  const alpha=(combat?.69:1)*(lite?.82:1)
  c.save()
  if(storm||wet){
   c.fillStyle='#13243c';c.globalAlpha=.13*Math.max(storm,wet)*density
   c.fillRect(left,top,width,height)
  }
  for(let layer=0;layer<(lite?1:2);layer++){
   const step=layer?1380:1000,dx=wind*(layer?14:28),dy=dx*.26+Math.sin(t*.015)*54
   const pad=step*1.3
   for(let j=Math.floor((top-dy-pad)/step);j<=(top+height-dy+pad)/step;j++)
   for(let i=Math.floor((left-dx-pad)/step);i<=(left+width-dx+pad)/step;i++){
    const n=seed+layer*147,h=hash(i,j,n)
    const x=(i+hash(i,j,n+1)*.76)*step+dx,y=(j+hash(i,j,n+2)*.78)*step+dy
    const a=step*(.91+h*.69),b=a*(.48+.23*hash(i,j,n+3))
    if(x+a*.65<left||x-a*.65>left+width||y+b*.8<top||y-b*.8>top+height)continue
    const tex=this.banks[Math.floor(hash(i,j,n+4)*4)]
    const amount=factor*alpha*(layer?.55:1)
    c.save();c.translate(x,y);c.rotate((hash(i,j,n+8)-.5)*.94)
    if(v.cloudShadows!==false){
     c.globalAlpha=amount*(.19+sun*.23+wet*.13)
     c.drawImage(tex.shadow,-a*.5+64*Math.cos(t*Math.PI/240),-b*.5+76,a,b)
    }
    const sandy=w.kind==='dust'
    c.globalAlpha=amount*(sandy?.32:wet?.11:.13+sun*.105)
    c.drawImage(sandy?tex.dust:tex.cloud,-a*.5,-b*.5,a,b)
    c.restore()
   }
  }
  if(!lite&&sun>.12&&w.kind==='cloudy'&&storm<.3){
   const f=(t+seed%31)%37
   if(f<14){
    c.globalAlpha=.12*Math.sin(f*Math.PI/14)*alpha*sun*density
    const x=wind*12
    c.save();c.translate(x,v.cy*48);c.transform(1,0,-.46,1,0,0)
    for(let i=Math.floor((left-x-height*.5-300)/1900);i<=(left+width-x+height*.5+480)/1900;i++){
     c.save();c.translate(i*1900,0)
     const shaft=c.createLinearGradient(-480,0,270,0)
     for(const [p,a] of [[0,0],[.28,1],[.36,.1],[.45,.65],[.49,0],[.65,.8],[1,0]])shaft.addColorStop(p,'rgba(255,230,161,'+a+')')
     c.fillStyle=shaft;c.fillRect(-480,-height,750,height*2);c.restore()
    }
    c.restore()
   }
  }
  if(dawn>0){
   c.globalAlpha=dawn*.235*alpha*density
   for(let y=Math.floor((top-330)/384);y<=(top+height+330)/384;y++)
   for(let x=Math.floor((left-490)/384);x<=(left+width+490)/384;x++){
    const tile=s.world.cache.get((x*8)+','+(y*8))
    if(tile?.biome==='water'||tile?.biome==='wetland'||hash(x,y,seed)<.13){
     c.drawImage(this.banks[Math.abs(x+y)%4].cloud,x*384-320+Math.sin(wind*.14)*90,y*384-138+(hash(x,y,seed+60)-.5)*336,640,276)
    }
   }
  }
  if(wet>.52&&!lite){
   const phase=(t+seed%23)%23
   if(phase<.65){
    c.globalAlpha=.24*(1-phase/.65)**3*wet
    c.fillStyle='#d5eaff';c.fillRect(left,top,width,height)
   }
  }
  c.restore()
 }
}
