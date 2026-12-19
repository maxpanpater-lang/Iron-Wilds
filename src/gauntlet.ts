import type {Simulation} from './sim'
import type {UI} from './ui'
import {BOSSES,type BossKind} from './bosses'
import {reduction} from './sectors'
export const stages:BossKind[]=['warden','echo','sovereign']
export interface Trial {step:number;wave?:number}
export function ready(s:Simulation){
 const d=s.s.trial,f=s.fortress.data
 return s.frontier.data.secured&&s.has('precision')&&reduction(s)>=10&&(d?.step||0)<3&&!d?.wave&&!f.plan&&!s.s.enemies.some(e=>e.raid&&e.hp>0)&&(!s.reclamation.data.finalWave||s.reclamation.data.finished)&&s.s.buildings.some(b=>b.type==='hq'&&b.hp>0)
}
export function startTrial(s:Simulation){
 if(!ready(s))return false
 const d=s.s.trial??={step:0},i=d.step,plan=s.fortress.makePlan(s.s.time+180)
 plan.faction='machine';plan.reason='provocation';plan.strength=1.2+i*.28
 plan.groups=[{type:'machine',boss:true,bossKind:stages[i],count:1,health:Math.round((1800+i*1200)*s.s.custom.hp)},
 {type:'machine',role:['heavy','swarm','breacher'][i],count:[3,9,5][i]},
 {type:'machine',role:['repairer','jammer','artillery'][i],count:1+i}]
 d.wave=plan.wave;s.fortress.data.plan=plan;s.s.nextRaid=plan.at;s.s.raidTarget={...plan.target};s.s.warning=true;s.emit('raidWarning')
 return true
}
export function completeTrial(s:Simulation){
 const d=s.s.trial
 if(!d?.wave||s.fortress.data.defeated!==d.wave||d.step>=3)return
 const hq=s.s.buildings.find(b=>b.type==='hq'&&b.hp>0)
 delete d.wave
 if(!hq)return
 d.step++
 s.drop(hq,{alloy:12*d.step,chips:4*d.step,data:8*d.step})
 s.emit(d.step===3?'trialWon':'trialCleared')
}
export function trialPanel(u:UI){
 const s=u.sim(),d=s.s.trial,i=d?.step||0,p=BOSSES[stages[i]],n=(a:string,b:string)=>u.n([a,b])
 return `<section class="iw-command"><div class="eyebrow">OMEGA · ${i} / 3</div>${p?`<h3 style="color:${p.color}">${u.n(p.n)}</h3><p>${u.n(p.hint)}</p>
 <p>${n('Requires a secured home, precision research and two held sectors. No other assault can be active.','Benötigt gesicherte Heimat, Präzisionsforschung und zwei gehaltene Gebiete. Kein anderer Angriff darf aktiv sein.')}</p>
 ${u.armed?`<p>${n('Confirm the incoming assault. You cannot cancel it after confirmation.','Angriff bestätigen. Danach ist kein Abbruch mehr möglich.')}</p><button class="wide secondary" data-action="arm25">${n('Cancel','Abbrechen')}</button>`:''}
 <button class="wide secondary" data-action="${u.armed?'trial24':'arm25'}" ${ready(s)?'':'disabled'}>${u.armed?n('Confirm assault','Angriff bestätigen'):d?.wave?n('Assault active · H','Angriff aktiv · H'):n('Call assault on HQ · 3 min warning','Angriff auf HQ auslösen · 3 min Vorwarnung')}</button>`:`<h3>✓ ${n('Omega cleared','Omega abgeschlossen')}</h3>`}
 <p>${n('Salvage at HQ after each victory. Final reward gives all combat towers +10% damage.','Beute am HQ nach jedem Sieg. Am Ende erhalten alle Geschütztürme +10 % Schaden.')}</p></section>`
}
