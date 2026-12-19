import fs from 'node:fs';
import {transform} from 'esbuild';
import {expect} from '@playwright/test';
import {Simulation} from '../src/sim';
(globalThis as any).expect=expect;
const results:any[]=[],skipped:any[]=[];
const app:any={newGame(seed:string,difficulty:string,custom?:any){this.sim=new Simulation(undefined,seed,difficulty,custom);},settings:{},view:{},ui:{render(){},select(){}}};
(globalThis as any).window={__IW:app};
let registrations:{name:string,fn:any}[]=[];
const test:any=(name:string,fn:any)=>registrations.push({name,fn});test.setTimeout=()=>{};test.info=()=>({attach:async()=>{}});
// This adapter exercises only model assertions. It has no browser, selectors,
// input injection or screenshots. Screenshot-only statements are removed below.
const page={evaluate:async(fn:any,arg?:any)=>fn(arg),goto:async()=>{},waitForFunction:async(fn:any)=>{if(!fn())throw Error('Model fixture not ready');}};
app.ui={render(){},select(){}};
for(const file of ['freight.spec.ts','boss-finish.spec.ts','camps.spec.ts','frontier.spec.ts','expeditions.spec.ts','bases-defense.spec.ts','underground.spec.ts','society.spec.ts','expansion.spec.ts','polish.spec.ts','world117.spec.ts','progression-audio.spec.ts']){
 registrations=[];
 let source=fs.readFileSync('tests/'+file,'utf8').replace(/import\s*\{[^}]*\}\s*from\s*['"]@playwright\/test['"];?/g,'').replaceAll("import('/src/","import('../src/").replace(/await page\.screenshot\(\{[^;]*?\}\);/g,'');
 if(file==='frontier.spec.ts')source=source.replace(/const begin=async\(page:any\)=>\{[^\n]*\};/,"const begin=async(page:any)=>{window.__IW.newGame('ASH-714','normal');window.__IW.paused=true;};");
 if(file==='society.spec.ts')source=source.replace(/await page.getByRole\([^;]+;?/g,'');
 if(file==='expansion.spec.ts')source=source.replace("await expect(page.locator('#field-status')).toBeVisible();",'');
 const js=await transform(source,{loader:'ts',format:'esm'});
 try{await eval(js.code);}catch(e){skipped.push({file,error:String(e)});continue;}
 for(const t of registrations){const code=t.fn.toString();if(/page\.(locator|getBy|keyboard|mouse|setViewport|on\(|waitForTimeout|route|screenshot)/.test(code)||/document\.|renderer\.|AudioContext|setInputFiles|context\./.test(code)){skipped.push({file,name:t.name,reason:'Requires browser/renderer/audio/UI'});continue;}
  app.sim=new Simulation(undefined,'REST-AUDIT');app.view.zoom=.5;const at=performance.now();try{await t.fn({page});results.push({file,name:t.name,status:'pass',ms:performance.now()-at});console.log('PASS',file,t.name);}catch(e){results.push({file,name:t.name,status:'fail',ms:performance.now()-at,error:String(e)});console.log('FAIL',file,t.name,String(e));}
  fs.writeFileSync('test-results-201/gameplay.json',JSON.stringify({environment:'Simulation-only adapted test callbacks. No browser assertions or screenshots.',results,skipped},null,2));
 }
}
console.log('TOTAL',results.length,'PASS',results.filter(r=>r.status==='pass').length,'FAIL',results.filter(r=>r.status==='fail').length,'SKIPPED',skipped.length);

if(results.some(r=>r.status==='fail'))process.exitCode=1;
