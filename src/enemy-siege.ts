import type {Building,Enemy,Pos,Simulation} from './sim';
import {dist} from './world';
import {isBarrier,isTrap} from './bastion';
/** Range to a structure's surface: a melee unit cannot enter a gate to reach its center. */
export function enemyTargetDistance(s:Simulation,e:Pos,target:Pos){if(!('module'in target))return dist(e,target);const b=target as Building,r=s.def(b).size/2;return Math.hypot(Math.max(0,Math.abs(e.x-b.x)-r),Math.max(0,Math.abs(e.y-b.y)-r));}
/** Supply raiders must breach the visible structure between them and their preferred store. */
export function enemyBlocker(s:Simulation,e:Enemy,target:Pos){if(!e.raid||('type'in target&&isBarrier(String(target.type))))return;const d=dist(e,target),length=Math.min(12,d),steps=Math.ceil(length*3);if(!d)return;
 for(let i=1;i<=steps;i++){const t=Math.min(length,i/3)/d,x=e.x+(target.x-e.x)*t,y=e.y+(target.y-e.y)*t;if(s.expansion.isRock(x,y))return;const b=s.buildingAt(x,y);if(b&&b.hp>0&&b!==target&&!['pole','pylon','bridge'].includes(b.type)&&!isTrap(b.type))return b;}
}
/** Choose the near, reachable face rather than always walking to a building's south side. */
export function enemyApproach(s:Simulation,e:Enemy,b:Building){const r=s.def(b).size/2,candidates:Pos[]=[];
 for(let y=Math.floor(b.y-r)-1;y<=Math.ceil(b.y+r);y++)for(let x=Math.floor(b.x-r)-1;x<=Math.ceil(b.x+r);x++)if(Math.max(Math.abs(x+.5-b.x),Math.abs(y+.5-b.y))<=r+1.6&&s.walkable(x,y,true))candidates.push({x:x+.5,y:y+.5});
 candidates.sort((a,c)=>dist(a,e)-dist(c,e));return candidates[0]||{x:b.x,y:b.y};
}
