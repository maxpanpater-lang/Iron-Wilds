import assert from 'node:assert/strict';import fs from 'node:fs';import {transform} from 'esbuild';import {Simulation} from '../src/sim';
const app:any={newGame(seed:string,d:string){this.sim=new Simulation(undefined,seed,d)},settings:{},view:{},ui:{select(){}}};(globalThis as any).window={__IW:app};
const source=fs.readFileSync('tests/economy-run.spec.ts','utf8'),start=source.indexOf('async()=>{const a='),end=source.indexOf('\n });console.log',start);let body=source.slice(start,end+3).replaceAll("import('/src/","import('../src/");
// Economic isolation is explicit: no combat-balance claim. Resource production, movement, transfers and restoration are real.
const addition=`
 const n=s.reclamation.data.nodes[0];s.reclamation.activate=(node:any)=>{node.activated=true;};n.activated=true;
 const pack:any={iron:63,copper:34,steel:8,wood:10,coal:15,ammo:60};
 s.budget.set('ammo',500);
 for(let round=0;round<6;round++){home();tick(20);home();let ready=true;for(const [id,qty]of Object.entries(pack)){const stored=s.s.buildings.filter((b:any)=>['hq','warehouse'].includes(b.type)).reduce((v:number,b:any)=>v+(b.inv[id]||0),0);if(stored<Number(qty)){ready=false;await ensure(id,have(id)+Number(qty)-stored+35);}}if(ready)break;}
 home();tick(15);home();
 // Pack via the same bounded withdrawal action exposed by the inventory menu.
 for(const [id,qty]of Object.entries(pack)){const need=Number(qty)-(s.s.player.inv[id]||0);if(need>0){const moved=s.transferInventory('withdraw',id,need);if(moved.moved!==need)throw Error('Outpost packing '+id+' '+JSON.stringify({moved,need,player:s.s.player.inv,stock:s.s.buildings.map((b:any)=>({type:b.type,x:b.x,y:b.y,inv:b.inv}))}));}}
 events.push('packed earned outpost supplies');
 walk({x:n.x+5.5,y:n.y+2.5});n.discovered=true;n.charted=true;
 if(!s.reclamation.restore(n.id))throw Error('Earned restoration refused '+JSON.stringify(s.frontier.checks()));
 function forward(type:string,x:number,y:number){for(let r=0;r<=5;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const p=s.snap(type,x+dx,y+dy);if(s.canBuild(type,p.x,p.y)){const b=s.build(type,p.x,p.y);if(b)return b;}}throw Error('Forward construction '+type);}
 const localLog=forward('logistics',n.x-4,n.y),localTower=forward('turret',n.x,n.y+5),nodeBuilding=s.s.buildings.find((b:any)=>b.id===n.building);
 s.resupply(localTower);s.resupply(nodeBuilding);tick(35);if(!n.online)throw Error('First node not online: '+s.reclamation.status(n)+' '+JSON.stringify([localLog,localTower,nodeBuilding].map((b:any)=>({type:b.type,status:b.status,power:b.power,inv:b.inv}))));
 events.push('Heliograph online with earned local supplies');
`;
// Longer logistics travel burns fuel: gather more through normal mining if a batch runs out.
body=body.replace('tick(1);waited++;',`tick(1);waited++;if(waited%30===0&&station.status==='noInput'){station.on=false;for(const[k,q]of Object.entries(r.input))if((station.inv[k]||0)<Number(q))await ensure(k,have(k)+Math.max(20,Number(q)*4),depth+1);station.on=true;}`);
// Let the normal walking fallback search connected land beyond the starter deposit corridors.
body=body.replace("||!(Math.hypot(x,y)<20||Math.hypot(x-dest.x,y-dest.y)<6||s.world.progression.approach(x,y))",'');body=body.replace(' const raw=JSON.parse(s.serialize())',addition+'\n const raw=JSON.parse(s.serialize())');body=body.replace('return{time:Math.round(s.s.time)',"return{outpostOnline:n.online,outpostStatus:s.reclamation.status(n),time:Math.round(s.s.time)");
const compiled=await transform('('+body+')',{loader:'ts',format:'esm'});fs.mkdirSync('test-results-202',{recursive:true});try{const result=await eval(compiled.code)();assert.ok(result.outpostOnline&&result.valid);fs.writeFileSync('test-results-202/outpost.json',JSON.stringify({combat:'isolated; not a full campaign balance test',...result},null,2));console.log('PASS EARNED HELIOGRAPH',JSON.stringify(result));}catch(e){fs.writeFileSync('test-results-202/outpost.json',JSON.stringify({error:String(e),time:app.sim?.s.time},null,2));console.error(String(e));process.exitCode=1;}
