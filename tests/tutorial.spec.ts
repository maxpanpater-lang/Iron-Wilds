import {test,expect} from '@playwright/test';
async function start(page:any){await page.goto('/?qa=1');await page.waitForFunction(()=>(window as any).__IW?.ui);await page.evaluate(()=>{const a=(window as any).__IW;a.newGame('TUTORIAL-110','normal');a.screen='';a.paused=true;a.ui.render();});}
test('new player receives movement, base tour, real goals, contextual focus and bilingual help',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await start(page);
 await expect(page.locator('#tips')).toContainText('Welcome, pathfinder');await page.getByRole('button',{name:'Begin training',exact:true}).click();
 await expect(page.locator('#tips')).toContainText('Learn to move');await expect(page.locator('[data-action="tip-next"]')).toHaveCount(0);
 await page.evaluate(()=>{const a=(window as any).__IW,s=a.sim;for(let i=0;i<6;i++){s.s.player.x+=1;s.expansion.advanceTutorial();}a.ui.renderTips();});
 await expect(page.locator('#tips')).toContainText('Meet your starting base');await page.getByRole('button',{name:'! Show me',exact:true}).click();
 await expect(page.locator('#panel')).toContainText('Warehouse');await expect(page.locator('#tips')).toBeVisible();
 await page.evaluate(()=>{const a=(window as any).__IW;a.sim.expansion.advanceTutorial();a.ui.renderTips();});await expect(page.locator('#tips')).toContainText('Gather your first resources');
 await page.evaluate(()=>{const a=(window as any).__IW;a.sim.s.stats.mined=9;a.sim.expansion.advanceTutorial();a.ui.renderTips();});await expect(page.locator('#tips')).toContainText('Build a mining tower');
 await page.getByRole('button',{name:'! Show me',exact:true}).click();await expect(page.locator('.build-card.tutorial-target')).toContainText('Extraction tower');
 if(!await page.locator('#tips details').evaluate(el=>(el as HTMLDetailsElement).open))await page.locator('#tips summary').click();await expect(page.locator('#tips details')).toHaveAttribute('open','');await page.waitForFunction(()=>(window as any).__IW.renderer.chunks.size>=16);await page.screenshot({path:'test-results/v110-tutorial-build.png'});
 await page.evaluate(()=>{const a=(window as any).__IW;a.settings.lang='de';a.ui.renderTips();});await expect(page.locator('#tips')).toContainText('Baue einen Abbauturm');
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{const a=(window as any).__IW;a.panel='';a.ui.render();});await expect(page.locator('#tips')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:'test-results/v110-tutorial-mobile.png'});
 await page.getByRole('button',{name:'Tutorial abschalten',exact:true}).click();await expect(page.locator('#tips')).toBeEmpty();await page.evaluate(()=>(window as any).__IW.ui.action('tip-reset'));await expect(page.locator('#tips')).toContainText('Willkommen, Pionier');expect(errors).toEqual([]);
});
test('power, recipes, actual output, research and armed defenses gate progression; save validation and migration are safe',async({page})=>{
 await start(page);const r=await page.evaluate(async()=>{const a=(window as any).__IW,s=a.sim,{lessonState,lesson}=await import('/src/tutorial.ts'),d=lessonState(s.expansion),steps:number[]=[];
 d.step=4;const miner=s.create('miner',9,9);miner.power=false;s.expansion.advanceTutorial();steps.push(d.step);miner.power=true;s.expansion.advanceTutorial();steps.push(d.step);
 const sm=s.create('smelter',-6,5);sm.power=false;s.expansion.advanceTutorial();steps.push(d.step);sm.power=true;sm.recipe='copper';s.expansion.advanceTutorial();steps.push(d.step);sm.recipe='iron';s.expansion.advanceTutorial();steps.push(d.step);
 s.s.stats.produced.iron=4;s.expansion.advanceTutorial();steps.push(d.step);const lab=s.create('lab',-8,-4);lab.power=false;s.expansion.advanceTutorial();steps.push(d.step);lab.power=true;s.expansion.advanceTutorial();steps.push(d.step);s.s.tech.push('automation');s.expansion.advanceTutorial();steps.push(d.step);
 const t1=s.create('turret',10,-5),t2=s.create('turret',-10,5);t1.power=t2.power=true;s.expansion.advanceTutorial();steps.push(d.step);t1.inv.ammo=t2.inv.ammo=10;s.expansion.advanceTutorial();steps.push(d.step);
 for(let i=0;i<6;i++)s.create('wall',12,i);s.expansion.advanceTutorial();steps.push(d.step);s.frontier.data.secured=true;s.expansion.advanceTutorial();steps.push(d.step);
 const save=JSON.parse(s.serialize()),valid=s.constructor.validate(save),copy=JSON.parse(JSON.stringify(save)),restored=new s.constructor(copy);save.upgrade.lesson.step=999;const invalid=s.constructor.validate(save);delete save.upgrade.lesson;save.upgrade.tutorial=8;const oldValid=s.constructor.validate(save),old=new s.constructor(save),oldDone=lesson(old.expansion)===undefined;
 // If an unfinished production building was destroyed, the help still offers rebuilding it.
 d.step=8;s.s.buildings=s.s.buildings.filter((b:any)=>b.type!=='smelter');const recovery=lesson(s.expansion)?.target;
 return{steps,valid,restored:restored.expansion.data.lesson.step,invalid,oldValid,oldDone,recovery};});
 expect(r.steps).toEqual([5,6,7,7,8,9,10,11,12,13,14,15,16]);expect(r.valid).toBe(true);expect(r.restored).toBe(16);expect(r.invalid).toBe(false);expect(r.oldValid).toBe(true);expect(r.oldDone).toBe(true);expect(r.recovery).toBe('smelter');
});
test('starter tutorial can earn ore, build its suggested industry and smelt iron using real simulation and starting resources',async({page})=>{
 await start(page);const r=await page.evaluate(async()=>{const s=(window as any).__IW.sim,{lessonState}=await import('/src/tutorial.ts');s.s.nextRaid=1e6;s.s.enemies=[];s.s.sites=s.s.sites.filter((t:any)=>t.type==='ruin');s.s.player.x=7.5;s.s.player.y=5.5;s.input.mine=true;s.input.aim={x:9.5,y:5.5};lessonState(s.expansion).step=3;for(let i=0;i<200;i++)s.tick(.05);s.input.mine=false;const mined=s.s.stats.mined;
 const miner=s.build('miner',9.5,9.5),sm=s.build('smelter',-6.5,5.5);s.build('pole',6.5,5.5);s.build('pole',-5.5,1.5);if(sm)sm.recipe='iron';s.s.player.x=0;s.s.player.y=3.5;s.rebuildNetworks();for(let i=0;i<2400;i++)s.tick(.05);
 return{mined,miner:!!miner,smelter:!!sm,output:s.s.stats.produced.iron||0,step:lessonState(s.expansion).step};});expect(r.mined).toBeGreaterThanOrEqual(9);expect(r.miner).toBe(true);expect(r.smelter).toBe(true);expect(r.output).toBeGreaterThanOrEqual(4);expect(r.step).toBe(9);
});
