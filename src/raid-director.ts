import {reduction} from './sectors'
import type {Fortress,RaidPlan} from './fortress';
import type {Simulation} from './sim';
import {isCombatTower,mountFor} from './tower-data';
import {hash} from './world';
export type RaidReason='activity'|'expansion'|'research'|'exploration'|'provocation'|'extraction';
export interface RaidDirectorState {
 rareYield?:number;lastExtractionNotice?:number;extractionItem?:string;
 version:1;attention:number;nextCheck:number;quietUntil:number;serial:number;
 lastResearch:number;lastBuildings:number;lastExplored:number;lastCamps:number;
 reason:RaidReason;provoked:boolean;lastNotice:number;
}
export function raidProfile(s:Simulation){
 const buildings=s.s.buildings.filter(b=>b.hp>0&&!['wall','gate','heavygate','pole','pylon','bridge','spikes','landmine'].includes(b.type));
 const expansion=Math.max(0,buildings.length-5),research=Math.min(3,s.s.tech.length*.18);
 const defenses=buildings.reduce((n,b)=>n+(isCombatTower(b.type)?Math.sqrt(b.level)*( ['rail','tesla','mortar'].includes(mountFor(b).kind)?1.5:1):['deploy','carrier','depot'].includes(b.type)?1.5*Math.sqrt(b.level):0),0);
 const signature=expansion*.45+research+defenses*1.2;
 const count=Math.min(60,Math.max(2,Math.round((2+defenses*1.45+Math.min(5,expansion*.16)+research*.55)*(.85+s.s.custom.hp*.15))));
 const tier=Math.min(4,Math.floor(defenses/4)+Number(expansion>=20&&s.has('electronics')));
 const strength=1+Math.min(.65,defenses*.015+expansion*.003+research*.02);
 const bossEligible=defenses>=10&&buildings.length>=16&&s.has('precision');
 return{expansion,research,defenses,signature,count,tier,strength,bossEligible,buildings:buildings.length};
}
const campCount=(s:Simulation)=>s.s.sites.filter(p=>['machine','animal','bandit'].includes(p.type)&&p.spawned).length;
export class RaidDirector {
 state:RaidDirectorState;fresh:boolean;
 constructor(public fortress:Fortress){const s=fortress.sim,old=fortress.data.director;
  this.fresh=!old;this.state=old??{version:1,attention:0,nextCheck:s.s.time+30,quietUntil:s.s.time+180*s.s.custom.attack,serial:0,lastResearch:s.s.tech.length,lastBuildings:raidProfile(s).buildings,lastExplored:s.explored.size,lastCamps:campCount(s),reason:'activity',provoked:false,lastNotice:0};
  fortress.data.director=this.state;
  // Replace old mandatory time/wave schedules once. Live enemies and campaign progress survive.
  if(!old){fortress.data.plan=undefined;s.s.nextRaid=0;s.s.warning=false;s.s.raidTarget=undefined;}
  else if(fortress.data.plan){s.s.nextRaid=fortress.data.plan.at;s.s.warning=true;s.s.raidTarget={...fortress.data.plan.target};}
  else {s.s.nextRaid=0;s.s.warning=false;}
 }
 syncBaseline(){const s=this.fortress.sim,d=this.state;d.lastResearch=s.s.tech.length;d.lastBuildings=raidProfile(s).buildings;d.lastExplored=s.explored.size;d.lastCamps=campCount(s);}
 notice(reason:RaidReason,amount:number){const d=this.state,s=this.fortress.sim;if(reason==='provocation'){d.provoked=true;if(s.s.time<d.lastNotice)return;d.lastNotice=s.s.time+30;}d.attention=Math.min(50,d.attention+amount);d.reason=reason;s.reclamation?.notice(reason,amount);}
 observe(){const d=this.state,s=this.fortress.sim,p=raidProfile(s),research=s.s.tech.length,explored=s.explored.size,camps=campCount(s);
  if(p.buildings>d.lastBuildings)this.notice('expansion',Math.min(12,(p.buildings-d.lastBuildings)*2));
  if(research>d.lastResearch)this.notice('research',Math.min(18,(research-d.lastResearch)*6));
  if(explored>d.lastExplored)this.notice('exploration',Math.min(12,(explored-d.lastExplored)*.3));
  if(camps>d.lastCamps)this.notice('exploration',Math.min(12,(camps-d.lastCamps)*4));
  d.lastBuildings=p.buildings;d.lastResearch=research;d.lastExplored=explored;d.lastCamps=camps;
 }
 chance(){const s=this.fortress.sim,d=this.state,p=raidProfile(s);if(s.s.difficulty==='relaxed'&&!d.provoked)return 0;if(!p.expansion&&!s.s.tech.length&&!d.attention&&!d.provoked)return 0;
  return (1-reduction(s)/100)*Math.min(.22,(.012+Math.min(35,p.signature)*.0015+d.attention*.003)/Math.max(.4,s.s.custom.attack));
 }
 lock():RaidPlan|undefined{const s=this.fortress.sim,d=this.state;if(this.fortress.data.plan||s.s.enemies.some(e=>e.raid&&e.hp>0)||s.s.time<d.quietUntil)return;
  const delay=180+Math.floor(hash(d.serial,2,s.world.seed+4621)*241),plan=this.fortress.makePlan(s.s.time+delay);plan.reason=d.attention>.5?d.reason:'activity';s.reclamation?.shapeRaid(plan);
  this.fortress.data.plan=plan;s.s.nextRaid=plan.at;s.s.warning=true;s.s.raidTarget={...plan.target};d.attention=0;s.emit('raidWarning');return plan;
 }
 update(){const s=this.fortress.sim,d=this.state;this.observe();if(s.s.time<d.nextCheck)return;d.nextCheck=s.s.time+30;d.serial++;
  const active=s.s.enemies.some(e=>e.raid&&e.hp>0),chance=this.chance();
  if(!active&&!this.fortress.data.plan&&s.s.time>=d.quietUntil&&hash(d.serial,1,s.world.seed+4621)<chance)this.lock();
  d.attention=Math.max(0,d.attention*.88-.15);
 }
 cleared(){const s=this.fortress.sim,d=this.state;d.quietUntil=s.s.time+(480+hash(d.serial,this.fortress.data.wave,s.world.seed+4622)*360)*s.s.custom.attack;d.attention=0;d.nextCheck=s.s.time+30;s.s.nextRaid=0;s.s.warning=false;}
}
export const RAID_REASONS:Record<RaidReason,[string,string]>={activity:['Base activity','Basisaktivität'],expansion:['Base expansion','Basisausbau'],research:['Research signal','Forschungssignal'],exploration:['Frontier exploration','Erkundung im Grenzland'],provocation:['Hostile contact','Feindkontakt'],extraction:['Rare-resource extraction','Abbau seltener Rohstoffe']};
export function validRaidDirector(d:RaidDirectorState){return !!d&&(d.rareYield===undefined||Number.isFinite(d.rareYield)&&d.rareYield>=0)&&(d.lastExtractionNotice===undefined||Number.isFinite(d.lastExtractionNotice)&&d.lastExtractionNotice>=0)&&(d.extractionItem===undefined||typeof d.extractionItem==='string')&&d.version===1&&typeof d.provoked==='boolean'&&Object.hasOwn(RAID_REASONS,d.reason)&&[d.attention,d.nextCheck,d.quietUntil,d.serial,d.lastResearch,d.lastBuildings,d.lastExplored,d.lastCamps,d.lastNotice].every(n=>Number.isFinite(n)&&n>=0)&&d.attention<=50&&Number.isInteger(d.serial);}
