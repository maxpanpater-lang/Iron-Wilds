import assert from 'node:assert/strict'
import {VisualBudget} from '../src/visual-budget'

const b=new VisualBudget()
let now=0,x=0
function frame(ms:number,move=true,on=true){
  now+=ms
  if(move)x+=.4
  b.begin(now,ms,on,x,0,.5)
}
for(let i=0;i<180;i++)frame(16)
assert.equal(b.tier,0)
frame(90)
frame(16)
assert.equal(b.scale(1),1)
for(let i=0;i<8;i++)frame(85)
assert.equal(b.tier,2)
assert.equal(b.scale(1),.55)
assert.equal(b.refresh(120,120,now+22),false)
assert.equal(b.refresh(360,120,now+22),true)
for(let i=0;i<10;i++)frame(60,false)
assert.equal(b.scale(1),1)
for(let i=0;i<320;i++)frame(16,false)
assert.equal(b.tier,0)
for(let i=0;i<200;i++)frame(100,true,false)
assert.equal(b.scale(1),1)
assert.ok(b.refresh(0,120,now+50))
console.log('PASS idle detail, isolated spikes, overload, refresh deadline, recovery and opt-out')
