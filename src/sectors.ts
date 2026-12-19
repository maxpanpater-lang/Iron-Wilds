import type {Simulation,Site} from './sim'
import type {Faction} from './reclamation-data'
import {dist} from './world'
import {isCamp} from './camps'
import {isCombatTower} from './tower-data'
import {active,fleetBase} from './command'
import type {UI} from './ui'
const colors:Record<string,string>={machine:'#fb8077',bandit:'#ffbd65',animal:'#ce9bfa',held:'#63fbb2',open:'#c1d5cd'}
export function known(s:Simulation){
 return s.s.sites.filter(t=>isCamp(t)&&s.explored.has(Math.floor(t.x/8)+','+Math.floor(t.y/8)))
}
export function tickSectors(s:Simulation,dt:number){
 if(!s.frontier.data.secured)return
 const posts=s.s.buildings.filter(b=>active(b)&&(isCombatTower(b.type)||fleetBase(b)||b.type==='radar21'))
 const guards=s.s.units.filter(u=>u.hp>0&&['tank','bot','jeep','drone21'].includes(u.type)&&s.s.buildings.some(b=>b.id===u.home&&active(b)&&b.order!=='scout'))
 for(const t of known(s)){
  if(t.hp>0)continue
  if(!t.hold&&dist(s.s.player,t)>7&&!guards.some(u=>dist(u,t)<=7)&&!posts.some(b=>dist(b,t)<=10))continue
  const contested=s.s.enemies.some(e=>e.hp>0&&(e.home===t.id||dist(e,t)<9))
  const present=dist(s.s.player,t)<=7||guards.some(u=>dist(u,t)<=7)||posts.some(b=>dist(b,t)<=10)
  const before=t.hold||0
  t.hold=Math.min(20,Math.max(0,before+dt*(contested?-.5:present?1:before===20?0:-.5)))
  if(t.hold===20&&before<20){
   if(!t.rewarded){t.rewarded=true;s.drop(t,{data:3,...(t.type==='machine'?{circuits:6}:t.type==='bandit'?{ammo:32}:{water:16})})}
   s.emit('sectorHeld')
  }
  if(before===20&&t.hold<20)s.emit('sectorLost')
 }
}
export function influence(s:Simulation,p:Record<Faction,number>){
 const scores={...p}
 for(const t of known(s)){
  const f=t.type as Faction
  scores[f]+=t.hold===20?-8:t.hp>0?2:0
 }
 return scores
}
export function reduction(s:Simulation){return Math.min(25,known(s).filter(t=>t.hold===20).length*5)}
export function sectorMap(c:CanvasRenderingContext2D,s:Simulation,center:{x:number,y:number},scale:number){
 c.save()
 for(const t of known(s)){
  const x=360+(t.x-center.x)*scale,y=230+(t.y-center.y)*scale,r=Math.max(4,scale*7)
  if(x<-r||y<-r||x>720+r||y>460+r)continue
  const color=colors[t.hp>0?t.type:t.hold===20?'held':'open']
  c.strokeStyle=color;c.fillStyle=color+'19';c.lineWidth=1.3;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.stroke()
  if(t.hold){c.strokeStyle=colors.held;c.lineWidth=3;c.beginPath();c.arc(x,y,r,-Math.PI/2,Math.PI*(t.hold/10-.5));c.stroke()}
 }
 c.restore()
}
export function sectorPanel(u:UI){
 const s=u.sim(),list=known(s).sort((a,b)=>dist(a,s.s.player)-dist(b,s.s.player)),n=(a:string,b:string)=>u.n([a,b])
 const names:Record<string,string>={machine:n('Machines','Maschinen'),animal:n('Mutants','Mutanten'),bandit:n('Bandits','Banditen')}
 const scores=influence(s,s.reclamation.data.pressure)
 return `<section class="iw-command"><div class="eyebrow">${n('TERRITORY','GEBIETE')} · ${list.filter(t=>t.hold===20).length}/${list.length} · ${n('Raid chance','Raidchance')} −${reduction(s)}%</div>
 <p>${Object.entries(scores).map(([k,v])=>`<span style="color:${colors[k]}">● ${names[k]} ${Math.round(v)}</span>`).join(' · ')}</p>
 <p class="small">${n('Highest influence leads the next regular raid. Each held site reduces the chance by 5%, up to 25%.','Der höchste Einfluss bestimmt die nächste reguläre Angriffsfraktion. Pro Gebiet sinkt die Chance um 5 %, maximal 25 %.')}</p>
 <p>${s.frontier.data.secured?n('Clear a camp and hold within 7 tiles for 20s with your character or a combat patrol. Powered towers count within 10 tiles. Enemies can break control. Green rings show held sites.','Lager räumen und 20 s im Umkreis von 7 Feldern halten. Spieler oder Kampfpatrouille einsetzen, aktive Türme zählen bis 10 Felder. Gegner können die Kontrolle brechen. Grün zeigt gesicherte Orte.'):n('Secure your home base first.','Sichere zuerst die Heimatbasis.')}</p>
 ${list.slice(0,30).map(t=>`<button class="wide secondary small" data-action="focus22" data-id="${t.id}">${names[t.type]} · ${Math.floor(t.x)} / ${Math.floor(t.y)} · ${t.hp>0?n('Hostile','Feindlich'):t.hold===20?'✓':Math.floor(t.hold||0)+' / 20 s'}</button>`).join('')}</section>`
}
