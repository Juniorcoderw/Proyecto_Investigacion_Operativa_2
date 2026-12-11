const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
let browser,server;
(async()=>{
 const root=process.cwd();server=http.createServer((req,res)=>{const filename=path.resolve(root,'.'+decodeURIComponent(req.url.split('?')[0]));if(!filename.startsWith(root+path.sep)){res.writeHead(403).end();return;}fs.readFile(filename,(err,data)=>{if(err){res.writeHead(404).end();return;}const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.svg':'image/svg+xml'}[path.extname(filename)]||'application/octet-stream';res.setHeader('Content-Type',mime);res.end(data);});});await new Promise(resolve=>server.listen(8776,'127.0.0.1',resolve));server.unref();
 browser=await chromium.launch({headless:true,channel:process.env.PLAYWRIGHT_CHANNEL||'chrome'});
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:"reduce"}),errores=[];
 page.on('pageerror',e=>errores.push(e.message));
 const carpeta=path.resolve('output/pulido-modelos');fs.mkdirSync(carpeta,{recursive:true});
 let casosProbados=0;const guiasProbadas=new Set();
 for(const [ruta,tipo] of [['colas','colas'],['pronosticos','pronosticos'],['programacion-dinamica','dinamica']]){
  await page.goto(`http://127.0.0.1:8776/metodos/${ruta}/index.html`);
  await page.locator('#caso option').first().waitFor({state:'attached'});
  await page.locator('#abrir-guia').waitFor({state:'visible'});
  // La identidad muestra su transición inicial antes de habilitar la página.
  await page.locator('#caso').click();await page.keyboard.press('Escape');
  const familias=tipo==='dinamica'?['deterministica','probabilistica']:[null];
  for(const familia of familias){
   if(familia)await page.selectOption('#modelo',familia);
   const opciones=await page.locator('#caso option').evaluateAll(os=>os.map(o=>o.value));
   for(const opcion of opciones){
    await page.selectOption('#caso',opcion);
    const esperado=await page.evaluate(async({tipo,opcion})=>{const {casos}=await import('/assets/unidad2/casos.mjs');return casos[tipo][+opcion].d.modelo;},{tipo,opcion});
    assert.equal(await page.locator('#modelo').inputValue(),familia||esperado);
    await page.locator('#datos .primario').click();
    assert.equal(await page.locator('#error').innerText(),'');
    assert.equal(await page.locator('.grafica svg').count(),1);
    assert.ok(await page.locator('.tarjetas strong').first().innerText());
    const numero=await page.evaluate(async({tipo,opcion})=>{const {casos}=await import('/assets/unidad2/casos.mjs');const motores=await import('/assets/unidad2/motores.mjs');const d=casos[tipo][+opcion].d;const r=motores[{colas:'colas',pronosticos:'pronostico',dinamica:'dinamica'}[tipo]](d);return new Intl.NumberFormat('es-PE',{maximumFractionDigits:4}).format(tipo==='colas'?r.rho*100:tipo==='pronosticos'?r.siguiente:d.modelo==='cientificos'?r.valor*100:r.valor)+(tipo==='colas'||d.modelo==='cientificos'?' %':'');},{tipo,opcion});
    assert.equal(await page.locator('.tarjetas strong').first().innerText(),numero);
    assert.equal(await page.locator('#resultado').innerText().then(t=>/NaN|undefined/.test(t)),false);
    await page.locator('.solucion-pasos > summary').click();
    await page.waitForFunction(()=>{const ns=[...document.querySelectorAll('.solucion-pasos > .hoja-calculo [data-tex], .solucion-pasos > .formula-resumen [data-tex]')];return ns.length>0&&ns.every(n=>n.dataset.lista==='true');});
    assert.equal(await page.locator('.solucion-pasos [data-mml-node="merror"]').count(),0);
    if(!guiasProbadas.has(esperado)){
     await page.locator('#abrir-guia').click();
     await page.waitForFunction(()=>{const ns=[...document.querySelectorAll('#contenido-guia [data-tex]')];return ns.length>0&&ns.every(n=>n.dataset.lista==='true');});
     assert.equal(await page.locator('#contenido-guia [data-mml-node="merror"]').count(),0);
     await page.locator('#cerrar-guia').click();guiasProbadas.add(esperado);
    }
    await page.locator('.solucion-pasos > summary').click();
    casosProbados++;
   }
  }
  await page.locator('[data-zoom="menos"]').click();assert.equal(await page.locator('#escala').innerText(),'80%');
  await page.locator('[data-zoom="todo"]').click();assert.equal(await page.locator('#escala').innerText(),'100%');
  await page.locator('#ampliar-grafica').click();assert.equal(await page.locator('.grafica-dialogo').evaluate(el=>el.open),true);
  await page.keyboard.press('Escape');await page.locator('.grafica-dialogo').waitFor({state:'detached'});
  await page.locator('#ampliar').click();assert.equal(await page.locator('dialog.ampliacion').evaluate(el=>el.open),true);
  await page.keyboard.press('Escape');await page.locator('#lugar-entrada .entrada').waitFor();
  await page.locator('#abrir-guia').click();assert.equal(await page.locator('#guia-metodo').evaluate(el=>el.open),true);
  assert.ok((await page.locator('#contenido-guia').innerText()).includes('Cómo leer el resultado'));
  await page.locator('#cerrar-guia').click();
  if(tipo==='dinamica')await page.selectOption('#modelo','deterministica');
  await page.selectOption('#caso','0');await page.locator('#datos .primario').click();
  await page.locator('.entrada-io').waitFor({state:'detached'});
  await page.locator('#resultado').screenshot({path:path.join(carpeta,`${tipo}-escritorio.png`)});
  await page.locator('.solucion-pasos > summary').click();
  await page.waitForFunction(()=>[...document.querySelectorAll('.solucion-pasos [data-tex]')].every(n=>n.dataset.lista==='true'));
  await page.locator('.solucion-pasos').screenshot({path:path.join(carpeta,`${tipo}-pasos.png`)});
  await page.locator('.solucion-pasos > summary').click();
  await page.screenshot({path:path.join(carpeta,`${tipo}-pagina.png`),fullPage:true});
  await page.setViewportSize({width:390,height:844});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${tipo}: desborde móvil`);
  await page.locator('#resultado').screenshot({path:path.join(carpeta,`${tipo}-movil.png`)});
  await page.setViewportSize({width:1440,height:1000});
 }
 await page.goto('http://127.0.0.1:8776/metodos/colas/index.html');
 await page.locator('[data-key="lambda"]').fill('100');await page.locator('#datos .primario').click();
 assert.match(await page.locator('#error').innerText(),/estado estable/);
 assert.equal(await page.locator('.grafica svg').count(),0);
 await page.goto('http://127.0.0.1:8776/metodos/pronosticos/index.html');
 await page.selectOption('#modelo','ponderado');await page.locator('[data-key=pesos]').fill('0,2; 0,3; 0,5');await page.locator('#datos .primario').click();assert.equal(await page.locator('#error').innerText(),'');
 await page.locator('#ampliar').click();await page.locator('[data-row="0"][data-col="1"]').fill('421,5');await page.keyboard.press('Escape');await page.locator('#lugar-entrada .entrada').waitFor();assert.equal(await page.locator('[data-row="0"][data-col="1"]').inputValue(),'421,5');await page.locator('#datos .primario').click();assert.equal(await page.locator('#error').innerText(),'');

 await page.goto('http://127.0.0.1:8776/metodos/colas/index.html?caso=informe08-almacen-dos-cajeras');
 assert.equal(await page.locator('#caso option:checked').innerText(),'Informe 08 · Almacén con dos cajeras');
 assert.equal(await page.locator('#modelo').inputValue(),'mms');
 assert.equal(await page.locator('[data-key="lambda"]').inputValue(),'30');assert.equal(await page.locator('[data-key="mu"]').inputValue(),'40');assert.equal(await page.locator('[data-key="s"]').inputValue(),'2');
 await page.locator('#enunciado summary').click();assert.equal(await page.locator('#enunciado a').isVisible(),false);assert.match(await page.locator('.fuente-caso').innerText(),/página 2/);
 await page.locator('#datos .primario').click();assert.equal(await page.locator('.tarjetas strong').first().innerText(),'37.5 %');
 assert.ok(await page.evaluate(()=>{const b=document.querySelector('#datos .primario').getBoundingClientRect();return [...document.querySelectorAll('#datos input')].every(el=>{const r=el.getBoundingClientRect();return r.bottom<=b.top||r.top>=b.bottom||r.right<=b.left||r.left>=b.right;});}),'El botón no debe tapar campos de entrada');
 const resumen=await page.locator('#resultado').innerText();assert.match(resumen,/20.4545 %/);assert.match(resumen,/0.75 Erlangs/);assert.match(resumen,/ambas cajeras ocupadas/);
 await page.locator('.solucion-pasos > summary').click();await page.waitForFunction(()=>[...document.querySelectorAll('.solucion-pasos > .hoja-calculo [data-tex]')].every(n=>n.dataset.lista==='true'));assert.equal(await page.locator('[data-mml-node="merror"]').count(),0);
 await page.locator('.solucion-pasos > summary').click();await page.screenshot({path:path.join(carpeta,'almacen-informe08.png'),fullPage:true});
 await page.locator('[data-key="s"]').fill('1');await page.locator('#datos .primario').click();assert.match(await page.locator('.resumen-cabecera h2').innerText(),/Datos modificados/);
 assert.deepEqual(errores,[]);
 console.log(`${casosProbados} casos cargados con modelo automático; gráficas, ampliación, guía, móvil y validación de datos correctos.`);
 await browser.close();server.close();
})().catch(async e=>{console.error(e);await browser?.close();server?.close();process.exitCode=1;});
