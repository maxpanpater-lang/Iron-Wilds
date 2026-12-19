import type {Simulation,Building,Stock} from './sim';
import {ITEMS} from './data';
import {dist} from './world';
export type TransferDirection='deposit'|'withdraw';
export type TransferError='invalid'|'away'|'route'|'stock'|'capacity';
export function backpackCapacity(s:Simulation){return s.has('exosuit')?650:s.has('tools')?350:220;}
export function transferAccess(s:Simulation){const anchors=s.bases.anchors(),anchor=s.bases.owner(s.s.player,anchors);
 const local=anchor?s.s.buildings.filter(b=>b.hp>0&&['hq','warehouse','freight'].includes(b.type)&&s.bases.owner(b,anchors)?.id===anchor.id).sort((a,b)=>dist(a,s.s.player)-dist(b,s.s.player)):[];
 const stores=local.filter(b=>!!s.logisticsAccess(s.s.player,b));return{anchor,stores,blocked:local.length-stores.length};}
export function reservedPickup(s:Simulation,b:Building,item:string){return s.s.units.reduce((n,u)=>n+(u.hp>0&&u.task?.kind==='pickup'&&u.task.source===b.id&&u.task.item===item?Math.max(0,u.task.qty||0):0),0);}
export function transferable(s:Simulation,stores:Building[]){const stock:Stock={},available:Stock={};let room=0,capacity=0,total=0;
 for(const b of stores){room+=Math.floor(s.logisticsRoom(b));capacity+=s.capacity(b);total+=s.total(b.inv);for(const[k,q]of Object.entries(b.inv)){stock[k]=(stock[k]||0)+q;available[k]=(available[k]||0)+Math.max(0,Math.floor(q-reservedPickup(s,b,k)));}}
 return{stock,available,room,capacity,total};}
export function transferLimit(s:Simulation,direction:TransferDirection,item:string,stores:Building[]){const state=transferable(s,stores);return direction==='deposit'?Math.max(0,Math.min(Math.floor(s.s.player.inv[item]||0),state.room)):Math.max(0,Math.min(state.available[item]||0,Math.floor(backpackCapacity(s)-s.total(s.s.player.inv))));}
/** Plan the complete move first; a stale or invalid request never partially mutates stock. */
export function transferInventory(s:Simulation,direction:TransferDirection,item:string,amount:number):{moved:number;error?:TransferError}{
 if(!['deposit','withdraw'].includes(direction)||!Object.hasOwn(ITEMS,item)||!Number.isSafeInteger(amount)||amount<1||amount>1000000)return{moved:0,error:'invalid'};
 const access=transferAccess(s);if(!access.anchor)return{moved:0,error:'away'};if(!access.stores.length)return{moved:0,error:'route'};
 const state=transferable(s,access.stores),source=direction==='deposit'?(s.s.player.inv[item]||0):(state.available[item]||0),room=direction==='deposit'?state.room:Math.max(0,backpackCapacity(s)-s.total(s.s.player.inv));
 if(source<amount)return{moved:0,error:'stock'};if(room<amount)return{moved:0,error:'capacity'};
 let left=amount;const plan:{building:Building;amount:number}[]=[];
 for(const b of access.stores){const n=Math.min(left,direction==='deposit'?Math.floor(s.logisticsRoom(b)):Math.max(0,Math.floor((b.inv[item]||0)-reservedPickup(s,b,item))));if(n>0){plan.push({building:b,amount:n});left-=n;}if(!left)break;}
 if(left)return{moved:0,error:'stock'};
 for(const entry of plan){const b=entry.building,q=entry.amount;b.inv[item]=(b.inv[item]||0)+(direction==='deposit'?q:-q);}
 s.s.player.inv[item]=(s.s.player.inv[item]||0)+(direction==='deposit'?-amount:amount);s.budget.reset();s.dirty=true;return{moved:amount};
}
