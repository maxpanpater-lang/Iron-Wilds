import {ITEMS,type Lang,name} from './data';
import type {Simulation,Stock} from './sim';
/** Owned supplies, including physical cargo, counted once at their actual location. */
export function hudStock(s:Simulation){const result:Stock={...s.s.player.inv};
 const stocks=[...s.s.buildings.filter(b=>b.hp>0).map(b=>b.inv),...s.s.units.filter(u=>u.hp>0).map(u=>u.cargo),...s.freight.data.trucks.filter(t=>t.hp>0).map(t=>t.cargo),...s.frontier.data.convoys.filter(c=>!c.lost&&c.hp>0).map(c=>c.cargo)];
 for(const stock of stocks)for(const[id,q]of Object.entries(stock))if(q>0)result[id]=(result[id]||0)+q;
 return result;
}
export function resourceHud(s:Simulation,lang:Lang){const total=hudStock(s),near=s.available(),order=[...new Set(['iron','copper','steel','wood','stone','data','ammo',...Object.keys(ITEMS)])],de=lang==='de';
 const rows=order.filter(id=>(total[id]||0)>0).map(id=>{const label=name(ITEMS[id].n,lang),q=total[id],limit=s.budget.limit(id),finite=Number.isFinite(limit),fmt=(n:number)=>n.toLocaleString(lang,{maximumFractionDigits:2}),title=`${label} · ${de?'Gesamtbestand':'Total owned'}: ${fmt(q)} · ${de?'Rucksack':'Backpack'}: ${fmt(s.s.player.inv[id]||0)} · ${de?'In Baureichweite':'Available for construction nearby'}: ${fmt(near[id]||0)}`;
 return `<button class="resource ${finite&&q>=limit?'limit-reached':''}" data-action="resource-limits" data-id="${id}" data-resource="${id}" tabindex="0" title="${title} · ${de?'Produktionsziel':'Production target'}: ${finite?limit:'∞'}" aria-label="${title}"><i style="--item:${ITEMS[id].c}"></i><span>${label}</span><div class="resource-value"><b>${q>=1?Math.floor(q).toLocaleString(lang):'&lt;1'}</b><small class="resource-target">${finite?'/ '+limit.toLocaleString(lang):'∞'}</small></div></button>`;}).join('');
 return `<div class="resource-nav"><button class="resource-limits-button" data-action="resource-limits" title="${de?'Produktionslimits':'Production limits'}">${de?'Limits':'Limits'}</button><button class="resource-scroll" data-action="resource-scroll" data-id="left" aria-label="${de?'Vorherige Rohstoffe':'Previous resources'}">‹</button><div class="resource-strip" tabindex="0" aria-label="${de?'Alle vorhandenen Rohstoffe. Mit Mausrad oder Pfeilen scrollen.':'All owned resources. Scroll using the mouse wheel or arrow buttons.'}">${rows||`<span class="small muted">${de?'Keine Rohstoffe':'No resources'}</span>`}</div><button class="resource-scroll" data-action="resource-scroll" data-id="right" aria-label="${de?'Weitere Rohstoffe':'More resources'}">›</button></div>`;
}
