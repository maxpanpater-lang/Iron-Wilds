import type {Simulation,Building} from './sim';
import {isCombatTower,mountFor} from './tower-data';
/** Prevent imminent blackouts and empty weapons from waiting behind buffer top-ups. */
export function supplyPriority(s:Simulation,b:Building){
 if(['generator','reactor'].includes(b.type)&&b.on&&b.timer<8){const fuel=b.type==='reactor'?['uranium']:['wood','coal','fuel'];if(!fuel.some(k=>(b.inv[k]||0)>0)||b.type==='reactor'&&!(b.inv.water>0))return 100;}
 if(isCombatTower(b.type)){const ammo=mountFor(b).ammo;if(ammo&&!(b.inv[ammo]>0))return 90;}
 return b.priority*10;
}
