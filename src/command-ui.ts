import type {UI} from './ui'
import type {Building,Simulation} from './sim'
import type {Names} from './data'
import {commandTypes,fleetBase,active} from './command'
export const orders:Record<string,Names>={guard:['Defend','Verteidigen'],route:['Add patrol point','Patrouillenpunkt +'],strike:['Attack sector','Sektor angreifen'],escort:['Escort convoy','Konvoi begleiten'],scout:['Recon','Aufklären'],home:['Recall','Zurückrufen']}
export function controls(u:UI,b:Building){
 if(!commandTypes.includes(b.type))return ''
 const s=u.sim(),n=(en:string,de:string)=>u.n([en,de]),fleet=fleetBase(b)
 const choices=[n('Reach +25%','Reichweite +25%'),...(fleet?[n('Speed +35%','Tempo +35%'),n('Damage +30%','Schaden +30%')]:
 b.type==='clinic'?[n('Double rate','Doppeltes Tempo'),n('Healing +50%','Heilung +50%')]:
 b.type==='bunker'?[n('Hull −25% damage','Hülle −25% Schaden'),n('Absorb 45%','45% übernehmen')]:
 b.type==='foundryUAV'?[n('Double rate','Doppeltes Tempo'),n('Half iron','Halber Eisenbedarf')]:
 b.type==='radar21'?[n('Wide scan +50%','Weitscan +50%'),n('Mark targets +10%','Ziele markieren +10%')]:
 [n('Cycle −20%','Zyklus −20%'),n('Damage +30%','Schaden +30%')])]
 const units=s.s.units.filter(t=>t.home===b.id)
 return `<section class="iw-command"><div class="eyebrow">◈ ${n('FIELD COMMAND','EINSATZLEITUNG')} · ${s.range(b).toFixed(0)} ${n('tiles','Felder')}</div>
 ${fleet||b.type==='batteryHQ'?`<p>${b.order?u.n(orders[b.order]):n('Local defense','Nahverteidigung')} · ${Math.round(b.zone.x)} / ${Math.round(b.zone.y)}</p>
 <div class="iw-grid">${(fleet?Object.keys(orders):['strike']).map(k=>`<button class="secondary small ${b.order===k?'iw-on':''}" data-action="orders21" data-id="${k}">${u.n(orders[k])}</button>`).join('')}</div>
 ${fleet?`<button class="wide secondary small ${b.groupOrder?'iw-on':''}" data-action="group21">${b.groupOrder?'✓':'＋'} ${n('Joint command','Gruppenbefehl')} · ${s.s.buildings.filter(t=>t.groupOrder).length}</button>
 <p class="small">${n('Select a point per order. Escort follows the closest convoy in range. Recall clears the route.','Pro Befehl einen Punkt wählen. Eskorte folgt dem nächsten Konvoi in Reichweite. Rückruf löscht die Route.')}</p>
 <p>${n('Onboard supply','Bordvorrat')} · ${units.map(t=>t.rounds||0).join(' / ')||'—'}</p>`:''}`:''}
 ${b.type==='radar21'?`<button data-action="map" class="wide secondary">${n('View radar','Radar anzeigen')}</button>`:''}
 <p class="small">${n('Choose one kit · 6 steel + 2 circuits per change','Ein Modul wählen · 6 Stahl + 2 Schaltkreise je Wechsel')}</p>
 ${choices.map((v,i)=>`<button class="wide secondary small ${b.kit===i+1?'iw-on':''}" data-action="kit21" data-id="${i+1}" ${b.kit===i+1?'disabled':''}>${b.kit===i+1?'✓ ':''}${v}</button>`).join('')}</section>`
}
export function tactical(c:CanvasRenderingContext2D,s:Simulation,w:number,h:number,center:{x:number,y:number},scale:number,source?:Building){
 const X=(x:number)=>w/2+(x-center.x)*scale,Y=(y:number)=>h/2+(y-center.y)*scale
 c.save()
 const radars=s.s.buildings.filter(b=>active(b)&&b.type==='radar21')
 const link=(s.s.signalUntil||0)>s.s.time;if(radars.length||link){
  for(const e of s.s.enemies)if(e.hp>0&&(link&&Math.hypot(e.x-s.s.player.x,e.y-s.s.player.y)<64||radars.some(b=>Math.hypot(e.x-b.x,e.y-b.y)<s.range(b)))){
   c.fillStyle=e.boss?'#ffd36a':'#ff695f';c.fillRect(X(e.x)-2,Y(e.y)-2,5,5)
  }
  const plan=s.fortress.data.plan
  if(plan){c.save();c.translate(X(plan.target.x),Y(plan.target.y));c.rotate(plan.angle);c.strokeStyle='#ff8669';c.lineWidth=3;c.beginPath();c.moveTo(60,0);c.lineTo(22,0);c.lineTo(30,-7);c.moveTo(22,0);c.lineTo(30,7);c.stroke();c.restore()}
 }
 if(w>200){
  for(const u of s.s.units)if(u.rounds!==undefined){c.fillStyle='#b7ffe6';c.fillRect(X(u.x)-2,Y(u.y)-2,4,4)}
  for(const b of s.s.buildings){
   if(!(source&&(source===b||source.groupOrder&&b.groupOrder))&&!radars.includes(b))continue
   c.strokeStyle=radars.includes(b)?'#8bd5c356':b===source?'#93ffba':'#ffd886';c.lineWidth=1.5
   c.beginPath();c.arc(X(b.x),Y(b.y),s.range(b)*scale,0,Math.PI*2);c.stroke()
   if(!source||radars.includes(b))continue
   c.beginPath();c.moveTo(X(b.x),Y(b.y));for(const p of b.patrol?.length?b.patrol:[b.zone]){c.lineTo(X(p.x),Y(p.y));c.strokeRect(X(p.x)-4,Y(p.y)-4,8,8)}c.stroke()
  }
 }
 c.restore()
}
