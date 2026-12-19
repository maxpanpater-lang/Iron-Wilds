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
 await p.evaluate(lang=>{const a=window.__IW;a.settings.lang=lang;a.ui.open('map')},lang)
 await p.getByText(lang==='en'?/TERRITORY/:/GEBIETE/).first().waitFor({timeout:4000})
 for(const width of [1366,960,760]){
  await p.setViewportSize({width,height:width>1000?768:600})
  for(const id of ['signals','omega','sectors']){
   await p.locator('[data-action=tabs25][data-id='+id+']').click({timeout:3000})
   assert.equal(await p.locator('.atlas25').evaluate(el=>el.scrollWidth<=el.clientWidth+2),true)
  }
  if(width===1366)await p.screenshot({path:'.qa/map-'+lang+'.png'})
 }
 await p.keyboard.press('Escape')
}
assert.deepEqual(errors,[]);console.log('PASS map')
}finally{await browser.close();server.httpServer.close()}
