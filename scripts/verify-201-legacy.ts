import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Simulation} from '../src/sim';
(globalThis as any).assert=assert;
const results:any[]=[];
const app:any={newGame(seed:string,difficulty:string,custom?:any){this.sim=new Simulation(undefined,seed,difficulty,custom);},settings:{},view:{},ui:{render(){},renderOverlay(){}}};
(globalThis as any).window={__IW:app};
const page={evaluate:async(fn:any,arg?:any)=>fn(arg)};
const excluded=['page.locator','page.keyboard','page.mouse','page.setViewport','page.screenshot','document.','a.ui.open','a.ui.select','a.ui.action','a.ui.renderHud','a.ui.renderTips','window.__IW.ui.','await drag('];
for(const file of ['verify-inventory.mjs','verify-director.mjs','verify-frontier124.mjs','verify-guidance.mjs']){
 const source=fs.readFileSync('scripts/'+file,'utf8'),a=source.indexOf('async function reset'),b=source.indexOf('async function check',a),setup=source.slice(a,b);
 const tests=source.split('\n').filter(line=>line.startsWith('await check(')&&!excluded.some(x=>line.includes(x)));
 const check=async(name:string,fn:any,test?:any)=>{const before=performance.now();try{await reset();let result=await fn();if(test)test(result);results.push({file,name,status:'pass',ms:performance.now()-before,result});console.log('PASS',file,name);}catch(e){results.push({file,name,status:'fail',ms:performance.now()-before,error:String(e)});console.log('FAIL',file,name,String(e));}fs.writeFileSync('test-results-201/legacy.json',JSON.stringify({environment:'Direct real Simulation callbacks; no browser or layout assertions',results},null,2));};
 let reset:any;
 reset=await eval('(async()=>{'+setup.replaceAll("import('/src/","import('../src/")+';return reset;})()');
 for(const line of tests)await eval('(async()=>{'+line.replaceAll("import('/src/","import('../src/")+'})()');
}
console.log('TOTAL',results.length,'PASS',results.filter(r=>r.status==='pass').length,'FAIL',results.filter(r=>r.status==='fail').length);

if(results.some(r=>r.status==='fail'))process.exitCode=1;
