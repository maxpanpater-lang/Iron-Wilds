import type {Building,Simulation} from './sim';
export const MINER_IDLE_SECONDS=25;
/** Transient guidance; a deliberate production stop is not an idle-work warning. */
export class MinerGuidance {
 since=new Map<number,number>();
 constructor(public sim:Simulation){}
 update(){const s=this.sim,live=new Set<number>();for(const b of s.s.buildings){if(b.type!=='miner'||b.hp<=0)continue;live.add(b.id);const fleet=s.s.units.filter(u=>u.home===b.id&&u.hp>0);
 const idle=b.on&&b.power&&['idle','noDeposit','noRoute'].includes(b.status)&&fleet.length>0&&fleet.every(u=>!u.task&&s.total(u.cargo)===0)&&!s.s.enemies.some(e=>e.hp>0&&Math.hypot(e.x-b.zone.x,e.y-b.zone.y)<9);
 if(!idle)this.since.delete(b.id);else if(!this.since.has(b.id))this.since.set(b.id,s.s.time);}
 for(const id of this.since.keys())if(!live.has(id))this.since.delete(id);}
 warning(b:Building){const start=this.since.get(b.id);return start!==undefined&&this.sim.s.time-start>=MINER_IDLE_SECONDS;}
}
export const WORK_AREA_HELP:[string,string]=[
 'Select Set work / patrol area, then click an explored deposit. Miners search about 9 tiles around that point, within the tower’s total range. Automatic collects any unlocked surface material. Keep routes clear and extend logistics to collect the cargo. Mountains stay intact unless Excavate mountains is enabled.',
 'Wähle Arbeits- / Patrouillengebiet setzen und klicke auf ein erkundetes Vorkommen. Miner suchen etwa 9 Felder um diesen Punkt, innerhalb der gesamten Turmreichweite. Automatisch sammelt alle freigeschalteten Oberflächenrohstoffe. Halte Wege frei und erweitere die Logistik zur Frachtabholung. Berge bleiben ohne Berge abbauen erhalten.'
];
