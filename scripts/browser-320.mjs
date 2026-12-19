import {chromium} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import fs from 'node:fs'
fs.mkdirSync('.qa',{recursive:true})
const server=await preview({build:{outDir:process.env.IW_DIST||'dist'},preview:{host:'127.0.0.1',port:5191,strictPort:true}})
const browser=await chromium.launch({executablePath:process.env.IW_CHROME})
try{
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('requestfailed',q=>console.log('failed',q.failure()?.errorText,q.url().slice(0,80)))
 p.on('console',m=>{if(m.text().includes('Atlas fallback'))errors.push('atlas')})
 await p.goto(process.argv[2]||'http://127.0.0.1:5191/?qa=1',{timeout:60000})
 await p.waitForFunction(()=>window.__IW?.ui)
 const shot=async n=>{await p.waitForTimeout(1000);await p.screenshot({path:'.qa/'+n+'.png'})}
 await shot('menu')
 await p.evaluate(()=>{let a=window.__IW;a.ui.open('options');a.ui.render()})
 await p.locator('#quality').selectOption('ultra',{timeout:5000})
 await shot('graphics')
 for(const id of ['cast','mirror','bloom']){
  await p.locator('#'+id).uncheck();assert.equal(await p.evaluate(id=>window.__IW.view[id],id),false)
  await p.locator('#'+id).check()
 }
 await p.locator('#quality').selectOption('high')
 
 await p.evaluate(()=>{let a=window.__IW;a.newGame('ORDER21','normal');a.settings.hints=false;a.ui.open('');a.ui.render()})
 await shot('start')
 await p.waitForFunction(()=>window.__IW.renderer.chunks.size>=6)
 await shot('loaded')
 await p.evaluate(()=>{
 const a=window.__IW,s=a.sim;a.view.follow=false;a.view.cx=0;a.view.cy=0;a.view.zoom=1.04;a.renderer.weatherOverride='clear'
 s.s.buildings=[];s.s.units=[];s.s.time=120
 for(const [k,x,y] of [['hq',-3,-3],['warehouse',-7,-3],['logistics',-4,3],['generator',7,-3],['smelter',3,-3],['miner',3,3],['turret',8,2],['tesla',9,-1],['lab',-8,3],['radar21',7,5],['solar',5,-6],['accumulator',0,-6],['workshop',-4,-6],['generator',-7,-6],['pole',0,2],['pole',0,-2]]){
 const b=s.create(k,x,y);if(k==='generator')b.inv.wood=50;if(k==='turret')b.inv.ammo=80;b.power=true;b.connected=true
 }
 for(let x=-15;x<=15;x++)s.s.roads[x+',0']='asphaltroad'
 for(let i=-9;i<=9;i++){s.create('wall',i,-8);s.create('wall',i,7)}
 for(let i of [-5,-4,-3,-2,2,3,4,5])s.create('wall',-11,i)
 s.s.player.x=-.5;s.s.player.y=1.5
 s.s.enemies=[];s.rebuildNetworks();s.updatePower(.1)
 for(const b of s.s.buildings)if(['miner','logistics'].includes(b.type))s.ensureFleet(b,5)
 })
 await p.waitForTimeout(6000);await shot('base')
 await p.evaluate(()=>window.__IW.sim.s.time=360)
 await shot('night')
 await p.evaluate(()=>{const a=window.__IW;a.renderer.weatherOverride='rain';a.sim.s.time=375})
 await shot('rain')
 await p.evaluate(()=>{const a=window.__IW; if(a.renderer.neon.wet<.6)throw Error('missing rain'); a.renderer.weatherOverride='clear';a.sim.s.time+=10})
 await shot('drying')
 await p.evaluate(()=>{const a=window.__IW; if(a.renderer.neon.wet>=.85||a.renderer.neon.wet<.2)throw Error('drying')})
 
 await p.evaluate(()=>{let a=window.__IW; a.ui.action('build-defense')})
 await shot('build')
 assert.deepEqual(errors,[]);console.log('PASS graphics')
}finally{await browser.close();server.httpServer.close()}
