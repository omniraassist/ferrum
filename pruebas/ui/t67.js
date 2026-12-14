const M=require('./simulador.js');
/* me gusta en comentarios: también en los propios, con emojis rápidos en la hoja */
(async()=>{let {b,p,errs,log}=await M();
const id=await p.evaluate(()=>{const x=state.amigos.feed[0];x.comentarios=[{id:'c9',usuario:cuenta.uid,texto:'Mío',creado:new Date().toISOString(),perfiles:{nombre:cuenta.nombre},fuerzas_com:[]}];render(true);return x.id});
await p.click(`[data-accion="ver-coms"][data-id="${id}"]`);await p.waitForTimeout(600);
await p.click('.coms .cm-f[data-c="c9"]');await p.waitForTimeout(400);
console.log('propio',await p.$eval('.coms .cm-f[data-c="c9"]',e=>e.className),log.some(x=>x.startsWith('POST fuerzas_com')));
await p.click('.coms-r button');console.log('emoji',await p.$eval('.coms .cm-form input',e=>e.value));
console.log(errs);await b.close()})();
