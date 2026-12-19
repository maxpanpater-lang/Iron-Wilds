import assert from 'node:assert/strict'
import {Simulation} from '../src/sim'
import {BUILDINGS,BUILD_ORDER,TECH,ITEMS} from '../src/data'
import {commandTypes,issue,mission,service,scouts} from '../src/command'
const s=new Simulation(undefined,'COMMAND-21')
for(const id of commandTypes){
 const b=BUILDINGS[id];assert.ok(BUILD_ORDER.includes(id)&&b.category==='defense');assert.ok(TECH[b.tech!],id)
 for(const k of Object.keys(b.cost))assert.ok(ITEMS[k],k)
}
const make=(id:string,x=0,y=6)=>{const b=s.create(id,x,y);b.power=true;return b}
const carrier=make('carrier'),tank=make('depot',8),factory=make('foundryUAV',-7)
carrier.groupOrder=tank.groupOrder=true
assert.ok(!issue(s,carrier,'strike',{x:-30,y:6}))
assert.ok(issue(s,carrier,'route',{x:4,y:13}));assert.equal(tank.patrol?.length,1)
for(let i=0;i<3;i++)s.ensureFleet(carrier,5)
assert.equal(s.s.units.filter(t=>t.home===carrier.id).length,3)
const u=s.s.units.find(t=>t.home===carrier.id)!
issue(s,carrier,'scout',{x:20,y:6})
for(let i=0;i<60;i++)mission(s,u,carrier,.1)
assert.ok(u.x>17);assert.ok(scouts(s).length)
issue(s,carrier,'home',carrier)
for(let i=0;i<60;i++)mission(s,u,carrier,.1)
assert.ok(Math.hypot(u.x,u.y-6)<4)
s.s.units.splice(s.s.units.indexOf(u),1)
factory.inv={iron:4,copper:2};s.ensureFleet(carrier,5);assert.equal(factory.inv.iron,0)
const clinic=make('clinic',2,2);clinic.inv.water=1;s.s.player.hp=50;service(s,clinic,.1);assert.equal(s.s.player.hp,60)
const bunker=make('bunker',1,5),before=clinic.hp;s.fortress.damageBuilding(clinic,100);assert.equal(before-clinic.hp,70);assert.equal(bunker.hp,1870)
const pulse=make('pulse',6,1),e=s.spawnEnemy(10,1,'machine',undefined,true);e.x=10;e.y=1
s.lineClear=()=>true;s.fortress.fireOnce(pulse);assert.ok(e.cool>0)
const fire=make('batteryHQ',-6,1);fire.inv.shells=2;s.fortress.fireOnce(fire);assert.equal(fire.inv.shells,2)
issue(s,fire,'strike',e);s.fortress.fireOnce(fire);assert.equal(fire.inv.shells,1)
const raw=JSON.parse(JSON.stringify(s.s));assert.ok(Simulation.validate(raw));assert.ok(Simulation.validate(JSON.parse(JSON.stringify(new Simulation(raw).s))))
raw.buildings[0].kit=8;assert.ok(!Simulation.validate(raw))
console.log('PASS command buildings, group range, recon, recall, replacements, support, EMP, sectors and saves')
