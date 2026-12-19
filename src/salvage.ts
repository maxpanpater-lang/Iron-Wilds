import type {Simulation,Building,Unit} from './sim';
import {dist} from './world';
export const workerCapacity=(s:Simulation,b:Building)=>Math.floor((18+12*b.level)*(s.has('automation')?1.2:1));
export function salvageOrder(s:Simulation,b:Building,u:Unit):Unit['task']|undefined {
 if(b.type!=='miner'||b.collectDrops===false||s.total(b.inv)>=s.capacity(b))return;
 const reserved=new Set(s.s.units.filter(v=>v.hp>0&&v.id!==u.id&&v.task?.kind==='salvage').map(v=>v.task!.loot));
 const candidates=s.s.sites.filter(p=>p.type==='drop'&&!p.looted&&s.total(p.inv)>0&&!reserved.has(p.id)&&dist(p,b)<=s.range(b)&&dist(p,b.zone)<=9&&s.explored.has(Math.floor(p.x/8)+','+Math.floor(p.y/8))&&(s.miningBlocked.get(b.id+':loot:'+p.id)||0)<=s.s.time&&!s.s.enemies.some(e=>e.hp>0&&dist(e,p)<7)).sort((a,c)=>dist(a,u)-dist(c,u)).slice(0,6);
 for(const p of candidates){const dest={x:p.x,y:p.y};if(s.walkable(Math.floor(p.x),Math.floor(p.y))&&(dist(u,p)<.45||s.pathfind(u,dest).length))return {kind:'salvage',dest,loot:p.id};s.miningBlocked.set(b.id+':loot:'+p.id,s.s.time+12);}
}
export function takeSalvage(s:Simulation,b:Building,u:Unit){
 const p=s.s.sites.find(p=>p.id===u.task?.loot&&p.type==='drop'&&!p.looted);
 if(p&&b.collectDrops!==false&&dist(u,p)<.7&&!s.s.enemies.some(e=>e.hp>0&&dist(e,p)<7)){const before=s.total(u.cargo);let room=Math.max(0,workerCapacity(s,b)-before);for(const[k,v]of Object.entries(p.inv)){const amount=Math.min(v,room);if(amount<=0)continue;p.inv[k]-=amount;u.cargo[k]=(u.cargo[k]||0)+amount;room-=amount;}if(s.total(u.cargo)>before)s.combatSound('pickup','salvage',u);if(s.total(p.inv)===0)p.looted=true;}
 u.task=s.total(u.cargo)>0?{kind:'return',dest:s.buildingAccess(b)}:undefined;u.path=[];u.pathTimer=0;u.timer=.4;
}
