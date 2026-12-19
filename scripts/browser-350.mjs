import {chromium} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import fs from 'node:fs'
fs.mkdirSync('.qa',{recursive:true})
const server=await preview({build:{outDir:process.env.IW_DIST||'dist'},preview:{host:'127.0.0.1',port:5191,strictPort:true}})
const browser=await chromium.launch({executablePath:process.env.IW_CHROME})
try{
 const p=await browser.newPage({viewport:{width:1920,height:1080}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('requestfailed',q=>console.log('failed',q.failure()?.errorText,q.url().slice(0,80)))
 p.on('console',m=>{if(m.text().includes('Atlas fallback'))errors.push('atlas')})
 await p.goto(process.argv[2]||'http://127.0.0.1:5191/?qa=1',{timeout:60000})
 await p.waitForFunction(()=>window.__IW?.ui)
 const shot=async n=>{await p.waitForTimeout(1000);await p.screenshot({path:'.qa/'+n+'.png'})}
 
 await p.evaluate(()=>{let a=window.__IW;a.ui.open('options');a.ui.render()})
 await p.locator('#effectsLevel').selectOption('0');assert.equal(await p.evaluate(()=>window.__IW.view.effectsLevel),0);await p.locator('#effectsLevel').selectOption('1');await p.locator('#quality').selectOption('ultra',{timeout:5000})
 
 for(const id of ['cast','mirror','bloom']){
  await p.locator('#'+id).uncheck();assert.equal(await p.evaluate(id=>window.__IW.view[id],id),false)
  await p.locator('#'+id).check()
 }
 await p.locator('#cloudDensity').selectOption('1')
 await p.locator('#cloudShadows').uncheck()
 assert.equal(await p.evaluate(()=>window.__IW.view.cloudShadows),false)
 await p.locator('#cloudShadows').check()
 
 await p.evaluate(()=>{let a=window.__IW;a.newGame('ORDER21','normal');a.settings.hints=false;a.ui.open('');a.ui.render()})
 
 await p.waitForFunction(()=>window.__IW.renderer.chunks.size>=6)
 
 await p.evaluate(()=>{
 const a=window.__IW,s=a.sim;a.view.follow=false;a.view.cx=0;a.view.cy=0;a.view.zoom=1.04;a.renderer.weatherOverride='clear'
 s.s.buildings=[];s.s.units=[];s.s.time=120
 for(const [k,x,y] of [['streetlamp',-2,1],['streetlamp',5,1],['hq',-3,-3],['warehouse',-7,-3],['logistics',-4,3],['generator',7,-3],['smelter',3,-3],['miner',3,3],['turret',8,2],['tesla',9,-1],['lab',-8,3],['radar21',7,5],['solar',5,-6],['accumulator',0,-6],['workshop',-4,-6],['generator',-7,-6],['pole',0,2],['pole',0,-2]]){
 const b=s.create(k,x,y);if(k==='generator')b.inv.wood=50;if(k==='turret')b.inv.ammo=80;b.power=true;b.connected=true;b.level=1+(b.id%5);b.hp=s.def(b).hp*b.level
 }
 for(let x=-15;x<=15;x++)s.s.roads[x+',0']='asphaltroad'
 for(let i=-9;i<=9;i++){s.create('wall',i,-8);s.create('wall',i,7)}
 for(let i of [-5,-4,-3,-2,2,3,4,5])s.create('wall',-11,i)
 s.s.player.x=-.5;s.s.player.y=1.5
 s.s.enemies=[];s.rebuildNetworks();s.updatePower(.1)
 for(const b of s.s.buildings)if(['miner','logistics'].includes(b.type))s.ensureFleet(b,5)
 })

 await p.mouse.move(1919,1079)
 await p.evaluate(()=>{
 const a=window.__IW,s=a.sim
 for(let x=-4;x<=4;x++)for(let y=-3;y<=3;y++)s.explored.add(x+','+y)
 for(const x of [-10,-1,6])for(let y=-7;y<7;y++)s.s.roads[x+','+y]='asphaltroad'
 for(const [k,x,y] of [['gatling',10,4],['turret',10,-4],['gatling',8,-6],['turret',5,5],['solar',2,5],['solar',-1,5],['tesla',10,1],['generator',-8,5]]){
 const b=s.create(k,x,y);b.inv.ammo=120;b.inv.wood=50;b.power=true;b.connected=true;b.level=1+(b.id%5);b.hp=s.def(b).hp*b.level
 }
 s.rebuildNetworks();s.updatePower(.1)
 a.view.zoom=.89;a.view.cy=0;a.view.cx=0
 a.renderer.weatherOverride='cloudy'
 })
 await p.waitForTimeout(1600)
 
 const hidden=await p.addStyleTag({content:'#ui{visibility:hidden!important}'})
 await p.evaluate(()=>{const a=window.__IW;a.sim.tick=()=>{};a.view.zoom=1.15})
 async function scene(n,t,weather,zoom){
 await p.evaluate(([t,weather,zoom])=>{const a=window.__IW;a.sim.s.time=t;a.renderer.weatherOverride=weather;a.view.zoom=zoom},[t,weather,zoom])
 await shot(n)
 }
 await scene('Ashfall',101,'cloudy',1.14)
 await p.evaluate(()=>{let a=window.__IW,s=a.sim
 for(const [id,x,y] of [[9001,13,-4],[9002,12,2],[9003,15,4],[9004,13,5]])s.expansion.data.wrecks.push({id,x,y,type:'generator',born:0,salvaged:false})
 a.view.cx=8
 })
 await scene('Burn',106,'clear',1.46)
 await p.evaluate(()=>{const a=window.__IW;a.view.cx=0;let s=a.sim
 for(let i=0;i<18;i++){const x=14+(i%4)*2+Math.cos(i),y=-5+Math.floor(i/4)*2.6
 const e=s.spawnEnemy(x,y,'machine',undefined,true,i===5);if(e)Object.assign(e,{angle:3.14,...(i===5?{bossKind:'tempest'}:{})})}
 })
 await scene('Assault',112,'cloudy',.94)
 await p.evaluate(()=>{let a=window.__IW;a.view.cx=9;a.view.cy=1})
 for(let i=0;i<6;i++)await scene('Sky'+i,126.1+i*.11,'clear',.95)
 await p.evaluate(()=>{let a=window.__IW;a.view.cx=0;a.view.cy=0})
 await scene('Neon',350,'rain',1.22)
 await hidden.evaluate(el=>el.remove())
 await p.evaluate(()=>{let a=window.__IW;a.ui.open('options');a.ui.render()})
 await p.locator('#ash').uncheck()
 assert.equal(await p.evaluate(()=>window.__IW.view.ash),false)
 assert.deepEqual(errors,[])
}finally{await browser.close();server.httpServer.close()}
