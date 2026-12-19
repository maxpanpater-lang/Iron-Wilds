export type GuideSound='message'|'typing'|'complete'|'reward';
/** Small local UI signals, sharing the game's unlocked context and sound/volume controls. */
export class GuideAudio {
 last=new Map<string,number>();played=0;active=0;
 constructor(public context:AudioContext){}
 play(kind:GuideSound,volume:number,enabled:boolean){const c=this.context;if(!enabled||volume<=0||c.state!=='running'||this.active>=4)return;const now=c.currentTime,gap=kind==='typing'?.14:.3;if(now-(this.last.get(kind)??-100)<gap)return;this.last.set(kind,now);this.played++;
  const notes=kind==='reward'?[784,1174]:kind==='complete'?[660,990]:kind==='message'?[420,630]:[980+(this.played%4)*110];
  notes.forEach((frequency,i)=>{const o=c.createOscillator(),g=c.createGain(),start=now+i*.065,duration=kind==='typing'?.025:.105;o.type=kind==='typing'?'sine':'triangle';o.frequency.setValueAtTime(frequency,start);o.frequency.exponentialRampToValueAtTime(frequency*(kind==='typing'?.7:1.07),start+duration);g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(Math.max(.0002,Math.min(1,volume)*(kind==='typing'?.028:.13)),start+.006);g.gain.exponentialRampToValueAtTime(.0001,start+duration);o.connect(g);g.connect(c.destination);o.start(start);o.stop(start+duration+.01);this.active++;o.onended=()=>{o.disconnect();g.disconnect();this.active--;};});
 }
}
