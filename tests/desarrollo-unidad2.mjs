import assert from 'node:assert/strict';
import {casos} from '../assets/unidad2/casos.mjs';
import {completarPracticas} from '../assets/unidad2/practicas.mjs';
import {colas,pronostico,dinamica} from '../assets/unidad2/motores.mjs';
import {hojaColas,hojaPronosticos,etapasDinamica,reconstruccion} from '../assets/unidad2/desarrollo.mjs';
completarPracticas(casos);
const cerca=(a,b)=>assert.ok(Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(b)),`${a} ≠ ${b}`);
for(const {d} of casos.colas){const r=colas(d),h=hojaColas(d,r);assert.ok(h.every(p=>Number.isFinite(p.valor)));cerca(h.find(p=>p.nombre==='Tiempo total').valor,r.W);cerca(h.find(p=>p.nombre==='Costo por hora').valor,r.costo);cerca(r.W,r.Wq+60/d.mu);}
for(const {d} of casos.pronosticos){const r=pronostico(d),h=hojaPronosticos(d,r);assert.equal(h.periodos.length,r.f.length);h.periodos.forEach((p,i)=>assert.equal(p.valor,r.f[i]));cerca(h.filas.find(p=>p.nombre===`Proyección del periodo ${d.datos.length+1}`).valor,r.siguiente);if(r.MAD!==null)cerca(h.filas.find(p=>p.nombre==='Error absoluto medio').valor,r.MAD);if(r.MAPE!==null)cerca(h.filas.find(p=>p.nombre==='Error porcentual medio').valor,r.MAPE);assert.equal(h.evaluados,r.evaluados);}
for(const {d} of casos.dinamica){const r=dinamica(d);assert.equal(r.politicasDatos.length,r.politicas.length);const html=etapasDinamica(d,r);assert.ok(html.includes('celda-optima')&&html.includes('Decisión x*'));assert.ok(reconstruccion(d,r).includes('<table>'));const p=r.politicasDatos[0];if(d.modelo==='ruta'){cerca(p.slice(1).reduce((v,z,i)=>v+Math.min(...d.filas.filter(t=>String(t[0])===p[i]&&String(t[1])===z).map(t=>+t[2])),0),r.valor);}else{let s=d.recurso;for(let i=0;i<p.length;i++){const fila=r.desarrollo.find(t=>t.etapa===i+1&&t.estado===s&&t.decision===p[i]);assert.ok(fila);if(i===0)cerca(fila.total,r.valor);s-=d.modelo==='mochila'?p[i]*Number(d.filas[i][1]):p[i];}if(d.modelo!=='mochila')assert.equal(s,0);}}
// Los empates se conservan y los nombres de usuario no se interpretan como HTML.
const d={modelo:'asignacion',recurso:1,filas:[['<img src=x>',0,1],['B',0,1]]},r=dinamica(d);assert.equal(r.politicas.length,2);assert.ok(!reconstruccion(d,r).includes('<img'));
console.log('57 hojas de cálculo contrastadas con sus resultados; reconstrucción, empates y escape de texto correctos.');
