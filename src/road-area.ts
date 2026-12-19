import type {Simulation,Pos,Stock} from './sim';
import type {View} from './render';
import {BUILDINGS,ITEMS,name} from './data';
import {isRoad} from './terrain';
import {tileKey} from './world';

export const MAX_ROAD_AREA=4096;
export interface RoadPlan {cells:Pos[];blocked:Pos[];kept:number;cost:Stock;width:number;height:number;error?:'invalid'|'large';}
export function planRoadArea(s:Simulation,type:string,start:Pos,end:Pos):RoadPlan {
 const p:RoadPlan={cells:[],blocked:[],kept:0,cost:{},width:0,height:0};
 if(!isRoad(type)||![start.x,start.y,end.x,end.y].every(n=>Number.isFinite(n)&&Math.abs(n)<Number.MAX_SAFE_INTEGER-1)){p.error='invalid';return p;}
 const x0=Math.floor(Math.min(start.x,end.x)),y0=Math.floor(Math.min(start.y,end.y)),x1=Math.floor(Math.max(start.x,end.x)),y1=Math.floor(Math.max(start.y,end.y));
 p.width=x1-x0+1;p.height=y1-y0+1;if(p.width*p.height>MAX_ROAD_AREA){p.error='large';return p;}
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  const at={x:x+.5,y:y+.5};
  if(s.s.roads?.[tileKey(x,y)]===type){p.kept++;continue;}
  (s.canBuild(type,at.x,at.y)?p.cells:p.blocked).push(at);
 }
 for(const[k,n]of Object.entries(BUILDINGS[type].cost))p.cost[k]=n*p.cells.length;
 return p;
}
export function placeRoadArea(s:Simulation,type:string,start:Pos,end:Pos){
 const p=planRoadArea(s,type,start,end);
 if(p.error)return{painted:0,blocked:p.blocked.length,error:p.error};
 if(!p.cells.length)return{painted:0,blocked:p.blocked.length,error:p.blocked.length?'blocked' as const:undefined};
 if(!s.spend(p.cost))return{painted:0,blocked:p.blocked.length,error:'resources' as const};
 s.s.roads??={};
 for(const at of p.cells){const key=tileKey(at.x,at.y);s.s.roads[key]=type;const t=s.world.tile(at.x,at.y);if(t.node==='wood')s.s.depleted[key]=t.amount;}
 s.roadRevision++;s.dirty=true;return{painted:p.cells.length,blocked:p.blocked.length};
}
const cache=new WeakMap<Simulation,{key:string;plan:RoadPlan;valid:Path2D;blocked:Path2D}>();
export function drawRoadArea(c:CanvasRenderingContext2D,s:Simulation,v:View){
 const a=v.roadArea;if(!a)return;
 const key=[a.type,Math.floor(a.start.x),Math.floor(a.start.y),Math.floor(a.end.x),Math.floor(a.end.y),s.roadRevision,Math.floor(s.s.time*5),s.s.player.x.toFixed(1),s.s.player.y.toFixed(1)].join(':');
 let data=cache.get(s);if(data?.key!==key){const plan=planRoadArea(s,a.type,a.start,a.end),valid=new Path2D(),blocked=new Path2D();for(const p of plan.cells)valid.rect(Math.floor(p.x)*48+1,Math.floor(p.y)*48+1,46,46);for(const p of plan.blocked)blocked.rect(Math.floor(p.x)*48+1,Math.floor(p.y)*48+1,46,46);data={key,plan,valid,blocked};cache.set(s,data);}
 const p=data.plan,x=Math.floor(Math.min(a.start.x,a.end.x))*48,y=Math.floor(Math.min(a.start.y,a.end.y))*48,afford=s.afford(p.cost),color=p.error?'#ff9985':afford?'#a5ffcd':'#efbf75';
 c.save();c.fillStyle=afford?'#7ee1bc55':'#efbf7555';c.fill(data.valid);c.fillStyle='#ef766655';c.fill(data.blocked);c.strokeStyle=color;c.lineWidth=1.5/v.zoom;c.setLineDash([6/v.zoom,4/v.zoom]);c.strokeRect(x,y,p.width*48,p.height*48);c.setLineDash([]);
 const de=v.lang==='de',cost=Object.entries(p.cost).filter(([,n])=>n>0).map(([k,n])=>`${n} ${name(ITEMS[k].n,v.lang)}`).join(' · ');
 const label=p.error?(de?'Auswahl zu groß · max. 4096 Felder':'Selection too large · max. 4096 tiles'):`${p.width} × ${p.height} · ${p.cells.length} ${de?'bauen':'to build'}${p.blocked.length?` · ${p.blocked.length} ${de?'blockiert':'blocked'}`:''}${cost?' · '+cost:''} · ${de?'Loslassen zum Bauen':'Release to build'}`;
 c.font=`${12/v.zoom}px monospace`;const w=c.measureText(label).width;c.fillStyle='#08140ff2';c.fillRect(x,y-29/v.zoom,w+16/v.zoom,24/v.zoom);c.fillStyle=color;c.fillText(label,x+8/v.zoom,y-13/v.zoom);c.restore();
}
