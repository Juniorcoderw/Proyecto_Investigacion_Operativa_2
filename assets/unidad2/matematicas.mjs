const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const math=tex=>`<span class="ecuacion" data-tex="${esc(tex)}">${esc(tex)}</span>`;
let carga,cola=Promise.resolve();
function cargar(){
 if(!carga)carga=new Promise((resolve,reject)=>{
  window.MathJax={tex:{packages:['base','ams','noundefined','noerrors']},svg:{fontCache:'none'},options:{enableMenu:false},startup:{typeset:false}};
  const script=document.createElement('script');script.src=new URL('../vendor/mathjax/tex-svg.js',import.meta.url).href;
  script.onload=()=>window.MathJax.startup.promise.then(()=>resolve(window.MathJax),reject);
  script.onerror=()=>{carga=null;script.remove();reject(Error('No se pudo cargar el renderizador de fórmulas.'));};document.head.append(script);
 });return carga;
}
export function renderizar(root){
 if(!root)return Promise.resolve();
 const nodos=[...root.querySelectorAll('[data-tex]:not([data-lista])')].filter(n=>!n.closest('details:not([open])'));
 if(!nodos.length)return cola;
 cola=cola.catch(()=>{}).then(async()=>{
  const mj=await cargar();for(const n of nodos){if(!n.isConnected||n.dataset.lista)continue;const svg=await mj.tex2svgPromise(String.raw`\displaystyle `+n.dataset.tex,{display:false});n.replaceChildren(svg);n.dataset.lista='true';}
 }).catch(()=>{for(const n of nodos)if(n.isConnected){n.classList.add('formula-texto');n.title='Fórmula en notación matemática';}});
 return cola;
}
export function formulas(modelo){
 const f={
  mm1:[String.raw`\rho=\frac{\lambda}{\mu}<1`,String.raw`P_0=1-\rho,\quad L_q=\frac{\rho^2}{1-\rho}`,String.raw`L=L_q+\rho,\quad W_q=\frac{L_q}{\lambda}\,60,\quad W=W_q+\frac{60}{\mu}`],
  mms:[String.raw`a=\frac{\lambda}{\mu},\quad\rho=\frac{\lambda}{s\mu}<1`,String.raw`P_0=\left[\sum_{n=0}^{s-1}\frac{a^n}{n!}+\frac{a^s}{s!(1-\rho)}\right]^{-1}`,String.raw`P(\mathrm{esperar})=\frac{a^sP_0}{s!(1-\rho)},\quad L_q=\frac{P(\mathrm{esperar})\rho}{1-\rho}`],
  md1:[String.raw`\rho=\frac{\lambda}{\mu}<1,\quad L_q=\frac{\rho^2}{2(1-\rho)}`,String.raw`L=L_q+\rho,\quad W_q=\frac{L_q}{\lambda}\,60,\quad W=W_q+\frac{60}{\mu}`],
  mg1:[String.raw`\rho=\frac{\lambda}{\mu}<1,\quad\sigma_h=\frac{\sigma_{\mathrm{min}}}{60}`,String.raw`L_q=\frac{\lambda^2\sigma_h^2+\rho^2}{2(1-\rho)}`,String.raw`L=L_q+\rho,\quad W_q=\frac{L_q}{\lambda}\,60,\quad W=W_q+\frac{60}{\mu}`],
  finita:[String.raw`q_0=1,\quad q_n=q_{n-1}\frac{(N-n+1)\lambda}{\min(n,s)\mu}`,String.raw`P_n=\frac{q_n}{\sum_{j=0}^{N}q_j},\quad L=\sum_{n=0}^{N}nP_n`,String.raw`L_q=\sum_{n=0}^{N}\max(0,n-s)P_n,\quad\lambda_e=\lambda(N-L)`,String.raw`\rho=\frac{L-L_q}{s},\quad W=\frac{L}{\lambda_e}\,60,\quad W_q=\frac{L_q}{\lambda_e}\,60`],
  ingenuo:[String.raw`F_{t+1}=Y_t`],
  movil:[String.raw`F_{t+1}=\frac{1}{k}\sum_{j=0}^{k-1}Y_{t-j}`],
  ponderado:[String.raw`F_{t+1}=\sum_{j=1}^{k}w_jY_{t-k+j},\quad\sum_{j=1}^{k}w_j=1`],
  suave:[String.raw`F_{t+1}=\alpha Y_t+(1-\alpha)F_t,\quad0\leq\alpha\leq1`],
  tendencia:[String.raw`\widehat Y_t=a+bt`,String.raw`b=\frac{\sum_{t=1}^{n}(t-\bar t)(Y_t-\bar Y)}{\sum_{t=1}^{n}(t-\bar t)^2},\quad a=\bar Y-b\bar t`],
  ruta:[String.raw`f(v)=\min_{(v,j)\in A}\{c_{vj}+f(j)\},\quad f(\mathrm{destino})=0`],
  mochila:[String.raw`f_i(s)=\max_{0\leq x\leq\lfloor s/w_i\rfloor}\{v_ix+f_{i+1}(s-w_ix)\}`,String.raw`\sum_iw_ix_i\leq R,\quad x_i\in\mathbb Z_{\geq0},\quad f_{m+1}(s)=0`],
  asignacion:[String.raw`f_i(s)=\max_{0\leq x\leq s}\{g_i(x)+f_{i+1}(s-x)\}`,String.raw`\sum_ix_i=R,\quad f_{m+1}(0)=0`],
  cientificos:[String.raw`f_i(s)=\min_{0\leq x\leq s}\{p_i(x)f_{i+1}(s-x)\}`,String.raw`\sum_ix_i=R,\quad f_{m+1}(0)=1`,String.raw`P(\text{al menos un exito})=1-P(\text{fracaso simultaneo})`],
  leche:[String.raw`g_i(x)=\sum_{d=1}^{3}p_{id}\left[v\min(x,d)+r\max(x-d,0)\right]`,String.raw`f_i(s)=\max_{0\leq x\leq\min(3,s)}\{g_i(x)+f_{i+1}(s-x)\}`,String.raw`\sum_ix_i=R,\quad f_{m+1}(0)=0,\quad U=f_1(R)-cR`]
 };return f[modelo]||[];
}
export const erroresFormula=[String.raw`e_t=Y_t-F_t`,String.raw`\mathrm{MAD}=\frac{\sum_{t\in E}|e_t|}{|E|},\quad\mathrm{MSE}=\frac{\sum_{t\in E}e_t^2}{|E|}`,String.raw`\mathrm{MAPE}=\frac{100}{|E_+|}\sum_{t\in E_+}\left|\frac{e_t}{Y_t}\right|`];
