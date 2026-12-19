import type {Enemy} from './sim';
import type {Motion} from './environment';
export interface EnemyPose {kind:'idle'|'walk'|'attack'|'hit'|'death';frame:number;age:number;}
/** Render state follows real simulation events and traveled distance, never the wall clock. */
export function enemyPose(enemy:Pick<Enemy,'attackAt'|'hitAt'>,time:number,motion?:Motion,deathAt?:number):EnemyPose {
 if(deathAt!==undefined){const age=Math.max(0,time-deathAt);return {kind:'death',frame:age<.24?14:15,age};}
 const hit=time-(enemy.hitAt??-999);if(hit>=0&&hit<.2)return{kind:'hit',frame:hit<.1?12:13,age:hit};
 const attack=time-(enemy.attackAt??-999);if(attack>=0&&attack<.44)return {kind:'attack',frame:8+Math.min(3,Math.floor(attack/.11)),age:attack};
 if(motion&&motion.speed>.14)return{kind:'walk',frame:motion.frame%8,age:0};
 return{kind:'idle',frame:0,age:0};
}
export function normalizeEnemySheet(image:HTMLImageElement){const sw=image.width/4,sh=image.height/4;const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const g=canvas.getContext('2d',{willReadFrequently:true})!;g.drawImage(image,0,0);const pixels=g.getImageData(0,0,image.width,image.height).data;let extent=1;
 for(let frame=0;frame<16;frame++){const col=frame%4,row=Math.floor(frame/4);for(let y=1;y<sh-1;y++)for(let x=1;x<sw-1;x++){const xx=Math.floor(col*sw+x),yy=Math.floor(row*sh+y);if(pixels[(yy*image.width+xx)*4+3]<100)continue;extent=Math.max(extent,Math.abs(x-sw/2),Math.abs(y-sh/2));}}
 const scale=178/(extent*2);return Array.from({length:16},(_,frame)=>{const c=document.createElement('canvas');c.width=c.height=192;const ctx=c.getContext('2d')!;ctx.drawImage(image,(frame%4)*sw,Math.floor(frame/4)*sh,sw,sh,96-sw/2*scale,96-sh/2*scale,sw*scale,sh*scale);return c;});
}
export function whiteSilhouette(source:HTMLCanvasElement){const c=document.createElement('canvas');c.width=source.width;c.height=source.height;const g=c.getContext('2d')!;g.drawImage(source,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff0d2';g.fillRect(0,0,c.width,c.height);return c;}
