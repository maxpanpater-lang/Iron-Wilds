import {Simulation} from '../src/sim'
import {startTrial,completeTrial,stages} from '../src/gauntlet'
import assert from 'node:assert/strict'
let s=new Simulation(undefined,'Omega')
assert.ok(!startTrial(s));s.s.tech.push('precision');s.frontier.data.secured=true
s.explored.add('0,0')
for(const x of [2,6])s.s.sites.push({x,y:2,type:'machine',id:s.s.nextId++,spawned:true,hp:0,looted:true,inv:{},hold:20})
for(const boss of stages){
 assert.ok(startTrial(s));assert.ok(!startTrial(s))
 const raw=JSON.parse(JSON.stringify(s.s));assert.ok(Simulation.validate(raw));s=new Simulation(raw)
 const f=s.fortress,p=f.data.plan!;assert.equal(p.groups[0].bossKind,boss)
 assert.equal(p.at,s.s.time+180);s.s.time=p.at
 for(let j=0;j<100&&f.data.plan;j++)f.raids()
 assert.ok(s.s.enemies.some(e=>e.bossKind===boss))
 for(const e of s.s.enemies.filter(e=>e.raid))s.damage(e,1e7)
 s.s.enemies=s.s.enemies.filter(e=>e.hp>0);f.update(1.1);completeTrial(s)
 assert.equal(s.s.trial?.step,stages.indexOf(boss)+1)
}
assert.ok(!startTrial(s));assert.ok(Simulation.validate(JSON.parse(JSON.stringify(s.s))))
console.log('PASS Omega countdown, spawn routing, 3 victories, reload, no replay')
