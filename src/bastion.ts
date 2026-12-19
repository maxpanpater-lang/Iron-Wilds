import type {Simulation,Building,Pos} from './sim';
import {BUILDINGS} from './data';
import {dist} from './world';
export const isGate=(type:string)=>['gate','heavygate'].includes(type);
export const isBarrier=(type:string)=>type==='wall'||isGate(type);
export const isTrap=(type:string)=>['spikes','landmine'].includes(type);
export interface RepairDrone extends Pos {id:number;home:number;hp:number;maxHp:number;charge:number;target?:number;angle:number;}
export interface BastionState {drones:RepairDrone[];}
export class Bastion {
 data:BastionState;clock=0;
 constructor(public sim:Simulation){this.data=sim.s.bastion??={drones:[]};}
 maxHp(b:Building){return BUILDINGS[b.type].hp*b.level;}
 work(b:Building,dt:number){const s=this.sim;if(b.type==='searchlight'){b.angle=s.s.time*.45+b.id;for(const e of s.s.enemies)if(e.hp>0&&dist(e,b)<s.range(b)&&Math.abs(Math.atan2(Math.sin(Math.atan2(e.y-b.y,e.x-b.x)-b.angle),Math.cos(Math.atan2(e.y-b.y,e.x-b.x)-b.angle)))<.38&&s.lineClear(b,e,true))e.litUntil=s.s.time+.8;b.status='working';}
 if(b.type==='spikes')for(const e of s.s.enemies)if(e.hp>0&&dist(e,b)<.95){s.damage(e,(6+3*(b.level-1))*dt);e.slowUntil=s.s.time+.3;e.slowFactor=e.boss?.9:.65;b.status='working';}
 if(b.type==='landmine'){b.timer=Math.max(0,b.timer-dt);if(!(b.inv.explosives>0)){b.status='noAmmo';return;}if(b.timer>0){b.status='idle';return;}const enemy=s.s.enemies.find(e=>e.hp>0&&dist(e,b)<1.2);if(enemy){b.inv.explosives--;b.timer=8;s.burst(b,'explosion','#eeba7b',2.5);for(const e of s.s.enemies)if(e.hp>0&&dist(e,b)<2.5)s.damage(e,(100+35*(b.level-1))*(1-.4*dist(e,b)/2.5));for(let i=0;i<12;i++){const a=i*Math.PI/6;s.effects.push({x:b.x,y:b.y,tx:b.x+Math.cos(a)*2.5,ty:b.y+Math.sin(a)*2.5,life:.4,color:'#efb06e'});}s.expansion.report(b,'combat');b.status='working';}}
 }
 update(dt:number){const s=this.sim;this.clock+=dt;if(this.clock>=1){this.clock=0;for(const b of s.s.buildings.filter(b=>b.type==='dronehub'&&b.on&&b.power)){const drones=this.data.drones.filter(d=>d.home===b.id&&d.hp>0),limit=b.level;if(drones.length<limit&&this.data.drones.length<512){const built=b.droneBuilt||0,cost=built<limit?{}:{iron:4,copper:2};if(Object.entries(cost).every(([k,v])=>(b.inv[k]||0)>=v)){for(const[k,v]of Object.entries(cost))b.inv[k]-=v;this.data.drones.push({id:s.s.nextId++,home:b.id,x:b.x,y:b.y,hp:70,maxHp:70,charge:0,angle:0});b.droneBuilt=built+1;}}}
 for(const b of s.s.buildings.filter(b=>b.type==='searchlight'&&b.on&&b.power)){for(let y=Math.floor((b.y-s.range(b))/8);y<=Math.floor((b.y+s.range(b))/8);y++)for(let x=Math.floor((b.x-s.range(b))/8);x<=Math.floor((b.x+s.range(b))/8);x++){const p={x:x*8+4,y:y*8+4};if(dist(b,p)<s.range(b)&&s.lineClear(b,p,true)){const k=x+','+y;if(!s.explored.has(k)){s.explored.add(k);s.pendingDiscovery.add(k);}}}}}
 for(const d of this.data.drones){const home=s.s.buildings.find(b=>b.id===d.home);if(!home||d.hp<=0)continue;let target=s.s.buildings.find(b=>b.id===d.target&&b.hp>0&&b.hp<this.maxHp(b)&&dist(b,home)<=s.range(home));const unsafe=(p:Pos)=>s.s.enemies.some(e=>e.hp>0&&dist(e,p)<5);if(!home.on||!home.power||unsafe(d)||target&&unsafe(target)){target=undefined;d.target=undefined;}else if(!target){target=s.s.buildings.filter(b=>b.hp>0&&b.hp<this.maxHp(b)&&dist(b,home)<=s.range(home)&&!unsafe(b)&&!this.data.drones.some(o=>o!==d&&o.target===b.id)).sort((a,b)=>a.hp/this.maxHp(a)-b.hp/this.maxHp(b))[0];d.target=target?.id;}
 if(target&&d.charge<=0){if(dist(d,home)>1)target=undefined;else if((home.inv.iron||0)>0){home.inv.iron--;d.charge=85*home.level;}else {target=undefined;home.status='noInput';}}
 const dest=target||home,dx=dest.x-d.x,dy=dest.y-d.y,range=Math.hypot(dx,dy);if(range>.65){const step=Math.min(range,dt*3.8);d.x+=dx/range*step;d.y+=dy/range*step;d.angle=Math.atan2(dy,dx);}else if(target&&home.power&&home.on){const n=Math.min(this.maxHp(target)-target.hp,d.charge,35*dt);target.hp+=n;d.charge-=n;home.status='working';s.effects.push({x:d.x,y:d.y,tx:target.x,ty:target.y,life:.12,color:'#9ddfbd'});}}
 this.data.drones=this.data.drones.filter(d=>d.hp>0&&s.s.buildings.some(b=>b.id===d.home));
 }
}
export function validBastion(d:BastionState){return !!d&&Array.isArray(d.drones)&&d.drones.length<=512&&new Set(d.drones.map(d=>d.id)).size===d.drones.length&&d.drones.every(d=>[d.x,d.y,d.hp,d.maxHp,d.charge,d.angle].every(Number.isFinite)&&d.hp>0&&d.maxHp>0&&d.hp<=d.maxHp&&d.charge>=0&&Number.isInteger(d.id)&&d.id>0&&Number.isInteger(d.home)&&d.home>0&&(d.target===undefined||Number.isInteger(d.target)&&d.target>0));}
