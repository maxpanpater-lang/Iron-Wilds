import {ITEMS} from './data';
import {hudStock} from './resource-hud';
import type {Simulation,Stock,Building} from './sim';
import {dist} from './world';
export type ProductionLimits=Record<string,number|null>;
export const DEFAULT_LIMITS:ProductionLimits={ammo:300,planks:100,steel:80,concrete:120,glass:80,silicon:60,circuits:80,battery:40,chips:40};
export const DEFAULT_RESERVES:Stock={iron:30,copper:15,steel:12};
export function validLimits(raw:unknown):raw is ProductionLimits{return !!raw&&typeof raw==='object'&&!Array.isArray(raw)&&Object.entries(raw).every(([k,v])=>!!ITEMS[k]&&(v===null||Number.isInteger(v)&&v>=0&&v<=1000000));}
/** A phase-local physical-stock ledger prevents parallel producers from overshooting. */
export class ProductionBudget {
 stock?:Stock;held=new Set<number>();local=new Map<string,Stock>();
 constructor(public sim:Simulation){}
 reset(){this.stock=undefined;this.local.clear();}
 reserve(item:string){return this.sim.s.productionReserves?.[item]||0;}
 setReserve(item:string,value:number){if(!Object.hasOwn(ITEMS,item)||!Number.isInteger(value)||value<0||value>1000000)return false;this.sim.s.productionReserves??={};this.sim.s.productionReserves[item]=value;this.reset();return true;}
 localKey(b:Building){return b.group>0?'g:'+b.group:'b:'+b.id;}
 localStock(b:Building){const key=this.localKey(b),old=this.local.get(key);if(old)return old;const s=this.sim,bs=s.s.buildings.filter(t=>t.hp>0&&(b.group>0?t.group===b.group:t.id===b.id)),stock:Stock={};for(const t of bs)for(const[k,q]of Object.entries(t.inv))stock[k]=(stock[k]||0)+q;if(bs.some(t=>dist(t,s.s.player)<12))for(const[k,q]of Object.entries(s.s.player.inv))stock[k]=(stock[k]||0)+q;this.local.set(key,stock);return stock;}
 reserveBlock(b:Building,input:Stock,output:Stock){if(!Object.keys(input).some(k=>this.reserve(k)>0))return;const local=this.localStock(b);if(output.ammo&&(local.ammo||0)<60)return;return Object.keys(input).find(k=>this.reserve(k)>0&&(local[k]||0)-input[k]+(output[k]||0)<this.reserve(k));}
 limit(item:string){return this.sim.s.productionLimits?.[item]??Infinity;}
 room(item:string){const limit=this.limit(item);if(!Number.isFinite(limit))return Infinity;this.stock??=hudStock(this.sim);return Math.max(0,limit-(this.stock[item]||0));}
 canMake(output:Stock,input:Stock={}){return Object.entries(output).every(([k,q])=>this.room(k)+(input[k]||0)>=q);}
 commit(output:Stock,input:Stock={},building?:Building){const ledgers=[this.stock,building?this.local.get(this.localKey(building)):undefined];for(const stock of ledgers){if(!stock)continue;for(const[k,q]of Object.entries(input))stock[k]=Math.max(0,(stock[k]||0)-q);for(const[k,q]of Object.entries(output))stock[k]=(stock[k]||0)+q;}}
 set(item:string,value:number|null){if(!ITEMS[item]||value!==null&&(!Number.isInteger(value)||value<0||value>1000000))return false;this.sim.s.productionLimits??={...DEFAULT_LIMITS};this.sim.s.productionLimits[item]=value;this.reset();return true;}
}
