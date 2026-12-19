import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:5190,strictPort:true}})
const browser=await chromium.launch({executablePath:process.env.IW_CHROME})
try{
const p=await browser.newPage({viewport:{width:1366,height:768}}),errors=[]
p.setDefaultTimeout(45000);p.on('pageerror',e=>{errors.push(String(e));console.log(String(e))})
await p.goto(process.argv[2]||'http://127.0.0.1:5190/?qa=1')
await p.waitForFunction(()=>window.__IW?.ui)
await p.evaluate(()=>{let a=window.__IW;a.newGame('ORDER21','normal');a.ui.open('');a.settings.hints=false;a.sim.s.player.inv={steel:100,circuits:30};a.ui.render()})
for(const lang of ['en','de']){
 await p.evaluate(lang=>{const a=window.__IW;a.settings.lang=lang;a.ui.action('build-defense')},lang)
 await p.waitForTimeout(200)
 console.log(lang,await p.locator('.sidepanel').innerText().then(x=>x.slice(-100)))
 await p.evaluate(()=>{const a=window.__IW;let x=-12;for(const id of ['carrier','depot','plasma','pulse','clinic','foundryUAV','bunker','radar21','batteryHQ']){const b=a.sim.s.buildings.find(b=>b.type===id)||a.sim.create(id,x,8);x+=3;a.ui.select(b.id);if(!document.querySelector('.iw-command'))throw Error(id)}a.ui.select(a.sim.s.buildings.find(b=>b.type==='carrier').id)})
 await p.locator('[data-action=orders21][data-id=scout]').click()
 await p.locator('#worldmap').click({position:{x:330,y:200}})
 assert.equal(await p.evaluate(()=>window.__IW.sim.s.buildings.find(b=>b.type==='carrier').order),'scout')
 await p.locator('[data-action=orders21][data-id=home]').click()
 await p.locator('[data-action=kit21][data-id="'+(lang==='en'?2:3)+'"]').click()
 await p.screenshot({path:'.qa/order-'+lang+'.png'})
 await p.keyboard.press('Escape')
}
assert.deepEqual(errors,[]);console.log('PASS command UI')
}finally{await browser.close();server.httpServer.close()}

