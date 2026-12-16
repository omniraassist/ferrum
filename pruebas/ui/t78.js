const M=require('./simulador.js');
const u=i=>`00000000-0000-4000-8000-00000000000${i}`,iso=d=>{const x=new Date(d);return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`};
/* quedadas: quien se apunta sale en la campanita, en el círculo de Inicio y en la hoja de la quedada */
const MIA={id:'20000000-0000-4000-8000-000000000009',usuario:u(1),fecha:iso(Date.now()),hora:'23:30',gym:'the-club',nota:'Pierna'};
const SUYA={id:'20000000-0000-4000-8000-000000000001',usuario:u(2),fecha:iso(Date.now()),hora:'23:00',gym:'the-club',nota:'Pierna'};
global.RUTA=(t,q,url)=>{if(t==='quedadas'&&q.method()==='GET')return [MIA,SUYA];
 if(t==='quedada_gente'&&q.method()==='GET')return url.search.includes('inner')?[{usuario:u(3),creado:new Date().toISOString(),perfiles:{nombre:'Sergi Mora'},quedadas:{id:MIA.id,usuario:u(1),fecha:MIA.fecha,hora:MIA.hora}}]:[{quedada:MIA.id,usuario:u(3),creado:new Date().toISOString()},{quedada:SUYA.id,usuario:u(4),creado:new Date().toISOString()}];};
(async()=>{let {b,p,errs}=await M();
await p.evaluate(()=>cargarExtras());await p.waitForTimeout(500);await p.evaluate(()=>render(true));await p.waitForTimeout(300);
console.log('número en los círculos',await p.$$eval('.ahora .q-n',l=>l.map(x=>x.textContent).join()));
await p.click('.ahora [data-accion="quedar"]');await p.waitForTimeout(400);
console.log('mi quedada: quién se apunta',await p.$$eval('.q-van .q-va',l=>l.map(x=>x.textContent).join()));
await p.screenshot({path:'/private/tmp/claude-501/s/432275267337/scratchpad/aud/q.png'});
await p.evaluate(()=>{state.capa=null;pintarCapa()});
await p.click('[data-accion="ver-avisos"]');await p.waitForTimeout(800);
console.log('en la campanita',await p.$$eval('.av-f',l=>l.some(x=>x.textContent.includes('se apunta a entrenar contigo'))));
console.log(errs);await b.close()})();
