import {encounterTier,encounterLeash} from './frontier-pressure';
import type {Simulation,Site,Enemy,Pos} from './sim';
import {dangerAt} from './danger';
import {dist,hash} from './world';

export const CAMP_RESPAWN=600;
export const CAMP_HEAL_DELAY=30;
export const CAMP_HEAL_RATE=.0005;
export interface Garrison {maxHp:number;limit:number;lastHit:number;emptySince?:number;alertUntil?:number;}
export const isCamp=(s:Site)=>['machine','bandit','animal'].includes(s.type);
export function validGarrison(g:Garrison|undefined){return g===undefined||!!g&&Number.isFinite(g.maxHp)&&g.maxHp>0&&Number.isInteger(g.limit)&&g.limit>=2&&g.limit<=12&&Number.isFinite(g.lastHit)&&g.lastHit>=0&&(g.alertUntil===undefined||Number.isFinite(g.alertUntil)&&g.alertUntil>=0)&&(g.emptySince===undefined||Number.isFinite(g.emptySince)&&g.emptySince>=0);}

/** Persistent finite rosters; never refill a partially surviving group. */
export class Camps {
 constructor(public sim:Simulation){
  for(const site of sim.s.sites)if(isCamp(site)&&site.spawned){this.state(site);for(const e of sim.s.enemies)if(e.home===site.id&&!e.raid)this.assign(e,site);}
 }
 state(site:Site){const s=this.sim,owned=s.s.enemies.filter(e=>e.hp>0&&e.home===site.id&&!e.raid).length;
  return site.garrison??={maxHp:Math.max(site.hp,Math.round((site.type==='animal'?140:300)*dangerAt(site.x,site.y,s.s.custom.hp).health*(site.boss?1.6:1))),limit:Math.min(12,Math.max(owned,encounterTier(site)?[3,5,8,11][encounterTier(site)]:(site.type==='machine'?3:2)+(site.fortified?1:0))),lastHit:s.s.time};
 }
 route(site:Site):Pos[]{const s=this.sim,points:Pos[]=[],phase=hash(site.id,1,s.world.seed)*Math.PI*2;
  for(let i=0;i<8;i++){const a=phase+i*Math.PI/4;for(const r of [5,4,6,3]){const p={x:Math.floor(site.x+Math.cos(a)*r)+.5,y:Math.floor(site.y+Math.sin(a)*r)+.5};if(s.walkable(Math.floor(p.x),Math.floor(p.y),true)&&!points.some(q=>dist(p,q)<1)){points.push(p);break;}}}
  return points;
 }
 alert(site:Site,source:Pos){if(!encounterTier(site))return;const g=this.state(site),calm=(g.alertUntil||0)<=this.sim.s.time;g.alertUntil=this.sim.s.time+40;if(!calm)return;for(const e of this.sim.s.enemies)if(e.hp>0&&e.home===site.id&&e.role!=='emplacement'){e.path=[];e.pathTimer=0;}}
 assign(e:Enemy,site:Site,points=this.route(site)){e.patrol=points.map(p=>({...p}));e.patrolIndex=e.id%Math.max(1,points.length);e.path=[];e.pathTimer=0;}
 spawn(site:Site){const s=this.sim,g=this.state(site),points=this.route(site);if(!points.length)return false;
  // Calling reveal repeatedly, including after loading, cannot add guards to an existing roster.
  if(s.s.enemies.some(e=>e.hp>0&&e.home===site.id&&!e.raid))return false;
  const tier=encounterTier(site),rosters=[[],['scout','breacher','sniper','repairer','emplacement'],['heavy','breacher','sniper','repairer','artillery','scout','emplacement','emplacement'],['heavy','breacher','sniper','repairer','artillery','jammer','heavy','scout','emplacement','emplacement','emplacement']];
  for(let i=0;i<g.limit;i++){const role=rosters[tier]?.[i];let p=points[i%points.length];if(role==='emplacement'){for(let n=0;n<8;n++){const a=(i+n)*Math.PI/4,q={x:Math.floor(site.x+Math.cos(a)*(tier===3?10:8))+.5,y:Math.floor(site.y+Math.sin(a)*(tier===3?10:8))+.5};if(s.walkable(Math.floor(q.x),Math.floor(q.y),true)&&!s.s.enemies.some(e=>e.hp>0&&dist(e,q)<1.5)){p=q;break;}}}const artillery=!tier&&!!site.fortified&&i===g.limit-1,e=s.spawnEnemy(p.x,p.y,role?(role==='emplacement'?'machine':site.type):artillery?'machine':site.type,site.id,false,i===0&&!!site.boss);
   if(tier){e.role=e.boss?undefined:role;e.hp=e.maxHp=Math.round((e.boss?e.maxHp:role==='emplacement'?170:role==='heavy'?155:90)*(1+tier*.35)*dangerAt(site.x,site.y,s.s.custom.hp).health);e.damageScale=(e.damageScale||1)*(1+tier*.22);e.moveScale=role==='heavy'?.8:role==='scout'?1.3:1;}
   else if(artillery)e.role='artillery';this.assign(e,site,points);
  }
  site.spawned=true;g.emptySince=undefined;return true;
 }
 activate(site:Site){if(site.spawned||site.looted||site.hp<=0||!isCamp(site))return;
  const s=this.sim;if(!this.spawn(site))return;
  if(site.fortified)for(const [dx,dy]of (encounterTier(site)>=2?[[-6,-4],[-3,-6],[3,-6],[6,-4],[-6,4],[-3,6],[3,6],[6,4]]:[[-4,1],[4,1]])){const p={x:site.x+dx,y:site.y+dy};if(s.walkable(Math.floor(p.x),Math.floor(p.y),true)&&!s.s.enemies.some(e=>e.hp>0&&dist(e,p)<1.5))s.s.sites.push({id:s.s.nextId++,type:'barricade',...p,hp:220,looted:false,spawned:true,inv:{scrap:5}});}
 }
 update(dt:number){const s=this.sim,alive=s.s.enemies.filter(e=>e.hp>0);
  for(const site of s.s.sites){if(!isCamp(site)||!site.spawned||site.looted||site.hp<=0)continue;const g=this.state(site);
   if(s.s.time-g.lastHit>=CAMP_HEAL_DELAY)site.hp=Math.min(g.maxHp,site.hp+g.maxHp*CAMP_HEAL_RATE*Math.min(dt,Math.max(0,s.s.time-g.lastHit-CAMP_HEAL_DELAY)));
   // A surviving guard counts even if it was lured away. Unrelated nearby hostiles also block recovery.
   if(alive.some(e=>e.home===site.id||dist(e,site)<12)){g.emptySince=undefined;continue;}
   if(g.emptySince===undefined)g.emptySince=s.s.time;
   if(s.s.time-g.emptySince<CAMP_RESPAWN)continue;
   // Do not materialize a fresh wave on top of the player, their vehicles or an occupied base.
   if(dist(s.s.player,site)<18||s.s.buildings.some(b=>b.hp>0&&dist(b,site)<18)||s.s.units.some(u=>u.hp>0&&dist(u,site)<12)||s.frontier.data.convoys.some(c=>!c.lost&&dist(c,site)<12)||s.freight.data.trucks.some(t=>t.hp>0&&dist(t,site)<12)||s.bastion.data.drones.some(d=>d.hp>0&&dist(d,site)<12))continue;
   if(this.spawn(site))alive.push(...s.s.enemies.filter(e=>e.hp>0&&e.home===site.id));
  }
 }
 patrol(e:Enemy,home:Site,dt:number){if(!e.patrol?.length)this.assign(e,home);if(!e.patrol?.length)return;
  const index=(e.patrolIndex||0)%e.patrol.length;
  const goal=e.patrol[index];
  // Abandon a previous combat path as soon as pursuit ends or the home leash applies.
  if(e.path.length&&dist(e.path[e.path.length-1],goal)>1.5){e.path=[];e.pathTimer=0;}
  const arrived=this.sim.navigate(e,goal,dt,1.5*(e.moveScale||1),true);
  const leash=encounterLeash(home,this.sim.s.time),outside=dist(e,home)<=leash&&e.path.some(p=>dist(p,home)>leash);
  if(arrived||outside||!e.path.length&&e.pathTimer>0){e.patrolIndex=(index+1)%e.patrol.length;e.path=[];}
 }
}
