const M=require('./simulador.js');
const u=i=>`00000000-0000-4000-8000-00000000000${i}`,ahora=Date.now(),iso=ms=>new Date(ms).toISOString(),dia=n=>iso(ahora+n*864e5).slice(0,10);
/* retos por el chat: retar desde una publicación, la tarjeta en el chat y aceptarlo desde ahí */
const R={id:'50000000-0000-4000-8000-000000000001',titulo:'Sentadilla: quién mueve más',tipo:'kg_ej',ejercicio:'Sentadilla',inicio:dia(0),fin:dia(6),creador:u(2),reto_gente:[{usuario:u(2),estado:'dentro'},{usuario:u(1),estado:'invitado'}]};
const CHAT=[{id:'r1',de:u(2),para:u(1),texto:'',creado:iso(ahora-6e5),leido:null,historia:null,reto:R.id,retos:R}];
global.BANDEJA=[{otro:u(2),nombre:'Gaba',texto:'',creado:iso(ahora-6e5),mio:false,sin_leer:1,contestado:true,reto:R.id}];
global.RUTA=(t,q)=>{const m=q.method();if(t==='mensajes'&&m==='GET')return [...CHAT].reverse();if(t==='mensajes'&&m==='POST'){const b=JSON.parse(q.postData());const x={id:'m'+CHAT.length,de:u(1),creado:iso(Date.now()),leido:null,...b};CHAT.push(x);return [x];}
 if(t==='retos'&&m==='POST')return [{id:'50000000-0000-4000-8000-000000000002'}];if(t==='reto_gente'&&m==='PATCH'){R.reto_gente[1].estado='dentro';return [];}if(t==='retos'&&m==='GET')return [R];};
(async()=>{let {b,p,errs,log}=await M();
await p.click('.post [data-accion="msj-retar"]');await p.waitForTimeout(400);
console.log('hoja de retar',await p.evaluate(()=>state.capa?.tipo==='msj-retar'), await p.$$eval('.rt-ops button',l=>l.length)>=4);
await p.click('.rt-ops button:nth-child(2)');await p.click('[data-accion="msj-reto-dias"][data-d="14"]');await p.click('[data-accion="msj-reto-enviar"]');await p.waitForTimeout(1200);
console.log('reto creado y enviado',log.some(l=>l.startsWith('POST retos')&&l.includes('"tipo":"kg_ej"')), log.some(l=>l.startsWith('POST reto_gente')&&l.includes('invitado')), log.some(l=>l.startsWith('POST mensajes')&&l.includes('"reto"')));
console.log('se abre el chat',await p.evaluate(()=>!!state.amigos.chat));
await p.evaluate(x=>{state.amigos.chat=null;abrirChat(x)},u(2));await p.waitForTimeout(900);
console.log('tarjeta del reto',await p.$$eval('#chat-l .reto-chat',l=>l.length)>=1, await p.$$eval('[data-accion="msj-reto-si"]',l=>l.length)===1);
await p.screenshot({path:'/private/tmp/claude-501/s/432275267337/scratchpad/aud/reto.png'});
await p.click('[data-accion="msj-reto-si"]');await p.waitForTimeout(900);
console.log('aceptado',log.some(l=>l.startsWith('PATCH reto_gente')&&l.includes('dentro')), log.some(l=>l.startsWith('POST mensajes')&&l.includes('Acepto')));
await p.click('[data-accion="msj-volver-chat"]');await p.waitForTimeout(700);
await p.screenshot({path:'/private/tmp/claude-501/s/432275267337/scratchpad/aud/bandeja.png'});
console.log('tira de retos',await p.$$eval('.mr-c',l=>l.length)>=1);
console.log(errs);await b.close()})();
