/** Small guaranteed deposits along four natural, winding approaches from home. */
export interface StarterDeposit {x:number;y:number;item:string;r:number;}
export class ProgressionGeology {
 deposits:StarterDeposit[];arms:{c:number;s:number;phase:number}[];
 constructor(seed:number){const phase=(seed>>>0)%6283/1000;this.arms=Array.from({length:4},(_,i)=>({c:Math.cos(phase+i*Math.PI/2),s:Math.sin(phase+i*Math.PI/2),phase:i*.7+phase}));
  this.deposits=[{x:9,y:5,item:'ironOre',r:1.55},{x:-11,y:7,item:'copperOre',r:1.4},{x:16,y:-12,item:'coal',r:1.4},{x:-10,y:-9,item:'stone',r:1.25},{x:21,y:8,item:'water',r:.8},{x:-16,y:-5,item:'wood',r:1.35}];
  const items:[string,number][]=[['limestone',34],['sand',42],['clay',46],['quartz',54],['bauxite',62],['tinOre',68],['goldOre',74],['oil',85],['sulfur',90],['salt',96],['lithiumOre',112],['nickelOre',118],['graphite',124],['manganese',130],['titaniumOre',150],['tungstenOre',158],['diamond',166],['rareOre',174],['uraniumOre',210]];
  for(let i=0;i<items.length;i++){const[item,r]=items[i],a=this.arms[i%4],b=this.bend(r,a.phase);this.deposits.push({item,x:Math.round(a.c*r-a.s*b),y:Math.round(a.s*r+a.c*b),r:1.35});}
 }
 bend(r:number,phase:number){return Math.sin(r/23+phase)*3.5;}
 approach(x:number,y:number){const d=Math.hypot(x,y);if(d>220)return false;
  for(const p of this.deposits.slice(0,6)){const dot=(x*p.x+y*p.y)/(p.x*p.x+p.y*p.y);if(dot>=0&&dot<=1.08&&Math.hypot(x-p.x*dot,y-p.y*dot)<2.3)return true;}
  for(const a of this.arms){const r=x*a.c+y*a.s;if(r>=0&&r<=215&&Math.abs(-x*a.s+y*a.c-this.bend(r,a.phase))<2.5)return true;}
  return this.deposits.some(p=>Math.hypot(x-p.x,y-p.y)<p.r+1.4);
 }
 deposit(x:number,y:number){return this.deposits.find(p=>Math.abs(x-p.x)<p.r&&Math.abs(y-p.y)<p.r&&Math.hypot((x-p.x)/p.r,(y-p.y)/p.r)<1);}
 bearing(p:StarterDeposit,lang:'en'|'de'){const en=['E','SE','S','SW','W','NW','N','NE'],de=['O','SO','S','SW','W','NW','N','NO'],i=(Math.round(Math.atan2(p.y,p.x)/(Math.PI/4))+8)%8;return `${(lang==='de'?de:en)[i]} · ${Math.round(Math.hypot(p.x,p.y))} ${lang==='de'?'Felder vom HQ':'tiles from HQ'}`;}
}
