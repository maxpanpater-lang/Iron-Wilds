import {Simulation} from '../src/sim'
import {tickSectors,reduction} from '../src/sectors'
import assert from 'node:assert/strict'
const s=new Simulation(undefined,'territory')
s.s.sites=[];s.s.enemies=[];s.explored.add('0,0')
const t:any={x:2,y:2,id:s.s.nextId++,type:'machine',hp:0,looted:true,spawned:true,inv:{}}
s.s.sites.push(t);tickSectors(s,20);assert.equal(reduction(s),0)
s.frontier.data.secured=true;tickSectors(s,20);assert.equal(reduction(s),5)
const count=s.s.sites.length
s.spawnEnemy(2,2,'machine',t.id);tickSectors(s,1);assert.equal(reduction(s),0)
s.s.enemies=[];tickSectors(s,2);assert.equal(s.s.sites.length,count)
assert.ok(Simulation.validate(JSON.parse(JSON.stringify(s.s))))
console.log('PASS sectors, gated capture, contested state and one-time rewards')
