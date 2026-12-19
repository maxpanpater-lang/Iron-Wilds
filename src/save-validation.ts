import {BUILDINGS,ITEMS,TECH,RECIPES} from './data';
const object=(v:any)=>!!v&&typeof v==='object'&&!Array.isArray(v);
const finite=(v:any)=>typeof v==='number'&&Number.isFinite(v);
const nonnegative=(v:any)=>finite(v)&&v>=0;
const id=(v:any)=>Number.isSafeInteger(v)&&v>0;
const position=(v:any)=>object(v)&&finite(v.x)&&finite(v.y);
const path=(v:any)=>Array.isArray(v)&&v.length<=10000&&v.every(position);
export const validStock=(v:any)=>object(v)&&Object.entries(v).every(([k,q])=>Object.hasOwn(ITEMS,k)&&nonnegative(q));
/** Validate the core before optional subsystem validators inspect nested fields. */
export function validCore(s:any){
 if(!object(s)||s.version!==1||typeof s.seed!=='string'||!object(s.custom)||![s.custom.attack,s.custom.hp,s.custom.rich,s.custom.warn].every(nonnegative)||!nonnegative(s.time)||!id(s.nextId))return false;
 if(!position(s.player)||!nonnegative(s.player.hp)||!validStock(s.player.inv)||![s.player.angle,s.player.cool,s.player.mine].every(finite))return false;
 if(!object(s.stats)||!['mined','killed','built','scans','distance'].every(k=>nonnegative(s.stats[k]))||(s.stats.produced!==undefined&&!validStock(s.stats.produced)))return false;
 if(!object(s.depleted)||!Object.entries(s.depleted).every(([k,q])=>/^-?\d+,-?\d+$/.test(k)&&nonnegative(q)))return false;
 if(![s.buildings,s.units,s.enemies,s.sites].every(a=>Array.isArray(a)&&a.length<=100000&&a.every((v:any)=>position(v)&&id(v.id)&&finite(v.hp))))return false;
 if(!s.buildings.every((b:any)=>Object.hasOwn(BUILDINGS,b.type)&&(b.order===undefined||['guard','route','strike','escort','scout','home'].includes(b.order))&&(b.kit===undefined||[1,2,3].includes(b.kit))&&(b.groupOrder===undefined||typeof b.groupOrder==='boolean')&&validStock(b.inv)&&validStock(b.minimum)&&Number.isInteger(b.level)&&b.level>=1&&b.level<=5&&position(b.zone)&&[b.progress,b.energy,b.timer,b.angle,b.priority,b.group].every(finite)&&['on','power','connected','replace'].every(k=>typeof b[k]==='boolean')&&typeof b.status==='string'&&typeof b.target==='string'&&typeof b.module==='string'&&typeof b.vehicle==='string'&&(b.type!=='carrier'||b.vehicle==='drone21')&&(b.type!=='depot'||b.vehicle==='tank')&&(b.type!=='deploy'||['jeep','bot','tank'].includes(b.vehicle))&&(b.recipe===undefined||RECIPES.some(r=>r.id===b.recipe&&r.station===b.type))&&(b.patrol===undefined||path(b.patrol))))return false;
 if(!s.units.every((u:any)=>['rover','drill','logger','excavator','bot','jeep','tank','drone21'].includes(u.type)&&(u.rounds===undefined||Number.isInteger(u.rounds)&&u.rounds>=0&&u.rounds<=30)&&(u.variant===undefined||[1,2,3].includes(u.variant))&&id(u.home)&&nonnegative(u.maxHp)&&validStock(u.cargo)&&path(u.path)&&[u.pathTimer,u.timer,u.angle,u.speed].every(finite)&&(u.task===undefined||object(u.task)&&typeof u.task.kind==='string'&&position(u.task.dest)&&(u.task.qty===undefined||nonnegative(u.task.qty)))))return false;
 if(!s.enemies.every((e:any)=>['machine','animal','bandit'].includes(e.type)&&nonnegative(e.maxHp)&&path(e.path)&&[e.cool,e.angle,e.pathTimer].every(finite)&&typeof e.raid==='boolean'&&(e.loot===undefined||validStock(e.loot))&&(e.ability===undefined||position(e.ability)&&nonnegative(e.ability.at)&&nonnegative(e.ability.radius))))return false;
 if(!s.sites.every((t:any)=>typeof t.type==='string'&&validStock(t.inv)&&typeof t.looted==='boolean'&&typeof t.spawned==='boolean'))return false;
 if(!Array.isArray(s.tech)||!s.tech.every((t:any)=>typeof t==='string'&&Object.hasOwn(TECH,t)))return false;
 if(s.research!==undefined&&(!object(s.research)||!Object.hasOwn(TECH,s.research.id)||!nonnegative(s.research.progress)))return false;
 if(s.terrainVersion!==undefined&&s.terrainVersion!==1)return false;
 return true;
}
