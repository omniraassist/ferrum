const M=require('./simulador.js');
const u=i=>`00000000-0000-4000-8000-00000000000${i}`;
const ahora=Date.now(),iso=ms=>new Date(ms).toISOString();
const H=[{id:'h1',usuario:u(2),ruta:u(2)+'/muerto.jpg',tipo:'foto',pegatina:{t:'Pierna pesada',vol:9840,mins:74,series:20,rec:2},creado:iso(ahora-3*36e5),expira:iso(ahora+21*36e5)},
{id:'h2',usuario:u(2),ruta:u(2)+'/sala.jpg',tipo:'foto',pegatina:null,creado:iso(ahora-2*36e5),expira:iso(ahora+22*36e5)},
{id:'h3',usuario:u(3),ruta:u(3)+'/espalda.jpg',tipo:'foto',pegatina:null,creado:iso(ahora-5*36e5),expira:iso(ahora+19*36e5)},
{id:'h4',usuario:u(6),ruta:u(6)+'/sala.jpg',tipo:'foto',pegatina:null,creado:iso(ahora-9*36e5),expira:iso(ahora+15*36e5)}];
global.RUTA=(t,q)=>{const m=q.method();if(t==='historias'&&m==='GET')return H;if(t==='historia_vistas'&&m==='GET')return q.url().includes('historia=eq')?[{usuario:u(2),creado:iso(ahora-6e5),fuerza:true,perfiles:{nombre:'Gaba'}},{usuario:u(3),creado:iso(ahora-9e5),fuerza:false,perfiles:{nombre:'Sergi Mora'}}]:[{historia:'h4',fuerza:false}];
 if(t==='historias'&&m==='POST'){const b=JSON.parse(q.postData());return [{id:'hx',creado:iso(Date.now()),expira:iso(Date.now()+864e5),...b}];} if(t==='historia_vistas')return null;};
(async()=>{let {b,p,errs,log}=await M();
await p.evaluate(()=>cargarHistorias());await p.waitForTimeout(1200);await p.evaluate(()=>scrollTo(0,0));await Promise.resolve();
await p.click('.ahora [data-accion="hist-ver"][data-u="'+u(2)+'"]');await p.waitForTimeout(1500);
/* responder a una historia: emoji y texto; la historia se para mientras escribes */
await p.focus('.hv-r input');await p.waitForTimeout(300);
console.log('pausa y emojis',await p.evaluate(()=>state.capa.pausa&&getComputedStyle(document.querySelector('.hv-emo')).display==='flex'));
await p.fill('.hv-r input','Bestia');await p.press('.hv-r input','Enter');await p.waitForTimeout(500);
console.log('respuesta enviada',log.some(l=>l.startsWith('POST historia_vistas')&&l.includes('"respuesta":"Bestia"')));
console.log('marcada',await p.$eval('.hv-ok',e=>e.textContent.includes('Bestia')).catch(()=>false));
await p.screenshot({path:'/private/tmp/claude-501/s/432275267337/scratchpad/aud/resp.png'});
console.log(errs);await b.close()})();
