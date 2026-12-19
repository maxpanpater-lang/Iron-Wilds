import {JSDOM} from 'jsdom';
import {createCanvas} from '@napi-rs/canvas';
import {transform} from 'esbuild';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {UI} from '../src/ui';
import {Simulation} from '../src/sim';
import {SaveStore} from '../src/save-store';
import {WEAPONS} from '../src/expansion';
import {BUILDINGS,ITEMS,TEXT,name} from '../src/data';
import {isRoad} from '../src/terrain';
Object.assign(globalThis,{SaveStore,Simulation,WEAPONS,BUILDINGS,ITEMS,TEXT,name,isRoad});
const dom=new JSDOM('<!doctype html><html><body><div id="ui"></div></body></html>',{url:'https://iron-wilds.test/',pretendToBeVisual:true}),win=dom.window;
for(const k of ['window','document','HTMLElement','HTMLInputElement','HTMLSelectElement','HTMLTextAreaElement','localStorage','Event','MouseEvent']) (globalThis as any)[k]=k==='window'?win:k==='document'?win.document:(win as any)[k];
Object.assign(globalThis,{innerWidth:1440,innerHeight:960,matchMedia:()=>({matches:false,addEventListener(){},removeEventListener(){}})});
const canvasMap=new WeakMap<any,any>();win.HTMLCanvasElement.prototype.getContext=function(){let native=canvasMap.get(this);if(!native){native=createCanvas(this.width||300,this.height||150);canvasMap.set(this,native);const ctx=native.getContext('2d'),draw=ctx.drawImage.bind(ctx);ctx.drawImage=(img:any,...args:any[])=>draw(canvasMap.get(img)||img,...args);}return native.getContext('2d') as any;};
const main=fs.readFileSync('src/main.ts','utf8'),source=main.slice(main.indexOf('class App {'),main.lastIndexOf('new App();'));
const compiled=await transform(source,{loader:'ts',format:'esm'}),App=eval('(()=>{'+compiled.code+';return App;})()');
const app:any=Object.create(App.prototype);
Object.assign(app,{sim:new Simulation(undefined,'REST-UI'),keys:new Set(),touchKeys:new Set(),screen:'',panel:'',paused:false,shoot:false,mine:false,painting:false,lastPaint:'',accumulator:0,saveTimer:0,lastAlarm:-999,autoSavePending:false,view:{width:1440,height:960,zoom:.5,cx:0,cy:0,follow:false,hover:{x:0,y:3},lang:'en',weatherEffects:'off',networkOverlay:'none'},renderer:{weather:{kind:'clear'},drawMap(){},chunks:new Map(),streaming:{bind(){}},resetMotion(){}},settings:{lang:'en',hints:false,assistantSound:false,music:false,sound:false,ambience:false,volume:.2,musicVolume:.38,ambienceVolume:.65,adaptiveResolution:true,grid:false,tip:0,weatherEffects:'off'},guideSound(){},unlockAudio(){}});
app.saves=new SaveStore(()=>win.localStorage,Simulation.validate);
const u=new UI(app);app.ui=u;
const results:any[]=[];
async function check(label:string,fn:()=>any){try{const result=await fn();results.push({label,status:'pass',result});console.log('PASS',label,JSON.stringify(result));}catch(e){results.push({label,status:'fail',error:String(e)});console.log('FAIL',label,String(e));}fs.mkdirSync('test-results-201',{recursive:true});fs.writeFileSync('test-results-201/ui.json',JSON.stringify({environment:'JSDOM, real UI and extracted actual App methods; no browser layout or input-event integration',results},null,2));}
function press(code:string,target:HTMLElement=document.body){app.keyDown({code,target,repeat:false,shiftKey:false,preventDefault(){}});}

await check('The actual import method rejects corrupt saves before replacing the live run',async()=>{const old=app.sim,raw=JSON.parse(old.serialize());raw.research={id:'not-a-tech',progress:0};await app.importSave({size:1000,text:async()=>JSON.stringify(raw)});assert.equal(app.sim,old);old.tick(.05);assert.ok(document.body.textContent.includes('Invalid')||document.body.textContent.includes('Ungültig'));return true;});
await check('Journal shows four Meridian nodes and links directly to P in both languages',()=>{for(const lang of ['en','de']){app.settings.lang=lang;app.view.lang=lang;u.open('objectives');assert.ok(document.querySelector('[data-action="campaign"]'));assert.match(u.overlay.textContent!,/0 \/ 4/);assert.ok(!u.overlay.textContent!.includes(' / 12'));document.querySelector<HTMLButtonElement>('[data-action="campaign"]')!.click();assert.equal(app.screen,'campaign');}return true;});
await check('Reserve editor applies integer quantities and lists real consuming factories',()=>{const s=app.sim;s.create('steelworks',5,5).recipe='steel';u.limitItem='iron';u.open('resource-limits');assert.ok(document.body.textContent!.includes('Stahlwerk'));const input=document.querySelector<HTMLInputElement>('#resource-reserve-value')!;input.value='42';document.querySelector<HTMLButtonElement>('[data-action="reserve-apply"]')!.click();assert.equal(s.budget.reserve('iron'),42);document.querySelector<HTMLInputElement>('#resource-reserve-value')!.value='-5';document.querySelector<HTMLButtonElement>('[data-action="reserve-apply"]')!.click();assert.equal(s.budget.reserve('iron'),42);return true;});
await check('Tutorial Show me opens the actual Meridian board',()=>{app.settings.hints=true;app.sim.expansion.data.lesson={step:16,walked:5,last:{x:0,y:0},inspected:true};u.open('');u.action('tutorial-focus');assert.equal(app.screen,'campaign');return true;});
await check('All revised menus still render in both languages',()=>{const screens=['inventory','research','campaign','objectives','resource-limits','options'];for(const lang of ['en','de'])for(const screen of screens){app.settings.lang=lang;app.view.lang=lang;u.open(screen);assert.ok(!u.overlay.textContent!.includes('undefined'));assert.ok(!u.overlay.textContent!.includes('NaN'));}return{combinations:12};});
if(results.some(r=>r.status==='fail'))process.exitCode=1;
