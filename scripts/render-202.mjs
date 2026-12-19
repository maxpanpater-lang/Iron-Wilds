import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {createCanvas,Image,ImageData,Path2D,DOMMatrix,loadImage} from '@napi-rs/canvas';
globalThis.Image=Image;globalThis.ImageData=ImageData;globalThis.Path2D=Path2D;globalThis.DOMMatrix=DOMMatrix;
globalThis.document={createElement:(kind)=>{if(kind==='canvas')return createCanvas(300,150);if(kind==='img')return new Image();throw Error('Unknown renderer element '+kind);},querySelectorAll:()=>[]};
globalThis.requestIdleCallback=()=>0;
await build({entryPoints:['src/render.ts'],bundle:true,format:'esm',platform:'node',outfile:'.qa/render.mjs',loader:{'.png':'dataurl','.webp':'dataurl'},plugins:[{name:'worker-stub',setup(b){b.onResolve({filter:/worker&inline/},args=>({path:args.path,namespace:'worker-stub'}));b.onLoad({filter:/.*/,namespace:'worker-stub'},()=>({contents:'export default class {postMessage(){} terminate(){}}',loader:'js'}));}}]});
await build({entryPoints:['src/sim.ts'],bundle:true,format:'esm',platform:'node',outfile:'.qa/sim.mjs'});
const {Renderer}=await import('../.qa/render.mjs');const {Simulation}=await import('../.qa/sim.mjs');
await build({entryPoints:['src/terrain.ts'],bundle:true,format:'esm',platform:'node',outfile:'.qa/terrain.mjs'});const {terrainChunk}=await import('../.qa/terrain.mjs');
const asset=async name=>loadImage(path.resolve('public/assets/'+name));
const renderer=new Renderer(await asset('buildings.png'));renderer.setObjects(await asset('world.png'));renderer.setCharacters(await asset('characters.png'));
const {normalizeEnemySheet}=await import('../.qa/render.mjs').then(()=>import('esbuild')).then(async()=>{await build({entryPoints:['src/enemy-animation.ts'],bundle:true,format:'esm',platform:'node',outfile:'.qa/enemy.mjs'});return import('../.qa/enemy.mjs');});
renderer.frontierSprites=normalizeEnemySheet(await asset('settlements.webp'));
for(const key of ['grass','forest','desert','wetland','tundra','water','infrastructure'])renderer.ground.load(key,await asset('terrain-'+key+'.webp'));
for(const type of ['machine','animal'])renderer.setEnemySprites(type,await asset('enemy-'+type+'.webp'));
renderer.setEnemySprites('bossMachine',await asset('boss-machine.webp'));
const s=new Simulation(undefined,'V2-VISUAL');s.s.time=240;s.s.enemies=[];s.s.units=[];const n=s.reclamation.data.nodes[0];n.discovered=true;n.charted=true;
const view={width:1440,height:960,zoom:.8,cx:n.x,cy:n.y,follow:false,hover:{x:n.x,y:n.y},grid:false,lang:'en',weatherEffects:'reduced',networkOverlay:'none',hints:false,pointerOverWorld:true};
function chunks(){renderer.streaming.bind(s);renderer.chunks.clear();const rx=Math.ceil(view.width/48/view.zoom/32)+1,ry=Math.ceil(view.height/48/view.zoom/32)+1,cx=Math.floor(view.cx/16),cy=Math.floor(view.cy/16);for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++){for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++)s.explored.add((x*2+dx)+','+(y*2+dy));renderer.chunks.set(x+','+y,terrainChunk(s,x,y,renderer.ground));}}
const canvas=createCanvas(1440,960),c=canvas.getContext('2d');fs.mkdirSync('test-results-v2',{recursive:true});
chunks();s.reclamation.activate(n);renderer.render(c,s,view,.016);fs.writeFileSync('test-results-v2/station-guarded.png',canvas.toBuffer('image/png'));
for(const e of s.s.enemies)e.hp=0;n.captured=true;n.everOnline=true;n.online=true;n.progress=30;const b=s.create('generator',n.x,n.y);b.level=2;b.power=true;b.connected=true;n.building=b.id;const relay=s.create('commandrelay',n.x-5,n.y+4);relay.power=true;const mast=s.create('interdictor',n.x+5,n.y+4);mast.power=true;const gun=s.create('turret',n.x,n.y+7);gun.power=true;gun.inv.ammo=100;gun.protocol='tracking';renderer.render(c,s,view,.016);fs.writeFileSync('test-results-v2/station-online.png',canvas.toBuffer('image/png'));
view.cx=0;view.cy=0;view.zoom=1.1;view.hover={x:0,y:4};s.s.buildings=[];s.s.sites=[];s.s.player.x=0;s.s.player.y=0;for(let i=0;i<3;i++)s.s.sites.push({id:90+i,x:-4+i*4,y:4,type:'ruin',looted:i===2,cacheOpened:i>0,spawned:true,hp:1,inv:i===2?{}:{data:3,scrap:14}});chunks();renderer.render(c,s,view,.016);fs.writeFileSync('test-results-v2/caches.png',canvas.toBuffer('image/png'));
console.log('Rendered actual game canvas: guarded/online facilities, supports, protocol turret and cache states.');
let allocations=0;const create=document.createElement;document.createElement=kind=>{if(kind==='canvas')allocations++;return create(kind);};const timings=[];for(let i=0;i<25;i++){const before=performance.now();renderer.render(c,s,view,.016);timings.push(performance.now()-before);}fs.writeFileSync('test-results-v2/render.json',JSON.stringify({backend:'NAPI Canvas / actual game Renderer, not a browser',warmFrames:25,canvasAllocations:allocations,medianMs:timings.sort((a,b)=>a-b)[12],maxMs:Math.max(...timings)},null,2));if(allocations>0)console.log('NOTE warm canvas allocations:',allocations);
// Deliberately staged visual fixtures; the actual renderer and asset pipeline are used.
s.s.buildings=[];s.s.sites=[];s.s.enemies=[];s.s.units=[];s.effects=[];view.hover={x:-5,y:-3};view.pointerOverWorld=false;view.cx=1;view.cy=4;view.zoom=.75;view.lang='en';
const fixture=[['smelter',-5,-3,'working'],['steelworks',0,-3,'reserveHeld'],['electronics',5,-3,'noInput'],['turret',-5,3,'noAmmo'],['gatling',0,3,'noPower'],['logistics',5,3,'disabled'],['gate',-1,7,'idle']];
for(const [type,x,y,status]of fixture){const b=s.create(type,x,y);b.connected=true;b.power=status!=='noPower';b.on=status!=='disabled';b.status=status;if(type==='steelworks')b.recipe='steel';if(type==='electronics')b.recipe='circuits';}
for(const [i,role]of ['heavy','repairer','scout','sniper','artillery','breacher','jammer'].entries()){const e=s.spawnEnemy(-9+i*3,12,'machine',undefined,false,false);e.role=role;e.angle=-Math.PI/2;e.hp=e.maxHp=500;}
const boss=s.s.enemies[4];boss.boss=true;boss.bossKind='bastion';boss.ability={x:8,y:7,at:361.4,radius:2.4};
s.effects.push({x:-5,y:3,tx:-9,ty:12,color:'#ffaa77',life:.12,side:'friendly'},{x:0,y:12,tx:0,ty:3,color:'#ffaa77',life:.12,side:'hostile'});
fs.mkdirSync('test-results-202',{recursive:true});
for(const [width,height]of [[1366,768],[1920,1080],[960,600]]){canvas.width=width;canvas.height=height;view.width=width;view.height=height;view.zoom=width<1000?.6:.75;chunks();for(const time of [120,360]){s.s.time=time;boss.ability.at=time+1.4;renderer.render(c,s,view,.016);fs.writeFileSync(`test-results-202/world-${width}-${time===120?'day':'night'}.png`,canvas.toBuffer('image/png'));}}
// Drawing may update render caches, never the simulation or portable save.
const before=s.serialize();for(let i=0;i<30;i++)renderer.render(c,s,view,.016);if(s.serialize()!==before)throw Error('Renderer changed saved game state');
let count=0;document.createElement=kind=>{if(kind==='canvas')count++;return create(kind);};const frames=[];for(let i=0;i<100;i++){const t=performance.now();renderer.render(c,s,view,.016);frames.push(performance.now()-t);}if(count!==0)throw Error('Warm renderer canvas allocation: '+count);if(renderer.patina.cache.size>96)throw Error('Unbounded patina cache');
fs.writeFileSync('test-results-202/render.json',JSON.stringify({backend:'NAPI Canvas, not a browser or HUD layout test',scenes:6,stateUnchanged:true,warmFrames:100,warmCanvasAllocations:count,patinaCache:renderer.patina.cache.size,medianMs:frames.sort((a,b)=>a-b)[50],p95Ms:frames[95],maxMs:Math.max(...frames)},null,2));console.log('PASS 6 visual fixtures, immutable save and 100 warm allocation checks');
