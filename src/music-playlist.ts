const URLS=['./assets/iron-base.mp3','./assets/iron-base-2.mp3'];
/** One persistent playlist across menus and runs. Both files ship offline. */
export class MusicPlaylist {
 tracks:HTMLAudioElement[];index=0;incoming=-1;unlocked=false;pending=false;failed=false;level=0;last=0;played=0;
 constructor(){this.tracks=URLS.map(url=>{const a=new Audio(url);a.preload='metadata';a.volume=0;return a;});}
 unlock(volume:number,enabled:boolean){this.unlocked=true;this.update(volume,enabled,!document.hidden);}
 play(index:number){if(this.pending||this.failed)return;this.pending=true;this.tracks[index].play().then(()=>{this.pending=false;this.played++;}).catch(e=>{this.pending=false;if(e.name!=='NotAllowedError'&&e.name!=='AbortError')this.failed=true;else this.unlocked=false;});}
 update(volume:number,enabled:boolean,visible:boolean){const now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-this.last));this.last=now;
  if(!enabled||!visible){for(const a of this.tracks){a.pause();a.volume=0;}this.level=0;return;}
  if(!this.unlocked||this.failed)return;
  this.level+=(Math.max(0,Math.min(.35,volume))-this.level)*Math.min(1,dt*2);
  const current=this.tracks[this.index];if(current.paused&&!current.ended)this.play(this.index);
  if(this.incoming<0&&Number.isFinite(current.duration)&&current.duration>10&&current.duration-current.currentTime<=6){this.incoming=1-this.index;this.tracks[this.incoming].currentTime=0;this.play(this.incoming);}
  if(current.ended&&this.incoming<0){this.incoming=1-this.index;this.tracks[this.incoming].currentTime=0;this.play(this.incoming);}
  if(this.incoming>=0){const next=this.tracks[this.incoming];if(next.paused)this.play(this.incoming);const mix=current.ended?1:Math.min(1,next.currentTime/6);current.volume=this.level*(1-mix);next.volume=this.level*mix;if(mix>=1){current.pause();current.currentTime=0;this.index=this.incoming;this.incoming=-1;}}
  else current.volume=this.level;
 }
}
