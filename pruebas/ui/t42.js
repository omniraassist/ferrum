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
await p.click('.ahora [data-accion="hist-ver"][data-u="'+u(2)+'"]');await p.waitForTimeout(1500);await Promise.resolve();
await p.click('.hv-z.de');await p.waitForTimeout(500);console.log('tras tocar',await p.evaluate(()=>[state.capa.gi,state.capa.si]));
await p.click('[data-accion="hist-fuerza"]');await p.waitForTimeout(300);
await p.click('.hv-z.de');await p.waitForTimeout(400);console.log('siguiente usuario',await p.evaluate(()=>[state.capa.g[state.capa.gi].slice(-1),state.capa.si]));
await p.waitForTimeout(5400);console.log('auto',await p.evaluate(()=>state.capa?[state.capa.g[state.capa.gi].slice(-1),state.capa.si]:'cerrado'));
await p.evaluate(()=>{state.capa=null;pintarCapa()});
await p.click('.hc-yo');await p.waitForTimeout(400);await Promise.resolve();
await p.setInputFiles('#in-hist',require('path').join(__dirname,'..','..','fotos')+'/espalda.jpg');await p.waitForTimeout(600);await Promise.resolve();
await p.click('[data-accion="hist-subir"]');await p.waitForTimeout(1500);
await p.click('.hc-yo');await p.waitForTimeout(800);await p.click('[data-accion="hist-vistos"]');await p.waitForTimeout(500);await Promise.resolve();
console.log(log.filter(l=>/historia/.test(l)&&!l.startsWith('GET')).map(l=>l.slice(0,120)).join('\n'));
await p.evaluate(()=>{state.capa=null;pintarCapa()});await p.click('[data-vista="yo"]');await p.waitForTimeout(600);await Promise.resolve();
console.log(errs);await b.close()})();
