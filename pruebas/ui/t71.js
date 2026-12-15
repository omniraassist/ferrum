const M=require('./simulador.js');
const u=i=>`00000000-0000-4000-8000-00000000000${i}`,ahora=Date.now(),iso=ms=>new Date(ms).toISOString();
/* mensajes como en Instagram: bandeja y solicitudes, chat, doble toque, mantener pulsado, responder, anular y enviar un entreno */
global.BANDEJA=[{otro:u(2),nombre:'Gaba',avatar:null,texto:'¿Pierna mañana?',creado:iso(ahora-6e5),mio:false,sin_leer:2,contestado:true},{otro:u(3),nombre:'Sergi Mora',avatar:null,texto:'Bestia',creado:iso(ahora-864e5),mio:true,sin_leer:0,contestado:true},{otro:u(6),nombre:'Laia',avatar:null,texto:'Hola! te vi en la sala',creado:iso(ahora-3e5),mio:false,sin_leer:1,contestado:false}];
const CHAT=[{id:'m1',de:u(2),para:u(1),texto:'Ey',creado:iso(ahora-9e5),leido:null,historia:null},{id:'m2',de:u(1),para:u(2),texto:'🔥',creado:iso(ahora-8e5),leido:iso(ahora-7e5),historia:'h1'},{id:'m3',de:u(2),para:u(1),texto:'¿Pierna mañana?',creado:iso(ahora-6e5),leido:null,historia:null}];
global.RUTA=(t,q,url)=>{const m=q.method();if(t==='mensajes'&&m==='GET')return [...CHAT].sort((x,y)=>y.creado.localeCompare(x.creado));if(t==='mensajes'&&m==='POST'){const b=JSON.parse(q.postData());const x={id:'m'+(CHAT.length+1),de:u(1),leido:null,historia:null,creado:iso(Date.now()),...b};CHAT.push(x);return [x];}if(t==='mensajes'&&(m==='PATCH'||m==='DELETE'))return [];};
(async()=>{let {b,p,errs,log}=await M();
await p.evaluate(()=>cargarBandeja());await p.waitForTimeout(400);
console.log('contador sin solicitudes',await p.$eval('.msj-b i',e=>e.textContent)==='2');
await p.click('.msj-b');await p.waitForTimeout(500);
console.log('carpetas',await p.$$eval('.msj-car button',l=>l.length)===2, await p.$eval('#msj-res .msj-l',e=>e.textContent.includes('Gaba')&&!e.textContent.includes('Laia')));
await p.click('[data-accion="msj-carpeta"][data-c="sol"]');await p.waitForTimeout(200);
console.log('solicitudes',await p.$$eval('#msj-res .msj-l .msj-f',l=>l.map(x=>x.textContent).join()).then(t=>t.includes('Laia')));
await p.click('[data-accion="msj-carpeta"][data-c="principal"]');await p.waitForTimeout(200);
await p.click('.msj-f.nuevo');await p.waitForTimeout(800);
console.log('chat',await p.$$eval('#chat-l .burb',l=>l.length)===3, await p.evaluate(()=>document.documentElement.classList.contains('sin-barra')));
console.log('marca leído',log.some(l=>l.startsWith('PATCH mensajes')&&l.includes('leido')));
/* doble toque: ❤️ */
const ult='#chat-l .burb[data-m="m3"]';await p.click(ult);await p.waitForTimeout(80);await p.click(ult);await p.waitForTimeout(400);
console.log('doble toque',log.some(l=>l.startsWith('PATCH mensajes')&&l.includes('"reaccion":"❤️"')), await p.$$eval(ult+' .reac',l=>l.length)===1);
/* mantener pulsado: responder */
const bx=await p.$(ult),bb=await bx.boundingBox();await p.mouse.move(bb.x+20,bb.y+15);await p.mouse.down();await p.waitForTimeout(600);await p.mouse.up();await p.waitForTimeout(300);
console.log('menú al mantener',await p.evaluate(()=>state.capa?.tipo==='msj-op'));
await p.click('[data-accion="msj-responder"]');await p.waitForTimeout(300);
await p.fill('#in-msj','Vamos a las 7');await p.press('#in-msj','Enter');await p.waitForTimeout(700);
console.log('responde citando',log.some(l=>l.startsWith('POST mensajes')&&l.includes('Vamos a las 7')&&l.includes('"responde":"m3"')), await p.$$eval('#chat-l .burb.mio .chat-cita',l=>l.length)===1, await p.evaluate(()=>document.activeElement?.id==='in-msj'));
await p.screenshot({path:'/private/tmp/claude-501/s/432275267337/scratchpad/aud/chat.png'});
/* anular el envío */
const mio=await p.$eval('#chat-l .burb.mio:last-of-type',e=>e.dataset.m);const b2=await (await p.$(`#chat-l .burb[data-m="${mio}"]`)).boundingBox();
await p.mouse.move(b2.x+20,b2.y+15);await p.mouse.down();await p.waitForTimeout(600);await p.mouse.up();await p.waitForTimeout(300);
await p.click('[data-accion="msj-anular"]');await p.waitForTimeout(400);
console.log('anular',log.some(l=>l.startsWith('DELETE mensajes')));
/* enviar un entreno desde el feed */
await p.click('[data-accion="msj-volver-chat"]');await p.waitForTimeout(300);await p.click('[data-accion="msj-volver"]');await p.waitForTimeout(400);
await p.click('.post [data-accion="msj-enviar"]');await p.waitForTimeout(300);
await p.click('#msj-env-l [data-accion="msj-env-a"]');await p.waitForTimeout(600);
console.log('enviar entreno',log.some(l=>l.startsWith('POST mensajes')&&l.includes('"publicacion"')), await p.$$eval('#msj-env-l .hecho',l=>l.length)===1);
await p.evaluate(()=>{state.capa=null;pintarCapa()});
await p.evaluate(x=>abrirPerfil(x),u(5));await p.waitForTimeout(700);
console.log('botón en cualquier perfil',await p.$$eval('[data-accion="msj-abrir"]',l=>l.length)===1);
console.log(errs);await b.close()})();
