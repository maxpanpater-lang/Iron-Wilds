import {ProgressionGeology} from './progression';
import {ITEMS} from './data';
export const CHUNK=16;
export function hash(x:number,y:number,seed:number){let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(seed|0,1274126177);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;}
export function seedNumber(s:string){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
const smooth=(v:number)=>v*v*(3-2*v);
export function noise(x:number,y:number,s:number){const a=Math.floor(x),b=Math.floor(y),u=smooth(x-a),v=smooth(y-b);return (hash(a,b,s)*(1-u)+hash(a+1,b,s)*u)*(1-v)+(hash(a,b+1,s)*(1-u)+hash(a+1,b+1,s)*u)*v;}
export interface Landing {x:number;y:number;biome:string;}
export interface Tile {underground?:boolean;biome:string;node?:string;amount:number;v:number;}
const legacyStarter:{x:number;y:number;item:string;r:number}[]=[{x:8,y:5,item:'ironOre',r:3},{x:-9,y:7,item:'copperOre',r:3},{x:9,y:-9,item:'coal',r:2},{x:-10,y:-7,item:'stone',r:2},{x:17,y:2,item:'limestone',r:2},{x:-15,y:13,item:'sand',r:2},{x:16,y:15,item:'quartz',r:2},{x:4,y:18,item:'clay',r:2},{x:21,y:8,item:'water',r:2}];
const tiers=[['ironOre','copperOre','coal','limestone','stone','sand','clay'],['quartz','bauxite','tinOre','goldOre'],['oil','sulfur','salt'],['lithiumOre','nickelOre','graphite','manganese'],['titaniumOre','tungstenOre','diamond','rareOre'],['uraniumOre']];
const sparseStarter:{x:number;y:number;item:string;r:number}[]=[{x:9,y:5,item:'ironOre',r:1.55},{x:-11,y:7,item:'copperOre',r:1.4},{x:16,y:-12,item:'coal',r:1.1},{x:-10,y:-9,item:'stone',r:1.25},{x:21,y:8,item:'water',r:.8}];
export class World {
 elevationCache=new Map<string,number>();
 veinCache=new Map<string,{x:number;y:number;angle:number;item:string}|false>();
 undergroundVein(x:number,y:number){const cx=Math.floor(x/24),cy=Math.floor(y/24),key=cx+','+cy;let vein=this.veinCache.get(key);if(vein===undefined){vein=false;if(hash(cx,cy,this.seed+1901)<.28)for(let i=0;i<6;i++){const px=cx*24+3+Math.floor(hash(cx*7+i,cy,this.seed+1902)*18),py=cy*24+3+Math.floor(hash(cx,cy*7+i,this.seed+1903)*18);if(!this.mountain(px,py))continue;const d=Math.hypot(px,py),tier=d>310?5:d>210?4:d>140?3:d>90?2:d>45?1:0,chosen=tier&&hash(cx,cy,this.seed+1904)>.55?1+Math.floor(hash(cx,cy,this.seed+1905)*tier):0,lists=[['ironOre','copperOre','coal','limestone'],['quartz','bauxite','tinOre','goldOre'],['sulfur','salt'],['lithiumOre','nickelOre','graphite','manganese'],['titaniumOre','tungstenOre','diamond','rareOre'],['uraniumOre']];vein={x:px,y:py,angle:hash(cx,cy,this.seed+1906)*Math.PI,item:lists[chosen][Math.floor(hash(cx,cy,this.seed+1907)*lists[chosen].length)]};break;}this.veinCache.set(key,vein);if(this.veinCache.size>20000)this.veinCache.delete(this.veinCache.keys().next().value!);}if(!vein)return;const dx=x-vein.x,dy=y-vein.y,a=vein.angle,along=dx*Math.cos(a)+dy*Math.sin(a),side=-dx*Math.sin(a)+dy*Math.cos(a);return (along/4.2)**2+(side/1.25)**2<1?vein.item:undefined;}
 geology(tile:Tile,x:number,y:number):Tile{if(!this.mountain(x,y))return tile;if(tile.node&&!['wood','water','scrap','sand','clay','oil'].includes(tile.node))return {...tile,underground:true};const node=this.undergroundVein(x,y);return {...tile,node,amount:node?Math.max(1,Math.round((150+tile.v*130)*this.rich)):0,...(node?{underground:true}:{})};}
 mountainCache=new Map<string,boolean>();
 mountain(x:number,y:number){x=Math.floor(x);y=Math.floor(y);if(Math.hypot(x,y)<(this.landing?18:38)||this.progression.approach(x,y))return false;const k=x+','+y,old=this.mountainCache.get(k);if(old!==undefined)return old;const value=this.biome(x,y)!=='water'&&this.elevation(x,y)>.635;this.mountainCache.set(k,value);if(this.mountainCache.size>80000)this.mountainCache.delete(this.mountainCache.keys().next().value!);return value;}
 elevation(x:number,y:number){const key=x+','+y,previous=this.elevationCache.get(key);if(previous!==undefined)return previous;x+=this.landing?.x||0;y+=this.landing?.y||0;const warpX=noise(x/55,y/55,this.seed+1720)*14,warpY=noise(x/55,y/55,this.seed+1721)*14;const value=noise((x+warpX)/28,(y+warpY)/28,this.seed+1701)*.65+noise(x/12,y/12,this.seed+1702)*.23+noise(x/5,y/5,this.seed+1703)*.12;this.elevationCache.set(key,value);if(this.elevationCache.size>80000)this.elevationCache.delete(this.elevationCache.keys().next().value!);return value;}
 // Late deposits in potentially guarded sectors are richer; starter geology is unchanged.
 richDeposit(tile:Tile,x:number,y:number){if(tile.node&&ITEMS[tile.node]?.raw&&ITEMS[tile.node].tier>=4&&Math.hypot(x,y)>=95&&hash(Math.floor(x/32),Math.floor(y/32),this.seed+3811)>=.35)tile.amount*=2;return tile;}
 legacyChunks:Set<string>;
 progression:ProgressionGeology;
 biomeCache=new Map<string,string>();seed:number; cache=new Map<string,Tile>();
 constructor(seed:string,public rich=1,legacyChunks:string[]=[],public landing?:Landing){this.seed=seedNumber(seed);this.progression=new ProgressionGeology(this.seed);this.legacyChunks=new Set(legacyChunks);}
 biome(x:number,y:number){if(!Number.isInteger(x)||!Number.isInteger(y))return this.biomeSample(x,y);const key=x+','+y;const prev=this.biomeCache.get(key);if(prev)return prev;const biome=this.biomeSample(x,y);this.biomeCache.set(key,biome);if(this.biomeCache.size>80000){let n=0;for(const k of this.biomeCache.keys()){this.biomeCache.delete(k);if(++n>=128)break;}}return biome;}
 biomeSample(x:number,y:number){const originalX=x,originalY=y;if(this.landing){if(Math.hypot(x,y)<12)return this.landing.biome;x+=this.landing.x;y+=this.landing.y;}else if(Math.hypot(x,y)<27)return 'grass';const h=noise(x/47,y/47,this.seed+43),m=noise(x/39,y/39,this.seed+76);if(h<.23)return this.progression.approach(originalX,originalY)?(this.landing?.biome||'grass'):'water';if(h<.3)return 'wetland';if(m<.31)return 'desert';if(m>.73)return 'tundra';if(h>.59)return 'forest';return 'grass';}
 tile(x:number,y:number):Tile {
 x=Math.floor(x);y=Math.floor(y);const k=x+','+y,prev=this.cache.get(k);if(prev)return prev;if(this.legacyChunks.has(Math.floor(x/16)+','+Math.floor(y/16)))return this.legacyTile(x,y);const v=hash(x,y,this.seed),biome=this.biome(x,y);let node:string|undefined;
 if(biome==='water'){if(v>.988)node='water';}
 else {
 const sector=32,cx=Math.floor(x/sector),cy=Math.floor(y/sector),d=Math.hypot(x,y);const maxTier=d>310?5:d>210?4:d>140?3:d>90?2:d>45?1:0;
 // Sparse, small veins: one possible deposit per sector rather than two guaranteed deposits per old chunk.
 if(hash(cx,cy,this.seed+910)<.68){const px=cx*sector+6+Math.floor(hash(cx,cy,this.seed+911)*20),py=cy*sector+6+Math.floor(hash(cx,cy,this.seed+912)*20),rx=1.35+hash(cx,cy,this.seed+913)*.85,ry=1.15+hash(cx,cy,this.seed+914)*.8;
 if(((x-px)/rx)**2+((y-py)/ry)**2<1){const regionX=Math.floor(cx/3),regionY=Math.floor(cy/3),primary=hash(regionX,regionY,this.seed+920),local=hash(cx,cy,this.seed+921);if(biome==='desert'&&hash(cx,cy,this.seed+925)<.22)node='sand';else if(biome==='wetland'&&hash(cx,cy,this.seed+925)<.26)node='clay';else if(maxTier>0&&local>.54){const tier=1+Math.floor(hash(cx,cy,this.seed+922)*maxTier),list=tiers[tier];node=list[Math.floor(hash(cx,cy,this.seed+923)*list.length)];}else{const basics=['ironOre','copperOre','coal','limestone','stone'];node=basics[Math.floor((local<.64?primary:hash(cx,cy,this.seed+924))*basics.length)];if(biome==='desert'&&local>.77)node='sand';if(biome==='wetland'&&local>.66)node='clay';}}}
 if(!node){if(v>(biome==='forest'?.55:biome==='grass'?.92:biome==='wetland'?.88:.99))node='wood';else if(v<.006)node='stone';else if(v>.055&&v<.056)node='scrap';else if(biome==='desert'&&v>.07&&v<.073)node='sand';else if(biome==='wetland'&&v>.07&&v<.074)node='clay';}
 }
 if(Math.hypot(x,y)<27){if(node&&node!=='wood'&&node!=='scrap'&&node!=='stone')node=undefined;for(const st of sparseStarter)if(Math.hypot(x-st.x,y-st.y)<st.r)node=st.item;if(Math.abs(x)<6&&Math.abs(y)<6)node=undefined;}
 const guaranteed=this.progression.deposit(x,y);if(guaranteed)node=guaranteed.item;
 const amount=node==='wood'?8:node==='scrap'?12:node==='water'?180:Math.round(65+v*85);const result=this.geology({biome,node,amount:Math.max(1,Math.round(amount*this.rich)),v},x,y);this.richDeposit(result,x,y);this.cache.set(k,result);this.trim();return result;
 }
 trim(){if(this.cache.size>80000){const keys=this.cache.keys();for(let i=0;i<128;i++)this.cache.delete(keys.next().value!);}}
 legacyTile(x:number,y:number):Tile {
 x=Math.floor(x);y=Math.floor(y);const k=x+','+y,prev=this.cache.get(k);if(prev)return prev;
 const v=hash(x,y,this.seed),biome=this.biome(x,y);let node:string|undefined;
 if(biome==='water')node=v>.91?'water':undefined;
 else {
 const cx=Math.floor(x/16),cy=Math.floor(y/16),d=Math.hypot(x,y);let max=d>310?5:d>210?4:d>140?3:d>90?2:d>45?1:0;
 // Each region has a basic deposit and a progression deposit. The latter follows geology/biome.
 for(let i=0;i<2;i++){
 const px=cx*16+3+Math.floor(hash(cx*2+i,cy,this.seed+9)*10),py=cy*16+3+Math.floor(hash(cx,cy*2+i,this.seed+18)*10);
 const radius=2+hash(cx+i,cy,this.seed+21)*2;
 if(Math.hypot(x-px,y-py)<radius){const t=i===0?0:Math.min(max,1+Math.floor(hash(cx,cy,this.seed+99)*max));const list=tiers[t];node=list[Math.floor(hash(cx+i,cy,this.seed+77)*list.length)];if(i===1&&biome==='desert'&&max>=2)node=['oil','sulfur','salt'][Math.floor(hash(cx,cy,this.seed+80)*3)];}
 }
 if(!node){if(v>(biome==='forest'?.55:biome==='grass'?.92:biome==='wetland'?.88:.99))node='wood';else if(v<.035)node='stone';else if(v>.055&&v<.063)node='scrap';}
 }
 if(Math.hypot(x,y)<27){for(const st of legacyStarter)if(Math.hypot(x-st.x,y-st.y)<st.r)node=st.item;if(Math.abs(x)<6&&Math.abs(y)<6)node=undefined;}
 const guaranteed=this.progression.deposit(x,y);if(guaranteed)node=guaranteed.item;
 const result=this.geology({biome,node,amount:Math.round((node==='wood'?8:node==='scrap'?25:180+v*250)*this.rich),v},x,y);this.richDeposit(result,x,y);this.cache.set(k,result);if(this.cache.size>80000){const keys=this.cache.keys();for(let i=0;i<128;i++)this.cache.delete(keys.next().value!);}return result;
 }
}
export const dist=(a:{x:number;y:number},b:{x:number;y:number})=>Math.hypot(a.x-b.x,a.y-b.y);
export const tileKey=(x:number,y:number)=>Math.floor(x)+','+Math.floor(y);
export function depositRemaining(tile:Tile,x:number,y:number,depleted:Record<string,number>){return tile.node?Math.max(0,tile.amount-(depleted[tileKey(x,y)]||0)):0;}
export const rawIds=Object.keys(ITEMS).filter(k=>ITEMS[k].raw);
