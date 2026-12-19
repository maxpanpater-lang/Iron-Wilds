import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:5188,strictPort:true}});
import fs from 'node:fs';
fs.mkdirSync('test-results-203',{recursive:true});
const b=await chromium.launch({executablePath:process.env.IW_CHROME});
try{
const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
await p.goto(process.argv[2]||'http://127.0.0.1:5188/?qa=1');
await p.waitForFunction(()=>window.__IW?.ui,null,{timeout:15000});
await p.evaluate(()=>{let a=window.__IW;a.newGame('READABILITY','normal');a.ui.open('');a.settings.hints=false;a.ui.render()});
await p.waitForFunction(()=>window.__IW.renderer.chunks.size>=6);
for(let [width,height]of [[1366,768],[960,600],[1920,1080]]){
await p.setViewportSize({width,height});await p.locator('.utility-menu summary').click();
const target=p.locator('.utility-menu [data-action=operations]');
console.log(width,await target.evaluate(el=>{let r=el.getBoundingClientRect();return [r.x,r.y,document.elementFromPoint(r.x+10,r.y+10)?.outerHTML.slice(0,90)]}));
await p.screenshot({path:'test-results-203/menu'+width+'.png'});
await target.click({timeout:2000});assert.equal(await p.evaluate(()=>window.__IW.screen),'operations');await p.keyboard.press('Escape');
}
await p.locator('.utility-menu summary').focus();await p.keyboard.press('Space');assert.ok(await p.locator('.utility-menu[open]').count());await p.keyboard.press('Escape');assert.equal(await p.locator('.utility-menu[open]').count(),0);
await p.keyboard.down('w');await p.keyboard.press('r');await p.keyboard.up('w');await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>window.__IW.keys.has('KeyW')),false);
assert.deepEqual(errors,[]);console.log('PASS');
}finally{await b.close();server.httpServer.close()}
