import type {Building,Unit} from './sim'
import {commandTypes} from './command'
type C=CanvasRenderingContext2D
const accent=['#8af5c2','#75cfff','#ffad69','#f290cd']
function disk(c:C,x:number,y:number,r:number,color:string){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
export function decal(c:C,b:Building,time:number,size:number){
 if(!commandTypes.includes(b.type))return
 c.save();c.translate(b.x*48,b.y*48)
 const live=b.on&&b.power,t=live?time:0,k=b.kit||0,ink=live?accent[k]:'#85796c',r=size*.35
 c.fillStyle='#182627';c.fillRect(-r,-r,2*r,10)
 for(let i=0;i<k+1;i++){c.fillStyle=ink;c.fillRect(-r+4+i*8,3-r,5,4)}
 if(k){c.strokeStyle=ink;c.lineWidth=3;c.beginPath();c.arc(0,0,r,-.6,.6+k*.32);c.stroke()}
 if(b.type==='clinic'){
  disk(c,0,0,27,'#1c413b');disk(c,0,0,24,'#c9ddcd')
  c.fillStyle='#247755';c.fillRect(-16,-5,32,10);c.fillRect(-5,-16,10,32)
 }else if(b.type==='radar21'){
  disk(c,0,0,32,'#172a27');disk(c,0,0,28,'#285449');c.rotate(t*1.6)
  c.strokeStyle=ink;c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(27,0);c.stroke()
  c.strokeStyle='#c2cec1';c.lineWidth=6;c.beginPath();c.arc(0,0,20,2,4.28);c.stroke();disk(c,0,0,4,ink)
 }else if(['bunker','depot','carrier','foundryUAV'].includes(b.type)){
  c.fillStyle='#283638';c.fillRect(-r,-r*.68,2*r,1.4*r)
  for(const sign of [-1,1]){
   c.fillStyle='#59635c';c.fillRect(sign*r*.48-r*.44,-r*.62,r*.88,r*1.24)
   c.fillStyle='#283935';for(let i=-2;i<=2;i++)c.fillRect(sign*r*.48-r*.4,i*9,r*.8,3)
  }
  if(b.type==='carrier'||b.type==='foundryUAV'){
   disk(c,0,0,26,'#1c3433');c.strokeStyle=ink;c.lineWidth=3;c.beginPath();c.arc(0,0,23,0,Math.PI*2);c.stroke()
   if(b.type==='carrier'){c.fillStyle=ink;c.fillRect(-12,-12,5,24);c.fillRect(7,-12,5,24);c.fillRect(-12,-2,24,4)}
   else{c.rotate(t);for(let i=0;i<4;i++){c.rotate(Math.PI/2);disk(c,13,0,5,ink)}}
  }else if(b.type==='depot'){
   for(const y of [-12,7]){c.strokeStyle='#dec083';c.lineWidth=5;c.beginPath();c.moveTo(-14,y);c.lineTo(0,y+9);c.lineTo(14,y);c.stroke()}
  }else{disk(c,0,0,15,'#2d3d37');disk(c,0,0,9,'#929d87');disk(c,0,0,4,ink)}
 }else if(['pulse','plasma','batteryHQ'].includes(b.type)){
  c.strokeStyle=b.type==='plasma'?'#ff88ca':b.type==='pulse'?'#66ffe0':'#ffce87'
  c.lineWidth=3;c.rotate(t*.65);for(let i=0;i<3;i++){c.rotate(2.094);c.beginPath();c.arc(0,0,r*.86,0,1.4);c.stroke()}
 }
 c.restore()
}
export function vehicleMark(c:C,u:Unit,p:{x:number,y:number},time:number){
 c.save();c.translate(p.x*48,p.y*48);c.rotate(u.angle)
 const ink=accent[u.variant||0]
 if(u.type==='drone21'){
  disk(c,4,10,15,'#09121166');c.translate(0,-5+Math.sin(time*5+u.id)*2)
  for(const x of [-10,10])for(const y of [-11,11]){
   disk(c,x,y,8,'#1e2a2b');disk(c,x,y,6,'#7c9f96')
   c.save();c.translate(x,y);c.rotate(time*21);c.fillStyle='#cfdcd3';c.fillRect(-7,-1,14,2);c.restore()
  }
  c.fillStyle='#2e413e';c.fillRect(-10,-7,22,14);c.fillStyle=ink;c.fillRect(6,-4,6,8)
 }
 if(u.variant){
  c.fillStyle='#243338';c.strokeStyle=ink;c.lineWidth=1.5
  for(const sign of [-1,1]){
   const y=sign*(u.type==='tank'?17:11)
   if(u.variant===1){disk(c,-6,y,5,'#405555');disk(c,-6,y,3,ink)}
   if(u.variant===2){c.beginPath();c.moveTo(6,y);c.lineTo(-16,y+sign*7);c.lineTo(-10,y);c.closePath();c.fill();c.stroke()}
   if(u.variant===3){c.fillRect(-10,y-4,17,8);c.strokeRect(-10,y-4,17,8)}
  }
  c.fillStyle=ink;for(let i=0;i<u.variant;i++)c.fillRect(-9+i*5,-6,3,12)}
 c.restore()
}
