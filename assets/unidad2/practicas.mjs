import {casoAlmacen} from './casos.mjs';
export function completarPracticas(casos){
 if(casos.colas.some(c=>c.id===casoAlmacen.id))return;
 casos.pronosticos=casos.pronosticos.filter(c=>!c.nombre.startsWith('Teoría'));
 casos.pronosticos[4].d.horizonte=2;
 const add=(t,i,s,fn)=>{const c=structuredClone(casos[t][i]);c.nombre+=' · '+s;fn(c.d);c.texto+=' Variante de la misma guía: '+s+'.';casos[t].push(c);};
 add('colas',0,'Llegadas 14 por hora',d=>d.lambda=14);add('colas',1,'4 operadores',d=>d.s=4);
 add('colas',2,'4 cajas',d=>d.s=4);add('colas',2,'5 cajas',d=>d.s=5);add('colas',3,'Servicio exponencial',d=>d.modelo='mm1');
 add('colas',4,'Desviación 0 minutos',d=>d.sigma=0);add('colas',4,'Desviación 10 minutos',d=>d.sigma=10);add('colas',5,'2 técnicos',d=>d.s=2);
 add('dinamica',0,'Actividad A',d=>d.filas.find(r=>r[0]==='4'&&r[1]==='5')[2]=11);add('dinamica',1,'Actividad B',d=>d.filas[2][2]=18);add('dinamica',2,'Actividad C',d=>d.filas[1][3]=9);
 add('dinamica',3,'Actividad A · 1 científico',d=>d.recurso=1);add('dinamica',4,'Actividad B · Nueva demanda',d=>d.filas[1]=['Cliente 2',.4,.2,.4]);
 for(let i=6;i<11;i++)for(const [modelo,nombre] of [['movil','Promedio simple'],['suave','Suavización desde junio'],['tendencia','Tendencia lineal']])add('pronosticos',i,nombre,d=>d.modelo=modelo);
 add('pronosticos',1,'Ventana 2 semanas',d=>d.k=2);add('pronosticos',1,'Ventana 4 semanas',d=>d.k=4);add('pronosticos',2,'Comparación promedio simple',d=>d.modelo='movil');
 add('pronosticos',3,'Alfa 0.70',d=>d.alpha=.7);add('pronosticos',5,'Comparación ponderado',d=>d.modelo='ponderado');add('pronosticos',5,'Comparación suavización',d=>d.modelo='suave');
 casos.colas.push(structuredClone(casoAlmacen));
}
