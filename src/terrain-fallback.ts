import type {Simulation} from './sim';
import {hash,noise} from './world';
const BASE:Record<string,number[]>={grass:[90,108,65],forest:[64,85,53],desert:[167,143,101],wetland:[71,96,75],tundra:[149,161,152],water:[48,88,89]};
const clamp=(v:number)=>Math.max(0,Math.min(255,Math.round(v)));
export function terrainChunk(sim:Simulation,cx:number,cy:number){
 const shoreTiles=new Set<string>();for(let y=-1;y<=16;y++)for(let x=-1;x<=16;x++){const wx=cx*16+x,wy=cy*16+y;if(sim.world.biome(wx,wy)!=='water'&&[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>sim.world.biome(wx+dx,wy+dy)==='water'))shoreTiles.add(wx+','+wy);}
 const S=768,STEP=4,pad=2,N=S/STEP+pad*2,small=document.createElement('canvas');small.width=small.height=N;const sc=small.getContext('2d')!,image=sc.createImageData(N,N),seed=sim.world.seed;
 // Shared world-space samples and overscan make neighboring chunks meet without a tile checkerboard.
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
 const gx=cx*S/STEP+x-pad,gy=cy*S/STEP+y-pad,wx=gx*STEP/48,wy=gy*STEP/48,biome=sim.world.biome(wx,wy),base=BASE[biome];const broad=noise(wx*.17,wy*.17,seed+500),detail=noise(wx*1.9,wy*1.9,seed+501),grain=hash(gx,gy,seed+502);let r=base[0],g=base[1],b=base[2];const shade=(broad-.5)*31+(detail-.5)*12+(grain-.5)*8;r+=shade;g+=shade;b+=shade*.75;
 if(biome!=='water'){
 const dirt=Math.max(0,(noise(wx*.53,wy*.53,seed+509)-.51)*3.8);const blend=Math.min(.66,dirt);const soil=biome==='tundra'?[123,132,119]:biome==='desert'?[157,132,91]:[112,99,66];r=r*(1-blend)+soil[0]*blend;g=g*(1-blend)+soil[1]*blend;b=b*(1-blend)+soil[2]*blend;
 const shore=shoreTiles.has(Math.floor(wx)+','+Math.floor(wy));if(shore){r=r*.65+139*.35;g=g*.65+134*.35;b=b*.65+98*.35;}
 }else {r-=detail*5;g+=detail*4;b+=broad*7;}
 const i=(y*N+x)*4;image.data[i]=clamp(r);image.data[i+1]=clamp(g);image.data[i+2]=clamp(b);image.data[i+3]=255;
 }
 sc.putImageData(image,0,0);const canvas=document.createElement('canvas');canvas.width=canvas.height=S;const c=canvas.getContext('2d')!;c.imageSmoothingEnabled=true;c.drawImage(small,pad,pad,N-pad*2,N-pad*2,0,0,S,S);
 for(let ty=0;ty<16;ty++)for(let tx=0;tx<16;tx++){
 const wx=cx*16+tx,wy=cy*16+ty,tile=sim.world.tile(wx,wy),biome=tile.biome,x=tx*48,y=ty*48;
 if(biome==='water')continue;
 if(tile.node&&tile.node!=='wood'&&tile.node!=='water'&&tile.node!=='scrap'){c.fillStyle=biome==='desert'?'#77664725':'#514a342b';c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=25+hash(wx*10+i,wy,seed+530)*13;const px=x+24+Math.cos(a)*r,py=y+24+Math.sin(a)*r*.7;if(i===0)c.moveTo(px,py);else c.lineTo(px,py);}c.closePath();c.fill();}
 const grassy=biome==='grass'||biome==='forest'||biome==='wetland';const count=grassy?30:biome==='desert'?13:16;
 for(let i=0;i<count;i++){const h=hash(wx*40+i,wy,seed+520),h2=hash(wx,wy*40+i,seed+521),px=x+h*48,py=y+h2*48;
 if(grassy&&i<18){const size=1.5+hash(wx+i,wy,seed+522)*3.2;c.strokeStyle=i%3===0?'#b2b87c45':i%3===1?'#31482b4a':'#859c5b60';c.lineWidth=.65;c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(px-1,py-size*.5,px-2+h*3,py-size);if(i%3===0){c.moveTo(px,py);c.lineTo(px+2,py-size*.6);}c.stroke();}
 else {const size=.5+h*1.5;c.fillStyle=biome==='tundra'?(i%2?'#d4ddd44a':'#4f62554a'):i%2?'#d2c49c55':'#3e453a44';c.fillRect(px,py,size*1.4,size*.6);}
 }
 if(biome==='forest'&&tile.v>.5){c.fillStyle='#b19a5c36';for(let i=0;i<7;i++){const px=x+hash(wx*7+i,wy,seed+525)*48,py=y+hash(wx,wy*7+i,seed+526)*48;c.save();c.translate(px,py);c.rotate(i);c.beginPath();c.ellipse(0,0,2,1,0,0,Math.PI*2);c.fill();c.restore();}}
 if(biome==='desert'&&tile.v>.72){c.strokeStyle='#dfc79b28';c.lineWidth=1;c.beginPath();for(let i=0;i<20;i++){const px=x+i*2,py=y+20+Math.sin(i*.13+tile.v*6)*5;if(i===0)c.moveTo(px,py);else c.lineTo(px,py);}c.stroke();}
 if(biome==='wetland'&&tile.v>.82){const p=c.createRadialGradient(x+24,y+27,1,x+24,y+27,17);p.addColorStop(0,'#334f4b50');p.addColorStop(1,'#334f4b00');c.fillStyle=p;c.fillRect(x+6,y+9,36,36);}
 }
 return canvas;
}
