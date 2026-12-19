import type {Unit,Pos} from './sim';
/** Stable cosmetic identity, independent of simulation and save schema. */
export function utilityVariant(u:Pick<Unit,'id'|'home'|'type'>){return Math.abs(Math.imul(u.id,31)+Math.imul(u.home,17))%4;}
export function utilityVehicle(c:CanvasRenderingContext2D,u:Unit,p:Pos,time:number,speed:number){if(!['rover','drill','excavator','logger'].includes(u.type))return;const v=utilityVariant(u),moving=speed>.15,working=!!u.task&&u.task.kind==='mine',paint=['#9cab92','#c3a36e','#759b96','#a29aa3'][v];
 c.save();c.translate(p.x*48,p.y*48);c.rotate(u.angle);c.strokeStyle='#27342e';c.lineWidth=2;
 const tracks=u.type!=='rover'&&v%2===1;if(tracks){c.fillStyle='#26312d';for(const y of [-18,12]){c.fillRect(-20,y,37,7);c.strokeStyle='#708077';c.lineWidth=1;for(let x=-17;x<16;x+=5)c.strokeRect(x+(moving?Math.sin(time*18)*1.2:0),y+1,2,5);}}
 c.fillStyle=paint;c.fillRect(4,-10,12,20);c.fillStyle='#243d3a';c.fillRect(10,-8,5,16);c.fillStyle='#acd8c7';c.fillRect(12,-6,2,12);c.fillStyle='#d3c6a0';c.fillRect(4,-10,3,20);
 if(u.type==='rover'){
  if(v===0){c.fillStyle='#3c4d40';c.fillRect(-21,-11,24,22);c.strokeStyle=paint;c.strokeRect(-21,-11,24,22);for(let y=-7;y<10;y+=7){c.beginPath();c.moveTo(-20,y);c.lineTo(2,y);c.stroke();}}
  else if(v===1){c.fillStyle=paint;c.fillRect(-22,-12,25,24);c.strokeStyle='#465749';for(let x=-18;x<3;x+=6){c.beginPath();c.moveTo(x,-10);c.lineTo(x,10);c.stroke();}c.fillStyle='#d4d1a7';c.fillRect(-18,-3,15,5);}
  else if(v===2){c.fillStyle='#688d87';c.beginPath();c.ellipse(-9,0,14,11,0,0,Math.PI*2);c.fill();c.strokeStyle='#bbc7b2';c.lineWidth=3;for(const x of [-16,-3]){c.beginPath();c.moveTo(x,-10);c.lineTo(x,10);c.stroke();}}
  else {c.fillStyle='#323d39';c.fillRect(-22,-12,25,24);c.strokeStyle=paint;c.lineWidth=3;c.strokeRect(-22,-12,25,24);c.fillStyle='#b7b7a0';for(const x of [-18,-8])c.fillRect(x,-8,8,16);}
 }else if(v%2===0){const phase=working?time*9:0;c.strokeStyle=paint;c.lineWidth=5;c.beginPath();c.moveTo(-6,0);c.lineTo(-2,-20);c.lineTo(17,-18+Math.sin(phase)*2);c.stroke();c.fillStyle='#485b50';c.fillRect(14,-21+Math.sin(phase)*2,10,9);}
 else {c.fillStyle='#4f6253';c.fillRect(-18,-9,16,18);c.strokeStyle='#d5c48a';c.lineWidth=3;c.beginPath();c.moveTo(11,0);c.lineTo(29,0);c.stroke();for(let x=16;x<28;x+=4){c.beginPath();c.moveTo(x,-5);c.lineTo(x-3,5);c.stroke();}}
 c.fillStyle='#9de0bc';c.fillRect(7,-3,3,6);c.fillStyle='#28382e';c.font='6px monospace';c.fillText(String(u.id%100).padStart(2,'0'),-17,3);c.restore();
}
export function transmissionMast(c:CanvasRenderingContext2D,x:number,y:number,connected:boolean){c.save();c.translate(x,y);c.strokeStyle='#4f6157';c.lineWidth=5;c.beginPath();c.moveTo(-15,24);c.lineTo(-4,-34);c.lineTo(4,-34);c.lineTo(15,24);c.moveTo(-11,8);c.lineTo(9,-18);c.moveTo(11,8);c.lineTo(-9,-18);c.moveTo(-8,-19);c.lineTo(8,-19);c.stroke();c.strokeStyle='#b7b997';c.lineWidth=4;c.beginPath();c.moveTo(-28,-26);c.lineTo(28,-26);c.moveTo(-19,-39);c.lineTo(19,-39);c.stroke();c.fillStyle=connected?'#a3d8b7':'#d6ab70';for(const xx of [-26,-17,17,26])c.fillRect(xx-2,-27,4,8);c.restore();}
