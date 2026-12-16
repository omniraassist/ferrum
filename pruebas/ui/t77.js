const M=require('./simulador.js');
/* Entreno: los retos activos antes de empezar, la etiqueta en el ejercicio que suma y la clasificación del ejercicio plegada */
(async()=>{let {b,p,errs}=await M();
await p.waitForTimeout(600);await p.evaluate(()=>cargarRetos());await p.waitForTimeout(400);
await p.click('[data-vista="entreno"]');await p.waitForTimeout(700);
console.log('tarjetas de reto',await p.$$eval('.re-c',l=>l.length)>=1, await p.$$eval('.re-c:not(.inv)',l=>l.some(x=>x.textContent.includes('Tú vs'))), await p.$$eval('.re-c.inv',l=>l.length)>=1);
await p.screenshot({path:'/private/tmp/claude-501/s/432275267337/scratchpad/aud/re.png'});
await p.click('.toca');await p.waitForTimeout(800);
await p.fill('#in-busca','Sentadilla');await p.press('#in-busca','Enter');await p.waitForTimeout(600);
console.log('etiqueta del reto en el ejercicio',await p.$$eval('.ex .re-tag',l=>l.length)===1);
console.log('clasificación plegada',await p.$$eval('.ex.on .rk-ej',l=>l.length)===1);
await p.click('.ex.on .rk-ej summary');await p.waitForTimeout(300);
console.log('se abre con el top',await p.$$eval('.ex.on .rk-ej .rk',l=>l.length)>=3, await p.$eval('.ex.on .rk-ej summary small',e=>e.textContent));
await p.evaluate(()=>document.querySelector('.ex.on .rk-ej').scrollIntoView({block:'center'}));await p.waitForTimeout(200);
await p.screenshot({path:'/private/tmp/claude-501/s/432275267337/scratchpad/aud/rkej.png'});
console.log(errs);await b.close()})();
