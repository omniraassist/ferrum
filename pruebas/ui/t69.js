const M=require('./simulador.js');
/* apuntar series SIEMPRE posible: ejercicio nuevo, ejercicio con historial y series de más respecto a la última vez */
(async()=>{let {b,p,errs}=await M();
const n=()=>p.evaluate(()=>sesion().ejercicios.map(e=>e.sets.length));
await p.click('[data-vista="entreno"]');await p.waitForTimeout(400);await p.click('.toca');await p.waitForTimeout(800);
for(let i=0;i<6;i++){await p.click('.apuntar');await p.waitForTimeout(250);}
console.log('con historial, 6 series',(await n())[0]===6);
await p.fill('#in-busca','Aducción en máquina');await p.press('#in-busca','Enter');await p.waitForTimeout(600);
console.log('formulario en nuevo',await p.$$eval('#in-peso',l=>l.length)===1);
for(const [kg,r] of [[40,12],[45,10]]){await p.fill('#in-peso',String(kg));await p.fill('#in-reps',String(r));await p.click('.apuntar');await p.waitForTimeout(300);}
console.log('nuevo, 2 series',(await n()).at(-1)===2);
console.log(errs);await b.close()})();
