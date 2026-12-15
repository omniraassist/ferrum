const M=require('./simulador.js');
/* lo etiquetado sale solo en el perfil de quien lo publica: ni entre tus entrenos ni en una pestaña aparte */
global.RUTA=(t,q)=>{if(t==='etiquetas'&&q.method()==='GET')return [{publicacion:'10000000-0000-4000-8000-000000000001'}];};
(async()=>{let {b,p,errs,log}=await M();
await p.click('[data-vista="yo"]');await p.waitForTimeout(900);
console.log('solo lo mío',await p.evaluate(()=>state.amigos.yoPosts.every(x=>x.usuario===cuenta.uid)), !log.some(l=>l.includes('or=(usuario.eq')));
console.log('sin pestaña de etiquetas',await p.$$eval('.ig-tabs [data-t="etiq"]',l=>l.length)===0);
console.log(errs);await b.close()})();
