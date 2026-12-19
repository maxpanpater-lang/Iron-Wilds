import {hash} from './world';
import type {Site} from './sim';
const cache=new Map<string,HTMLCanvasElement>();
let sprite:HTMLImageElement|undefined;
export function loadBoarNest(){if(sprite)return; sprite=new Image();sprite.src='./assets/boar-den.png';}
/** Mud wallow, uprooted timber and a sheltered den, painted in the world's palette. */
export function boarNest(c:CanvasRenderingContext2D,s:Site,time:number){const alive=s.hp>0,key=s.id+':'+alive;let art=cache.get(key);
 if(alive&&sprite?.complete&&sprite.naturalWidth){c.drawImage(sprite,-102,-113,204,204);return;}
 if(!art){art=document.createElement('canvas');art.width=art.height=220;const g=art.getContext('2d')!;g.translate(110,118);g.fillStyle='#101a1345';g.beginPath();g.ellipse(0,8,88,55,-.13,0,Math.PI*2);g.fill();
  for(let i=0;i<24;i++){const a=i*2.399,r=22+hash(i,s.id,77)*54,x=Math.cos(a)*r,y=Math.sin(a)*r*.62;g.fillStyle=['#514b37','#4a4932','#65573c','#3d4530'][i%4];g.beginPath();g.ellipse(x,y,22+hash(i,8,s.id)*12,12,-a,0,Math.PI*2);g.fill();}
  g.fillStyle='#302f24';g.beginPath();g.ellipse(-12,24,42,19,-.12,0,Math.PI*2);g.fill();g.fillStyle='#514d35';g.beginPath();g.ellipse(-14,22,33,12,-.12,0,Math.PI*2);g.fill();g.strokeStyle='#80704b60';g.lineWidth=2;for(let i=0;i<5;i++){g.beginPath();g.ellipse(-15+i*3,24,16+i*3,4+i,0,Math.PI*.1,Math.PI*.8);g.stroke();}
  // Fallen trunks and exposed roots shelter a dark, recessed sleeping area.
  g.save();g.translate(8,-15);g.rotate(-.15);g.lineCap='round';for(let i=0;i<7;i++){const x=-42+i*14;g.strokeStyle=alive?'#443f2e':'#292e26';g.lineWidth=12;g.beginPath();g.moveTo(x,15);g.quadraticCurveTo(x-8,-38,x+14,-48);g.stroke();g.strokeStyle='#87704a';g.lineWidth=3;g.beginPath();g.moveTo(x-2,10);g.quadraticCurveTo(x-10,-30,x+10,-45);g.stroke();}g.fillStyle='#111c14';g.beginPath();g.ellipse(0,2,29,21,0,Math.PI,Math.PI*2);g.fill();g.fillRect(-29,0,58,9);g.strokeStyle='#645f3d';g.lineWidth=3;for(let i=0;i<11;i++){g.beginPath();g.moveTo(-41+i*8,-25);g.lineTo(-32+i*7,-40-hash(i,s.id,3)*8);g.stroke();}g.restore();
  for(let i=0;i<18;i++){const a=i*2.17,r=55+hash(i,s.id,1)*27,x=Math.cos(a)*r,y=Math.sin(a)*r*.65;g.fillStyle=['#686d53','#77755a','#4e5943'][i%3];g.beginPath();g.ellipse(x,y,5+hash(i,4,s.id)*5,4,-a,0,Math.PI*2);g.fill();g.strokeStyle='#273b2677';g.lineWidth=2;g.beginPath();g.moveTo(x,y+4);g.lineTo(x-4,y-7);g.moveTo(x+2,y+3);g.lineTo(x+7,y-6);g.stroke();}
  // Gnawed bones, tusks and paired hoof prints make the occupants recognizable.
  g.strokeStyle='#c0b28a';g.lineWidth=3;g.lineCap='round';for(let i=0;i<4;i++){const x=-47+i*27,y=44+hash(i,s.id,19)*7;g.beginPath();g.moveTo(x,y);g.lineTo(x+10,y-4);g.stroke();g.fillStyle='#b8a781';g.fillRect(x-2,y-2,4,4);}
  g.strokeStyle='#cbbb90';g.lineWidth=4;g.beginPath();g.moveTo(-29,-9);g.quadraticCurveTo(-44,-12,-39,-25);g.moveTo(33,-9);g.quadraticCurveTo(45,-14,39,-28);g.stroke();g.fillStyle='#252e22';for(let i=0;i<6;i++){const x=34+i*7,y=22+i*4;g.fillRect(x,y,3,5);g.fillRect(x+5,y,3,5);}
  cache.set(key,art);if(cache.size>24)cache.delete(cache.keys().next().value!);
 }
 c.drawImage(art,-110,-118,220,220);
 if(alive){c.fillStyle='#c0bd7e77';for(let i=0;i<4;i++){const a=time*.75+i*1.8;c.beginPath();c.ellipse(Math.cos(a)*21,Math.sin(a*1.3)*8-6,1.5,1,0,0,Math.PI*2);c.fill();}}
}
