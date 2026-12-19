import {hudStock} from './resource-hud';
import {Names,BUILDINGS,RECIPES} from './data';
import type {Simulation,Stock,Building} from './sim';
export interface Milestone {id:string;n:Names;desc:Names;reward:Stock;goal:number;value:(s:Simulation)=>number;}
const count=(s:Simulation,type:string)=>s.s.buildings.filter(b=>b.type===type).length;
export const MILESTONES:Milestone[]=[
 {id:'firstSteps',n:['First foothold','Erster Halt'],desc:['Gather 50 units of raw material.','Sammle 50 Einheiten Rohstoffe.'],reward:{iron:8,copper:6},goal:50,value:s=>s.s.stats.mined},
 {id:'extraction',n:['Let the machines work','Lass die Maschinen arbeiten'],desc:['Build an extraction tower.','Baue einen Abbauturm.'],reward:{iron:10,data:1},goal:1,value:s=>count(s,'miner')},
 {id:'supply',n:['Supply lines','Versorgungswege'],desc:['Build a logistics tower and a smelter.','Baue einen Logistikturm und eine Schmelze.'],reward:{copper:10,ammo:30},goal:2,value:s=>Math.min(1,count(s,'logistics'))+Math.min(1,count(s,'smelter'))},
 {id:'science',n:['A spark of knowledge','Ein Funke Wissen'],desc:['Complete field automation research.','Erforsche Feldautomatisierung.'],reward:{data:2,iron:12},goal:1,value:s=>Number(s.has('automation'))},
 {id:'scout',n:['Beyond the horizon','Jenseits des Horizonts'],desc:['Explore 40 world regions.','Erkunde 40 Weltregionen.'],reward:{data:3,ammo:30},goal:40,value:s=>s.generated.size},
 {id:'industry',n:['Steel frontier','Stählernes Grenzland'],desc:['Produce 20 steel in your factories.','Produziere 20 Stahl in deinen Fabriken.'],reward:{steel:10,data:3},goal:20,value:s=>s.s.stats.produced?.steel||0},
 {id:'defense',n:['Hold the line','Halte die Stellung'],desc:['Defeat 15 hostiles.','Besiege 15 Gegner.'],reward:{ammo:80,data:3},goal:15,value:s=>s.s.stats.killed},
 {id:'electronics',n:['Silicon age','Siliziumzeitalter'],desc:['Produce 25 circuits.','Produziere 25 Schaltkreise.'],reward:{circuits:10,data:4},goal:25,value:s=>s.s.stats.produced?.circuits||0},
 {id:'convoy',n:['Mobile perimeter','Mobile Verteidigung'],desc:['Operate two vehicle towers.','Betreibe zwei Fahrzeugtürme.'],reward:{steel:15,shells:20,data:4},goal:2,value:s=>count(s,'deploy')},
 {id:'protocol',n:['Chart the wilds','Kartiere die Wildnis'],desc:['Complete 12 world scans across four biomes.','Schließe 12 Weltscans in vier Biomen ab.'],reward:{chips:12,data:8},goal:16,value:s=>Math.min(12,s.s.stats.scans)+Math.min(4,s.s.scanned.length)}
];
export function bottlenecks(s:Simulation,b:Building){const r=RECIPES.find(r=>r.id===b.recipe&&r.station===b.type);if(!r)return [];return Object.entries(r.input).filter(([k,v])=>(b.inv[k]||0)<v).map(([k,v])=>({item:k,missing:v-(b.inv[k]||0)}));}
export function globalStock(s:Simulation){return hudStock(s);}
export function operational(s:Simulation,b:Building){if(!b.on)return 'disabled';if(b.status==='jammed'&&!b.power)return 'jammed';if(BUILDINGS[b.type].power>0&&!b.power)return b.connected?'noPower':'disconnected';if(['miner','logistics','deploy'].includes(b.type)&&s.s.units.some(u=>u.home===b.id&&u.task))return ['productionLimit','noAmmo','noRoute','outputFull','noInput'].includes(b.status)?b.status:'working';return b.status;}
