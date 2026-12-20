/** Optional visual work only. Simulation, silhouettes, warnings and input never depend on this. */
export class VisualBudget {
  tier=0
  private slow=0
  private spare=0
  private movingUntil=0
  private lastX=NaN
  private lastY=NaN
  private deadline=0
  private adaptive=false
  tracking=false
  reset(){
    this.slow=this.spare=this.tier=this.movingUntil=0
    this.lastX=this.lastY=NaN
    this.tracking=false
  }
  begin(now:number,elapsed:number,enabled:boolean,x:number,y:number,zoom:number){
    this.adaptive=enabled
    this.deadline=now+16
    if(!enabled){this.reset();return}
    const moved=Math.hypot(x-this.lastX,y-this.lastY)*zoom*48
    this.lastX=x;this.lastY=y
    if(moved>1)this.movingUntil=now+400
    this.tracking=now<this.movingUntil
    // Include browser compositing and queued Canvas work, but ignore suspended tabs.
    if(!Number.isFinite(elapsed)||elapsed<=0||elapsed>600)return
    if(elapsed>36){
      this.spare=0
      this.slow+=elapsed>65?2:1
      if(this.slow>=4){this.tier=Math.min(2,this.tier+1);this.slow=0}
    }else{
      this.slow=Math.max(0,this.slow-1)
      this.spare=elapsed<24?this.spare+elapsed:0
      if(this.spare>2500){this.tier=Math.max(0,this.tier-1);this.spare=0}
    }
  }
  // Ask before refreshing a cached visual layer. Keep its previous image when over budget.
  refresh(age:number,interval:number,now=performance.now()){
    return !this.adaptive||age>=interval*3||(age>=interval&&now<=this.deadline)
  }
  scale(normal:number){
    if(!this.adaptive||!this.tracking)return normal
    return this.tier===2?Math.min(normal,.55):this.tier===1?Math.min(normal,.8):normal
  }
}
