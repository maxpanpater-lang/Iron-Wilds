import type {Simulation,Enemy,Building,Stock} from './sim';
import type {Names} from './data';
import {isCombatTower} from './tower-data';
import {specRank,heavyTarget} from './specializations';
export const BOSS_ORDER=['bastion','tempest','harvester','warden','echo','sovereign'] as const;
export type BossKind=typeof BOSS_ORDER[number];
export const BOSSES:Record<BossKind,{n:Names;hint:Names;color:string;armor:number;expose:number;relic:string}>={
 warden:{n:['Warden','Wächterkern'],hint:['Heavy armor. The core stays open for 9 seconds after a strike.','Schwere Panzerung. Der Kern bleibt nach einem Schlag 9 Sekunden offen.'],armor:.34,color:'#ffd57a',expose:9,relic:'siegeCore'},
 echo:{n:['Echo','Echo'],hint:['Accelerates below half health. Focus fire after each strike.','Beschleunigt unter halber Gesundheit. Nach jedem Schlag Feuer bündeln.'],armor:.85,color:'#66ffeb',expose:5,relic:'stormCore'},
 sovereign:{n:['Sovereign','Souverän'],hint:['Nearby escorts shield its closed core. Destroy escorts within 12 tiles first.','Eskorten schützen den geschlossenen Kern. Zuerst Begleiter im Umkreis von 12 Feldern zerstören.'],armor:.7,color:'#ff80bc',expose:6,relic:'hunterCore'},
 bastion:{n:['Bastion siege engine','Bastion-Belagerungsmaschine'],hint:['Armored hull: 45% damage reduction. After bombardment its reactor opens for 6 seconds: +65% damage.','Panzerhülle: 45% Schadensreduktion. Nach Bombardements öffnet der Reaktor 6 Sekunden: +65% Schaden.'],color:'#e9ad78',armor:.55,expose:6,relic:'siegeCore'},
 tempest:{n:['Tempest disruptor','Tempest-Störer'],hint:['While charging, disrupts powered buildings within 12 tiles. After its strike the coil opens for 4 seconds: +65% damage.','Stört beim Aufladen Stromverbraucher im Umkreis von 12 Feldern. Nach dem Schlag öffnet die Spule 4 Sekunden: +65% Schaden.'],color:'#a3c5f3',armor:.8,expose:4,relic:'stormCore'},
 harvester:{n:['Harvester prime','Ernter-Primus'],hint:['Regenerates while its core is closed. After attacking the core opens for 7 seconds: +65% damage. Eliminate repair escorts.','Regeneriert bei geschlossenem Kern. Nach Angriffen öffnet der Kern 7 Sekunden: +65% Schaden. Reparatureskorten ausschalten.'],color:'#a9d29e',armor:.75,expose:7,relic:'hunterCore'}
};
export interface BossHistory {defeated:Record<string,number>;}
export const RELICS:Record<string,{n:Names;desc:Names;item:string;color:string;cost:Stock}>={
 siege:{n:['Siege reactor','Belagerungsreaktor'],desc:['+25% damage and +12% range; +8 kW.','+25% Schaden und +12% Reichweite; +8 kW.'],item:'siegeCore',color:'#e9ad78',cost:{siegeCore:1,alloy:20,chips:8}},
 storm:{n:['Overdrive coil','Übertaktungsspule'],desc:['25% faster firing; +8 kW.','25% höhere Feuerrate; +8 kW.'],item:'stormCore',color:'#a3c5f3',cost:{stormCore:1,battery:12,chips:8}},
 hunter:{n:['Predator targeting core','Raubtier-Zielkern'],desc:['+50% damage against heavy units, elites and bosses; +8 kW.','+50% Schaden gegen schwere Einheiten, Eliten und Bosse; +8 kW.'],item:'hunterCore',color:'#a9d29e',cost:{hunterCore:1,tungsten:12,chips:8}}
};
export const bossProfile=(e:Enemy)=>e.boss&&e.bossKind?BOSSES[e.bossKind]:undefined;
export const bossOpen=(e:Enemy,time:number)=>(e.exposedUntil||0)>time;
export function bossDamage(e:Enemy,time:number){const p=bossProfile(e);return p?bossOpen(e,time)?1.65:p.armor:1;}
export function relicDamage(b:Building,e:Enemy){return b.relic==='siege'?1.25:b.relic==='hunter'&&heavyTarget(e)?1.5:1;}
export class Bosses {
 data:BossHistory;
 constructor(public sim:Simulation){this.data=sim.s.bosses??={defeated:{}};}
 install(b:Building,id:string){const s=this.sim;if(!s.s.buildings.includes(b)||!isCombatTower(b.type)||!RELICS[id]||b.relic===id||specRank(b)<2||!s.has('precision')||!s.spend(RELICS[id].cost,b))return false;b.relic=id;b.timer=0;s.emit('relicInstalled');return true;}
 update(e:Enemy,dt:number){const p=bossProfile(e);if(!p)return;const s=this.sim;if(e.hp/e.maxHp<.5&&!e.enraged){e.enraged=true;s.emit('bossEnraged');s.burst(e,'pulse',p.color,3);}
 if(e.bossKind==='echo'&&e.enraged)e.moveScale=1.9;
 if(e.bossKind==='harvester'&&!bossOpen(e,s.s.time))e.hp=Math.min(e.maxHp,e.hp+e.maxHp*.002*dt);
 }
 strike(e:Enemy){const p=bossProfile(e);if(!p)return;e.exposedUntil=this.sim.s.time+p.expose;e.abilityCooldown=(e.abilityCooldown||10)*(e.enraged?.72:1);this.sim.burst(e,'pulse',p.color,3);}
 defeated(e:Enemy){const p=bossProfile(e);if(!p||!e.bossKind)return;this.data.defeated[e.bossKind]=(this.data.defeated[e.bossKind]||0)+1;this.sim.emit('bossMilestone',p.relic);}
}
export const validBossHistory=(d:BossHistory)=>!!d&&!!d.defeated&&typeof d.defeated==='object'&&!Array.isArray(d.defeated)&&Object.entries(d.defeated).every(([k,n])=>BOSS_ORDER.includes(k as BossKind)&&Number.isInteger(n)&&n>=0);
