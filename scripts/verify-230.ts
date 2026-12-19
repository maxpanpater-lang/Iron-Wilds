import {Simulation} from '../src/sim'
import {region,eventAt} from '../src/badlands'
import {interactCache} from '../src/cache-sites'
import assert from 'node:assert/strict'
const s=new Simulation(undefined,'ash')
const seen=new Set<string>()
for(let x=50;x<500;x+=4)for(let y=1;y<110;y+=7){
 const t:any={x,y,id:s.s.nextId++,type:'ruin',hp:1,inv:{},looted:false,spawned:false}
 const k=eventAt(s,t);if(seen.has(k)||s.world.biome(x,y)==='water')continue
 seen.add(k);s.s.player.x=x;s.s.player.y=y;s.s.player.hp=40
 s.s.sites.push(t);interactCache(s,1.3,t);assert.ok(t.cacheOpened)
 if(k==='ash')assert.equal(t.inv.steel,10)
 if(k==='glass')assert.equal(t.inv.circuits,5)
 if(k==='relay')assert.equal(s.s.signalUntil,s.s.time+150)
 if(k==='aid')assert.equal(s.s.player.hp,80)
 if(k==='archive')assert.equal(t.inv.data,8)
}
assert.equal(seen.size,5);assert.equal(region(s,0,0),'');assert.ok(Simulation.validate(JSON.parse(JSON.stringify(s.s))))
console.log('PASS five events, safe landing and persistent signals')
