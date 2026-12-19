import type {Building,Simulation,Enemy,Pos} from './sim';
import {BUILDINGS} from './data';
import {hash} from './world';
const T=48;
export const machineRunning=(b:Building)=>b.on&&b.power&&b.status==='working';
type Signal={glyph:string;color:string;label:[string,string]};
const signals:Record<string,Signal>={disabled:{glyph:'Ⅱ',color:'#a2aaa5',label:['Switched off','Ausgeschaltet']},disconnected:{glyph:'⊘',color:'#e6bf78',label:['Grid disconnected','Netz getrennt']},noPower:{glyph:'ϟ',color:'#e6bf78',label:['Insufficient power','Zu wenig Strom']},fuelEmpty:{glyph:'F',color:'#e6bf78',label:['Fuel needed','Brennstoff fehlt']},jammed:{glyph:'≋',color:'#cca5e3',label:['Jammed','Gestört']},noInput:{glyph:'↓',color:'#e6bf78',label:['Input needed','Eingang fehlt']},noAmmo:{glyph:'!',color:'#f3997c',label:['Ammunition needed','Munition fehlt']},outputFull:{glyph:'▣',color:'#e6bf78',label:['Output full','Ausgang voll']},reserveHeld:{glyph:'Ⅱ',color:'#a2c5bd',label:['Reserve protected','Reserve geschützt']},productionLimit:{glyph:'✓',color:'#a2c5bd',label:['Production target reached','Produktionsziel erreicht']},noRoute:{glyph:'↛',color:'#e6bf78',label:['Route blocked','Weg blockiert']},noDeposit:{glyph:'?',color:'#e6bf78',label:['No deposit','Kein Vorkommen']},recipe:{glyph:'?',color:'#e6bf78',label:['Choose a recipe','Rezept auswählen']},attack:{glyph:'!',color:'#ff957f',label:['Under attack','Wird angegriffen']},damage:{glyph:'+',color:'#ff957f',label:['Repairs needed','Reparatur nötig']}};
export function buildingSignal(s:Simulation,b:Building):Signal|undefined{
 if(s.expansion.alerts.some(a=>a.id===b.id&&a.kind==='attack'&&a.until>s.s.time))return signals.attack;
 if(b.hp<BUILDINGS[b.type].hp*b.level*.45)return signals.damage;
 if(!b.on)return signals.disabled;
 if(signals[b.status])return signals[b.status];
 if(['steelworks','electronics'].includes(b.type)&&!b.recipe)return signals.recipe;
 return undefined;
}
// Bounded render cache: no allocations per building per warm frame, no saved-state writes.
export class BasePatina{
 cache=new Map<string,HTMLCanvasElement>();seed?:number;
 draw(c:CanvasRenderingContext2D,b:Building,seed:number){
 const industry=['workshop','smelter','steelworks','chemical','refinery','generator','miner','logistics','warehouse','electronics'];if(!industry.includes(b.type))return;
 if(this.seed!==seed){this.cache.clear();this.seed=seed;}
 const variant=Math.floor(hash(Math.floor(b.x),Math.floor(b.y),seed)*4),key=b.type+':'+variant,size=BUILDINGS[b.type].size*T;
 let tile=this.cache.get(key);if(!tile){tile=document.createElement('canvas');tile.width=tile.height=size+88;const g=tile.getContext('2d')!,o=(size+88)/2;g.translate(o,o);const soot=['generator','smelter','steelworks','refinery'].includes(b.type);for(let i=0;i<85;i++){const a=hash(i,variant,seed)*Math.PI*2,r=size*.38+hash(i,variant+9,seed)*37,x=Math.cos(a)*r,y=Math.sin(a)*r;g.fillStyle=soot?'#171f1c37':b.type==='miner'?'#aa927f32':'#726b5130';g.beginPath();g.ellipse(x,y,2+hash(i,variant,seed+1)*7,1+hash(i,variant,seed+2)*3,a,0,Math.PI*2);g.fill();}g.strokeStyle='#1b292b45';g.lineWidth=3;for(const x of [-11,11]){g.beginPath();g.moveTo(x,size*.35);g.lineTo(x+4,size*.5+34);g.stroke();}this.cache.set(key,tile);if(this.cache.size>96)this.cache.delete(this.cache.keys().next().value!);}
 c.save();c.translate(b.x*T,b.y*T);c.rotate(b.facing||0);c.drawImage(tile,-tile.width/2,-tile.height/2);c.restore();
 }
}
export function buildingIndicators(c:CanvasRenderingContext2D,s:Simulation,v:{zoom:number;lang:string;selected?:number;pointerOverWorld?:boolean;hover:Pos},bounds:number[]){const [left,right,top,bottom]=bounds;
 for(const b of s.s.buildings){if(b.hp<=0||b.x<left||b.x>right||b.y<top||b.y>bottom||['wall','bridge','spikes','landmine','pole','pylon'].includes(b.type))continue;
 if(!s.explored.has(Math.floor(b.x/8)+','+Math.floor(b.y/8)))continue;const signal=buildingSignal(s,b),focus=b.id===v.selected||v.pointerOverWorld!==false&&Math.hypot(v.hover.x-b.x,v.hover.y-b.y)<BUILDINGS[b.type].size/2;
 c.save();c.translate(b.x*T,b.y*T-BUILDINGS[b.type].size*T/2-9/v.zoom);c.scale(1/v.zoom,1/v.zoom);
 if(signal){c.fillStyle='#10201ff2';c.strokeStyle=signal.color;c.lineWidth=1.2;c.beginPath();c.roundRect(-8,-8,16,16,3);c.fill();c.stroke();c.fillStyle=signal.color;c.font='bold 12px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(signal.glyph,0,0);if(focus){const label=signal.label[v.lang==='de'?1:0];c.font='11px monospace';const w=c.measureText(label).width;c.fillStyle='#10201ff2';c.fillRect(-w/2-5,-27,w+10,16);c.fillStyle=signal.color;c.fillText(label,0,-19);}}
 else{c.fillStyle=machineRunning(b)?'#92e4b4':'#77978b';c.fillRect(-3,-1,6,2);}c.restore();
 }
}
export function enemyEquipment(c:CanvasRenderingContext2D,e:Enemy,p:Pos){if(!e.role||e.type==='animal'||e.boss)return;
 c.save();c.translate(p.x*T,p.y*T);c.rotate(e.angle);c.scale(e.boss?1.55:e.elite?1.12:1,e.boss?1.55:e.elite?1.12:1);c.lineJoin='round';c.strokeStyle='#7f8b7b';c.lineWidth=1.4;c.fillStyle='#303e3c';
 const plate=(x:number,y:number,w:number,h:number)=>{c.fillStyle='#33413d';c.beginPath();c.moveTo(x+2,y);c.lineTo(x+w-2,y);c.lineTo(x+w,y+2);c.lineTo(x+w,y+h-2);c.lineTo(x+w-2,y+h);c.lineTo(x+2,y+h);c.lineTo(x,y+h-2);c.lineTo(x,y+2);c.closePath();c.fill();c.stroke();c.fillStyle='#98a28b65';c.fillRect(x+2,y+1,w-4,1);};
 if(e.role==='heavy'){for(const y of [-24,15]){plate(-22,y,36,9);c.strokeStyle='#172a27';for(let x=-17;x<12;x+=7){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+9);c.stroke();}c.strokeStyle='#7f8b7b';}}
 if(e.role==='repairer'){for(const sign of [-1,1]){c.beginPath();c.moveTo(-5,sign*10);c.lineTo(-20,sign*18);c.lineTo(-11,sign*24);c.stroke();}plate(-12,-7,12,14);c.strokeStyle='#a2d9bd';c.lineWidth=3;c.beginPath();c.moveTo(-10,0);c.lineTo(-2,0);c.moveTo(-6,-4);c.lineTo(-6,4);c.stroke();}
 if(e.role==='artillery'){for(const y of [-17,11]){plate(4,y,26,6);c.fillStyle='#121b1a';c.fillRect(26,y+1,4,4);}}
 if(e.role==='sniper'){plate(6,-2,34,4);c.fillStyle='#e39e8c';c.fillRect(13,-7,6,4);}
 if(e.role==='breacher'){plate(17,-17,7,34);c.strokeStyle='#dfb579';c.beginPath();c.moveTo(14,-15);c.lineTo(14,15);c.stroke();}
 if(e.role==='scout'){for(const sign of [-1,1]){c.beginPath();c.moveTo(-9,sign*7);c.lineTo(-27,sign*17);c.lineTo(-23,sign*4);c.closePath();c.fill();c.stroke();}}
 if(e.role==='jammer'){plate(-11,-9,14,18);for(const y of [-17,17]){c.beginPath();c.moveTo(-6,0);c.lineTo(-15,y);c.lineTo(-5,y);c.stroke();}c.fillStyle='#c6a8df';c.fillRect(-9,-3,6,6);}
 c.restore();
}
