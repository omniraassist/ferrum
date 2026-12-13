const M=require('./simulador.js');
const u=i=>`00000000-0000-4000-8000-00000000000${i}`;
const f=n=>{const d=new Date();d.setDate(d.getDate()-n);return d.toISOString().slice(0,10)};
global.RUTA=(t,q)=>{if(t==='dias_entreno')return [1,2,4,6,8,9,11,13,15,16,18,20,23,25,27,30,32,34,37].map(f);};
(async()=>{let {b,p,errs}=await M();
await p.click('[data-vista="yo"]');await p.waitForTimeout(600);await p.click('.ig-tabs [data-t="cal"]');await p.waitForTimeout(500);await p.evaluate(()=>scrollTo(0,9999));await p.waitForTimeout(300);await Promise.resolve();
await p.evaluate(u=>abrirPerfil(u),u(2));await p.waitForTimeout(800);await p.click('.ig-tabs [data-t="cal"]');await p.waitForTimeout(800);await p.click('[data-accion="cal-mes"][data-d="-1"]');await p.waitForTimeout(300);await p.evaluate(()=>scrollTo(0,9999));await p.waitForTimeout(300);await Promise.resolve();
console.log(errs);await b.close()})();
