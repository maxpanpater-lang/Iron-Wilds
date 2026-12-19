export interface DangerProfile {level:number;health:number;damage:number;speed:number;bossEligible:boolean;}
// Threat is fixed at an encounter's spawn location, so retreating cannot reroll it.
export function dangerAt(x:number,y:number,strength:number):DangerProfile {
 const distance=Math.hypot(x,y),level=Math.min(6,Math.floor(distance/160)+Math.max(0,Math.floor((strength-1)*2)));
 return {level,health:strength*(1+Math.min(2.8,distance/350)),damage:strength*(1+Math.min(1.7,distance/600)),speed:1+Math.min(.35,distance/1800),bossEligible:distance>=480||(strength>=1.8&&distance>=90)};
}
