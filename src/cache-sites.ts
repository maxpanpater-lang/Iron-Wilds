import {recover} from './badlands'
import type {Simulation,Site} from './sim';
import {aimedInteraction,collectStock} from './player-interaction';
import {dist} from './world';
export function interactCache(s:Simulation,dt:number,selected?:Site){const p=s.s.player,aimed=aimedInteraction(s);if(!selected&&aimed&&aimed.kind!=='site')return false;const site=selected||(aimed?.kind==='site'&&aimed.point.type==='ruin'?aimed.point:s.s.sites.filter(t=>t.type==='ruin'&&!t.looted&&dist(t,p)<2.8).sort((a,b)=>dist(a,p)-dist(b,p))[0]);if(!site||site.type!=='ruin')return false;p.mine+=dt;if(!site.cacheOpened){if(p.mine>=1.2){recover(s,site);site.cacheOpened=true;p.mine=0;s.combatSound('pickup','unlock',site);s.emit('cacheOpened');}return true;}if(p.mine<.35)return true;p.mine=0;if(collectStock(s,site.inv)){site.looted=s.total(site.inv)===0;s.combatSound('pickup','salvage',site);s.emit('pickup');}else s.emit('backpackFull');return true;}
