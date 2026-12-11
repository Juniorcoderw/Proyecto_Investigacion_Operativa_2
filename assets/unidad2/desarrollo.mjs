import {math,formulas} from './matematicas.mjs';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f=n=>Number.isFinite(n)?(n!==0&&Math.abs(n)<1e-6?n.toExponential(6):new Intl.NumberFormat('es-PE',{maximumFractionDigits:6}).format(n)):n===null?'—':'Sin solución';
// Los valores conservan toda su precisión; solo se redondea la presentación.
const n=v=>{const s=Number.isInteger(v)?String(v):Number(v.toPrecision(10)).toString(),m=s.match(/^(.+)e([+-]?\d+)$/);return m?String.raw`\left(${m[1]}\times10^{${Number(m[2])}}\right)`:s;};
const suma=vs=>vs.map(n).join('+');
export function hojaColas(d,r){
 const l=d.lambda,m=d.mu,s=['mm1','md1','mg1'].includes(d.modelo)?1:d.s,a=l/m,filas=[];
 const add=(nombre,formula,sustitucion,valor,unidad='')=>filas.push({nombre,formula,sustitucion,valor,unidad});
 if(d.modelo==='finita'){
  add('Sistema vacío',String.raw`P_0=\left(\sum_{n=0}^{N}q_n\right)^{-1}`,String.raw`q_0=1,\quad q_n=q_{n-1}\frac{(${d.N}-n+1)${n(l)}}{\min(n,${s})${n(m)}}`,r.P0,'probabilidad');
  add('Unidades en el sistema',String.raw`L=\sum_{n=0}^{N}nP_n`,String.raw`L=\sum_{n=0}^{${d.N}}nP_n`,r.L,'unidades');
  add('Unidades en cola',String.raw`L_q=\sum_{n=0}^{N}\max(0,n-s)P_n`,String.raw`L_q=\sum_{n=0}^{${d.N}}\max(0,n-${s})P_n`,r.Lq,'unidades');
  add('Llegadas efectivas',String.raw`\lambda_e=\lambda(N-L)`,String.raw`${n(l)}(${d.N}-${n(r.L)})`,r.ef,'por hora');
  add('Utilización',String.raw`\rho=\frac{L-L_q}{s}`,String.raw`\frac{${n(r.L)}-${n(r.Lq)}}{${s}}`,r.rho,'fracción');
 }else{
  if(d.modelo==='mms')add('Carga ofrecida',String.raw`a=\frac{\lambda}{\mu}`,String.raw`\frac{${n(l)}}{${n(m)}}`,a);
  add('Utilización',String.raw`\rho=\frac{\lambda}{s\mu}`,String.raw`\frac{${n(l)}}{${s}\times${n(m)}}`,r.rho,'fracción');
  if(d.modelo==='mms'){
   add('Sistema vacío',formulas('mms')[1],String.raw`\left[\sum_{j=0}^{${s-1}}\frac{${n(a)}^j}{j!}+\frac{${n(a)}^{${s}}}{${s}!(1-${n(r.rho)})}\right]^{-1}`,r.P0,'probabilidad');
   add('Probabilidad de esperar',String.raw`P_e=\frac{a^sP_0}{s!(1-\rho)}`,String.raw`\frac{${n(a)}^{${s}}\times${n(r.P0)}}{${s}!(1-${n(r.rho)})}`,r.pw,'probabilidad');
   add('Unidades en cola',String.raw`L_q=\frac{P_e\rho}{1-\rho}`,String.raw`\frac{${n(r.pw)}\times${n(r.rho)}}{1-${n(r.rho)}}`,r.Lq,'unidades');
  }else{
   add('Sistema vacío',String.raw`P_0=1-\rho`,String.raw`1-${n(r.rho)}`,r.P0,'probabilidad');
   if(d.modelo==='mg1')add('Desviación en horas',String.raw`\sigma_h=\frac{\sigma_{\mathrm{min}}}{60}`,String.raw`\frac{${n(d.sigma)}}{60}`,d.sigma/60,'horas');
   const mg=d.modelo==='mg1',md=d.modelo==='md1';
   add('Unidades en cola',mg?String.raw`L_q=\frac{\lambda^2\sigma_h^2+\rho^2}{2(1-\rho)}`:md?String.raw`L_q=\frac{\rho^2}{2(1-\rho)}`:String.raw`L_q=\frac{\rho^2}{1-\rho}`,mg?String.raw`\frac{${n(l)}^2(${n(d.sigma/60)})^2+${n(r.rho)}^2}{2(1-${n(r.rho)})}`:String.raw`\frac{${n(r.rho)}^2}{${md?'2':''}(1-${n(r.rho)})}`,r.Lq,'unidades');
  }
  add('Unidades en el sistema',String.raw`L=L_q+\frac{\lambda}{\mu}`,String.raw`${n(r.Lq)}+\frac{${n(l)}}{${n(m)}}`,r.L,'unidades');
 }
 add('Espera en cola',String.raw`W_q=\frac{L_q}{\lambda_e}\,60`,String.raw`\frac{${n(r.Lq)}}{${n(r.ef)}}\times60`,r.Wq,'minutos');
 add('Tiempo de servicio',String.raw`T_s=\frac{60}{\mu}`,String.raw`\frac{60}{${n(m)}}`,60/m,'minutos');
 add('Tiempo total',String.raw`W=\frac{L}{\lambda_e}\,60`,String.raw`\frac{${n(r.L)}}{${n(r.ef)}}\times60`,r.W,'minutos');
 add('Costo por hora',String.raw`C=sC_s+LC_w`,String.raw`${s}\times${n(d.cs||0)}+${n(r.L)}\times${n(d.cw||0)}`,r.costo,'por hora');
 return filas;
}
export function hojaPronosticos(d,r){
 const y=d.datos,N=y.length,filas=[],periodos=[];
 const add=(nombre,formula,sustitucion,valor,unidad='')=>filas.push({nombre,formula,sustitucion,valor,unidad});
 let a,b;
 if(d.modelo==='tendencia'){
  const xb=(N+1)/2,yb=y.reduce((a,b)=>a+b,0)/N,cov=y.reduce((v,z,i)=>v+(i+1-xb)*(z-yb),0),varx=y.reduce((v,z,i)=>v+(i+1-xb)**2,0);b=cov/varx;a=yb-b*xb;
  add('Media de periodos',String.raw`\bar t=\frac{n+1}{2}`,String.raw`\frac{${N}+1}{2}`,xb);
  add('Media de observaciones',String.raw`\bar Y=\frac{\sum Y_t}{n}`,String.raw`\frac{${n(y.reduce((v,z)=>v+z,0))}}{${N}}`,yb);
  add('Producto de desviaciones',String.raw`S_{tY}=\sum(t-\bar t)(Y_t-\bar Y)`,String.raw`\sum_{t=1}^{${N}}(t-${n(xb)})(Y_t-${n(yb)})`,cov);
  add('Cuadrados de periodos',String.raw`S_{tt}=\sum(t-\bar t)^2`,String.raw`\sum_{t=1}^{${N}}(t-${n(xb)})^2`,varx);
  add('Pendiente',String.raw`b=\frac{S_{tY}}{S_{tt}}`,String.raw`\frac{${n(cov)}}{${n(varx)}}`,b,'por periodo');
  add('Intercepto',String.raw`a=\bar Y-b\bar t`,String.raw`${n(yb)}-(${n(b)})(${n(xb)})`,a);
 }
 for(let i=0;i<r.f.length;i++){
  const v=r.f[i];let operacion='Sin observaciones previas suficientes';
  if(v!==null){
   if(d.modelo==='ingenuo')operacion=`F${i+1} = Y${i} = ${f(y[i-1])}`;
   if(d.modelo==='movil')operacion=`(${y.slice(i-d.k,i).map(f).join(' + ')}) / ${d.k}`;
   if(d.modelo==='ponderado')operacion=d.pesos.map((w,j)=>`${f(w)} × ${f(y[i-d.k+j])}`).join(' + ');
   if(d.modelo==='suave')operacion=i===(d.inicio??1)-1?'Pronóstico inicial ingresado':`${f(d.alpha)} × ${f(y[i-1])} + (1 − ${f(d.alpha)}) × ${f(r.f[i-1])}`;
   if(d.modelo==='tendencia')operacion=`${f(a)} + (${f(b)}) × ${i+1}`;
  }
  periodos.push({periodo:i+1,real:i<N?y[i]:null,operacion,valor:v,error:i<N?r.errores[i]:null});
 }
 const futuros=periodos.filter(p=>p.periodo>N);
 for(const p of futuros)add(`Proyección del periodo ${p.periodo}`,formulas(d.modelo)[0],d.modelo==='tendencia'?String.raw`${n(a)}+(${n(b)})\times${p.periodo}`:d.modelo==='ingenuo'?String.raw`Y_{${N}}=${n(y[N-1])}`:d.modelo==='movil'?String.raw`\frac{${suma(y.slice(-d.k))}}{${d.k}}`:d.modelo==='ponderado'?d.pesos.map((w,j)=>String.raw`${n(w)}\times${n(y[N-d.k+j])}`).join('+'):String.raw`${n(d.alpha)}\times${n(y[N-1])}+(1-${n(d.alpha)})\times${n(r.f[N-1])}`,p.valor);
 const E=r.errores.map((e,i)=>({e,i})).filter(p=>p.e!==null&&(r.ajuste||p.i>0)),ep=E.filter(p=>y[p.i]!==0);
 if(E.length){
  add('Error absoluto medio',String.raw`\mathrm{MAD}=\frac{\sum|e_t|}{m}`,String.raw`\frac{${n(E.reduce((v,p)=>v+Math.abs(p.e),0))}}{${E.length}}`,r.MAD,'unidades');
  add('Error cuadrático medio',String.raw`\mathrm{MSE}=\frac{\sum e_t^2}{m}`,String.raw`\frac{${n(E.reduce((v,p)=>v+p.e*p.e,0))}}{${E.length}}`,r.MSE,'unidades²');
 }
 if(ep.length)add('Error porcentual medio',String.raw`\mathrm{MAPE}=\frac{100}{m_+}\sum\left|\frac{e_t}{Y_t}\right|`,String.raw`\frac{100}{${ep.length}}\times${n(ep.reduce((v,p)=>v+Math.abs(p.e/y[p.i]),0))}`,r.MAPE,'%');
 return {filas,periodos,evaluados:E.length,porcentuales:ep.length};
}
function tabla(head,rows,clase=''){
 return `<div class="tabla-scroll hoja-calculo ${clase}"><table><thead><tr>${head.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}
function filasPasos(rows){return tabla(['Paso','Cálculo','Fórmula','Sustitución','Resultado'],rows.map((p,i)=>`<tr><th scope="row">${String(i+1).padStart(2,'0')}</th><td>${esc(p.nombre)}</td><td>${math(p.formula)}</td><td>${math(p.sustitucion)}</td><td class="valor-final">${esc(f(p.valor))} <small>${esc(p.unidad)}</small></td></tr>`));}
export function desarrolloColas(d,r){
 let html=`<details class="solucion-pasos"><summary>Solución paso a paso</summary><p class="nota">Tasas por hora y tiempos en minutos. En población infinita, la llegada efectiva coincide con λ. Los cálculos conservan toda su precisión; las celdas muestran hasta seis decimales.</p>${filasPasos(hojaColas(d,r))}`;
 if(d.modelo==='finita')html+=`<details><summary>Probabilidades y aportes por estado</summary>${tabla(['Estado n','P(n)','n × P(n)','max(0, n − s) × P(n)'],r.dist.map((p,i)=>`<tr><th scope="row">${i}</th><td>${f(p)}</td><td>${f(i*p)}</td><td>${f(Math.max(0,i-d.s)*p)}</td></tr>`))}</details>`;
 return html+'</details>';
}
export function desarrolloPronosticos(d,r){
 const h=hojaPronosticos(d,r);
 return `<details class="solucion-pasos"><summary>Solución paso a paso</summary><p class="nota">Primero se calcula cada estimación y después el error real menos estimado. El pronóstico inicial de suavización no se evalúa. ${h.evaluados} periodos de error; ${h.porcentuales} con real distinto de cero para MAPE.</p>${filasPasos(h.filas)}<h3>Cálculo por periodo</h3>${tabla(['Periodo','Real','Operación','Estimación','Error'],h.periodos.map(p=>`<tr${p.real===null?' class="fila-futura"':''}><th scope="row">${p.periodo}</th><td>${p.real===null?'Futuro':f(p.real)}</td><td class="operacion-periodo">${esc(p.operacion)}</td><td class="valor-final">${p.valor===null?'—':f(p.valor)}</td><td>${p.error===null?'—':f(p.error)}</td></tr>`))}<p class="nota">Las proyecciones futuras no tienen error observado. Los errores de tendencia corresponden al ajuste histórico con toda la muestra.</p></details>`;
}
export function etapasDinamica(d,r){
 const grupos=new Map();for(const x of r.desarrollo){const key=String(x.etapa);if(!grupos.has(key))grupos.set(key,[]);grupos.get(key).push(x);}
 // Ruta: postorden del motor. Asignaciones: de la última etapa a la primera.
 const orden=d.modelo==='ruta'?r.etapas.map(p=>[String(p[0]),grupos.get(String(p[0]))||[]]):[...grupos].sort((a,b)=>Number(b[0])-Number(a[0]));
 const minimo=['ruta','cientificos'].includes(d.modelo),producto=d.modelo==='cientificos',simbolo=producto?'×':'+';
 return orden.map(([etapa,filas])=>{
  if(!filas.length)return '';
  const decisiones=[...new Set(filas.map(p=>p.decision))].sort((a,b)=>Number(a)-Number(b)||String(a).localeCompare(String(b))),estados=[...new Set(filas.map(p=>p.estado))].sort((a,b)=>Number(a)-Number(b)||String(a).localeCompare(String(b)));
  return `<section class="etapa-hoja"><h3>${d.modelo==='ruta'?'Nodo':'Etapa'} ${esc(etapa)}${filas[0].nombre?' · '+esc(filas[0].nombre):''}</h3>${tabla(['Estado',...decisiones.map(x=>`${d.modelo==='ruta'?'Ir a':'Asignar'} ${esc(x)}`),'Óptimo f*','Decisión x*'],estados.map(estado=>{
   const xs=filas.filter(p=>p.estado===estado),validos=xs.filter(p=>Number.isFinite(p.total)),best=validos.length?(minimo?Math.min(...validos.map(p=>p.total)):Math.max(...validos.map(p=>p.total))):null,ganadores=xs.filter(p=>best!==null&&Math.abs(p.total-best)<1e-9);
   return `<tr><th scope="row">${esc(estado)}</th>${decisiones.map(x=>{const p=xs.find(p=>p.decision===x),opt=p&&best!==null&&Math.abs(p.total-best)<1e-9;return p?`<td${opt?' class="celda-optima"':''}><small>${f(p.inmediato)} ${simbolo} ${f(p.futuro)}</small><strong>${f(p.total)}</strong>${opt?'<span class="marca-optima" aria-label="Óptimo">✓</span>':''}</td>`:'<td class="no-factible">—</td>';}).join('')}<td class="valor-final">${f(best)}</td><td class="valor-final">${esc(ganadores.map(p=>p.decision).join(', ')||'—')}</td></tr>`;
  }))}</section>`;
 }).join('');
}
export function reconstruccion(d,r){
 const p=r.politicasDatos[0],rows=[];
 if(d.modelo==='ruta'){
  let total=0;for(let i=0;i<p.length-1;i++){const coste=Math.min(...d.filas.filter(x=>String(x[0]).trim()===p[i]&&String(x[1]).trim()===p[i+1]).map(x=>Number(x[2])));total+=coste;rows.push(`<tr><th scope="row">${i+1}</th><td>${esc(p[i])} → ${esc(p[i+1])}</td><td>${f(coste)}</td><td>${f(total)}</td></tr>`);}
  return tabla(['Paso','Conexión','Distancia','Acumulado'],rows);
 }
 let estado=d.recurso;p.forEach((x,i)=>{const fila=r.desarrollo.find(t=>t.etapa===i+1&&t.estado===estado&&t.decision===x),gasto=d.modelo==='mochila'?x*Number(d.filas[i][1]):x,siguiente=estado-gasto;rows.push(`<tr><th scope="row">${esc(d.filas[i][0])}</th><td>${estado}</td><td>${x}</td><td>${gasto}</td><td>${siguiente}</td><td>${f(fila.inmediato)} ${d.modelo==='cientificos'?'×':'+'} ${f(fila.futuro)} = <strong>${f(fila.total)}</strong></td></tr>`);estado=siguiente;});
 let html=tabla(['Etapa','Disponible','Asignar x*','Recurso usado','Restante','Combinación óptima'],rows);
 if(d.modelo==='leche')html+=`<p class="formula-resumen">${math(String.raw`U=${n(r.valor)}-${n(d.recurso)}\times${n(d.compra)}=${n(r.utilidad)}`)}</p>`;
 if(d.modelo==='cientificos')html+=`<p class="formula-resumen">${math(String.raw`P(\text{al menos un exito})=1-${n(r.valor)}=${n(1-r.valor)}`)}</p>`;
 return html;
}
export function desarrolloDinamica(d,r){
 return `<details class="solucion-pasos"><summary>Desarrollo por etapas y estados</summary><div class="formula-resumen">${formulas(d.modelo).map(math).join(' ')}</div><p class="nota">${d.modelo==='ruta'?'Se resuelven primero los nodos más próximos al destino.':d.modelo==='cientificos'?'Se minimiza el producto de probabilidades de fracaso.':'Se maximiza el rendimiento total, de la última etapa a la primera.'} Cada fila es un estado; cada columna, una decisión. ✓ marca todos los óptimos empatados. — indica una alternativa no factible. Las celdas muestran la operación y su resultado.</p>${etapasDinamica(d,r)}<h3>Reconstrucción de la primera política óptima</h3>${reconstruccion(d,r)}<p class="nota">${d.modelo==='ruta'?'El acumulado final coincide con la distancia mínima.':d.modelo==='mochila'?'El recurso usado es cantidad × peso. Puede sobrar capacidad.':'Las cantidades respetan el recurso disponible.'} La lista superior conserva las demás políticas empatadas.</p></details>`;
}
