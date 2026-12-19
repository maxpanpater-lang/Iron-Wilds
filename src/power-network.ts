import type {Simulation,Building} from './sim';
import {dist} from './world';
export const POWER_RADIUS=10;
export const TRANSMISSION_RANGE=40;
export const isPowerNode=(type:string)=>['generator','solar','wind','reactor','pole','pylon','accumulator','hq'].includes(type);
export const supplyRadius=(type:string)=>type==='pylon'?0:POWER_RADIUS;
export const linkCapacity=(type:string)=>type==='pylon'?3:type==='pole'?6:Infinity;
export const linkRange=(a:string,b:string)=>a==='pylon'||b==='pylon'?TRANSMISSION_RANGE:POWER_RADIUS;
export interface PowerLink {a:number;b:number;}
/** Older connections get first choice, so extending a line cannot evict its existing cables. */
export function powerTopology(nodes:Building[]){
 const live=nodes.filter(b=>b.hp>0&&b.on&&isPowerNode(b.type)).sort((a,b)=>a.id-b.id),edges:PowerLink[]=[],used=new Map<number,number>();
 const parents=new Map(live.map(b=>[b.id,b.id]));const root=(id:number):number=>{const parent=parents.get(id)!;return parent===id?id:root(parent);};
 for(let i=0;i<live.length;i++){const b=live[i];for(const a of live.slice(0,i).filter(a=>dist(a,b)<=linkRange(a.type,b.type)).sort((a,c)=>dist(a,b)-dist(c,b)||a.id-c.id)){
  if(root(a.id)===root(b.id))continue;
  if((used.get(a.id)||0)>=linkCapacity(a.type)||(used.get(b.id)||0)>=linkCapacity(b.type))continue;
  parents.set(root(b.id),root(a.id));edges.push({a:a.id,b:b.id});used.set(a.id,(used.get(a.id)||0)+1);used.set(b.id,(used.get(b.id)||0)+1);
 }}return{edges,used,live};
}
export function rebuildPower(s:Simulation){
 const bs=s.s.buildings,{edges,live}=powerTopology(bs);s.powerLinks=edges;s.powerRevision++;
 for(const b of bs){b.connected=false;delete (b as Building&{grid?:number}).grid;}
 const adjacency=new Map(live.map(b=>[b.id,[] as number[]])),byId=new Map(live.map(b=>[b.id,b]));
 for(const e of edges){adjacency.get(e.a)!.push(e.b);adjacency.get(e.b)!.push(e.a);}
 const visited=new Set<number>(),grids:{id:number;nodes:Building[]}[]=[];
 for(const root of live){if(visited.has(root.id))continue;const ids=[root.id],component:Building[]=[];while(ids.length){const id=ids.pop()!;if(visited.has(id))continue;visited.add(id);component.push(byId.get(id)!);ids.push(...adjacency.get(id)!);}
  if(!component.some(b=>s.def(b).power<0))continue;grids.push({id:root.id,nodes:component});
  for(const b of component){b.connected=true;(b as any).grid=root.id;}
 }
 // A consumer joins one physical grid. Coverage never bridges separate networks.
 for(const b of bs){if(isPowerNode(b.type)||b.hp<=0)continue;const candidates=grids.flatMap(g=>g.nodes.filter(n=>supplyRadius(n.type)>0&&dist(n,b)<=supplyRadius(n.type)).map(n=>({grid:g.id,distance:dist(n,b)}))).sort((a,c)=>a.distance-c.distance||a.grid-c.grid);if(candidates.length){b.connected=true;(b as any).grid=candidates[0].grid;}}
}
export function powerNodeHelp(s:Simulation,b:Building,de:boolean){if(!['pole','pylon'].includes(b.type))return '';const used=s.powerLinks.filter(e=>e.a===b.id||e.b===b.id).length;
 return `<section class="supply-diagnosis"><strong>${de?'Stromanschlüsse':'Power connections'}: ${used} / ${linkCapacity(b.type)}</strong><p>${b.type==='pylon'?(de?'Leitungen bis 40 Felder. Versorgt keine Gebäude direkt: Am Ziel einen Verteilerturm anschließen.':'Cables reach 40 tiles. Connect a distribution tower at the destination to supply buildings.'):(de?'Versorgt beliebig viele Gebäude im Radius von 10 Feldern, sofern genug Leistung vorhanden ist. Bis zu 6 Verbindungen zu Stromknoten.':'Supplies any number of buildings within 10 tiles, subject to grid power. Up to 6 connections to power nodes.')}</p></section>`;
}
export function gridHeadroom(s:Simulation,grid:number){const bs=s.s.buildings.filter(b=>b.hp>0&&b.on&&b.connected&&(b as any).grid===grid);let generation=0,demand=0;
 for(const b of bs){if(b.type==='solar')generation+=22*b.level*Math.max(0,Math.sin((s.s.time/480%1)*Math.PI*2));else if(b.type==='wind')generation+=(10+14*(.5+.3*Math.sin(s.s.time/47+b.x)+.2*Math.sin(s.s.time/19)))*b.level;else if(['generator','reactor'].includes(b.type)&&b.timer>0)generation-=s.def(b).power*b.level;if(b.type==='accumulator')generation+=Math.min(40*b.level,b.energy);if(s.powerDemand(b)>0)demand+=s.powerDemand(b)*(1+(b.level-1)*.35);}return generation-demand;
}
