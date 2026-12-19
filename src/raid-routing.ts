import type {Enemy,Pos,Simulation} from './sim';
/** Bounded incremental terrain flood. Destructible buildings are deliberately traversable
 * in the approach map: a wall must cause a breach, not cancel a raid or spawn inside it. */
export class RaidApproach {
 points:Pos[]=[];distance=new Map<string,number>();head=0;done=false;aligned=false;
 constructor(public sim:Simulation,public target:Pos){const x=Math.floor(target.x),y=Math.floor(target.y);this.points.push({x:x+.5,y:y+.5});this.distance.set(x+','+y,0);}
 key(p:Pos){return Math.floor(p.x)+','+Math.floor(p.y);}
 terrain(x:number,y:number){return !this.sim.expansion.isRock(x,y)&&(this.sim.world.biome(x,y)!=='water'||this.sim.buildingAt(x+.5,y+.5)?.type==='bridge');}
 advance(budget=180){for(let i=0;i<budget&&this.head<this.points.length;i++){const p=this.points[this.head++],d=this.distance.get(this.key(p))!;for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const x=Math.floor(p.x)+dx,y=Math.floor(p.y)+dy,key=x+','+y;if(Math.abs(x-this.target.x)>64||Math.abs(y-this.target.y)>64||this.distance.has(key)||!this.terrain(x,y))continue;this.distance.set(key,d+1);this.points.push({x:x+.5,y:y+.5});}}this.done=this.head>=this.points.length;}
 spawns(angle:number){const s=this.sim;return this.points.filter(p=>{const r=Math.hypot(p.x-this.target.x,p.y-this.target.y);return r>=34&&r<=51&&s.walkable(Math.floor(p.x),Math.floor(p.y),true);}).sort((a,b)=>{const score=(p:Pos)=>{const a=Math.atan2(p.y-this.target.y,p.x-this.target.x)-angle;return Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))*22+Math.abs(Math.hypot(p.x-this.target.x,p.y-this.target.y)-43);};return score(a)-score(b);});}
 route(e:Enemy){const route:Pos[]=[];let p:Pos=e;for(let i=0;i<12;i++){const value=this.distance.get(this.key(p));if(value===undefined)break;const x=Math.floor(p.x),y=Math.floor(p.y);const next=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({x:x+dx+.5,y:y+dy+.5})).filter(q=>(this.distance.get(this.key(q))??Infinity)<value).sort((a,b)=>this.distance.get(this.key(a))!-this.distance.get(this.key(b))!)[0];if(!next||!this.sim.walkable(Math.floor(next.x),Math.floor(next.y),true))break;route.push(next);p=next;}return route;}
}
