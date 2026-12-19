import type {Simulation,Site,Pos} from './sim';
import {dist,hash} from './world';
import {ITEMS} from './data';
export const EXTRACTION_NOISE:Record<string,number>={goldOre:.045,oil:.055,lithiumOre:.12,nickelOre:.1,graphite:.08,manganese:.08,titaniumOre:.2,tungstenOre:.22,diamond:.3,rareOre:.28,uraniumOre:.36};
export function extractionAttention(s:Simulation,item:string,qty:number){const weight=EXTRACTION_NOISE[item]||0;if(qty<=0||!weight)return;const d=s.fortress.director;d.notice('extraction',qty*weight);d.state.rareYield=(d.state.rareYield||0)+qty;d.state.extractionItem=item;
 if(s.s.time-(d.state.lastExtractionNotice??-180)>=120){s.emit('rareExtraction',item);d.state.lastExtractionNotice=s.s.time;}}
export function encounterTier(site:Site){return site.encounter||0;}
export function encounterLeash(site:Site,time:number){return encounterTier(site)?18+encounterTier(site)*2+((site.garrison?.alertUntil||0)>time?5:0):14;}
export function nearbyStronghold(s:Simulation,p:Pos=s.s.player){return s.s.sites.filter(t=>encounterTier(t)>0&&dist(t,p)<32&&s.explored.has(Math.floor(t.x/8)+','+Math.floor(t.y/8))&&((t.hp>0&&!t.looted)||s.s.enemies.some(e=>e.hp>0&&e.home===t.id))).sort((a,b)=>dist(a,p)-dist(b,p))[0];}
export const ENCOUNTER_NAMES=[['Wild camp','Wildes Lager'],['Guarded outpost','Bewachter Außenposten'],['Fortified resource sector','Befestigter Rohstoffsektor'],['Heavy stronghold','Schwerer Stützpunkt']] as const;
export const ENCOUNTER_ADVICE=[['Scout before engaging.','Vor einem Angriff aufklären.'],['Bring a supplied sentry and a repair route.','Versorgten Geschützturm und Reparaturweg vorbereiten.'],['Use siege range, armored escorts and ammunition reserves.','Belagerungsreichweite, gepanzerte Eskorte und Munitionsreserven nutzen.'],['Prepare a forward fortress, shields and heavy weapons.','Frontfestung, Schilde und schwere Waffen vorbereiten.']] as const;
/** Called only for newly revealed deposits. Sector identity survives export/reload and prevents duplicate guards. */
export function guardDeposit(s:Simulation,item:string,x:number,y:number){if(!EXTRACTION_NOISE[item]||Math.hypot(x,y)<95)return;const key=Math.floor(x/32)+','+Math.floor(y/32),seen=s.s.guardedSectors??=[];if(seen.includes(key)||s.s.sites.some(t=>t.guardSector===key))return;const mark=()=>{if(seen.length>=2048)seen.shift();seen.push(key);};
 if(hash(Math.floor(x/32),Math.floor(y/32),s.world.seed+3811)<.35){mark();return;}
 // Never introduce new enemies into a player-occupied existing base.
 if(s.s.buildings.some(b=>b.hp>0&&dist(b,{x,y})<30)){mark();return;}
 const existing=s.s.sites.find(t=>['machine','bandit'].includes(t.type)&&!t.spawned&&!t.looted&&dist(t,{x,y})<16);
 let site=existing;
 if(!site){for(let i=0;i<12;i++){const a=hash(x,y,s.world.seed+3812)*Math.PI*2+i*Math.PI/6,p={x:Math.floor(x+Math.cos(a)*9)+.5,y:Math.floor(y+Math.sin(a)*9)+.5};if(dist(p,s.s.player)<16||s.world.biome(p.x,p.y)==='water'||s.expansion.isRock(p.x,p.y)||s.buildingAt(p.x,p.y)||s.s.sites.some(t=>!t.looted&&dist(t,p)<5))continue;const before=s.s.sites.length;s.addSite(Math.floor(p.x),Math.floor(p.y),'machine');site=s.s.sites[before];if(site)break;}}
 if(!site)return;mark();site.guardSector=key;if(seen.length>2048)seen.splice(0,seen.length-2048);
 site.encounter=Math.hypot(x,y)>=240?3:2;site.fortified=true;site.boss=site.encounter===3&&Math.hypot(x,y)>=280;site.inv[item]=(site.inv[item]||0)+30;site.inv.data=(site.inv.data||0)+site.encounter*6;site.inv.steel=(site.inv.steel||0)+site.encounter*12;
 site.hp=Math.round(500*site.encounter*s.s.custom.hp);s.camps.activate(site);
}
export function frontierWarning(c:CanvasRenderingContext2D,s:Simulation,site:Site,zoom:number,lang:'en'|'de'){
 const tier=encounterTier(site);if(!tier||site.looted)return;const de=lang==='de',i=de?1:0,alive=s.s.enemies.filter(e=>e.hp>0&&e.home===site.id),cleared=site.hp<=0&&alive.length===0;
 c.save();c.translate(site.x*48,site.y*48);c.font=`bold ${12/zoom}px monospace`;c.textAlign='center';const label=cleared?(de?'SEKTOR GESICHERT':'SECTOR SECURED'):`! ${ENCOUNTER_NAMES[tier][i]} · ${alive.length} ${de?'Kontakte':'contacts'}`,w=c.measureText(label).width;c.fillStyle='#0b1613ed';c.fillRect(-w/2-8/zoom,-110-17/zoom,w+16/zoom,24/zoom);c.fillStyle=cleared?'#a4dcb7':tier===3?'#f1a28f':'#e8c587';c.fillText(label,0,-110);c.restore();
}
