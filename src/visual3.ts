import {works} from './works-atlas'
import {field} from './field-atlas'
import type {Building} from './sim'
type C=CanvasRenderingContext2D
// Slices are decoded once. Keep the original atlas available during startup and on decode failure.
const images=new Map<string,HTMLCanvasElement>()
export const art=(key:string)=>images.get(key)
export async function loadArt(){
 await Promise.all([[works,'./assets/works-v3.png'],[field,'./assets/field-v3.png']].map(async pair=>{
 const [keys,url]=pair as [string[],string]
 const sheet=new Image();sheet.src=url;await sheet.decode()
 for(let i=0;i<keys.length;i++){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=192
  const g=canvas.getContext('2d')!;g.imageSmoothingQuality='high'
  g.drawImage(sheet,i%8*256,Math.floor(i/8)*256,256,256,0,0,192,192)
  images.set(keys[i],canvas)
 }
 }))
}
export function paint(c:C,key:string,x:number,y:number,size:number,r=0){
 const img=art(key);if(!img)return false
 if(r){c.save();c.translate(x,y);c.rotate(r);c.drawImage(img,-size/2,-size/2,size,size);c.restore()}
 else c.drawImage(img,x-size/2,y-size/2,size,size)
 return true
}
export function worksSize(key:string,size:number){
 return size*(['wall','gate','heavygate','bridge'].includes(key)?1.21:key==='pole'||key==='pylon'?1.56:1.32)
}
export function trim(c:C,b:Building,time:number,size:number){
 const running=b.on&&b.power,t=running?time:0
 c.save();c.translate(b.x*48,b.y*48)
 const k=b.type
 if(['hq','radar21','scanner','scouttower'].includes(k)){
  c.save();c.translate(k==='hq'?-size*.09:0,k==='hq'?-size*.27:-size*.11)
  const r=size*(k==='hq'?.18:.26)
  c.fillStyle='#192e2a';c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()
  c.rotate(t*1.1);c.lineWidth=r*.26;c.strokeStyle='#c2cec1';c.beginPath();c.arc(0,0,r*.78,2,4.28);c.stroke()
  c.strokeStyle=running?'#89ffd3':'#697269';c.lineWidth=2;c.beginPath();c.moveTo(-r*.64,0);c.lineTo(r*.68,0);c.stroke()
  c.restore()
 }
 if(k==='searchlight'){c.rotate(b.angle-(b.facing||0));c.fillStyle='#586963';c.fillRect(-10,-8,22,16);c.fillStyle=running?'#ffec9e':'#33423c';c.fillRect(8,-7,4,14)}
 if(k==='miner'&&running){
  c.strokeStyle='#9fffd9';c.lineWidth=2;c.beginPath();c.arc(0,-size*.24,9,t*4,t*4+2.6);c.stroke()
 }
 if(b.kit){c.fillStyle=['','#89dfff','#ffb754','#ef91d0'][b.kit];for(let i=0;i<b.kit;i++)c.fillRect(-size*.38+6*i,-size*.37,4,6)}
 if(!b.on||!b.power&& !['wall','pole','bridge','pylon','gate','heavygate','spikes','landmine'].includes(k)){
  c.fillStyle='#08191b55';c.fillRect(-size*.43,-size*.44,size*.86,size*.84)
 }
 if(k==='landmine'){c.fillStyle=b.inv.explosives?'#f54730':'#697269';c.fillRect(-4,-5,8,7)}
 c.restore()
}
