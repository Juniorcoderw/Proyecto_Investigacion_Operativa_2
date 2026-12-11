import assert from 'node:assert/strict';
import {colas} from '../assets/unidad2/motores.mjs';
import {casos} from '../assets/unidad2/casos.mjs';
import {completarPracticas} from '../assets/unidad2/practicas.mjs';
// Informe_Practica_08_Teoria_de_Colas_POM_QM (2).pdf, aplicación 1, p. 2.
const catalogo=structuredClone(casos);completarPracticas(catalogo);completarPracticas(catalogo);
const encontrados=catalogo.colas.filter(c=>c.id==='informe08-almacen-dos-cajeras');assert.equal(encontrados.length,1);
const c=encontrados[0];assert.deepEqual([c.d.modelo,c.d.lambda,c.d.mu,c.d.s],['mms',30,40,2]);
const r=colas(c.d),cerca=(a,b,t=1e-10)=>assert.ok(Math.abs(a-b)<t,`${a} ≠ ${b}`);
// Cálculo independiente exacto: a=3/4, rho=3/8, P0=1/(1+3/4+9/20)=5/11.
cerca(r.rho,3/8);cerca(c.d.lambda/c.d.mu,3/4);cerca(r.P0,5/11);cerca(r.pw,9/44);
cerca(r.Lq,27/220);cerca(r.L,48/55);cerca(r.Wq,27/110);cerca(r.W,96/55);
cerca(r.dist.slice(2).reduce((a,b)=>a+b,0),r.pw);
// El informe publica 0,204546 y 20,45 %. Se compara con su precisión mostrada.
cerca(r.pw,.204546,1.1e-6);assert.equal((r.pw*100).toFixed(2),'20.45');assert.equal(r.rho*100,37.5);
const una=colas({...c.d,s:1});cerca(una.Wq,4.5);cerca(una.W,6);
// Otros dos modelos representados en el informe: mismas tasas y unidades.
const copiadora=colas({modelo:'finita',lambda:4,mu:6,s:1,N:5,cs:0,cw:0});
cerca(copiadora.P0,.014183,1e-6);cerca(copiadora.L,3.521275,1e-6);
const gasolina=colas({modelo:'mms',lambda:12,mu:15,s:2,cs:0,cw:0});cerca(gasolina.rho,.4);cerca(gasolina.pw,.228571,1e-6);cerca(gasolina.W,4.7619047619);
console.log('Informe 08: almacén contrastado con solución exacta y precisión del PDF; copiadora y dos bombas también coinciden.');
