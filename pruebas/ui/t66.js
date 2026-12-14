const M=require('./simulador.js');
(async()=>{let {b,p,errs,log}=await M();
const id=await p.evaluate(()=>state.amigos.feed[0].id);
await p.click(`[data-accion="ver-coms"][data-id="${id}"]`);await p.waitForTimeout(600);
console.log('hoja',await p.evaluate(()=>state.capa?.tipo),'post desplegado',await p.evaluate(id=>state.amigos.abiertos.has(id),id));
await p.fill('.coms .cm-form input','Bestia total');await p.press('.coms .cm-form input','Enter');await p.waitForTimeout(600);
console.log('comentarios',await p.evaluate(id=>postsDe(id)[0].comentarios.length,id),'sigue la hoja',await p.evaluate(()=>state.capa?.tipo));
await p.click('.coms [data-accion="responder"]');await p.waitForTimeout(400);console.log('respondiendo',await p.evaluate(()=>!!document.querySelector('.coms .cm-resp')),await p.$eval('.coms .cm-form input',e=>e.value));
console.log(errs);await b.close()})();
