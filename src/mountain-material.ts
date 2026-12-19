import bedrockURL from './assets/mountain-bedrock.png';
/** Weathered industrial geology. Shared repeating grain is overlaid with world-space fractures/facets. */
export type RockMaterial='slate'|'sandstone'|'frost';
export const ROCK_PALETTES={slate:{base:[79,89,87],face:'#35413e',shadow:'#26312f',light:'#b2b9a6',patina:'#73836b'},sandstone:{base:[115,101,83],face:'#51453a',shadow:'#362f29',light:'#c4b492',patina:'#9f7755'},frost:{base:[111,125,124],face:'#465554',shadow:'#2e3d3c',light:'#d0d9cd',patina:'#93aaa4'}};
export const rockMaterial=(biome:string):RockMaterial=>biome==='desert'?'sandstone':biome==='tundra'?'frost':'slate';
const SIZE=512,textures=new Map<RockMaterial,HTMLCanvasElement>();
let patterns=new WeakMap<CanvasRenderingContext2D,Map<RockMaterial,CanvasPattern>>();
const bedrock=new Image();let detailed=false;bedrock.onload=()=>{detailed=true;textures.clear();patterns=new WeakMap();};bedrock.src=bedrockURL;
let relief:Float32Array|undefined;
function grain(){if(relief)return relief;const values=new Float32Array(SIZE*SIZE);for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
 const a=x/SIZE*Math.PI*2,b=y/SIZE*Math.PI*2,fold=Math.sin(a*2+Math.sin(b)*1.8)*5+Math.cos(b*3+Math.sin(a*2)) *4;
 let h=Math.imul(x+1,374761393)^Math.imul(y+1,668265263);h=Math.imul(h^(h>>>13),1274126177);const grit=((h^(h>>>16))>>>0)/4294967296;
 values[y*SIZE+x]=fold+Math.sin(a*5+b*3+fold*.16)*3+(grit-.5)*12+Math.max(0,Math.sin(a*3+b*5+fold*.12)-.82)*-17;
 }return relief=values;}
function texture(type:RockMaterial){let canvas=textures.get(type);if(canvas)return canvas;canvas=document.createElement('canvas');canvas.width=canvas.height=SIZE;const g=canvas.getContext('2d')!;if(detailed){g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(bedrock,0,0,SIZE,SIZE);g.globalCompositeOperation='multiply';g.fillStyle=type==='sandstone'?'#e4c6a2':type==='frost'?'#d0ded8':'#b8c8bd';g.fillRect(0,0,SIZE,SIZE);if(type==='frost'){g.globalCompositeOperation='screen';g.fillStyle='#6a929332';g.fillRect(0,0,SIZE,SIZE);}g.globalCompositeOperation='source-over';textures.set(type,canvas);return canvas;}const pixels=g.createImageData(SIZE,SIZE),values=grain(),base=ROCK_PALETTES[type].base;
 for(let i=0;i<values.length;i++){const shade=values[i];pixels.data[i*4]=base[0]+shade;pixels.data[i*4+1]=base[1]+shade;pixels.data[i*4+2]=base[2]+shade*.9;pixels.data[i*4+3]=255;}g.putImageData(pixels,0,0);textures.set(type,canvas);return canvas;}
export function rockPattern(c:CanvasRenderingContext2D,type:RockMaterial){let map=patterns.get(c);if(!map){map=new Map();patterns.set(c,map);}let pattern=map.get(type);if(!pattern){pattern=c.createPattern(texture(type),'repeat')!;map.set(type,pattern);}return pattern;}
// Prepare once during idle menu time, not when the player first encounters a mountain.
if(typeof window!=='undefined'&&'requestIdleCallback'in window){const queue:RockMaterial[]=['slate','sandstone','frost'];const prepare=()=>{const type=queue.shift();if(type)texture(type);if(queue.length)window.requestIdleCallback(prepare);};window.requestIdleCallback(prepare);}
/** Low-resolution world-space tint is feathered across biome borders, avoiding a visible tile checkerboard. */
export function mountainTint(sim:import('./sim').Simulation,left:number,right:number,top:number,bottom:number){const step=2,x=Math.floor(left/step)*step,y=Math.floor(top/step)*step,w=Math.ceil((right-x+3)/step),h=Math.ceil((bottom-y+3)/step),canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const c=canvas.getContext('2d')!,image=c.createImageData(w,h);
 for(let py=0;py<h;py++)for(let px=0;px<w;px++){let sand=0,frost=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const type=sim.world.biome(x+px*step+1+dx*3,y+py*step+1+dy*3),weight=(dx===0?2:1)*(dy===0?2:1);if(type==='desert')sand+=weight;if(type==='tundra')frost+=weight;}sand/=16;frost/=16;const sa=sand*.24,fa=frost*.29,alpha=sa+fa,i=(py*w+px)*4;if(alpha){image.data[i]=(161*sa+202*fa)/alpha;image.data[i+1]=(122*sa+219*fa)/alpha;image.data[i+2]=(76*sa+217*fa)/alpha;image.data[i+3]=alpha*255;}}
 c.putImageData(image,0,0);return{canvas,x:x*48,y:y*48,w:w*step*48,h:h*step*48};
}
