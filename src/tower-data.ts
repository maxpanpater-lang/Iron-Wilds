import type {Names} from './data';
export interface Mount {n:Names;tech?:string;cost:Record<string,number>;power:number;ammo?:string;buffer:number;damage:number;range:number;interval:number;color:string;kind:'bullet'|'flame'|'mortar'|'rail'|'tesla'|'cryo';splash?:number;}
export const MOUNTS:Record<string,Mount>={
 sentry:{power:3,n:['Autocannon','Autokanone'],cost:{iron:8,copper:4},ammo:'ammo',buffer:60,damage:22,range:10,interval:.7,color:'#ffd48c',kind:'bullet'},
 minigun:{power:7,n:['Rotary minigun','Rotierende Minigun'],tech:'armor',cost:{steel:20,copper:12,circuits:6},ammo:'ammo',buffer:150,damage:12,range:11,interval:.12,color:'#f1c876',kind:'bullet'},
 flame:{power:5,n:['Incendiary projector','Brandprojektor'],tech:'chemistry',cost:{steel:16,copper:10,chemicals:8},ammo:'fuel',buffer:30,damage:12,range:6,interval:.3,color:'#ff9049',kind:'flame'},
 mortar:{power:8,n:['Siege mortar','Belagerungsmörser'],tech:'siege',cost:{steel:24,circuits:8,explosives:10},ammo:'shells',buffer:24,damage:100,range:23,interval:3.2,color:'#f4b079',kind:'mortar',splash:3.2},
 rail:{power:18,n:['Rail accelerator','Rail-Beschleuniger'],tech:'precision',cost:{titanium:18,tungsten:10,chips:6},ammo:'shells',buffer:24,damage:170,range:20,interval:2.2,color:'#a9eaf2',kind:'rail'},
 tesla:{power:22,n:['Tesla coil','Teslaspule'],tech:'energy',cost:{steel:18,copper:24,battery:6},buffer:0,damage:30,range:10,interval:1.3,color:'#bcb5ff',kind:'tesla'},
 cryo:{power:12,n:['Stasis emitter','Stase-Emitter'],tech:'electronics',cost:{steel:14,circuits:12,glass:10},buffer:0,damage:8,range:10,interval:1.5,color:'#9bdff3',kind:'cryo',splash:2.8}
};
export const DEFAULT_MOUNTS:Record<string,string>={turret:'sentry',gatling:'minigun',flametower:'flame',mortar:'mortar',railgun:'rail',tesla:'tesla',cryo:'cryo'};
export const isCombatTower=(type:string)=>!!DEFAULT_MOUNTS[type];
export const mountFor=(b:{type:string;mount?:string})=>MOUNTS[b.mount||DEFAULT_MOUNTS[b.type]];
export const RAID_NAMES:Record<string,Names>={machine:['Sentinels','Wächter'],animal:['Mutant beasts','Mutanten'],bandit:['Supply raiders','Versorgungsplünderer'],scout:['Scouts','Späher'],breacher:['Breachers','Brecher'],artillery:['Artillery','Artillerie'],jammer:['Jammers','Störer'],repairer:['Repair machines','Reparaturmaschinen'],sniper:['Snipers','Scharfschützen'],swarm:['Swarm bots','Schwarmbots'],heavy:['Heavy armor','Schwere Panzerung'],boss:['Meridian Colossus','Meridian-Koloss']};

Object.assign(MOUNTS,{
 plasma:{n:['Plasma','Plasma'],tech:'energy',cost:{alloy:20,chips:6},power:34,buffer:0,damage:125,range:14,interval:1.55,color:'#ff8ac9',kind:'bullet'},
 pulse:{n:['EMP','EMP'],tech:'electronics',cost:{circuits:15,copper:24},power:18,buffer:0,damage:9,range:12,interval:3,color:'#68f7dc',kind:'cryo',splash:4},
 batteryHQ:{n:['Sector artillery','Sektorartillerie'],tech:'siege',cost:{steel:32,circuits:12},power:15,ammo:'shells',buffer:24,damage:165,range:42,interval:5,color:'#ffbb79',kind:'mortar',splash:4}
})
Object.assign(DEFAULT_MOUNTS,{plasma:'plasma',pulse:'pulse',batteryHQ:'batteryHQ'})
