import assert from 'node:assert/strict';
import {colas,pronostico,dinamica} from '../assets/unidad2/motores.mjs';
import {casos} from '../assets/unidad2/casos.mjs';
import {completarPracticas} from '../assets/unidad2/practicas.mjs';
let total=0;function cerca(a,b){assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);total++;}
const banco=colas(casos.colas[0].d);cerca(banco.rho,.8);cerca(banco.L,4);cerca(banco.Lq,3.2);cerca(banco.W,20);cerca(banco.Wq,16);
for(const c of casos.colas){const r=colas(c.d);cerca(r.W,r.Wq+60/c.d.mu);cerca(r.L,r.ef*r.W/60);assert.ok(r.rho>=0&&r.rho<=1);if(r.dist.length&&c.d.modelo==='finita')cerca(r.dist.reduce((a,b)=>a+b,0),1);}
const lavado=casos.colas[3].d;cerca(colas(lavado).Lq*2,colas({...lavado,modelo:'mm1'}).Lq);
cerca(colas({...casos.colas[4].d,sigma:10}).Lq,colas({...casos.colas[4].d,modelo:'mm1'}).Lq);
assert.throws(()=>colas({...lavado,lambda:8}));assert.throws(()=>colas({...lavado,lambda:-1}));
for(const c of casos.pronosticos)assert.ok(Number.isFinite(pronostico(c.d).siguiente));
cerca(pronostico(casos.pronosticos[2].d).siguiente,490);cerca(pronostico(casos.pronosticos[3].d).siguiente,665/3);cerca(pronostico(casos.pronosticos[4].d).siguiente,353.6);
cerca(pronostico(casos.pronosticos[8].d).siguiente,155.5);cerca(pronostico({...casos.pronosticos[8].d,modelo:'suave'}).siguiente,150.4);
assert.throws(()=>pronostico({...casos.pronosticos[4].d,pesos:[1,1,1]}));
const f={...casos.pronosticos[4].d,datos:[10,20,30,40],modelo:'semipromedios'};cerca(pronostico(f).siguiente,50);
cerca(pronostico({...f,modelo:'estacional',datos:[10,20,10,20,10,20,10,20],periodo:2}).siguiente,10);
const expected=[21,62,13,.06,9.75];casos.dinamica.forEach((c,i)=>cerca(dinamica(c.d).valor,expected[i]));assert.equal(dinamica(casos.dinamica[4].d).politicas.length,2);cerca(dinamica(casos.dinamica[4].d).utilidad,3.75);
assert.throws(()=>dinamica({...casos.dinamica[0].d,filas:[['1','2',1],['2','1',1]]}));
assert.throws(()=>dinamica({...casos.dinamica[4].d,filas:[['A',.5,.5,.5]]}));
// Contrast independently with exhaustive allocation for several resource totals.
for(let R=0;R<=6;R++){
 const rows=[['A',0,3,8],['B',0,4,5],['C',0,5,7]];let best=-Infinity;
 for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++)if(a+b+c===R)best=Math.max(best,rows[0][a+1]+rows[1][b+1]+rows[2][c+1]);
 cerca(dinamica({modelo:'asignacion',recurso:R,filas:rows}).valor,best);
}
const inicialTardia=pronostico({...casos.pronosticos[8].d,modelo:'suave'});assert.equal(inicialTardia.MAD,null);assert.equal(inicialTardia.evaluados,0);
const cero=pronostico({...f,modelo:'ingenuo',datos:[0,0,0]});assert.equal(cero.MAPE,null);cerca(cero.MAD,0);
for(let s=1;s<=100;s++){
 const r=colas({modelo:'mms',lambda:s*9,mu:10,s});cerca(r.rho,.9);cerca(r.W,r.Wq+6);assert.ok(r.P0>=0&&r.pw<=1);
}
for(const c of casos.dinamica){assert.ok(dinamica(c.d).politicas.length>0);}
for(const c of casos.pronosticos)for(const modelo of ['ingenuo','movil','ponderado','suave','tendencia','semipromedios'])assert.ok(Number.isFinite(pronostico({...c.d,modelo}).siguiente));
for(const datos of [[],[1,2],[1,2,NaN],[-1,2,3]])assert.throws(()=>pronostico({...f,datos}));
assert.throws(()=>dinamica({...casos.dinamica[2].d,recurso:7}));assert.throws(()=>colas({modelo:'invalido',lambda:1,mu:2,s:1}));
const practicas=structuredClone(casos);completarPracticas(practicas);
assert.equal(practicas.colas.length,14);assert.equal(practicas.pronosticos.length,32);assert.equal(practicas.dinamica.length,10);
assert.ok(practicas.pronosticos.every(c=>!c.nombre.startsWith('Teoría')&&!['semipromedios','estacional'].includes(c.d.modelo)));
for(const c of practicas.colas)assert.ok(Number.isFinite(colas(c.d).W));
for(const c of practicas.pronosticos)assert.ok(Number.isFinite(pronostico(c.d).siguiente));
for(const c of practicas.dinamica){const r=dinamica(c.d);assert.ok(r.desarrollo.length>0);assert.ok(Number.isFinite(r.valor));}
cerca(dinamica(practicas.dinamica[5].d).valor,23);cerca(dinamica(practicas.dinamica[6].d).valor,72);cerca(dinamica(practicas.dinamica[7].d).valor,14);cerca(dinamica(practicas.dinamica[8].d).valor,.096);
assert.equal(pronostico(practicas.pronosticos[4].d).f.length,10);
console.log(`Unidad II: ${total} contrastes numéricos y validaciones adicionales correctos; 56 casos e incisos de prácticas ejecutados.`);
