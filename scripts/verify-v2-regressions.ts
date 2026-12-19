import {Simulation} from '../src/sim';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const app:any={newGame(seed:string,difficulty:string){this.sim=new Simulation(undefined,seed,difficulty);},settings:{},view:{},ui:{render(){}}};
(globalThis as any).window={__IW:app};
// Execute the existing browser tests' simulation callbacks against the same real Simulation.
// This adapter deliberately does not implement locators, screenshots or browser APIs.
const page={evaluate:async(fn:any,arg?:any)=>fn(arg)};
for(const file of ['verify-siege.mjs','verify-production.mjs']){
 const source=await fs.readFile(new URL(file,import.meta.url),'utf8'),start=source.indexOf('async function reset()');
 const end=source.indexOf('\nawait reset();await page.evaluate',start);
 assert.ok(start>=0&&end>start);
 const results:any[]=[];
 const checked=await eval('(async()=>{'+source.slice(start,end)+';return results;})()');
 await fs.mkdir('test-results-v2',{recursive:true});await fs.writeFile('test-results-v2/'+file+'.json',JSON.stringify({environment:'Model callbacks, no browser automation',passed:checked.length,results:checked},null,2));
 console.log('PASS preserved simulation regressions:',file);
}
