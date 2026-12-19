import type {Building,Simulation,Unit} from './sim'
type Point={x:number,y:number}
const d=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y)
export const fleetBase=(b:Building)=>['deploy','carrier','depot'].includes(b.type)
export const profile=(b:Building,id:number)=>b.kit===id
export const flight=(u:Unit)=>u.type==='drone21'
export const commandTypes=['deploy','carrier','depot','tesla','pulse','batteryHQ','plasma','clinic','foundryUAV','bunker','radar21']
export const active=(b:Building)=>b.power&&b.on&&b.hp>0
export function scouts(s:Simulation){
 const ids=new Set(s.s.buildings.filter(b=>active(b)&&b.order==='scout').map(b=>b.id))
 return s.s.units.filter(u=>ids.has(u.home)&&u.hp>0).map(u=>({x:u.x,y:u.y,r:flight(u)?14:10}))
}
export function service(s:Simulation,b:Building,dt:number){
 if(b.type==='clinic'){
  b.timer=Math.max(0,b.timer-dt)
  const p=s.s.player
  if(p.hp>0&&p.hp<100&&d(b,p)<=s.range(b)&&!b.timer){
   if(!(b.inv.water>0)){b.status='noInput';return}
   b.inv.water--;p.hp=Math.min(100,p.hp+(b.kit===3?15:10)*b.level)
   b.timer=b.kit===2?1:2;b.status='working'
   s.effects.push({x:b.x,y:b.y,tx:p.x,ty:p.y,color:'#69ffb5',life:.3,side:'friendly'})
  }
 }
 if(b.type==='foundryUAV'){b.timer=Math.max(0,b.timer-dt);if(b.timer)b.status='working'}
 if(b.type==='radar21'&&b.kit===3){
  b.timer-=dt
  if(b.timer<=0){b.timer=1;for(const e of s.s.enemies)if(d(b,e)<=s.range(b))e.litUntil=s.s.time+1.1}
 }
}
export function absorb(s:Simulation,b:Building,amount:number){
 if(b.type==='bunker')return amount*(b.kit===2?.75:1)
 const cover=s.s.buildings.find(t=>t.type==='bunker'&&active(t)&&d(b,t)<=s.range(t))
 if(!cover)return amount
 const taken=Math.min(cover.hp,amount*(cover.kit===3?.45:.3))
 cover.hp-=taken;return amount-taken
}
export function refit(s:Simulation,b:Building){
 const f=s.s.buildings.find(t=>t.type==='foundryUAV'&&active(t)&&!t.timer&&d(b,t)<=s.range(t)&&t.inv.iron>=(t.kit===3?2:4)&&t.inv.copper>=2)
 if(!f)return false
 f.inv.iron-=f.kit===3?2:4;f.inv.copper-=2;f.timer=(f.kit===2?4:8)/f.level;return true
}
export function issue(s:Simulation,b:Building,order:string,p:Point){
 const group=fleetBase(b)&&b.groupOrder
 const members=group?s.s.buildings.filter(t=>fleetBase(t)&&t.groupOrder):[b]
 if(!members.length||members.some(t=>order!=='home'&&order!=='escort'&&(d(t,p)>s.range(t)||(order==='route'&&(t.patrol?.length||0)>=8))))return false
 for(const t of members){
  const pt={x:p.x,y:p.y}
  t.patrol=order==='route'?[...(t.order==='route'?t.patrol||[]:[]),pt]:[]
  t.order=order;t.zone=['escort','home'].includes(order)?{x:t.x,y:t.y}:pt
  for(const u of s.s.units)if(u.home===t.id){u.path=[];u.pathTimer=0;u.task=undefined;(u as any).patrolIndex=0}
 }
 return true
}
export function mission(s:Simulation,u:Unit,b:Building,dt:number){
 const air=flight(u),tank=u.type==='tank',r=s.range(b),speed=u.speed*(b.kit===2?1.35:1)
 const move=(p:Point,kind:string,stop:number)=>{
  if(d(u,p)<=stop){u.path=[];u.task=undefined;return true}
  if(!u.task||u.task.kind!==kind||d((u as any).goal21||u.task.dest,p)>2){
   let dest={x:p.x,y:p.y}
   if(!air&&!s.walkable(Math.floor(p.x),Math.floor(p.y))){
    const options:Point[]=[]
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
     const x=Math.floor(p.x)+i,y=Math.floor(p.y)+j
     if(s.walkable(x,y))options.push({x:x+.5,y:y+.5})
    }
    dest=options.sort((a,c)=>d(a,p)-d(c,p)||d(a,u)-d(c,u))[0]||dest
   }
   u.path=[];u.pathTimer=0;u.task={kind,dest}
   ;(u as any).goal21={x:p.x,y:p.y}
  }
  if(air){u.angle=Math.atan2(p.y-u.y,p.x-u.x);const n=Math.min(speed*dt,d(u,p));u.x+=Math.cos(u.angle)*n;u.y+=Math.sin(u.angle)*n}
  else if(s.navigate(u,u.task.dest,dt,speed)){u.task=undefined;return true}
  return false
 }
 const cap=air?16:tank?6:12
 const atBase=d(u,b)<4
 if(atBase)u.hp=Math.min(u.maxHp,u.hp+dt*4)
 if((!u.rounds&&b.order!=="scout")||b.order==="home"){
  if(!atBase&&d(u,s.findExit(b))>1){move(s.findExit(b),'return',1);return}
  if(!u.rounds){
   const item=tank?'shells':'ammo'
   const n=air?cap:Math.min(cap,Math.floor(b.inv[item]||0))
   if(!n){b.status='noAmmo';return}
   if(!air)b.inv[item]-=n
   u.rounds=n;u.timer=Math.max(u.timer,1.3)
  }
  if(b.order==='home')return
 }
 const route=b.patrol||[],idx=((u as any).patrolIndex||0)%Math.max(route.length,1)
 let point=route[idx]||b.zone
 if(b.order==='escort'){
  const convoys=[...s.frontier.data.convoys.filter(t=>!t.lost),...s.freight.data.trucks.filter(t=>t.hp>0)].filter(t=>d(t,b)<=r).sort((a,c)=>d(a,u)-d(c,u))
  point=convoys[0]||b
 }
 const scout=b.order==='scout',assault=b.order==='strike'
 const target=scout?undefined:s.s.enemies.filter(e=>e.hp>0&&d(e,point)<(assault?10:b.order==='escort'?8:r)&&d(e,b)<r*1.6).sort((a,c)=>d(a,u)-d(c,u))[0]||
  ((!b.order||assault)?s.s.sites.find(t=>!t.looted&&t.hp>0&&['machine','animal','bandit','barricade'].includes(t.type)&&d(t,point)<7):undefined)
 if(target){
  if(d(target,u)>(tank?9:air?6:u.type==='jeep'?7:5)||!s.lineClear(u,target,air)){move(target,'attack',.5);return}
  u.angle=Math.atan2(target.y-u.y,target.x-u.x)
  if(u.timer<=0){
   u.rounds=(u.rounds||1)-1;u.timer=tank?1.5:air?.55:.7
   s.damage(target,(tank?100:air?18:u.type==='jeep'?30:20)*(b.kit===3?1.3:1))
   s.combatSound('shot',tank?'mortar':'bullet',u)
   s.effects.push({x:u.x,y:u.y,tx:target.x,ty:target.y,life:.15,side:'friendly',color:air?'#74ffdf':tank?'#ff985b':'#ffd38d'})
  }
  return
 }
 if(route.length){if(move(point,'patrol',1.4))(u as any).patrolIndex=idx+1;return}
 const a=u.id*2.4+Math.floor(s.s.time/8)*1.7
 const rad=scout?1:b.order==='escort'?2:4
 move({x:point.x+Math.cos(a)*rad,y:point.y+Math.sin(a)*rad},'patrol',1)
}
