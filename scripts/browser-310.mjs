import {chromium} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import fs from 'node:fs'
fs.mkdirSync('.qa',{recursive:true})
const dir=process.env.IW_DIST||'dist'
const server=await preview({build:{outDir:dir},preview:{host:'127.0.0.1',port:5193,strictPort:true}})
const browser=await chromium.launch({executablePath:process.env.IW_CHROME})
try{
 const p=await browser.newPage({viewport:{width:1280,height:800}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url().slice(0,100))})
 p.on('console',m=>{if(m.text().includes('Atlas fallback'))errors.push('atlas')})
 await p.goto(process.argv[2]||'http://127.0.0.1:5193/?qa=1',{timeout:75000})
 await p.waitForFunction(()=>window.__IW?.ui)
 await p.evaluate(()=>{let a=window.__IW;a.newGame('ORDER21','normal');a.settings.hints=false;a.ui.open('');a.ui.render()})
 await p.waitForFunction(()=>window.__IW.renderer.chunks.size>=6)
 const count=await p.evaluate(()=>{
 const a=window.__IW,s=a.sim;a.view.follow=false;a.view.cx=0;a.view.cy=0;a.view.zoom=1.22
 s.tick=()=>{};s.s.time=120;s.s.enemies=[];s.s.buildings=[];s.s.units=[];s.s.sites=[]
 const kinds=['animal','bandit','machine','emplacement','warden','echo','sovereign','bastion','tempest','harvester']
 kinds.forEach((key,i)=>{
 const x=(i%5-2)*3,y=i>=5?-.6:-3
 const e=s.spawnEnemy(x,y,i<3?key:'machine',undefined,true,i>=4)
 Object.assign(e,{x,y,role:i===3?'emplacement':'normal',bossKind:i>=4?key:undefined,angle:.5,hp:100,maxHp:100})
 s.damage(e,15)
 })
 const keys='wood stone ironOre copperOre coal scrap limestone sand quartz clay bauxite tinOre goldOre oil water sulfur salt lithiumOre nickelOre graphite manganese titaniumOre tungstenOre diamond rareOre uraniumOre'.split(' ')
 keys.forEach((key,i)=>{
 const x=i%13-7,y=1+Math.floor(i/13)*2
 s.world.cache.set(x+','+y,{amount:4,node:key,biome:'grass',v:.5})
 if(s.mineAt(x,y,2,{x:x+.5,y:y+1.5})!==2)throw Error(key)
 })
 s.s.time+=.1
 return s.strikes.length
 })
 assert.equal(count,26)
 const shot=async n=>{await p.waitForTimeout(500);await p.screenshot({path:'.qa/'+n+'.png'})}
 await shot('impacts')
 assert.equal(await p.evaluate(()=>{const s=window.__IW.sim;for(const e of [...s.s.enemies])s.damage(e,1e6);s.s.time+=.18;return s.enemyDeaths.length}),10)
 await shot('kills')
 await p.evaluate(()=>{window.__IW.sim.s.time+=.46})
 await shot('wrecks')
 await p.evaluate(()=>{const s=window.__IW.sim;delete s.tick;s.tick(9)})
 assert.deepEqual(await p.evaluate(()=>{const s=window.__IW.sim;return [s.strikes.length,s.enemyDeaths.length]}),[0,0])
 assert.deepEqual(errors,[]);console.log('PASS 26 materials, 10 enemy cases and cleanup')
}finally{await browser.close();server.httpServer.close()}
