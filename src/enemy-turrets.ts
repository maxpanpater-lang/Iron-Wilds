import atlasUrl from './assets/enemy-turrets.png';
import type {Enemy,Pos} from './sim';

// Cosmetic identity derives from persisted IDs: loading a save never changes a gun.
export function enemyTurretVariant(e:Pick<Enemy,'id'|'home'>){return Math.abs(Math.imul(e.id,17)+Math.imul(e.home||0,31))%4;}
const bases:HTMLCanvasElement[]=[],heads:HTMLCanvasElement[]=[];
const pivot=[{x:.18,y:.49},{x:.20,y:.52},{x:.19,y:.44},{x:.11,y:.51}];
const atlas=new Image();
atlas.onload=()=>{
 const source=document.createElement('canvas');source.width=atlas.width;source.height=atlas.height;const g=source.getContext('2d',{willReadFrequently:true})!;g.drawImage(atlas,0,0);const pixels=g.getImageData(0,0,atlas.width,atlas.height).data;
 // Alpha projections use the real silhouettes, not equal cells (the twin gun crosses its nominal cell).
 for(let row=0;row<2;row++){
  const y0=Math.floor(row*atlas.height/2),y1=Math.floor((row+1)*atlas.height/2),ranges:{left:number;right:number}[]=[];let start=-1;
  for(let x=0;x<=atlas.width;x++){
   let count=0;if(x<atlas.width)for(let y=y0;y<y1&&count<3;y++)if(pixels[(y*atlas.width+x)*4+3]>20)count++;
   if(count>=3&&start<0)start=x;
   if(count<3&&start>=0){ranges.push({left:start,right:x});start=-1;}
  }
  const merged:typeof ranges=[];for(const r of ranges){const prev=merged[merged.length-1];if(prev&&r.left-prev.right<5)prev.right=r.right;else merged.push({...r});}
  if(merged.length!==4)return;
  for(const r of merged){let top=y1,bottom=y0;for(let y=y0;y<y1;y++)for(let x=r.left;x<r.right;x++)if(pixels[(y*atlas.width+x)*4+3]>20){top=Math.min(top,y);bottom=Math.max(bottom,y+1);}
   const c=document.createElement('canvas');c.width=r.right-r.left+4;c.height=bottom-top+4;c.getContext('2d')!.drawImage(atlas,r.left,top,r.right-r.left,bottom-top,2,2,r.right-r.left,bottom-top);(row?heads:bases).push(c);
  }
 }
};
atlas.src=atlasUrl;

export function drawEnemyTurret(c:CanvasRenderingContext2D,e:Enemy,p:Pos,time:number){
 const i=enemyTurretVariant(e),base=bases[i],head=heads[i],age=time-(e.attackAt??-10),firing=age>=0&&age<.13,recoil=firing?Math.sin(age/.13*Math.PI)*2.5:0;
 c.save();c.translate(p.x*48,p.y*48);
 c.fillStyle='#07120d66';c.beginPath();c.ellipse(3,5,35,27,0,0,Math.PI*2);c.fill();
 if(base&&head){
  const width=[64,72,68,66][i],scale=width/base.width,height=base.height*scale;
  c.drawImage(base,-width/2,-height/2,width,height);
  c.save();c.rotate(e.angle);c.translate(-recoil,0);const w=head.width*scale,h=head.height*scale,at=pivot[i];c.drawImage(head,-w*at.x,-h*at.y,w,h);
  if(firing){c.fillStyle='#ffe4a0';const x=w*(1-at.x)-1;c.beginPath();c.moveTo(x,0);c.lineTo(x+10,-5);c.lineTo(x+6,0);c.lineTo(x+15,3);c.lineTo(x,4);c.closePath();c.fill();}c.restore();
 }else{
  // Immediate fallback while the image decodes; never hide a live hostile gun.
  c.fillStyle='#343e36';c.strokeStyle='#8b8a6b';c.lineWidth=2;c.beginPath();for(let n=0;n<8;n++){const a=n*Math.PI/4;c.lineTo(Math.cos(a)*30,Math.sin(a)*30);}c.closePath();c.fill();c.stroke();
  for(let n=0;n<4;n++){c.save();c.rotate(n*Math.PI/2);c.fillStyle='#837557';c.fillRect(21,-5,5,10);c.restore();}c.rotate(e.angle);c.fillStyle='#65705e';c.fillRect(-15,-13,30,26);c.fillStyle='#aaa58c';c.fillRect(0,-4,38,8);
 }
 c.fillStyle='#ef755f';c.globalAlpha=.65+Math.sin(time*3+e.id)*.2;c.fillRect(-3,21,6,2);c.restore();
}
