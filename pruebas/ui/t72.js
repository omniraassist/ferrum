const M=require('./simulador.js');
const u=i=>`00000000-0000-4000-8000-00000000000${i}`;
/* lo etiquetado no sale entre tus entrenos: va en la pestaña «Etiquetas» del perfil */
const P1='10000000-0000-4000-8000-000000000001';
global.RUTA=(t,q,url)=>{if(t==='etiquetas'&&q.method()==='GET')return [{publicacion:P1}];};
(async()=>{let {b,p,errs,log}=await M();
await p.click('[data-vista="yo"]');await p.waitForTimeout(900);
await p.click('.ig-tabs [data-t="act"]');await p.waitForTimeout(500);
const mios=await p.$$eval('#main .post .post-h b, #main .post',l=>l.length);
console.log('actividad sin lo etiquetado',await p.evaluate(()=>state.amigos.yoPosts.every(x=>x.usuario===cuenta.uid)), !log.some(l=>l.includes('or=(usuario.eq')));
await p.click('.ig-tabs [data-t="etiq"]');await p.waitForTimeout(900);
console.log('pestaña etiquetas',await p.$$eval('#main .post',l=>l.length)>=1, await p.evaluate(()=>ETQ[cuenta.uid].l.every(x=>x.usuario!==cuenta.uid)));
console.log(errs);await b.close()})();
