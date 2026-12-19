import {test,expect} from '@playwright/test'
test('reflection override works on low and distant views skip the expensive pass',async({page})=>{
 await page.goto('/?qa=1')
 await page.waitForFunction(()=>(window as any).__IW?.ui)
 const result=await page.evaluate(()=>{
 const app=(window as any).__IW
 app.newGame('QA-32','normal')
 app.settings.hints=false
 app.ui.open('')
 app.ui.render()
 const a=(window as any).__IW,s=a.sim,r=a.renderer,v=a.view,c=document.createElement('canvas').getContext('2d')!
 c.canvas.width=512;c.canvas.height=512;c.translate(256,256)
 const w={kind:'rain',wetness:1,wind:1,drift:1,intensity:1}
 r.neon.wet=1
 s.explored.add('0,0')
 s.world.tile(0,0)
 const res=[]
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)s.s.roads[i+','+j]='asphaltroad'
 for(const [quality,zoom,mirror,bloom] of [['low',.5,true,true],['low',.5,false,false],['high',.35,true,true],['high',.5,true,true],['ultra',1,true,true]]){
 let clips=0,glow=0,draw=0
 const ctx=new Proxy(c,{get:(o,k)=>{if(k==='clip')clips++;if(k==='drawImage')draw++;return typeof o[k]==='function'?o[k].bind(o):o[k]},set:(o,k,val)=>{o[k]=val;return true}})
 const view={...v,quality,zoom,mirror,bloom,weatherEffects:'off'}
 const light=r.presentation.light.bind(r.presentation)
 r.presentation.light=(...args:any[])=>{if(args[5]>0)glow++;return light(...args)}
 r.neon.surfaces(ctx,s,view,w,r.presentation,-5,5,-5,5)
 r.presentation.light=light
 res.push({quality,zoom,mirror,clips,glow,draw})
 }

 return res.map(row=>row.clips>0)
 })
 expect(result).toEqual([true,false,false,true,true])
})
test('streaming updates visibility when exploring or zooming within the same chunk',async({page})=>{
 await page.goto('/?qa=1')
 await page.waitForFunction(()=>(window as any).__IW?.ui)
 const result=await page.evaluate(()=>{
 const app=(window as any).__IW
 const stream=new app.renderer.streaming.constructor(new Map())
 const sim={s:{player:{x:0,y:0}},explored:new Set(['0,0'])}
 const view={cx:0,cy:0,zoom:1,width:800,height:600}
 stream.plan(sim,view)
 const first=stream.visible.size
 sim.explored.add('2,0')
 sim.explored.add('0,6')
 stream.plan(sim,view)
 const next=stream.visible.size
 view.zoom=.35
 stream.plan(sim,view)
 return [first,next,stream.visible.size]
 })
 expect(result).toEqual([1,2,3])
})
