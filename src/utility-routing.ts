import type {Simulation,Unit,Building} from './sim';
import {dist,tileKey} from './world';
/** Recover physical utility orders without teleporting, discarding or minting cargo. */
export function utilityRoute(s:Simulation,u:Unit,b:Building,dt:number){const task=u.task;if(!task)return false;
 const delivery=b.type==='logistics'&&['pickup','deliver'].includes(task.kind),endpoint=delivery?s.s.buildings.find(t=>t.hp>0&&t.id===(task.kind==='pickup'?task.source:task.target)):undefined;
 if(delivery&&(!endpoint||endpoint.group!==b.group)){s.recoverLogistics(u,b);return false;}
 if(dist(u,task.dest)<.45&&s.walkable(Math.floor(task.dest.x),Math.floor(task.dest.y))){s.unitProgress.delete(u.id);return true;}
 const key=[task.kind,task.target,task.source,task.node,task.loot,tileKey(task.dest.x,task.dest.y)].join(':');let p=s.unitProgress.get(u.id);
 if(!p||p.key!==key){p={x:u.x,y:u.y,still:0,key};s.unitProgress.set(u.id,p);}p.still+=dt;if(dist(p,u)>.25){p.x=u.x;p.y=u.y;p.still=0;}
 if(p.still<=3&&s.walkable(Math.floor(task.dest.x),Math.floor(task.dest.y)))return true;
 if(delivery){const dest=s.logisticsAccess(u,endpoint!);if(!dest){s.recoverLogistics(u,b);return false;}task.dest=dest;}
 else if(task.kind==='return'){const dest=s.logisticsAccess(u,b);if(dest)task.dest=dest;else {u.task=undefined;u.timer=2;b.status='noRoute';}}
 else {if(task.loot)s.miningBlocked.set(b.id+':loot:'+task.loot,s.s.time+12);if(task.node)s.miningBlocked.set(b.id+':'+task.node,s.s.time+12);u.task=undefined;u.timer=.5;b.status='noRoute';}
 u.path=[];u.pathTimer=0;s.unitProgress.delete(u.id);return !!u.task;
}
