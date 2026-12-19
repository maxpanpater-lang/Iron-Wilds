import {hash,noise} from './world';
import type {Simulation,Pos} from './sim';
export type WeatherKind='clear'|'cloudy'|'rain'|'fog'|'snow'|'dust';
export type EffectsQuality='full'|'reduced'|'off';
export interface Weather {front?:number;drift?:number;kind:WeatherKind;intensity:number;wind:number;wetness:number;}
export const WEATHER_LABELS:Record<WeatherKind,[string,string]>={clear:['Clear','Klar'],cloudy:['Cloudy','Bewölkt'],rain:['Rain','Regen'],fog:['Fog','Nebel'],snow:['Snowfall','Schneefall'],dust:['Dust wind','Staubwind']};
export function weatherAt(seed:number,time:number,biome:string,override?:WeatherKind):Weather {
 const period=145,epoch=Math.floor(time/period),phase=time%period;
 const pick=(e:number):WeatherKind=>{if(e===0)return 'cloudy';const h=hash(e,49,seed+812);if(biome==='desert')return h<.18?'clear':h<.42?'cloudy':'dust';if(biome==='tundra')return h<.23?'clear':h<.43?'fog':'snow';if(biome==='wetland'||biome==='forest')return h<.17?'clear':h<.36?'cloudy':h<.57?'fog':'rain';return h<.27?'clear':h<.49?'cloudy':h<.67?'fog':'rain';};
 const kind=override||pick(epoch);const fade=Math.min(1,phase/16,(period-phase)/16);const intensity=override?.85:kind==='clear'?0:kind==='cloudy'?.4:(.55+hash(epoch,2,seed)*.4)*Math.max(.08,fade);
 const a=time*.028+seed%17,b=time*.17+seed%11
 const wind=.24+.8*Math.sin(a)+.21*Math.sin(b)
 const drift=.24*time-.8*Math.cos(a)/.028-.21*Math.cos(b)/.17
 const front=override?0:pick(epoch+1)==='rain'?Math.max(0,(phase-period+25)/25):0;
 return {kind,intensity,wind,drift,front,wetness:kind==='rain'?intensity:kind==='fog'?.18:0};
}
const mod=(n:number,m:number)=>((n%m)+m)%m;
export class Atmosphere {
 fog:HTMLCanvasElement;smoke:HTMLCanvasElement;
 constructor(){this.fog=this.softCloud('#c4d2c4',.21);this.smoke=this.softCloud('#52615b',.36);}
 softCloud(color:string,alpha:number){const c=document.createElement('canvas');c.width=384;c.height=256;const g=c.getContext('2d')!;for(const[x,y,rx,ry]of [[130,125,125,95],[230,140,140,90],[210,80,90,80]]){g.save();g.translate(x,y);g.scale(rx,ry);const gradient=g.createRadialGradient(0,0,.05,0,0,1);gradient.addColorStop(0,color+Math.round(alpha*255).toString(16).padStart(2,'0'));gradient.addColorStop(1,color+'00');g.fillStyle=gradient;g.fillRect(-1,-1,2,2);g.restore();}return c;}
 smokePhase(time:number){return ((time%80)-24)/32;}
 draw(c:CanvasRenderingContext2D,sim:Simulation,view:{width:number;height:number;cx:number;cy:number;zoom:number;weatherEffects:EffectsQuality},weather:Weather){if(view.weatherEffects==='off')return;const {width:w,height:h}=view,time=sim.s.time,seed=sim.world.seed,amount=weather.intensity,reduced=view.weatherEffects==='reduced';c.save();
 if(weather.kind==='rain'||weather.kind==='snow'){c.fillStyle=weather.kind==='rain'?`rgba(26,45,54,${amount*.14})`:`rgba(174,193,194,${amount*.055})`;c.fillRect(0,0,w,h);const count=Math.round(Math.min(700,w*h/(reduced?13500:3900))*amount);const wind=weather.wind;
 if(weather.kind==='rain'){c.strokeStyle=`rgba(185,212,211,${.15+amount*.12})`;c.lineWidth=1;c.beginPath();for(let i=0;i<count;i++){const speed=530+hash(i,2,seed)*340;const x=mod(hash(i,1,seed)*w+(weather.drift??0)*speed*.32-view.cx*48*view.zoom*.3,w+80)-40;const y=mod(hash(i,3,seed)*h+time*speed-view.cy*48*view.zoom*.2,h+60)-30;const len=9+hash(i,4,seed)*11;c.moveTo(x,y);c.lineTo(x+len*.32*wind,y+len);}c.stroke();if(!reduced){c.strokeStyle='#b6d0c42b';c.lineWidth=.75;for(let i=0;i<Math.min(40,count*.17);i++){const cycle=time*1.7+hash(i,6,seed)*30,age=cycle%1;const epoch=Math.floor(cycle),x=hash(i,epoch,seed+1)*w,y=hash(i,epoch,seed+4)*h;c.globalAlpha=(1-age)*amount;c.beginPath();c.ellipse(x,y,2+age*6,1+age*2,0,0,Math.PI*2);c.stroke();}c.globalAlpha=1;}}
 else {for(let i=0;i<count;i++){const size=.8+hash(i,9,seed)*1.7,speed=22+hash(i,3,seed)*45;const x=mod(hash(i,1,seed)*w+(weather.drift??0)*18+Math.sin(time*.8+i)*15-view.cx*48*view.zoom*.4,w+20)-10,y=mod(hash(i,2,seed)*h+time*speed-view.cy*48*view.zoom*.4,h+20)-10;c.fillStyle=`rgba(228,238,229,${.35+hash(i,5,seed)*.4})`;c.fillRect(x,y,size,size);}}
 }
 if(weather.kind==='fog'||weather.kind==='dust'){const dust=weather.kind==='dust';c.fillStyle=dust?`rgba(158,129,81,${amount*.11})`:`rgba(179,199,188,${amount*.08})`;c.fillRect(0,0,w,h);const count=reduced?4:8;for(let i=0;i<count;i++){const cw=w*(.55+hash(i,2,seed)*.45),ch=h*.6;const x=mod(hash(i,1,seed)*w+(weather.drift??0)*(dust?38:10),w+cw)-cw,y=hash(i,3,seed)*h-ch*.3;c.globalAlpha=amount*(dust?.65:1);c.drawImage(this.fog,x,y,cw,ch);}c.globalAlpha=1;if(dust){c.strokeStyle=`rgba(201,175,122,${amount*.25})`;c.beginPath();for(let i=0;i<(reduced?30:90);i++){const x=mod(hash(i,1,seed)*w+(weather.drift??0)*180,w),y=mod(hash(i,2,seed)*h+time*12,h);c.moveTo(x,y);c.lineTo(x+3+hash(i,7,seed)*9,y-1);}c.stroke();}}
 const smoke=this.smokePhase(time);if(smoke>=0&&smoke<=1){const cw=w*.85,ch=h*.48,epoch=Math.floor(time/80);c.globalAlpha=(reduced?.3:.58)*Math.sin(smoke*Math.PI);c.drawImage(this.smoke,w*.5-cw*.5+((weather.drift??0)-(.24*(epoch*80+40)))*18+Math.sin(epoch*8)*w*.27,h*(.08+hash(epoch,3,seed)*.44),cw,ch);c.globalAlpha=1;}
 c.restore();
 }
}
export interface Motion {x:number;y:number;time:number;phase:number;speed:number;heading:number;step:number;frame:number;}
export interface Trail {x:number;y:number;angle:number;time:number;vehicle:boolean;}
export class MotionSystem {
 states=new Map<number,Motion>();trails:Trail[]=[];
 update(id:number,pos:Pos,time:number,vehicle=true){let m=this.states.get(id);if(!m||time<m.time||Math.hypot(pos.x-m.x,pos.y-m.y)>6){m={x:pos.x,y:pos.y,time,phase:0,speed:0,heading:0,step:0,frame:0};this.states.set(id,m);return m;}const dt=time-m.time;if(dt<=0)return m;const dx=pos.x-m.x,dy=pos.y-m.y,d=Math.hypot(dx,dy);m.speed+=(d/dt-m.speed)*Math.min(1,dt*16);if(d>.001){m.phase+=d*3.8;m.heading=Math.atan2(dy,dx);m.step+=d;if(m.step>.48){this.trails.push({x:pos.x,y:pos.y,angle:m.heading,time,vehicle});m.step=0;}}m.frame=m.speed>.12?Math.floor(m.phase/(Math.PI*2)*8)%8:0;m.x=pos.x;m.y=pos.y;m.time=time;if(this.trails.length>650)this.trails.splice(0,this.trails.length-650);return m;}
 reset(){this.states.clear();this.trails=[];}
 drawTrails(c:CanvasRenderingContext2D,sim:Simulation,time:number){this.trails=this.trails.filter(t=>time-t.time<35);for(const t of this.trails){const biome=sim.world.biome(t.x,t.y);if(biome==='water')continue;const opacity=(1-(time-t.time)/35)*(biome==='grass'||biome==='forest'?.13:.3);c.save();c.translate(t.x*48,t.y*48);c.rotate(t.angle);c.globalAlpha=opacity;c.fillStyle='#3b3829';if(t.vehicle){c.fillRect(-8,-9,14,2);c.fillRect(-8,7,14,2);}else {c.fillRect(-6,-5,5,3);c.fillRect(1,3,5,3);}c.restore();}}
}
