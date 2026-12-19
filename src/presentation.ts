import {sun,hue} from './neon'
import {machineRunning} from './visual-readability';
import type {Building,Simulation,Pos,Unit} from './sim';
import type {View} from './render';
import {BUILDINGS} from './data';
import {hash} from './world';
import type {GroundTiles} from './terrain';
const T=48;
// Render-only details. All animation uses simulation time, so pause is exact.
export class Presentation {
 glows=new Map<string,HTMLCanvasElement>();
 beam?:HTMLCanvasElement;
 pads=new Map<string,HTMLCanvasElement>();padSeed?:number;
 silhouettes=new WeakMap<HTMLCanvasElement,HTMLCanvasElement>();
 night(time:number){return Math.max(0,-Math.sin(time/480*Math.PI*2));}
 silhouette(sprite:HTMLCanvasElement){let out=this.silhouettes.get(sprite);if(out)return out;out=document.createElement('canvas');out.width=sprite.width;out.height=sprite.height;const g=out.getContext('2d')!;g.drawImage(sprite,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#101c20';g.fillRect(0,0,out.width,out.height);this.silhouettes.set(sprite,out);return out;}
 cast=true;cloudCover=1
 shadow(c:CanvasRenderingContext2D,sprite:HTMLCanvasElement,x:number,y:number,size:number,time:number,tall=false,angle=0){
  if(!this.cast)return
  const d=sun(time),h=tall?1.32:1
  c.save();c.globalAlpha=d.alpha*this.cloudCover
  c.translate(x+d.x*size*h*.55,y+size*d.y*h)
  c.transform(1,0,-d.x*.48*h,.76,0,0);c.rotate(angle)
  c.drawImage(this.silhouette(sprite),-size/2,-size/2,size,size);c.restore()
 }
 foundation(c:CanvasRenderingContext2D,b:Building,seed:number,ground:GroundTiles){if(['bridge','spikes','landmine'].includes(b.type))return;if(this.padSeed!==seed){this.pads.clear();this.padSeed=seed;}const variant=Math.floor(hash(Math.floor(b.x),Math.floor(b.y),seed+381)*4),size=BUILDINGS[b.type].size*T,key=b.type+':'+variant;let pad=this.pads.get(key);if(!pad){pad=document.createElement('canvas');pad.width=pad.height=size+56;const g=pad.getContext('2d')!,o=28;g.translate(o,o);
 const halo=g.createRadialGradient(size/2,size/2,size*.25,size/2,size/2,size*.8+15);halo.addColorStop(0,'#292d2580');halo.addColorStop(1,'#292d2500');g.fillStyle=halo;g.fillRect(-o,-o,size+o*2,size+o*2);
 const inset=['pole','pylon'].includes(b.type)?13:0,dim=size-inset*2;g.fillStyle='#1c2929';g.fillRect(inset-3,inset-2,dim+6,dim+7);g.fillStyle='#72786e';g.fillRect(inset,inset,dim,dim);if(size>=96){g.globalAlpha=.8;for(let yy=0;yy<size/T;yy++)for(let xx=0;xx<size/T;xx++){const texture=ground.road('pavedroad',Math.floor(b.x)+xx,Math.floor(b.y)+yy,seed);if(texture)g.drawImage(texture,xx*T,yy*T,T,T);}g.globalAlpha=1;}const wash=g.createLinearGradient(0,0,size,size);wash.addColorStop(0,'#c2bfa333');wash.addColorStop(1,'#27373855');g.fillStyle=wash;g.fillRect(inset,inset,dim,dim);
 g.strokeStyle='#242e2d60';g.lineWidth=1;for(let i=T;i<size;i+=T){g.beginPath();g.moveTo(i,0);g.lineTo(i,size);g.moveTo(0,i);g.lineTo(size,i);g.stroke();}
 for(let i=0;i<42;i++){const x=inset+hash(i,b.id,seed)*dim,y=inset+hash(i,b.id,seed+1)*dim;g.fillStyle=i%3?'#d4ccb31b':'#26312c30';g.fillRect(x,y,1+hash(i,3,seed)*3,1);}
 g.strokeStyle='#b1b8a071';g.strokeRect(inset+.5,inset+.5,dim-1,dim-1);g.strokeStyle='#303c39';g.strokeRect(inset+3.5,inset+3.5,dim-7,dim-7);
 if(size>=96){for(const [x,y]of [[5,5],[size-9,5],[5,size-9],[size-9,size-9]]){g.fillStyle='#263432';g.fillRect(x,y,4,4);g.fillStyle='#a8ae99';g.fillRect(x,y,2,1);}
 // Short painted hazard strips and a worn loading apron.
 for(const side of [0,1]){g.save();g.translate(side?size-21:7,size-14);g.fillStyle='#263430';g.fillRect(0,0,14,7);g.beginPath();g.rect(0,0,14,7);g.clip();g.strokeStyle='#c5a461';g.lineWidth=3;for(let x=-8;x<24;x+=7){g.beginPath();g.moveTo(x,8);g.lineTo(x+7,-1);g.stroke();}g.restore();}
 g.font='bold 8px monospace';g.fillStyle='#d4d1b087';
 }
 if(['miner','deploy','logistics','warehouse'].includes(b.type)){g.fillStyle='#323c35';g.fillRect(size/2-17,size-1,34,15);g.strokeStyle='#a8996b';g.lineWidth=2;g.beginPath();g.moveTo(size/2-16,size+12);g.lineTo(size/2-16,size+1);g.moveTo(size/2+16,size+12);g.lineTo(size/2+16,size+1);g.stroke();for(let x=-10;x<=10;x+=10){g.fillStyle='#151f1d50';g.fillRect(size/2+x,size+1,3,11);}}
 this.pads.set(key,pad);if(this.pads.size>256)this.pads.delete(this.pads.keys().next().value!);}
 c.save();c.translate(b.x*T,b.y*T);c.rotate(b.facing||0);c.drawImage(pad,-size/2-28,-size/2-28);if(size>=96){c.font='bold 8px monospace';c.fillStyle='#d4d1b087';c.fillText(String(b.id).padStart(2,'0'),-size/2+8,size/2-19);}c.restore();
 }
 machinery(c:CanvasRenderingContext2D,b:Building,time:number,reduced:boolean){if(!b.on||!b.power)return;const size=BUILDINGS[b.type].size*T,x=b.x*T,y=b.y*T;
 if(['workshop','smelter','steelworks','electronics','chemical','refinery','generator'].includes(b.type)){const fx=x+size*.24,fy=y-size*.22,r=size*.065;c.save();c.translate(fx,fy);c.fillStyle='#202c2de6';c.beginPath();c.arc(0,0,r+3,0,Math.PI*2);c.fill();c.rotate(reduced||!machineRunning(b)?0:time*(b.type==='generator'?5:2));c.fillStyle='#71817a';for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.fillRect(1,-1.3,r-1,2.6);}c.fillStyle='#bac1a4';c.beginPath();c.arc(0,0,1.5,0,Math.PI*2);c.fill();c.restore();}
 if(b.type==='reclaimer'){c.fillStyle='#273d39';c.fillRect(x-6,y-16,12,32);c.strokeStyle='#b1c0a0';c.lineWidth=2;c.beginPath();c.moveTo(x,y-21);c.lineTo(x,y+12);c.stroke();c.fillStyle='#abedb9';c.fillRect(x-3,y-22,6,6);if(b.status==='working'){c.strokeStyle='#b4e6b370';c.lineWidth=1;c.beginPath();c.arc(x,y,12+(reduced?0:time%2*8),0,Math.PI*2);c.stroke();}}
 if(['smelter','steelworks'].includes(b.type)&&b.status==='working'){c.save();const alpha=.4+(reduced?0:Math.sin(time*9+b.id)*.07);c.globalAlpha=alpha;c.fillStyle='#e9a35d';c.fillRect(x-size*.13,y+size*.19,size*.26,3);c.restore();}
 if(['logistics','lab','scanner','reclaimer'].includes(b.type)){c.save();c.translate(x+size*.18,y-size*.27);c.rotate(reduced?-.3:time*.6);c.strokeStyle='#c0caba';c.lineWidth=1.5;c.beginPath();c.moveTo(-7,0);c.lineTo(7,0);c.moveTo(0,-3);c.lineTo(0,3);c.stroke();c.fillStyle='#88c4b6';c.beginPath();c.arc(0,0,2,0,Math.PI*2);c.fill();c.restore();}
 }
 vehicle(c:CanvasRenderingContext2D,u:Unit,p:Pos,time:number,speed:number,effects:boolean){const x=p.x*T,y=p.y*T;c.save();c.translate(x,y);c.rotate(u.angle);
 // Cargo sits physically on the bed rather than floating above the vehicle.
 if(u.type==='rover'&&Object.values(u.cargo).some(q=>q>0)){c.fillStyle='#735f43';c.fillRect(-14,-7,13,14);c.strokeStyle='#c4ad78';c.lineWidth=1;c.strokeRect(-14,-7,13,14);c.strokeStyle='#34453c';c.lineWidth=2;c.beginPath();c.moveTo(-8,-7);c.lineTo(-8,7);c.stroke();}
 c.fillStyle='#dcd9aa';c.fillRect(15,-8,3,2);c.fillRect(15,6,3,2);c.fillStyle=u.task?'#ce805e':'#77594c';c.fillRect(-19,-7,2,3);c.fillRect(-19,4,2,3);
 if(effects&&speed>.4){for(let i=0;i<4;i++){const a=(time*1.8+i*.25+u.id*.17)%1;c.globalAlpha=(1-a)*Math.min(.18,speed*.04);c.fillStyle='#c6b38b';c.beginPath();c.ellipse(-23-a*25,Math.sin(i*4)*7+a*3,3+a*8,2+a*5,0,0,Math.PI*2);c.fill();}}
 c.restore();}
 light(c:CanvasRenderingContext2D,x:number,y:number,r:number,color:string,alpha:number){let image=this.glows.get(color);if(!image){image=document.createElement('canvas');image.width=image.height=96;const g=image.getContext('2d')!,fade=g.createRadialGradient(48,48,0,48,48,48);fade.addColorStop(0,color);fade.addColorStop(.25,color+'59');fade.addColorStop(1,color+'00');g.fillStyle=fade;g.fillRect(0,0,96,96);this.glows.set(color,image);if(this.glows.size>24)this.glows.delete(this.glows.keys().next().value!);}c.save();c.globalAlpha*=alpha;c.drawImage(image,x-r,y-r,r*2,r*2);c.restore();}

 lighting(c:CanvasRenderingContext2D,sim:Simulation,v:View){c.fillStyle='#061b1230';c.fillRect(0,0,v.width,v.height);const night=this.night(sim.s.time),w=v.width,h=v.height;const dusk=Math.pow(Math.max(0,1-Math.abs(Math.sin(sim.s.time/480*Math.PI*2))*3),2)*(1-night);
 if(dusk>.05){const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,`rgba(226,177,104,${dusk*.065})`);g.addColorStop(1,'#839fba00');c.fillStyle=g;c.fillRect(0,0,w,h);}
 const day=1-night
 if(day>.02){
  const tone=c.createLinearGradient(0,0,w*.35,h)
  tone.addColorStop(0,'#1f102f');tone.addColorStop(.55,'#02172b');tone.addColorStop(1,'#080e20')
  c.save();c.globalAlpha=.35*day;c.fillStyle=tone;c.fillRect(0,0,w,h)
  c.globalAlpha=.085*day;c.fillStyle='#ff6534'
  const haze=c.createLinearGradient(0,0,w*.38,h*.46)
  haze.addColorStop(0,'#ff6339');haze.addColorStop(1,'#f0372300')
  c.fillStyle=haze;c.fillRect(0,0,w,h);c.restore()
 }
 const emission=.92+.08*night
 c.fillStyle=`rgba(4,13,31,${night*.56})`;c.fillRect(0,0,w,h);c.save();c.translate(w/2,h/2);c.scale(v.zoom,v.zoom);c.translate(-v.cx*T,-v.cy*T);c.globalCompositeOperation='screen';
 const visible=(p:Pos)=>Math.abs(p.x-v.cx)*T<w/v.zoom/2+170&&Math.abs(p.y-v.cy)*T<h/v.zoom/2+170&&sim.explored.has(Math.floor(p.x/8)+','+Math.floor(p.y/8));
 for(const b of sim.s.buildings){if(!b.on||!b.power||!visible(b)||['wall','bridge','pole'].includes(b.type))continue;const x=b.x*T,y=b.y*T,s=BUILDINGS[b.type].size*T,warm=machineRunning(b)&&['generator','smelter','steelworks','workshop'].includes(b.type);if(b.type==='streetlamp'){this.light(c,x+10,y-12,150,sim.has('precision')?'#81ffef':sim.has('electronics')?'#b9dfff':'#ffe289',.2+.65*night);continue}
 const tint=['gatling','turret','tesla','mortar'].includes(b.type)?'#ff296b':b.type==='lab'||b.type==='warehouse'?'#bc4aff':hue(b.type)
 this.light(c,x,y+s*.32,s*.82,tint,v.bloom===false?0:emission*.56);if(v.bloom!==false&&v.quality!=='low'){
  for(const sign of [-1,1]){
    const a=b.facing||0,dx=sign*s*.396
    c.save();c.translate(x,y);c.rotate(a)
    this.light(c,dx,-s*.08,s*.44,tint,emission*.87)
    c.globalCompositeOperation='lighter'
    c.fillStyle=tint;c.globalAlpha=emission*.88
    c.fillRect(dx-1,-s*.23,2,s*.26)
    c.fillRect(sign>0?s*.14:-s*.32,s*.36,s*.18,1.8)
    c.fillStyle='#cfffff';c.globalAlpha=.88
    c.fillRect(dx-.5,-s*.18,1,s*.14)
    c.globalCompositeOperation='screen'
    if(s>=90){
     c.globalAlpha=emission*.86;c.fillStyle=tint
     c.fillRect(dx-1.6,-s*.31,3.2,s*.43)
     for(let i=0;i<3;i++)c.fillRect(dx-2,s*(.18+i*.052),4,s*.024)
    }
    c.restore()
   }
 }
 c.fillStyle=warm?'#ffdda5':'#b8e5da';c.fillRect(x-13,y+s*.32,3,2);c.fillRect(x+10,y+s*.32,3,2);}
 if(!this.beam){this.beam=document.createElement('canvas');this.beam.width=240;this.beam.height=160;const g=this.beam.getContext('2d')!,fade=g.createLinearGradient(10,0,225,0);fade.addColorStop(0,'#eee2b738');fade.addColorStop(.35,'#eee2b72a');fade.addColorStop(1,'#eee2b700');g.fillStyle=fade;g.filter='blur(6px)';g.beginPath();g.moveTo(14,77);g.lineTo(220,20);g.quadraticCurveTo(238,80,220,140);g.lineTo(14,83);g.closePath();g.fill();}
 const cone=(p:Pos,angle:number,length:number)=>{c.save();c.translate(p.x*T,p.y*T);c.rotate(angle);c.globalAlpha=night;c.drawImage(this.beam!,0,-length/3,length,length*2/3);c.restore();};
 if(v.bloom!==false&&v.quality!=='low'){
  for(const flash of sim.bursts)if(visible(flash)&&sim.s.time>=flash.time&&sim.s.time-flash.time<.38)
   this.light(c,flash.x*48,flash.y*48,flash.kind==='explosion'?125:54,flash.color,emission*.78*(1-(sim.s.time-flash.time)/.38))
  for(const e of sim.s.enemies)if(e.hp>0&&visible(e)&&e.type==='machine')
   this.light(c,e.x*48+Math.cos(e.angle)*12,e.y*48+Math.sin(e.angle)*12,e.boss?52:24,'#ff315b',emission*.62)
 }
 if(night<.03){c.restore();return}
 for(const u of sim.s.units)if(visible(u)){cone(u,u.angle,100);this.light(c,u.x*T,u.y*T,29,'#a1d7ce',night*.16);}cone(sim.s.player,sim.s.player.angle,155);this.light(c,sim.s.player.x*T,sim.s.player.y*T,72,'#c8d8c0',night*.24);c.restore();
 }
 impact(c:CanvasRenderingContext2D,e:{x:number;y:number;tx:number;ty:number;life:number;color:string;side?:'friendly'|'hostile'}){const age=Math.max(0,.15-e.life),fade=Math.min(1,e.life*10);c.save();c.globalAlpha=fade;c.strokeStyle=e.side==='hostile'?'#ff9783':e.side==='friendly'?'#b1edcf':e.color;c.lineWidth=e.side==='hostile'?2.6:1.4;if(e.side==='hostile')c.setLineDash([9,5]);c.beginPath();c.moveTo(e.x*T,e.y*T);c.lineTo(e.tx*T,e.ty*T);c.stroke();c.setLineDash([]);if(e.side){const a=Math.atan2(e.ty-e.y,e.tx-e.x),x=(e.x+(e.tx-e.x)*.72)*T,y=(e.y+(e.ty-e.y)*.72)*T;c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(-5,-4);c.lineTo(1,0);c.lineTo(-5,4);c.stroke();c.restore();}this.light(c,e.tx*T,e.ty*T,14,e.color.length===7?e.color:'#e6ba78',fade*.3);c.strokeStyle='#ffe2aa';for(let i=0;i<5;i++){const a=i*2.4+e.tx;c.beginPath();c.moveTo(e.tx*T+Math.cos(a)*(2+age*45),e.ty*T+Math.sin(a)*(2+age*45));c.lineTo(e.tx*T+Math.cos(a)*(5+age*90),e.ty*T+Math.sin(a)*(5+age*90));c.stroke();}c.restore();}
}
