const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function redRuta(d,politica){
 const arcos=d.filas.map(r=>[String(r[0]),String(r[1]),+r[2]]).filter(r=>r[0]!==String(d.fin)),nivel=new Map([[String(d.origen),0]]);
 for(let i=0;i<arcos.length;i++)for(const [a,b] of arcos)if(nivel.has(a))nivel.set(b,Math.max(nivel.get(b)||0,nivel.get(a)+1));
 const grupos=new Map();for(const [n,k] of nivel){if(!grupos.has(k))grupos.set(k,[]);grupos.get(k).push(n);}
 const width=Math.max(760,(Math.max(...nivel.values())+1)*200),height=Math.max(340,Math.max(...[...grupos.values()].map(g=>g.length))*110+90),pos=new Map();
 for(const [k,g] of grupos)g.forEach((n,i)=>pos.set(n,[65+k*(width-130)/Math.max(1,Math.max(...nivel.values())),(i+1)*height/(g.length+1)]));
 const p=politica.split(' → '),seleccion=new Set(p.slice(1).map((n,i)=>p[i]+'|'+n));
 let svg=`<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Red de rutas con distancias y camino óptimo"><title>Camino óptimo dorado y rutas alternativas grises</title><defs><linearGradient id="nodo-ruta" x2="1" y2="1"><stop stop-color="#244763"/><stop offset="1" stop-color="#152f4b"/></linearGradient><marker id="flecha-optima" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10" fill="#c08a20"/></marker><marker id="flecha-ruta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10" fill="#778b9c"/></marker></defs>`;
 for(const [a,b,c] of arcos){if(!pos.has(a)||!pos.has(b))continue;const [x,y]=pos.get(a),[xx,yy]=pos.get(b),on=seleccion.has(a+'|'+b),dx=xx-x,dy=yy-y,l=Math.hypot(dx,dy)||1;
 svg+=`<path d="M${x+dx/l*24} ${y+dy/l*24}L${xx-dx/l*26} ${yy-dy/l*26}" fill="none" stroke="${on?'#c08a20':'#aabac7'}" stroke-width="${on?4:2}" marker-end="url(#${on?'flecha-optima':'flecha-ruta'})"><title>${esc(a)} → ${esc(b)}: ${c}${on?' · camino óptimo':''}</title></path><text x="${(x+xx)/2}" y="${(y+yy)/2-9}" fill="#314e61" font-size="14" text-anchor="middle" stroke="#f6f9fb" stroke-width="5" paint-order="stroke">${c}</text>`;}
 for(const [n,[x,y]] of pos)svg+=`<circle cx="${x}" cy="${y}" r="24" fill="${p.includes(n)?'#1d5660':'url(#nodo-ruta)'}" stroke="${p.includes(n)?'#d2a64a':'#7696ad'}" stroke-width="3"/><text x="${x}" y="${y+5}" text-anchor="middle" fill="white" font-size="15"><title>Nodo ${esc(n)}</title>${esc(n.length>8?n.slice(0,7)+'…':n)}</text>`;
 for(const [n,label] of [[String(d.origen),'Inicio'],[String(d.fin),'Destino']]){const xy=pos.get(n);if(xy)svg+=`<text x="${xy[0]}" y="${xy[1]+48}" text-anchor="middle" font-size="12" fill="#526779">${label}</text>`;}
 return svg+'</svg>';
}
