import {colas,pronostico,dinamica} from './motores.mjs';
import {casos} from './casos.mjs';
import {redRuta} from './red.mjs';
import {barras,asignacion,guia} from './visuales.mjs';
import {completarPracticas} from './practicas.mjs';
completarPracticas(casos);
const tipo=document.body.dataset.modulo;
const config={colas:{titulo:'Teoría de colas',sub:'Analice la espera, la capacidad de atención y los costos del servicio.',modelos:{mm1:'M/M/1 · Un servidor',mms:'M/M/s · Varios servidores',md1:'M/D/1 · Servicio constante',mg1:'M/G/1 · Servicio general',finita:'Población finita'}},pronosticos:{titulo:'Pronósticos',sub:'Estime el siguiente periodo y revise el ajuste de los datos históricos.',modelos:{ingenuo:'Ingenuo · Último periodo',movil:'Promedio móvil simple',ponderado:'Promedio móvil ponderado',suave:'Suavización exponencial',tendencia:'Tendencia lineal',semipromedios:'Semipromedios',estacional:'Estacional multiplicativo'}},dinamica:{titulo:'Programación dinámica',sub:'Resuelva por etapas y reconstruya las decisiones óptimas.',modelos:{ruta:'Determinística · Ruta más corta',mochila:'Determinística · Mochila',asignacion:'Determinística · Recursos',cientificos:'Probabilística · Científicos',leche:'Probabilística · Reparto de leche'}}}[tipo];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number.isFinite(n)?new Intl.NumberFormat('es-PE',{maximumFractionDigits:4}).format(n):'No aplicable';
if(tipo==='pronosticos'){delete config.modelos.semipromedios;delete config.modelos.estacional;}
const familia=m=>['cientificos','leche'].includes(m)?'probabilistica':'deterministica';
const opciones=tipo==='dinamica'?{deterministica:'Determinística',probabilistica:'Probabilística'}:config.modelos;
const lista=casos[tipo];let actual=0,d=structuredClone(lista[0].d),zoom=1;
document.title=config.titulo+' | Investigación Operativa II';
document.querySelector('#app').innerHTML=`<section class="hero"><small>INVESTIGACIÓN OPERATIVA II</small><h1>${config.titulo}</h1><p>${config.sub}</p></section><main class="trabajo"><div id="lugar-entrada"><section class="panel entrada" aria-labelledby="titulo-datos"><div class="fila"><h2 id="titulo-datos">Ingreso de datos</h2><button id="ampliar" type="button">Ampliar ↗</button></div><div class="formato"><label>Ejercicio<select id="caso">${lista.map((c,i)=>`<option value="${i}">${esc(c.nombre)}</option>`).join('')}</select></label><label>Modelo<select id="modelo">${Object.entries(opciones).map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label></div><details id="enunciado"><summary>Enunciado</summary><p></p><a target="_blank" rel="noopener">Ver documento de origen ↗</a></details><form id="datos"><div id="campos" class="formato"></div><div id="tabla"></div><p id="error" class="error" role="alert"></p><button class="primario" type="submit">Calcular resultados →</button></form><p id="teoria" hidden></p></section></div><section class="salida" aria-label="Resultados" aria-live="polite"><div id="resultado" class="panel resultado"><h2>Nuevo análisis</h2><p class="estado">Revise los datos del caso y pulse Calcular resultados. Puede ampliar el ingreso de datos para editar la tabla completa.</p></div></section></main><dialog class="ampliacion" aria-label="Ingreso de datos ampliado"></dialog><button type="button" id="abrir-guia" class="guia-flotante" aria-haspopup="dialog">ⓘ Guía del método</button><dialog id="guia-metodo" class="guia-dialogo" aria-label="Guía del método"><button type="button" id="cerrar-guia" class="cerrar-guia" aria-label="Cerrar guía">×</button><div id="contenido-guia"></div></dialog>`;
const $=id=>document.getElementById(id),panel=document.querySelector('.entrada'),dialog=document.querySelector('dialog.ampliacion');
const numero=v=>String(v).trim()===''?NaN:Number(String(v).trim().replace(',','.'));
const campo=(key,label,value,opts='')=>`<label>${label}<input data-key="${key}" value="${esc(value??'')}" ${opts}></label>`;
if(tipo==='dinamica'){const etiqueta=$('modelo').parentElement;etiqueta.firstChild.textContent='Tipo de programación';etiqueta.parentElement.prepend(etiqueta);}
function render(){
 $('modelo').value=tipo==='dinamica'?familia(d.modelo):d.modelo;
 if(tipo==='dinamica'){$('caso').innerHTML=lista.map((c,i)=>familia(c.d.modelo)===familia(d.modelo)?`<option value="${i}">${esc(c.nombre)}</option>`:'').join('');$('caso').value=actual;}
const c=lista[actual];$('enunciado').querySelector('p').textContent=c.texto;$('enunciado').querySelector('a').href=c.fuente;
 let fields='',headers=[],rows=[];
 if(tipo==='colas'){
  fields=campo('lambda',d.modelo==='finita'?'Fallas por máquina y hora λ':'Llegadas por hora λ',d.lambda,'type="number" min="0" step="any"')+campo('mu','Servicio por servidor y hora μ',d.mu,'type="number" min="0" step="any"');
  if(['mms','finita'].includes(d.modelo))fields+=campo('s','Servidores',d.s,'type="number" min="1" max="100" step="1"');
  if(d.modelo==='finita')fields+=campo('N','Población total',d.N,'type="number" min="1" max="200" step="1"');
  if(d.modelo==='mg1')fields+=campo('sigma','Desviación del servicio en minutos',d.sigma,'type="number" min="0" step="any"');
  fields+=campo('cs','Costo por servidor y hora',d.cs,'type="number" min="0" step="any"')+campo('cw','Costo por cliente en el sistema y hora',d.cw,'type="number" min="0" step="any"');
  $('teoria').textContent='Llegadas de Poisson, disciplina por orden de llegada y sin abandono. M/M utiliza servicio exponencial; M/D servicio constante; M/G servicio general de media y desviación conocidas. Tasas por hora y tiempos de salida en minutos. La población finita usa tasa de falla por unidad operativa. Los promedios de estado estable no simulan una fila real. Costo = servidores × costo por servidor + L × costo por cliente.';
 }else if(tipo==='pronosticos'){
  if(['movil','ponderado'].includes(d.modelo))fields+=campo('k','Número de periodos de la ventana',d.k,'type="number" min="1" step="1"');
  if(d.modelo==='ponderado')fields+=campo('pesos','Pesos del más antiguo al reciente',d.pesos.join('; '));
  if(d.modelo==='suave')fields+=campo('alpha','Constante alfa entre 0 y 1',d.alpha,'type="number" min="0" max="1" step="any"')+campo('inicio','Periodo del pronóstico inicial',d.inicio,'type="number" min="1" step="1"')+campo('inicial','Valor del pronóstico inicial',d.inicial,'type="number" min="0" step="any"');
  if(d.modelo==='estacional')fields+=campo('periodo','Periodos por ciclo estacional',d.periodo,'type="number" min="2" step="1"');
  headers=['Periodo','Venta real'];rows=d.datos.map((v,i)=>[i+1,v]);
  $('teoria').textContent='Las observaciones siguen el orden del tiempo. El promedio ponderado usa pesos cuya suma es 1. En suavización se respeta el periodo y valor inicial de la guía. La tendencia utiliza los datos históricos para ajustar una recta. MAD es error absoluto medio; MSE es error cuadrático medio; MAPE es error porcentual absoluto medio y excluye ventas cero. El ajuste histórico no garantiza precisión futura; compare errores sobre los mismos periodos.';
 }else{
  if(d.modelo==='ruta')fields=campo('origen','Nodo inicial',d.origen)+campo('fin','Nodo destino',d.fin);else fields=campo('recurso','Recurso disponible entero',d.recurso,'type="number" min="0" max="100" step="1"');
  if(d.modelo==='leche')fields+=campo('compra','Compra por galón',d.compra,'type="number" min="0" step="any"')+campo('venta','Venta por galón',d.venta,'type="number" min="0" step="any"')+campo('rescate','Devolución por galón',d.rescate,'type="number" min="0" step="any"');
  headers=d.modelo==='ruta'?['Origen','Destino','Distancia']:d.modelo==='mochila'?['Artículo','Peso entero','Ingreso por unidad']:d.modelo==='leche'?['Cliente','P demanda 1','P demanda 2','P demanda 3']:['Etapa',...Array.from({length:d.filas[0].length-1},(_,i)=>`${i} recursos`)];rows=d.filas;
  $('teoria').textContent='Cada etapa conserva el mejor resultado para cada estado y permite reconstruir una política óptima. Ruta minimiza distancia en una red dirigida sin ciclos; mochila permite unidades repetidas y capacidad sobrante; recursos y científicos asignan exactamente el total disponible. Científicos multiplica probabilidades independientes de fracaso. Leche maximiza el ingreso esperado de ventas y devoluciones; la utilidad descuenta la compra. Se conservan las políticas empatadas, hasta 100. No se trata de un solucionador universal de procesos de Markov.';
 }
 $('campos').innerHTML=fields;
 $('tabla').innerHTML=headers.length?`<div class="tabla-scroll"><table><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}<th>Quitar</th></tr></thead><tbody>${rows.map((r,i)=>`<tr>${r.map((v,j)=>`<td><input aria-label="${esc(headers[j])} fila ${i+1}" data-row="${i}" data-col="${j}" value="${esc(v)}" ${tipo==='pronosticos'&&j===0?'readonly':''}></td>`).join('')}<td><button type="button" data-quitar="${i}" aria-label="Quitar fila ${i+1}">×</button></td></tr>`).join('')}</tbody></table></div><button type="button" id="fila">＋ Fila</button>`:'';
 if($('fila'))$('fila').onclick=()=>{leer();if(tipo==='pronosticos')d.datos.push(0);else d.filas.push(d.filas[0].map((_,i)=>i===0?'Nueva':0));render();invalidar();};
 document.querySelectorAll('[data-quitar]').forEach(b=>b.onclick=()=>{leer();const a=tipo==='pronosticos'?d.datos:d.filas;if(a.length>1)a.splice(+b.dataset.quitar,1);render();invalidar();});
 $('error').textContent='';
}
function leer(){
 document.querySelectorAll('[data-key]').forEach(el=>{const k=el.dataset.key;d[k]=k==='pesos'?el.value.split(/[;\s]+/).filter(Boolean).map(numero):['origen','fin'].includes(k)?el.value.trim():numero(el.value);});
 document.querySelectorAll('[data-row]').forEach(el=>{const i=+el.dataset.row,j=+el.dataset.col;if(tipo==='pronosticos'){if(j===1)d.datos[i]=numero(el.value);}else d.filas[i][j]=(d.modelo==='ruta'?j===2:j>0)?numero(el.value):el.value.trim();});
}
function invalidar(){ $('resultado').innerHTML='<h2>Datos modificados</h2><p>Pulse Calcular resultados para actualizar las gráficas y la solución.</p>'; }
function tabla(headers,rows){return `<div class="tabla-scroll"><table><thead><tr>${headers.map(v=>`<th scope="col">${esc(v)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;}
function desarrolloExcel(r){
 const grupos=new Map();for(const fila of r.desarrollo||[]){const key=String(fila.etapa);if(!grupos.has(key))grupos.set(key,[]);grupos.get(key).push(fila);}
 const orden=[...grupos].sort((a,b)=>Number(b[0])-Number(a[0]));
 return `<p>Se evalúan las alternativas y se conserva el mejor resultado de cada estado. Lea las etapas de la última a la primera; después reconstruya la decisión desde el estado inicial.</p>`+orden.map(([etapa,filas])=>`<h3>Etapa ${esc(etapa)}${filas[0].nombre?' · '+esc(filas[0].nombre):''}</h3>${tabla(['Estado disponible','Decisión','Aporte de la etapa','Mejor resultado posterior','Resultado combinado'],filas.sort((a,b)=>Number(a.estado)-Number(b.estado)||Number(a.decision)-Number(b.decision)).map(f=>[f.estado,f.decision,fmt(f.inmediato),fmt(f.futuro),fmt(f.total)]))}`).join('')+`<p class="nota">${d.modelo==='cientificos'?'Resultado combinado = probabilidad de fracaso de la etapa × mejor probabilidad posterior.':'Resultado combinado = aporte de la etapa + mejor resultado posterior.'} Solo se incluyen decisiones factibles. Resumen de óptimos por estado:</p>`;
}
function tarjetas(items){return `<div class="tarjetas">${items.map(([a,b])=>`<article><small>${a}</small><strong>${esc(b)}</strong></article>`).join('')}</div>`;}
function curva(series,labels,titulo){
 const values=series.flatMap(s=>s.values).filter(Number.isFinite),min=Math.min(0,...values),max=Math.max(...values)||1,w=900,h=370,left=95,right=25,top=55,bottom=55;
 const X=i=>left+i*(w-left-right)/Math.max(1,labels.length-1),Y=v=>h-bottom-(v-min)/(max-min||1)*(h-top-bottom);let svg=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(titulo)}"><title>${esc(titulo)}</title>`;
 if(tipo==='pronosticos'){const xx=X(d.datos.length-1);svg+=`<rect x="${xx}" y="${top-10}" width="${w-right-xx}" height="${h-top-bottom+10}" fill="#e5bf5622"/><text x="${w-right-5}" y="${top+12}" text-anchor="end" font-size="11" fill="#8b681c">Proyección</text>`;}
 for(let i=0;i<=4;i++){let v=min+(max-min)*i/4;svg+=`<path d="M${left} ${Y(v)}H${w-right}" stroke="#dce4eb"/><text x="${left-8}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="#526779">${esc(fmt(v))}</text>`;}
 labels.forEach((t,i)=>{if(i%Math.max(1,Math.ceil(labels.length/14))===0||i===labels.length-1)svg+=`<text x="${X(i)}" y="${h-20}" text-anchor="middle" font-size="11" fill="#526779">${esc(t)}</text>`;});
 series.forEach(s=>{let started=false,path='';s.values.forEach((v,i)=>{if(!Number.isFinite(v)){started=false;return;}path+=`${started?'L':'M'}${X(i)},${Y(v)} `;started=true;});svg+=`<path d="${path}" fill="none" stroke="${s.color}" stroke-width="3"/>`;s.values.forEach((v,i)=>{if(Number.isFinite(v))svg+=`<circle tabindex="0" aria-label="${esc(s.name)} · Periodo ${esc(labels[i])}: ${esc(fmt(v))}" cx="${X(i)}" cy="${Y(v)}" r="4" fill="${s.color}"><title>${esc(s.name)} · ${esc(labels[i])}: ${esc(fmt(v))}</title></circle>`;});});
 svg+=series.map((s,i)=>`<circle cx="${left+i*240}" cy="18" r="5" fill="${s.color}"/><text x="${left+12+i*240}" y="23" font-size="13" fill="#314e61">${esc(s.name)}</text>`).join('');
 return svg+'</svg>';
}
function grafica(svg,texto){return `<section class="bloque-grafica"><div class="fila"><h2>Vista gráfica</h2><div class="herramientas" aria-label="Escala de la gráfica"><button type="button" data-zoom="menos" aria-label="Alejar gráfica">−</button><button type="button" data-zoom="todo">Ajustar</button><button type="button" data-zoom="mas" aria-label="Acercar gráfica">＋</button><output id="escala">100%</output><button type="button" id="ampliar-grafica" aria-haspopup="dialog">Ampliar ↗</button></div></div><div class="grafica" tabindex="0" aria-label="Gráfica; use los controles para cambiar su escala">${svg}</div><p class="lectura-grafica">${esc(texto)}</p></section>`;}
function conectarGrafica(){
 const g=document.querySelector('.grafica'),svg=g.querySelector('svg');zoom=1;
 const aplicar=z=>{zoom=Math.max(.35,Math.min(4,z));const vb=svg.viewBox.baseVal,alto=parseFloat(getComputedStyle(g).maxHeight)||560,base=Math.min(g.clientWidth,alto*vb.width/vb.height);svg.style.width=(base*zoom)+'px';$('escala').textContent=Math.round(zoom*100)+'%';};
 g.ajustar=()=>aplicar(zoom);aplicar(1);
 document.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>aplicar(b.dataset.zoom==='todo'?1:zoom+(b.dataset.zoom==='mas'?.2:-.2)));
 g.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();aplicar(zoom+(e.deltaY<0?.1:-.1));}},{passive:false});
 const bloque=g.closest('.bloque-grafica'),marca=document.createComment('gráfica');bloque.before(marca);
 const modal=document.createElement('dialog');modal.className='grafica-dialogo';modal.setAttribute('aria-label','Gráfica ampliada');
 $('ampliar-grafica').onclick=()=>{if(modal.open){modal.close();return;}document.body.append(modal);modal.append(bloque);$('ampliar-grafica').textContent='Cerrar ↙';modal.showModal();aplicar(1);};
 modal.onclose=()=>{marca.after(bloque);$('ampliar-grafica').textContent='Ampliar ↗';modal.remove();aplicar(1);$('ampliar-grafica').focus();};
 modal.addEventListener('click',e=>{if(e.target===modal)modal.close();});
}
function calcular(){
 leer();try{
  let html='',svg='',exp='';
  if(tipo==='colas'){
   for(const k of ['cs','cw'])if(!(d[k]>=0&&Number.isFinite(d[k])))throw Error('Los costos deben ser no negativos y finitos.');
   const r=colas(d);html=tarjetas([['Utilización',fmt(r.rho*100)+' %'],['Espera en cola',fmt(r.Wq)+' min'],['Clientes en cola',fmt(r.Lq)],['Clientes en el sistema',fmt(r.L)]])+tabla(['Indicador','Resultado'],[['Tiempo total W',fmt(r.W)+' minutos'],['Sistema vacío P0',fmt(r.P0*100)+' %'],['Llegadas efectivas',fmt(r.ef)+' por hora'],...(r.pw===null?[]:[['Probabilidad de esperar',fmt(r.pw*100)+' %']]),['Costo total por hora',fmt(r.costo)]]);
   if(r.dist.length){svg=barras(r.dist.map(p=>p*100),r.dist.map((_,i)=>i),{titulo:'Probabilidad del número de unidades en el sistema',porcentaje:true});exp='Eje horizontal: número de unidades en el sistema; vertical: probabilidad en porcentaje. No es una simulación temporal. Para población infinita se muestra un tramo de la distribución; la cola restante no está dibujada.';}
   else{svg=barras([r.Wq,60/d.mu,r.W],['Cola Wq','Servicio','Total W'],{titulo:'Tiempos promedio en minutos',horizontal:true,colores:['#c18c32','#438f8a','#1e3958']});exp='Las barras comparan espera, servicio y permanencia total en minutos; no representan una evolución temporal. El total incluye espera y servicio.';}
   html+=(d.cs||d.cw?`<details><summary>Desglose del costo</summary>${tabla(['Componente del costo por hora','Importe'],[['Atención',fmt((['mm1','md1','mg1'].includes(d.modelo)?1:d.s)*d.cs)],['Unidades en el sistema',fmt(r.L*d.cw)]])}</details>`:'')+`<p>En promedio, cada unidad espera ${fmt(r.Wq)} minutos antes del servicio y permanece ${fmt(r.W)} minutos en el sistema. L y Lq son promedios, por lo que pueden ser fraccionarios.</p>`;
  }else if(tipo==='pronosticos'){
   const r=pronostico(d);html=tarjetas([['Siguiente periodo',fmt(r.siguiente)],['MAD',fmt(r.MAD)],['MSE',fmt(r.MSE)],['MAPE',r.MAPE===null?'No aplicable':fmt(r.MAPE)+' %']])+`<p>${esc(r.ecuacion)}</p><p class="nota">${r.ajuste?'Los valores históricos son ajustes con toda la muestra, no pronósticos fuera de muestra.':'Los errores excluyen el primer periodo y los periodos sin pronóstico. Si la inicialización es tardía, solo se evalúan los periodos disponibles.'} No compare errores calculados sobre ventanas diferentes.</p>`;
   svg=curva([{name:'Real',values:[...d.datos,null],color:'#224965'},{name:r.ajuste?'Ajuste y proyección':'Pronóstico',values:r.f,color:'#c08a20'}],Array.from({length:r.f.length},(_,i)=>i+1),'Ventas reales y estimación por periodo');exp='Horizontal: periodo en orden cronológico. Vertical: ventas en la misma unidad de entrada. Azul: datos reales. Dorado: estimaciones. El último punto dorado es la proyección y todavía no tiene un dato real con el cual compararse.';
   html+=`<p class="lectura">${r.evaluados?`${r.evaluados} periodos evaluados. MAD expresa el error medio en unidades; MSE en unidades al cuadrado y MAPE en porcentaje.`:'No hay periodos evaluables después del pronóstico inicial. Las medidas de error no se calculan con la proyección futura.'}${r.siguiente<0?' La proyección es negativa: revise si este método resulta adecuado para la serie.':''}</p><details><summary>Resultados por periodo</summary>${tabla(['Periodo','Real','Estimado','Error real menos estimado'],r.f.map((v,i)=>[i+1,i<d.datos.length?fmt(d.datos[i]):'Futuro',v===null?'—':fmt(v),i<d.datos.length&&r.errores[i]!==null?fmt(r.errores[i]):'—']))}</details>`;
  }else{
   const r=dinamica(d),nombres={ruta:'Distancia mínima',mochila:'Ingreso máximo',asignacion:'Utilidad máxima',cientificos:'Fracaso simultáneo',leche:'Ingreso esperado'},items=[[nombres[d.modelo],fmt(d.modelo==='cientificos'?r.valor*100:r.valor)+(d.modelo==='cientificos'?' %':'')],['Políticas óptimas',r.politicas.length]];
   if(d.modelo==='cientificos')items.push(['Al menos un éxito',fmt((1-r.valor)*100)+' %']);
   if(d.modelo==='leche')items.push(['Utilidad esperada',fmt(r.utilidad)]);
   html=tarjetas(items)+`<p>${esc(r.unidad)}${d.modelo==='leche'?'. La utilidad descuenta la compra.':''}.</p><h2>Decisiones óptimas</h2><ol>${r.politicas.map(p=>`<li>${esc(p)}</li>`).join('')}</ol>`;
   if(d.modelo!=='ruta'){svg=asignacion(d,r);exp='Cada barra indica la cantidad asignada a una etapa en la primera política óptima. Su longitud representa unidades de recurso, no ingresos ni probabilidades.';}
   if(d.modelo==='ruta'){svg=redRuta(d,r.politicas[0]);exp='Dorado: primer camino óptimo. Gris: otras conexiones alcanzables desde el origen. Cada flecha indica una conexión permitida y su etiqueta muestra la distancia. El espaciado de los nodos no es una escala de distancia.';}
   html+=`<details><summary>Desarrollo por etapas y estados</summary>${desarrolloExcel(r)}${tabla(d.modelo==='ruta'?['Estado','Distancia restante','Ruta']:['Etapa','Recurso disponible','Valor óptimo','Decisión en etapa'],r.etapas.map(row=>row.map(v=>typeof v==='number'?fmt(v):v)))}</details>`;
  }
  $('resultado').innerHTML=`<div class="resumen-cabecera"><small>ANÁLISIS CALCULADO</small><h2>${esc(lista[actual].nombre)}</h2><p>${esc(config.modelos[d.modelo])}</p></div>`+html+grafica(svg,exp);conectarGrafica();$('error').textContent='';if(dialog.open)dialog.close();
 }catch(e){$('error').textContent=e.message;$('resultado').innerHTML='<h2>Revise los datos</h2><p>Corrija el campo indicado en el panel de ingreso y vuelva a calcular.</p>';}
}
window.addEventListener('resize',()=>document.querySelector('.grafica')?.ajustar?.());
$('datos').onsubmit=e=>{e.preventDefault();calcular();};$('datos').addEventListener('input',invalidar);
$('modelo').onchange=()=>{leer();const modelo=$('modelo').value;if(tipo==='dinamica') {const match=lista.find(c=>familia(c.d.modelo)===modelo);actual=lista.indexOf(match);d=structuredClone(match.d);$('caso').value=actual;}else d.modelo=modelo;render();invalidar();};
$('caso').onchange=()=>{actual=+$('caso').value;d=structuredClone(lista[actual].d);render();invalidar();};
$('abrir-guia').onclick=()=>{$('contenido-guia').innerHTML=guia(tipo,d.modelo);$('guia-metodo').showModal();};
$('cerrar-guia').onclick=()=>$('guia-metodo').close();
$('guia-metodo').addEventListener('click',e=>{if(e.target===$('guia-metodo'))$('guia-metodo').close();});
$('ampliar').onclick=()=>{if(dialog.open){dialog.close();return;}dialog.append(panel);$('ampliar').textContent='Reducir ↙';dialog.showModal();};dialog.onclose=()=>{$('lugar-entrada').append(panel);$('ampliar').textContent='Ampliar ↗';$('ampliar').focus();};
render();
