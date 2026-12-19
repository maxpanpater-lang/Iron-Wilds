import type {UI} from './ui';
import type {Simulation} from './sim';
import {MILESTONES} from './operations';
import {ITEMS} from './data';
interface Notice {id:string;kind:'intro'|'ready';remaining:number;}
export class ObjectiveNotices {
 run?:Simulation;cards:Notice[]=[];queue:Notice[]=[];last=0;nextScan=0;intro=false;stamp='';
 constructor(public ui:UI){}
 sync(){const s=this.ui.app.sim;if(this.run===s)return;this.run=s;this.cards=[];this.queue=[];this.intro=false;this.stamp='';this.last=performance.now();const root=document.getElementById('objective-notices');if(root)root.innerHTML='';}
 seen(key:string){return this.ui.sim().s.upgrade!.seen.includes(key);}
 mark(key:string){const s=this.ui.sim();this.ui.toastSeen.add(key);s.expansion.data.seen=[...new Set([...s.expansion.data.seen,key])].slice(-512);}
 ready(id?:string){this.sync();const u=this.ui,s=u.app.sim;if(!s)return;const candidates=id?MILESTONES.filter(m=>m.id===id):MILESTONES;for(const m of candidates){if(m.value(s)<m.goal||s.s.claimed!.includes(m.id)||this.seen('objective-ready:'+m.id))continue;this.mark('objective-ready:'+m.id);this.queue=this.queue.filter(n=>n.id!==m.id);this.cards=this.cards.filter(n=>n.id!==m.id);this.queue.push({id:m.id,kind:'ready',remaining:5000});}}
 dismiss(id:string){this.cards=this.cards.filter(n=>n.id!==id);this.queue=this.queue.filter(n=>n.id!==id);this.stamp='';this.render();}
 tick(now:number){this.sync();const u=this.ui,s=u.app.sim,root=document.getElementById('objective-notices');if(!root)return;const visible=!!s&&!u.app.screen&&!document.hidden;root.hidden=!visible;const elapsed=Math.max(0,Math.min(150,now-this.last));this.last=now;if(!visible)return;
  // Keep focused/hovered notices readable and actionable without expiring underneath the pointer.
  if(!root.matches(':hover')&&!root.contains(document.activeElement))for(const n of this.cards)n.remaining-=elapsed;this.cards=this.cards.filter(n=>n.remaining>0);
  if(now>=this.nextScan){root.style.setProperty('--toast-offset',Math.min(190,u.toasts.offsetHeight)+'px');this.nextScan=now+400;this.ready();if(!this.intro&&s!.s.time>=15&&u.app.settings.hints&&!this.seen('objective-intro')){this.intro=true;this.mark('objective-intro');if(!this.cards.length&&!this.queue.length){const m=MILESTONES.find(m=>!s!.s.claimed!.includes(m.id)&&m.value(s!)<m.goal);if(m)this.queue.push({id:m.id,kind:'intro',remaining:5000});}}}
  while(this.cards.length<(innerWidth<760?1:2)&&this.queue.length){const n=this.queue.shift()!;if(n.kind==='ready')u.app.guideSound('reward');this.cards.push(n);}this.render();
 }
 render(){const u=this.ui,s=u.app.sim,root=document.getElementById('objective-notices');if(!root||!s)return;const stamp=u.app.settings.lang+':'+this.cards.map(n=>[n.id,n.kind,s.s.claimed!.includes(n.id),Math.min(MILESTONES.find(m=>m.id===n.id)!.goal,Math.floor(MILESTONES.find(m=>m.id===n.id)!.value(s)))].join(':')).join('|');if(stamp===this.stamp)return;this.stamp=stamp;
  root.innerHTML=this.cards.map(n=>{const m=MILESTONES.find(m=>m.id===n.id)!,claimed=s.s.claimed!.includes(m.id),ready=n.kind==='ready',value=Math.min(m.goal,Math.floor(m.value(s)));return `<article class="objective-notice ${ready?'ready':''}" data-objective="${m.id}" role="status" aria-live="polite"><button class="objective-dismiss" data-action="objective-dismiss" data-id="${m.id}" aria-label="${u.n(['Dismiss notification','Hinweis schließen'])}">×</button><span class="eyebrow">◇ ${u.n(claimed?['REWARD RECEIVED','BELOHNUNG ERHALTEN']:ready?['OBJECTIVE COMPLETE','ZIEL ERREICHT']:['OBJECTIVES HAVE REWARDS','ZIELE GEBEN BELOHNUNGEN'])}</span><strong>${u.n(m.n)}</strong><p>${u.n(m.desc)}</p>${!ready?`<div class="inline-info"><span>${u.n(['Progress','Fortschritt'])}</span><b>${value} / ${m.goal}</b></div>`:''}<div class="objective-rewards"><small>${u.n(['Reward','Belohnung'])}</small>${Object.entries(m.reward).map(([id,q])=>`<span><i style="--item:${ITEMS[id].c}"></i>+${q} ${u.n(ITEMS[id].n)}</span>`).join('')}</div><button class="wide ${ready&&!claimed?'primary':'secondary'}" data-action="objective-open" data-id="${m.id}"><kbd>J</kbd> · ${u.n(claimed?['View objectives','Ziele ansehen']:ready?['Collect your reward','Belohnung abholen']:['View goals & rewards','Ziele & Belohnungen ansehen'])}</button></article>`;}).join('');
 }
}
