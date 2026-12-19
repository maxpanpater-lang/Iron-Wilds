export interface CombatSound {kind:'shot'|'hurt'|'mine'|'enemy'|'pickup';weapon:string;x:number;y:number;}
export interface SoundProfile {duration:number;body:number;crack:number;tail:number;metal:number;level:number;}
export function soundProfile(e:Pick<CombatSound,'kind'|'weapon'>):SoundProfile {
 const w=e.weapon;
 if(e.kind==='hurt')return{duration:.28,body:90,crack:.3,tail:.15,metal:0,level:.8};
 if(e.kind==='pickup')return{duration:.24,body:680,crack:.03,tail:.2,metal:.4,level:.36};
 if(e.kind==='enemy'){const animal=w.startsWith('animal'),dead=w.endsWith('death');return{duration:dead?.62:.32,body:animal?110:w.startsWith('bandit')?170:65,crack:animal?.15:.4,tail:.4,metal:animal||w.startsWith('bandit')?0:.8,level:dead?.52:.32};}
 if(e.kind==='mine')return{duration:w==='wood'?.24:w==='rock'?.38:.3,body:w==='wood'?180:w==='rock'?75:320,crack:w==='wood'?.35:.6,tail:.12,metal:w==='wood'?0:w==='rock'?.15:.7,level:.42};
 if(['explosion','mortar'].includes(w))return{duration:.9,body:48,crack:.8,tail:.85,metal:.2,level:.9};
 if(['rocket','grenade'].includes(w))return{duration:w==='rocket'?.65:.42,body:w==='rocket'?65:110,crack:.3,tail:.6,metal:.15,level:.75};
 if(['tesla','cryo','rail','railgun','laser'].includes(w))return{duration:.4,body:w==='tesla'?700:1250,crack:.4,tail:.35,metal:.9,level:.65};
 if(['flame','flamer'].includes(w))return{duration:.24,body:85,crack:.3,tail:.6,metal:0,level:.5};
 if(w==='shotgun')return{duration:.48,body:85,crack:1,tail:.42,metal:.65,level:.9};
 if(w==='deagle')return{duration:.4,body:105,crack:.9,tail:.34,metal:.55,level:.8};
 if(w==='minigun'||w==='rotary')return{duration:.15,body:150,crack:.7,tail:.2,metal:.7,level:.5};
 if(['cannon','enemy-cannon'].includes(w))return{duration:.55,body:62,crack:.9,tail:.5,metal:.6,level:.85};
 return{duration:.29,body:135,crack:.8,tail:.24,metal:.5,level:.65};
}
/** Cached PCM: body, crack, mechanical action and short spatial reflections. */
export class CombatAudio {
 focusUntil=0;active=0;played=0;serial=0;last=new Map<string,number>();buffers=new Map<string,AudioBuffer>();master:GainNode;limiter:DynamicsCompressorNode;voices=new Set<{source:AudioBufferSourceNode;gain:GainNode;pan:StereoPannerNode}>();
 constructor(public context:BaseAudioContext){this.master=context.createGain();this.limiter=context.createDynamicsCompressor();this.limiter.threshold.value=-12;this.limiter.knee.value=14;this.limiter.ratio.value=4;this.limiter.attack.value=.003;this.limiter.release.value=.16;this.master.connect(this.limiter);this.limiter.connect(context.destination);}
 focus(seconds=1){this.focusUntil=Math.max(this.focusUntil,this.context.currentTime+seconds);}
 mix(){return this.context.currentTime<this.focusUntil?.55:1;}
 silence(){for(const v of this.voices){try{v.source.stop();}catch{}}this.master.gain.cancelScheduledValues(this.context.currentTime);this.master.gain.setValueAtTime(0,this.context.currentTime);}
 sample(e:CombatSound){const key=e.kind+':'+e.weapon,old=this.buffers.get(key);if(old)return old;const p=soundProfile(e),rate=this.context.sampleRate,n=Math.ceil(rate*p.duration),b=this.context.createBuffer(1,n,rate),a=b.getChannelData(0);let seed=37,low=0,phase=0;const energy=['tesla','cryo','rail','railgun','laser'].includes(e.weapon),flame=['flame','flamer'].includes(e.weapon),organic=e.kind==='enemy'&&(e.weapon.startsWith('animal')||e.weapon.startsWith('bandit'));
 for(let i=0;i<n;i++){const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const white=seed/2147483648-1;low+=.13*(white-low);phase+=Math.PI*2*p.body*(energy?1+t/p.duration*3:organic?1+.2*Math.sin(t*35):1+1.9*Math.exp(-t*45))/rate;
  const attack=Math.min(1,t/.0015),body=Math.sin(phase)*Math.exp(-t*(organic?7:energy?13:22)),crack=(white-low)*Math.exp(-t*(flame?9:e.kind==='mine'?42:65)),tail=low*Math.exp(-t*(flame?8:7)),mechanical=Math.sin(phase*4.7)*Math.exp(-Math.abs(t-.055)*95)*.2+Math.sin(phase*7.1)*Math.exp(-Math.abs(t-.11)*110)*.08;
  let value=attack*(body*.45+crack*p.crack*.65+tail*p.tail*1.3+mechanical*p.metal+(organic?Math.sin(phase*2)*Math.sin(phase*.49)*Math.exp(-t*7)*.32:0));
  if(e.kind==='pickup')value=attack*(Math.sin(t*2*Math.PI*(t<.09?680:1020))*.25*Math.exp(-t*14)+mechanical*.1);
  a[i]=Math.tanh(value*1.5)*Math.min(1,(n-i)/(rate*.018));
 }
 if(e.kind==='shot')for(let i=n-1;i>=Math.ceil(rate*.036);i--)a[i]+=a[i-Math.ceil(rate*.036)]*.13;
 for(let i=Math.max(0,n-Math.ceil(rate*.015));i<n;i++)a[i]*=(n-1-i)/(rate*.015);
 this.buffers.set(key,b);return b;}
 play(e:CombatSound,volume:number,listener:{x:number;y:number},enabled:boolean){
 if(!enabled||volume<=0||this.active>=(e.kind==='hurt'?24:18))return;const d=Math.hypot(e.x-listener.x,e.y-listener.y),range=e.kind==='mine'||e.kind==='pickup'?22:e.kind==='enemy'?28:48;if(d>=range)return;const c=this.context,now=c.currentTime,key=e.kind+':'+e.weapon,cool=e.kind==='mine'?.11:e.kind==='enemy'?.22:e.kind==='hurt'?.16:.045;if(now-(this.last.get(key)??-100)<cool)return;this.last.set(key,now);
 this.master.gain.setValueAtTime(1,now);const source=c.createBufferSource(),gain=c.createGain(),pan=c.createStereoPanner(),p=soundProfile(e);source.buffer=this.sample(e);source.playbackRate.value=.97+(++this.serial%7)*.01;gain.gain.value=Math.min(1,Math.max(0,volume))*p.level*(1-d/range)**1.5;pan.pan.value=Math.max(-.85,Math.min(.85,(e.x-listener.x)/18));source.connect(gain);gain.connect(pan);pan.connect(this.master);const voice={source,gain,pan};this.voices.add(voice);this.active++;this.played++;source.onended=()=>{source.disconnect();gain.disconnect();pan.disconnect();if(this.voices.delete(voice))this.active--;};source.start(now);
 if(e.kind==='hurt'||['explosion','rocket','mortar'].includes(e.weapon))this.focus(e.kind==='hurt'?1.1:.5);
 }
}
