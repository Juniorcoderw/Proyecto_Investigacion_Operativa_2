const exigir=(ok,msg)=>{if(!ok)throw Error(msg)};
export function colas(d){
 exigir(['mm1','mms','md1','mg1','finita'].includes(d.modelo),'Modelo de colas no reconocido.');
 const {modelo,lambda:l,mu:m}=d,s=['mm1','md1','mg1'].includes(modelo)?1:d.s;
 exigir(l>0&&m>0&&Number.isFinite(l+m),'Las tasas deben ser positivas y finitas.'); exigir(Number.isInteger(s)&&s>0&&s<=100,'Use entre 1 y 100 servidores.');
 let Lq,L,P0,pw=null,ef=l,rho,dist=[];
 if(modelo==='finita'){
  const N=d.N; exigir(Number.isInteger(N)&&N>0&&N<=200,'La población debe ser entera entre 1 y 200.');
  const logs=[0];for(let n=1;n<=N;n++)logs.push(logs[n-1]+Math.log((N-n+1)*l/(Math.min(n,s)*m)));
  const max=Math.max(...logs),z=logs.reduce((a,x)=>a+Math.exp(x-max),0);dist=logs.map(x=>Math.exp(x-max)/z);P0=dist[0];L=dist.reduce((a,p,n)=>a+n*p,0);Lq=dist.reduce((a,p,n)=>a+Math.max(0,n-s)*p,0);ef=l*(N-L);rho=(L-Lq)/s;
 }else{
  rho=l/(s*m);exigir(rho<1,'No existe estado estable: la llegada debe ser menor que la capacidad total de servicio.');
  if(['md1','mg1'].includes(modelo)){
   const sigma=modelo==='md1'?0:d.sigma/60; exigir(sigma>=0&&Number.isFinite(sigma),'La desviación debe ser no negativa, en minutos.');
   Lq=(l*l*sigma*sigma+rho*rho)/(2*(1-rho));L=Lq+rho;P0=1-rho;
  }else{
   const a=l/m,logs=[0];for(let n=1;n<=s;n++)logs.push(logs[n-1]+Math.log(a/n));
   const tail=logs[s]-Math.log1p(-rho),max=Math.max(...logs.slice(0,s),tail),z=logs.slice(0,s).reduce((v,x)=>v+Math.exp(x-max),0)+Math.exp(tail-max),logZ=max+Math.log(z);
   P0=Math.exp(-logZ);pw=Math.exp(tail-logZ);Lq=pw*rho/(1-rho);L=Lq+a;
   for(let n=0;n<Math.min(120,s+40);n++)dist.push(Math.exp((n<=s?logs[n]:logs[s]+(n-s)*Math.log(rho))-logZ));
  }
 }
 const W=L/ef*60,Wq=Lq/ef*60,costo=s*(d.cs||0)+L*(d.cw||0);
 exigir([W,Wq,L,Lq,rho,P0,costo].every(Number.isFinite),'Los datos exceden el rango numérico de cálculo. Revise tasas y costos.');
 return {rho,P0,L,Lq,W,Wq,ef,pw,costo,dist};
}
export function pronostico(d){
 const y=d.datos.map(Number),n=y.length,k=d.k;exigir(n>=3&&n<=300&&y.every(v=>Number.isFinite(v)&&v>=0),'Ingrese de 3 a 300 observaciones no negativas.');
 if(['movil','ponderado'].includes(d.modelo))exigir(Number.isInteger(k)&&k>0&&k<n,'La ventana debe ser entera y menor que la serie.');if(d.modelo==='suave')exigir(d.alpha>=0&&d.alpha<=1,'Alfa debe estar entre 0 y 1.');
 const f=Array(n+1).fill(null);let ecuacion='';
 if(d.modelo==='ingenuo')for(let t=1;t<=n;t++)f[t]=y[t-1];
 if(['movil','ponderado'].includes(d.modelo)){
  const w=d.modelo==='movil'?Array(k).fill(1/k):d.pesos;
  exigir(w.length===k&&w.every(x=>Number.isFinite(x)&&x>=0)&&Math.abs(w.reduce((a,b)=>a+b,0)-1)<1e-8,'Los pesos deben sumar 1 y coincidir con la ventana, del más antiguo al reciente.');
  for(let t=k;t<=n;t++)f[t]=w.reduce((a,v,j)=>a+v*y[t-k+j],0);
 }
 if(d.modelo==='suave'){
  const inicio=d.inicio??1;exigir(Number.isInteger(inicio)&&inicio>=1&&inicio<=n,'El periodo del pronóstico inicial debe pertenecer a la serie.');exigir(Number.isFinite(d.inicial)&&d.inicial>=0,'Ingrese un pronóstico inicial no negativo.');
  f[inicio-1]=d.inicial;for(let t=inicio;t<=n;t++)f[t]=d.alpha*y[t-1]+(1-d.alpha)*f[t-1];
 }
 if(['tendencia','semipromedios','estacional'].includes(d.modelo)){
  let a,b;
  if(d.modelo==='semipromedios'){
   const h=Math.floor(n/2),first=y.slice(0,h),last=y.slice(n-h),avg=v=>v.reduce((x,z)=>x+z,0)/v.length,x1=(1+h)/2,x2=(n-h+1+n)/2;
   b=(avg(last)-avg(first))/(x2-x1);a=avg(first)-b*x1;
  }else{const xbar=(n+1)/2,ybar=y.reduce((a,b)=>a+b)/n;b=y.reduce((a,v,i)=>a+(i+1-xbar)*(v-ybar),0)/y.reduce((a,v,i)=>a+(i+1-xbar)**2,0);a=ybar-b*xbar;}
  if(d.modelo==='estacional'){
   const p=d.periodo;exigir(Number.isInteger(p)&&p>=2&&n%p===0&&n>=p*2,'Use dos o más ciclos completos para el modelo estacional.');
   const media=y.reduce((a,b)=>a+b)/n;exigir(media>0,'La media debe ser positiva.');const indices=Array.from({length:p},(_,j)=>y.filter((_,i)=>i%p===j).reduce((a,b)=>a+b,0)/(n/p)/media);
   const des=y.map((v,i)=>v/indices[i%p]);exigir(des.every(Number.isFinite),'Los índices estacionales deben ser positivos.');
   const xb=(n+1)/2,yb=des.reduce((a,b)=>a+b)/n;b=des.reduce((a,v,i)=>a+(i+1-xb)*(v-yb),0)/des.reduce((a,v,i)=>a+(i+1-xb)**2,0);a=yb-b*xb;
   for(let t=0;t<=n;t++)f[t]=(a+b*(t+1))*indices[t%p];ecuacion='Tendencia desestacionalizada con índices medios multiplicativos.';
  }else{for(let t=0;t<=n+(d.modelo==='tendencia'&&d.horizonte===2?1:0);t++)f[t]=a+b*(t+1);ecuacion=`Tendencia: intercepto ${a.toFixed(4)}; pendiente ${b.toFixed(4)} por periodo.`;}
 }
 exigir(Number.isFinite(f[n]),'El modelo no produce una proyección finita con estos datos.');
 const ajuste=['tendencia','semipromedios','estacional'].includes(d.modelo),errores=y.map((v,i)=>f[i]===null||(d.modelo==='suave'&&i===(d.inicio??1)-1)?null:v-f[i]);
 const evaluados=errores.map((v,i)=>({v,i})).filter(o=>o.v!==null&&(ajuste||o.i>0)),e=evaluados.map(o=>o.v),indices=evaluados.filter(o=>y[o.i]!==0);
 return {siguiente:f[n],f,errores,evaluados:e.length,MAD:e.length?e.reduce((a,v)=>a+Math.abs(v),0)/e.length:null,MSE:e.length?e.reduce((a,v)=>a+v*v,0)/e.length:null,MAPE:indices.length?indices.reduce((a,o)=>a+Math.abs(o.v/y[o.i])*100,0)/indices.length:null,ecuacion,ajuste};
}
export function dinamica(d){
 exigir(['ruta','mochila','asignacion','cientificos','leche'].includes(d.modelo),'Modelo dinámico no reconocido.');
 const desarrollo=[];
 const filas=d.filas;exigir(filas.length>0&&filas.length<=40,'Use de 1 a 40 filas.');let etapas=[];
 if(d.modelo==='ruta'){
  const edges=filas.map(r=>[String(r[0]).trim(),String(r[1]).trim(),Number(r[2])]);exigir(edges.every(r=>r[0]&&r[1]&&r[0]!=='NaN'&&r[1]!=='NaN'&&r[2]>=0&&Number.isFinite(r[2])),'Arcos: origen, destino y distancia no negativa.');
  const memo=new Map(),active=new Set();function solve(n){if(n===d.fin)return {v:0,paths:[[n]]};if(memo.has(n))return memo.get(n);exigir(!active.has(n),'La red por etapas no admite ciclos.');active.add(n);let best=Infinity,paths=[];for(const [a,b,c] of edges.filter(e=>e[0]===n)){const r=solve(b),v=c+r.v;desarrollo.push({etapa:n,estado:n,decision:b,inmediato:c,futuro:r.v,total:v});if(v<best-1e-9){best=v;paths=[];}if(Math.abs(v-best)<1e-9)paths.push(...r.paths.map(p=>[n,...p]));}active.delete(n);const r={v:best,paths:paths.slice(0,100)};memo.set(n,r);etapas.push([n,best,paths[0]?.join(' → ')||'Sin conexión']);return r;}
  const r=solve(String(d.origen));exigir(Number.isFinite(r.v),'No existe ruta entre origen y destino.');return {valor:r.v,politicas:r.paths.map(p=>p.join(' → ')),politicasDatos:r.paths,etapas,desarrollo,unidad:'unidades de distancia'};
 }
 const R=d.recurso;exigir(Number.isInteger(R)&&R>=0&&R<=100,'Recurso entero entre 0 y 100.');
 let valores,exacto=true,min=false,producto=false,nombres;
 if(d.modelo==='mochila'){
  exigir(filas.every(r=>Number.isInteger(+r[1])&&+r[1]>0&&Number.isFinite(+r[2])),'Cada peso debe ser entero positivo y el ingreso finito.');nombres=filas.map(r=>r[0]);valores=filas.map(r=>Array.from({length:Math.floor(R/r[1])+1},(_,q)=>q*Number(r[2])));exacto=false;
 }else if(d.modelo==='leche'){
  exigir(d.venta>=0&&d.rescate>=0&&d.compra>=0&&Number.isFinite(d.venta+d.rescate+d.compra),'Precios no negativos.');
  nombres=filas.map(r=>r[0]);exigir(filas.every(r=>r.slice(1).every(p=>+p>=0&&+p<=1)&&Math.abs(r.slice(1).reduce((a,p)=>a+Number(p),0)-1)<1e-8),'Cada distribución de demanda 1, 2 y 3 debe sumar 1.');
  valores=filas.map(r=>Array.from({length:4},(_,x)=>r.slice(1).reduce((a,p,j)=>a+Number(p)*(d.venta*Math.min(x,j+1)+d.rescate*Math.max(0,x-j-1)),0)));
 }else{nombres=filas.map(r=>r[0]);valores=filas.map(r=>r.slice(1).map(Number));min=producto=d.modelo==='cientificos';exigir(valores.every(r=>r.length>0&&r.every(v=>Number.isFinite(v)&&(!producto||(v>=0&&v<=1)))),'Revise los rendimientos o probabilidades de cada cantidad.');}
 const memo=new Map();function solve(i,s){if(i===filas.length)return {v:exacto&&s!==0?(min?Infinity:-Infinity):(producto?1:0),paths:[[]]};const key=i+','+s;if(memo.has(key))return memo.get(key);let best=min?Infinity:-Infinity,paths=[];
  for(let x=0;x<valores[i].length;x++){const gasto=d.modelo==='mochila'?x*Number(filas[i][1]):x;if(gasto>s)break;const next=solve(i+1,s-gasto);if(!Number.isFinite(next.v))continue;const v=producto?valores[i][x]*next.v:valores[i][x]+next.v;desarrollo.push({etapa:i+1,nombre:nombres[i],estado:s,decision:x,inmediato:valores[i][x],futuro:next.v,total:v});const mejora=min?v<best-1e-9:v>best+1e-9;if(mejora){best=v;paths=[];}if(Math.abs(v-best)<1e-9)paths.push(...next.paths.map(p=>[x,...p]));}
  const r={v:best,paths:paths.slice(0,100)};memo.set(key,r);etapas.push([nombres[i],s,best,r.paths.map(p=>p[0]).filter((v,i,a)=>a.indexOf(v)===i).join(', ')]);return r;}
 for(let i=filas.length-1;i>=0;i--)for(let s=0;s<=R;s++)solve(i,s);
 const r=solve(0,R);exigir(Number.isFinite(r.v),'No hay asignación factible para todos los recursos.');return {valor:r.v,politicas:r.paths.map(p=>p.map((v,i)=>`${nombres[i]} = ${v}`).join(' · ')),politicasDatos:r.paths,etapas,desarrollo,unidad:producto?'probabilidad conjunta':d.modelo==='leche'?'ingreso esperado':d.modelo==='mochila'?'miles de dólares':'unidades de utilidad',utilidad:d.modelo==='leche'?r.v-R*d.compra:null};
}
