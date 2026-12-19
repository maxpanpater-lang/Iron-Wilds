import {isRoad} from './terrain';
import type {Simulation,Building} from './sim';
import type {View} from './render';
import {BUILDINGS} from './data';
import {dist} from './world';
import {POWER_RADIUS,isPowerNode,powerTopology,supplyRadius,linkCapacity,gridHeadroom} from './power-network';
export {POWER_RADIUS,isPowerNode} from './power-network';
const topologyCache=new WeakMap<Simulation,{key:string;neighbors:Building[]}>();
export function powerPlacement(s:Simulation,v:View){if(!v.build||isRoad(v.build))return;const at=s.snap(v.build,v.hover.x,v.hover.y),node=isPowerNode(v.build),nodes=s.s.buildings.filter(b=>b.hp>0&&b.on&&isPowerNode(b.type));
 const candidate={...at,id:s.s.nextId,type:v.build,hp:1,on:true} as Building;
 const key=[v.build,at.x,at.y,s.powerRevision,s.s.nextId].join(':'),cached=topologyCache.get(s);let linked=cached?.key===key?cached.neighbors:undefined;if(node&&!linked){linked=powerTopology([...nodes,candidate]).edges.filter(e=>e.b===candidate.id||e.a===candidate.id).map(e=>nodes.find(n=>n.id===(e.a===candidate.id?e.b:e.a))!).filter(Boolean);topologyCache.set(s,{key,neighbors:linked});}
 const neighbors=node?linked!:nodes.filter(b=>supplyRadius(b.type)>0&&dist(b,at)<=supplyRadius(b.type));
 const source=neighbors.filter(n=>n.connected),covered=source.length>0||BUILDINGS[v.build].power<0;
 const grid=source[0]&&(source[0] as any).grid,shortage=covered&&BUILDINGS[v.build].power>0&&gridHeadroom(s,grid)<BUILDINGS[v.build].power;
 return{at,neighbors,node,covered,shortage};
}
export function powerPreview(c:CanvasRenderingContext2D,s:Simulation,v:View){const p=powerPlacement(s,v);if(!p)return;const de=v.lang==='de',type=v.build!;c.save();c.lineWidth=1.5/v.zoom;
 if(p.node){const r=type==='pylon'?40:POWER_RADIUS;c.strokeStyle=type==='pylon'?'#d5be80bb':'#9de4c8bb';c.setLineDash([5/v.zoom,7/v.zoom]);c.beginPath();c.arc(p.at.x*48,p.at.y*48,r*48,0,Math.PI*2);c.stroke();c.setLineDash([]);}
 for(const n of p.neighbors){c.strokeStyle=n.connected?'#9de4c8bb':'#d5be80aa';c.beginPath();c.moveTo(p.at.x*48,p.at.y*48);c.lineTo(n.x*48,n.y*48);c.stroke();}
 const label=p.node?`${p.neighbors.length}${Number.isFinite(linkCapacity(type))?' / '+linkCapacity(type):''} ${de?'Leitungen':'cables'} · ${type==='pylon'?'40':'10'} ${de?'Felder':'tiles'}${type==='pylon'?' · '+(de?'Verteiler am Ziel nötig':'distributor needed at destination'):''}`:BUILDINGS[type].power<=0?(de?'Kein Stromverbrauch':'No power demand'):p.shortage?(de?'Verbunden · zu wenig Leistung':'Connected · insufficient power'):p.covered?(de?'Stromversorgung verfügbar':'Power supply available'):(de?'Außer Stromreichweite':'Outside power coverage');
 c.font=`${12/v.zoom}px monospace`;const w=c.measureText(label).width,x=p.at.x*48-w/2,y=p.at.y*48-80;c.fillStyle='#0a1713ef';c.fillRect(x-8/v.zoom,y-15/v.zoom,w+16/v.zoom,24/v.zoom);c.fillStyle=p.shortage||!p.covered?'#eac68b':'#a9e4c6';c.fillText(label,x,y);c.restore();
}
