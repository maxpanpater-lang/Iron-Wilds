import assert from 'node:assert/strict'
import {Simulation} from '../src/sim'
import {BUILDINGS,ITEMS} from '../src/data'
const s=new Simulation(undefined,'STEEL35')
const b=s.s.buildings[0]
for(let i=1;i<5;i++){
 const key=s.upgradeTech(b)
 s.s.tech=s.s.tech.filter(k=>k!==key)
 const cost=s.upgradeCost(b)
 for(const [k,v] of Object.entries(cost)){assert.ok(ITEMS[k],k);s.s.player.inv[k]=v}
 assert.equal(s.upgrade(b),false)
 s.s.tech.push(key)
 assert.ok(s.upgrade(b))
 assert.equal(b.level,i+1)
 assert.equal(b.hp,BUILDINGS[b.type].hp*b.level)
 for(const k of Object.keys(cost))assert.equal(s.s.player.inv[k],0)
}
assert.equal(s.upgrade(b),false)
const lamp=s.create('streetlamp',4,4)
assert.equal(s.def(lamp).power,1)
const raw=JSON.parse(s.serialize())
assert.ok(Simulation.validate(raw))
assert.equal(new Simulation(raw).s.buildings[0].level,5)
raw.buildings[0].level=6
assert.equal(Simulation.validate(raw),false)
for(let i=0;i<500;i++)s.burst(b,'explosion')
assert.equal(s.scars.length,64)
assert.ok(s.bursts.length<=128)
console.log('PASS research gates, costs, five levels, lighting, saves and effect bounds')
