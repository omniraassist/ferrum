const M=require('./simulador.js');
/* catálogo amplio: otros nombres, selector por máquina, ficha animada y cuadrícula del perfil */
(async()=>{let {b,p,errs}=await M();
console.log('catalogo',await p.evaluate(()=>BIBLIO.length>200&&BIBLIO.filter(x=>x.mat==='polea'&&x.g==='triceps').length>=10));
await p.click('[data-vista="entreno"]');await p.waitForTimeout(500);await p.click('.toca');await p.waitForTimeout(600);
await p.evaluate(()=>{state.activo=null;render(true)});await p.fill('#in-busca','contractora');await p.waitForTimeout(200);
console.log('alias',await p.$$eval('#res .hit .n',l=>l.some(x=>x.textContent.startsWith('Pec deck'))));
await p.fill('#in-busca','');await p.click('.explorar-ej');await p.waitForTimeout(300);await p.click('.ej-mat [data-t="maq"]');await p.waitForTimeout(200);
await p.click('#elegir-l .ej-f');await p.waitForTimeout(500);console.log('ficha',await p.evaluate(()=>!!document.querySelector('#fi-anim svg g line')));
await p.click('[data-accion="ficha-anadir"]');await p.waitForTimeout(400);console.log('anadido',await p.evaluate(()=>sesion().ejercicios.length));
console.log(errs);await b.close()})();
