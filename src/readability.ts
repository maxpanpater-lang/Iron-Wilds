import type {Enemy,Unit} from './sim';
import type {Pos} from './sim';
export const SIGNALS={friendly:'#b2e5cf',hostile:'#f4ac94',salvage:'#e5c68b'};
/** Constant screen-width contact markings retain the existing artwork at distant zoom. */
export function contact(c:CanvasRenderingContext2D,u:Unit|Enemy|'player',p:Pos,zoom:number){const enemy=u!=='player'&&'raid'in u;if(zoom>=.65||(!enemy&&u!=='player'&&zoom>=.4))return;c.save();c.translate(p.x*48,p.y*48);c.strokeStyle=enemy?SIGNALS.hostile:SIGNALS.friendly;c.globalAlpha=u==='player'?.95:.85;c.lineWidth=Math.min(4,1.6/zoom);c.beginPath();c.ellipse(0,8,u==='player'?16:21,enemy?12:10,0,0,Math.PI*2);c.stroke();if(u==='player'){c.fillStyle=SIGNALS.friendly;c.beginPath();c.moveTo(0,-22);c.lineTo(-4,-29);c.lineTo(4,-29);c.fill();}c.restore();}
export function salvageBeacon(c:CanvasRenderingContext2D,time:number,reduced:boolean,zoom:number){c.save();c.strokeStyle=SIGNALS.salvage;c.globalAlpha=reduced?.65:.55+Math.sin(time*2)*.15;c.lineWidth=Math.min(4,1.4/zoom);c.beginPath();c.moveTo(0,-10);c.lineTo(0,-28);c.moveTo(-4,-24);c.lineTo(0,-28);c.lineTo(4,-24);c.stroke();c.restore();}
