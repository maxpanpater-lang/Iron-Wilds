import {influence} from './sectors'
import type {Simulation,Pos,Stock,Building} from './sim';
import {BUILDINGS,ITEMS} from './data';
import {dist,hash,tileKey} from './world';
import {isCombatTower} from './tower-data';
import {NODE_ORDER,NODES,PROTOCOLS,REBOOT_COST,type NodeKind,type Faction} from './reclamation-data';
import type {RaidPlan} from './fortress';
import {raidProfile} from './raid-director';
export interface WorldNode extends Pos {id:number;kind:NodeKind;charted:boolean;discovered:boolean;activated:boolean;guards:number[];captured:boolean;building?:number;anchor?:number;progress:number;online:boolean;everOnline:boolean;}
export interface ReclamationState {version:2;nodes:WorldNode[];pressure:Record<Faction,number>;logs:NodeKind[];finished:boolean;finalWave?:number;finalHold:number;legacyVictory:boolean;}
export class Reclamation {
 data:ReclamationState;clock=0;relayIds=new Set<number>();
 constructor(public sim:Simulation){const existing=sim.s.reclamation;this.data=sim.s.reclamation??={version:2,nodes:[],pressure:{machine:0,bandit:0,animal:0},logs:[],finished:false,finalHold:0,legacyVictory:!!sim.s.won};if(!existing){for(let i=0;i<4;i++)this.place(NODE_ORDER[i],i);}}
 place(kind:NodeKind,i:number){const s=this.sim,angle=hash(i,0,s.world.seed+20201)*.8+i*1.83,radius=[70,135,205,285][i],origin={x:Math.cos(angle)*radius,y:Math.sin(angle)*radius},occupied=[...s.s.buildings,...s.s.sites,...s.expeditions.data.sites,...s.frontier.data.settlements,...s.frontier.data.landmarks,...this.data.nodes];let at:Pos|undefined;
 for(let n=0;n<768&&!at;n++){const a=n%24*Math.PI/12,r=Math.floor(n/24)*5,x=Math.floor(origin.x+Math.cos(a)*r)+.5,y=Math.floor(origin.y+Math.sin(a)*r)+.5,p={x,y};if(Math.hypot(x,y)<45||occupied.some(t=>dist(t,p)<22))continue;if(![-6,0,6].every(dx=>[-6,0,6].every(dy=>s.world.biome(x+dx,y+dy)!=='water')))continue;let good=true;for(let yy=-2;yy<=2;yy++)for(let xx=-2;xx<=6;xx++)if(s.world.biome(x+xx,y+yy)==='water')good=false;
  // A natural, three-tile-wide approach reaches beyond the raid spawn ring.
  // Facilities must not become sealed islands behind mountains or water.
  if(good){let access=false;for(let direction=0;direction<16&&!access;direction++){const angle=direction<4?direction*Math.PI/2:(direction-4)*Math.PI/6+Math.PI/12,dx=Math.cos(angle),dy=Math.sin(angle);let clear=true;for(let step=4;step<=44&&clear;step++)for(const side of [-1,0,1]){const xx=Math.floor(x+dx*step-dy*side),yy=Math.floor(y+dy*step+dx*side);if(s.world.biome(xx,yy)==='water'||s.world.mountain(xx,yy)||occupied.some(t=>dist(t,{x:xx,y:yy})<5)){clear=false;break;}}if(clear)access=true;}if(access)at=p;}
 }
 if(!at)throw Error('Unable to place a Meridian node on land');
 const node:WorldNode={...at,id:s.s.nextId++,kind,charted:i===0,discovered:false,activated:false,guards:[],captured:false,progress:0,online:false,everOnline:false};this.data.nodes.push(node);
 // Only the abandoned facility parcel is excavated, once; no terrain chunks are generated.
 for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=6;dx++){const key=tileKey(at.x+dx,at.y+dy);if(s.world.mountain(at.x+dx,at.y+dy))s.expansion.data.rockDamage[key]=120;const tile=s.world.tile(at.x+dx,at.y+dy);if(tile.node)s.s.depleted[key]=tile.amount;}
 }
 unlocked(kind:NodeKind){return !!this.data.nodes.find(n=>n.kind===kind)?.everOnline;}
 notice(reason:string,amount:number){const p=this.data.pressure;const add=(f:Faction,v:number)=>p[f]=Math.min(100,p[f]+Math.max(0,v));if(reason==='extraction'){add('machine',amount*.7);add('bandit',amount*.5);}else if(reason==='research'){add('machine',amount);}else if(reason==='provocation'){add('machine',amount*.8);add('bandit',amount*.4);}else if(reason==='expansion'){add('bandit',amount*.7);}else if(reason==='exploration')add('animal',amount*.6);}
 faction():Faction {return (Object.entries(influence(this.sim,this.data.pressure)) as [Faction,number][]).sort((a,b)=>b[1]-a[1])[0][0];}
 guards(n:WorldNode){const ids=new Set(n.guards);return this.sim.s.enemies.filter(e=>e.hp>0&&ids.has(e.id));}
 safe(n:WorldNode){return n.activated&&!this.guards(n).length&&!this.sim.s.enemies.some(e=>e.hp>0&&dist(e,n)<14);}
 activate(n:WorldNode){if(n.activated)return;const s=this.sim,def=NODES[n.kind],spots:Pos[]=[];for(let j=0;j<192;j++){const a=j*Math.PI/12,r=4+Math.floor(j/24),p={x:Math.floor(n.x+Math.cos(a)*r)+.5,y:Math.floor(n.y+Math.sin(a)*r)+.5};if(s.walkable(Math.floor(p.x),Math.floor(p.y),true)&&!spots.some(t=>dist(t,p)<.8))spots.push(p);}if(!spots.length)return;n.activated=true;
 def.roles.forEach((role,i)=>{const p=spots[i%spots.length],type=def.faction,e=s.spawnEnemy(p.x,p.y,type,undefined,false);e.role=type==='animal'?undefined:role==='emplacement'&&type!=='machine'?'sniper':role;e.hp=e.maxHp=Math.round(e.maxHp*(1+NODE_ORDER.indexOf(n.kind)*.2)*(role==='heavy'?1.4:1));e.patrol=[{...p},{...spots[(i+4)%spots.length]},{...spots[(i+9)%spots.length]}];e.pathTimer=0;n.guards.push(e.id);});
 }
 status(n:WorldNode){const s=this.sim,b=s.s.buildings.find(b=>b.id===n.building&&b.hp>0);if(!n.discovered)return 'signal';if(!n.captured)return !n.activated||!this.safe(n)?'hostiles':'repair';if(!b)return 'destroyed';if(!b.on||!b.power)return 'power';if(b.hp<BUILDINGS[b.type].hp*b.level*.5)return 'damage';if(!s.s.buildings.some(t=>t.hp>0&&t.type==='logistics'&&t.on&&t.power&&dist(t,n)<18))return 'logistics';if(!s.s.buildings.some(t=>t.hp>0&&isCombatTower(t.type)&&s.fortress.ready(t)&&dist(t,n)<20))return 'defense';if(!this.safe(n))return 'hostiles';return n.online?'online':'sync';}
 restore(id:number){const s=this.sim,n=this.data.nodes.find(t=>t.id===id);if(!n||!n.discovered||dist(n,s.s.player)>7||!s.frontier.homeOperational()||!this.safe(n))return false;if(n.building&&s.s.buildings.some(b=>b.id===n.building&&b.hp>0))return false;const def=NODES[n.kind];if(s.s.buildings.some(b=>b.hp>0&&dist(b,n)<2.5)||!s.spend(def.cost,n))return false;
 const b=s.create(def.type,n.x,n.y);b.level=2;b.hp=BUILDINGS[b.type].hp*2;b.on=true;if(b.type==='generator')b.inv.coal=8;
 n.building=b.id;n.captured=true;n.progress=0;n.online=false;
 let anchor=s.s.buildings.find(b=>b.hp>0&&['warehouse','hq'].includes(b.type)&&dist(b,n)<12);if(!anchor){anchor=s.create('warehouse',n.x+4,n.y);anchor.inv={};}n.anchor=anchor.id;
 s.rebuildNetworks();s.emit('nodeCaptured');return true;
 }
 install(b:Building,id:string){const s=this.sim,p=PROTOCOLS[id];if(!p||!s.s.buildings.includes(b)||b.hp<=0||!isCombatTower(b.type)||b.protocol===id||!this.unlocked(p.node)||dist(b,s.s.player)>24||!s.spend(p.cost,b))return false;b.protocol=id;b.timer=0;s.dirty=true;s.rebuildNetworks();return true;}
 shapeRaid(plan:RaidPlan){const s=this.sim,f=this.faction();plan.faction=f;const count=plan.groups.reduce((n,g)=>n+g.count,0);if(plan.groups.some(g=>g.boss)){plan.faction='machine';return;}if(f==='bandit'||f==='animal'){
  const tier=raidProfile(s).tier,groups: RaidPlan['groups']=[];let left=count;
  const add=(role:string|undefined,n:number)=>{n=Math.min(left,Math.max(0,n));if(n){groups.push({type:f,role,count:n});left-=n;}};
  if(f==='bandit'){
   if(tier>=2){add('heavy',Math.floor(count*.18));add('repairer',Math.floor(count*.10));}
   if(count>=3)add('sniper',Math.max(1,Math.floor(count*.17)));
   if(count>=2)add('breacher',Math.max(1,Math.floor(count*(tier>=1?.25:.18))));
   if(tier>=3)add('artillery',Math.floor(count*.10));
   add('scout',left);
  }else{
   if(tier>=1)add('heavy',Math.floor(count*.22));
   if(count>=6)add('swarm',Math.floor(count*.35));
   add(undefined,left);
  }
  plan.groups=groups;
 }
 const occupied=this.data.nodes.filter(n=>n.captured&&s.s.buildings.some(b=>b.id===n.building&&b.hp>0));if(f==='bandit'&&occupied.length&&['provocation','expansion'].includes(plan.reason||'')){const n=occupied[occupied.length-1];plan.target={x:n.x,y:n.y};}
 }
 canReboot(){const s=this.sim,n=this.data.nodes.find(n=>n.kind==='meridian');return !!n&&this.data.finalWave===undefined&&!this.data.finished&&this.data.nodes.filter(t=>t.kind!=='meridian').every(t=>t.online&&this.status(t)==='online')&&n.online&&this.status(n)==='online'&&dist(s.s.player,n)<8&&s.has('precision')&&!s.fortress.data.plan&&!s.s.enemies.some(e=>e.raid&&e.hp>0)&&s.afford(REBOOT_COST,n);}
 reboot(){if(!this.canReboot())return false;const s=this.sim,n=this.data.nodes.find(n=>n.kind==='meridian')!;if(!s.spend(REBOOT_COST,n))return false;const wave=s.fortress.data.wave+1,delay=180+Math.floor(hash(n.id,wave,s.world.seed+22001)*241),plan:RaidPlan={wave,at:s.s.time+delay,angle:hash(n.id,wave,s.world.seed)*Math.PI*2,target:{x:n.x,y:n.y},faction:'machine',reason:'provocation',strength:1.15,groups:[{type:'machine',count:1,boss:true,bossKind:'harvester',health:Math.round((3500+Math.min(40,raidProfile(s).defenses)*300)*s.s.custom.hp)},{type:'machine',role:'heavy',count:3},{type:'machine',role:'repairer',count:2},{type:'machine',role:'breacher',count:3},{type:'machine',role:'artillery',count:1}]};
 s.fortress.data.plan=plan;s.s.nextRaid=plan.at;s.s.warning=true;s.s.raidTarget={...plan.target};this.data.finalWave=wave;this.data.finalHold=0;s.emit('raidWarning');return true;
 }
 update(dt:number){this.clock+=dt;if(this.clock<1)return;const elapsed=this.clock;this.clock=0;const s=this.sim;this.relayIds.clear();const relays=s.s.buildings.filter(b=>b.hp>0&&b.type==='commandrelay'&&b.on&&b.power);for(const b of s.s.buildings)if(b.hp>0&&isCombatTower(b.type)&&relays.some(r=>dist(b,r)<=12))this.relayIds.add(b.id);
 for(const b of s.s.buildings)if(b.hp>0&&b.on&&b.power&&['commandrelay','interdictor'].includes(b.type)){b.status='working';if(b.type==='interdictor')for(const e of s.s.enemies)if(e.hp>0&&dist(e,b)<12){if(e.type==='machine')e.cool=Math.min(2,e.cool+(e.boss?.08:.35));if((e.slowUntil||0)<=s.s.time||!e.slowFactor||e.slowFactor>.8){e.slowUntil=s.s.time+1.1;e.slowFactor=e.boss?.95:.8;}}}
 for(const f of ['machine','bandit','animal'] as const)this.data.pressure[f]=Math.max(0,this.data.pressure[f]-elapsed*.015);
 for(const n of this.data.nodes){if(!n.discovered&&s.explored.has(Math.floor(n.x/8)+','+Math.floor(n.y/8))){n.discovered=true;n.charted=true;s.emit('nodeFound');}if(!n.activated&&(dist(n,s.s.player)<30||s.s.buildings.some(b=>b.hp>0&&dist(b,n)<28)))this.activate(n);
  const status=this.status(n);if(status==='sync'||status==='online'){n.progress=Math.min(30,n.progress+elapsed);n.online=n.progress>=30;}else{n.online=false;n.progress=0;}
  if(n.online&&!n.everOnline){n.everOnline=true;this.data.logs.push(n.kind);const anchor=s.s.buildings.find(b=>b.id===n.anchor&&b.hp>0),reward=NODES[n.kind].reward;if(anchor){for(const[k,v]of Object.entries(reward))anchor.inv[k]=(anchor.inv[k]||0)+v;}else s.drop(n,reward);const index=NODE_ORDER.indexOf(n.kind);if(index<3)this.data.nodes[index+1].charted=true;this.notice('provocation',16);s.fortress.director.notice('provocation',10);s.emit('nodeOnline');if(!s.s.restored!.some(p=>dist(p,n)<16))s.s.restored!.push({x:n.x,y:n.y,biome:s.world.biome(n.x,n.y),time:s.s.time});}
 }
 if(this.data.finalWave!==undefined&&!this.data.finished&&s.fortress.data.defeated>=this.data.finalWave){if(this.data.nodes.every(n=>n.online))this.data.finalHold+=elapsed;else this.data.finalHold=0;if(this.data.finalHold>=45){this.data.finished=true;s.s.won=true;s.emit('v2Complete');s.emit('victory');}}
 }
}
export function validReclamation(d:ReclamationState){return !!d&&d.version===2&&typeof d.finished==='boolean'&&typeof d.legacyVictory==='boolean'&&Number.isFinite(d.finalHold)&&d.finalHold>=0&&d.finalHold<=46&&(d.finalWave===undefined||Number.isInteger(d.finalWave)&&d.finalWave>0)&&!!d.pressure&&['machine','bandit','animal'].every(k=>Number.isFinite(d.pressure[k as Faction])&&d.pressure[k as Faction]>=0&&d.pressure[k as Faction]<=100)&&Array.isArray(d.logs)&&d.logs.length<=4&&new Set(d.logs).size===d.logs.length&&d.logs.every(k=>NODE_ORDER.includes(k))&&Array.isArray(d.nodes)&&d.nodes.length===4&&d.nodes.every(n=>!!n&&typeof n==='object')&&new Set(d.nodes.map(n=>n.kind)).size===4&&new Set(d.nodes.map(n=>n.id)).size===4&&d.nodes.every(n=>!!n&&NODE_ORDER.includes(n.kind)&&Number.isInteger(n.id)&&n.id>0&&[n.x,n.y,n.progress].every(Number.isFinite)&&n.progress>=0&&n.progress<=30&&['charted','discovered','activated','captured','online','everOnline'].every(k=>typeof n[k as keyof WorldNode]==='boolean')&&Array.isArray(n.guards)&&n.guards.length<=10&&new Set(n.guards).size===n.guards.length&&n.guards.every(id=>Number.isInteger(id)&&id>0)&&[n.building,n.anchor].every(id=>id===undefined||Number.isInteger(id)&&id>0)&&(!n.online||n.captured&&n.activated&&n.progress===30)&&(!n.captured||n.activated&&n.building!==undefined));}
