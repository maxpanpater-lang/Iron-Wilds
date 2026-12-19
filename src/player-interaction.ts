import type {Simulation,Site,Pos,Stock} from './sim';
import {backpackCapacity} from './inventory-transfer';
import {dist} from './world';
export type InteractionTarget={kind:'site';point:Site}|{kind:'rock'|'resource';point:Pos};
/** An explicitly pointed-at resource or rock wins over nearby salvage. */
export function aimedInteraction(s:Simulation,aim:Pos=s.input.aim):InteractionTarget|undefined {
 const p=s.s.player,a=aim,point={x:Math.floor(a.x)+.5,y:Math.floor(a.y)+.5};
 const site=s.s.sites.filter(t=>!t.looted&&(t.type==='ruin'||t.type==='drop'||t.hp<=0)&&dist(t,p)<2.8&&dist(t,a)<.8).sort((a,b)=>dist(a,s.input.aim)-dist(b,s.input.aim))[0];
 const resource=s.nodeAt(point.x,point.y),exactResource=dist(p,point)<2.4&&!s.buildingAt(point.x,point.y)&&resource.remaining>0;
 if(site&&(!exactResource&&!s.expansion.isRock(point.x,point.y)||dist(site,a)<=dist(point,a)))return{kind:'site',point:site};
 if(dist(p,point)<2.5&&s.expansion.isRock(point.x,point.y))return{kind:'rock',point};
 if(exactResource)return{kind:'resource',point};
}
export function collectStock(s:Simulation,stock:Stock){let room=Math.max(0,backpackCapacity(s)-s.total(s.s.player.inv)),taken=0;for(const[k,q]of Object.entries(stock)){const n=Math.min(q,room);if(n<=0)continue;s.s.player.inv[k]=(s.s.player.inv[k]||0)+n;stock[k]-=n;room-=n;taken+=n;}if(taken){s.budget.reset();s.dirty=true;}return taken;}
export function collectSite(s:Simulation,site:Site,dt:number){const p=s.s.player;p.mine+=dt;if(p.mine<.35)return;p.mine=0;if(collectStock(s,site.inv)){site.looted=s.total(site.inv)===0;s.emit('pickup');s.combatSound('pickup','salvage',site);}else s.emit('backpackFull');}
export function quickDeposit(s:Simulation){const p=s.s.player,stores=s.s.buildings.filter(b=>b.hp>0&&['hq','warehouse','freight'].includes(b.type)&&dist(b,p)<s.def(b).size/2+1.5).sort((a,b)=>dist(a,p)-dist(b,p));
 if(!stores.length||!Object.entries(p.inv).some(([k,q])=>q>(k==='ammo'?60:0)))return false;
 let moved=0;for(const b of stores){if(!s.logisticsAccess(p,b))continue;for(const[k,q]of Object.entries(p.inv)){const n=Math.min(Math.max(0,q-(k==='ammo'?60:0)),Math.max(0,Math.floor(s.logisticsRoom(b))));if(n<=0)continue;b.inv[k]=(b.inv[k]||0)+n;p.inv[k]-=n;moved+=n;}}
 if(moved){s.budget.reset();s.dirty=true;s.emit('suppliesDeposited');}else s.emit('depositUnavailable');return true;
}
