/** Measure actual foreground work, not vsync rate, hidden tabs or modal background frames. */
export class RenderQuality {
 scale=1;average=16;overload=0;headroom=0;warmup=2;active=false;
 reset(){this.scale=1;this.average=16;this.overload=0;this.headroom=0;this.warmup=2;this.active=false;}
 observe(workMs:number,elapsedMs:number,active:boolean,adaptive:boolean){
  if(!adaptive){if(this.scale!==1)this.reset();this.active=active;return this.scale;}
  if(!active){this.active=false;this.overload=0;this.headroom=0;return this.scale;}
  if(!this.active){this.reset();this.active=true;}
  if(!Number.isFinite(workMs)||!Number.isFinite(elapsedMs)||elapsedMs>200||elapsedMs<=0){this.warmup=2;this.overload=0;this.headroom=0;return this.scale;}
  const dt=Math.min(.1,elapsedMs/1000);this.average+=(Math.min(100,Math.max(0,workMs))-this.average)*.08;
  if(this.warmup>0){this.warmup-=dt;return this.scale;}
  this.overload=this.average>28?this.overload+dt:Math.max(0,this.overload-dt*2);
  this.headroom=this.average<18?this.headroom+dt:0;
  if(this.overload>=3&&this.scale>.75){this.scale=Math.max(.75,Math.round((this.scale-.1)*100)/100);this.overload=0;this.headroom=0;this.warmup=2;}
  else if(this.headroom>=3&&this.scale<1){this.scale=Math.min(1,Math.round((this.scale+.1)*100)/100);this.overload=0;this.headroom=0;this.warmup=2;}
  return this.scale;
 }
}
