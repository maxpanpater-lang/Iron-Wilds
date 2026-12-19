import type {Simulation,Building,Enemy} from './sim';
import {protocol} from './reclamation-data';
import {mountFor} from './tower-data';
import {specFor,specRank} from './specializations';
export function towerMetrics(s:Simulation,b:Building){const m=mountFor(b),sp=specFor(b),interval=m.interval*(b.kit===2?.8:1)*(b.relic==='storm'?.8:1)*(sp?.interval||1)/(1+(b.level-1)*.35)/(b.module==='throughput'?1.3:1)*(protocol(b)?.interval||1)*(s.reclamation?.relayIds.has(b.id)?.93:1),base=m.damage*(s.s.trial?.step===3?1.1:1)*(b.kit===3?1.3:1)*b.level*(s.has('armor')?1.4:1)*(sp?.damage||1)*(protocol(b)?.damage||1),damage=base*(specRank(b)===2?1.25:1)*(b.relic==='siege'?1.25:1);return {interval,base,damage,dps:damage/interval,perMinute:m.ammo?60/interval:0,bufferSeconds:m.ammo?(b.inv[m.ammo]||0)*interval:undefined};}
export function approachSpeed(s:Simulation,e:Enemy){return (e.type==='animal'?2.4:e.role==='artillery'?1.3:1.7)*(e.moveScale||1)*((e.slowUntil||0)>s.s.time?(e.slowFactor||.5):1);}
