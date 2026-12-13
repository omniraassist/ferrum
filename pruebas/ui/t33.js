const M=require('./simulador.js');
(async()=>{let {b,p,errs,u}=await M();
await p.click('[data-vista="yo"]');await p.waitForTimeout(800);await Promise.resolve();
await p.evaluate(u=>abrirPerfil(u),u(2));await p.waitForTimeout(800);await Promise.resolve();
await p.click('.ig-c[data-t="seguidores"]');await p.waitForTimeout(500);await Promise.resolve();
await p.click('#capa [data-t="siguiendo"]');await p.waitForTimeout(300);console.log('pestaña',await p.$eval('#capa [aria-pressed="true"]',e=>e.textContent));
await p.evaluate(()=>{state.capa=null;pintarCapa()});await p.click('.ig-tabs [data-t="marcas"]');await p.waitForTimeout(400);await Promise.resolve();
console.log(errs);await b.close()})();
