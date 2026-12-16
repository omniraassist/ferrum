const M=require('./simulador.js');
/* ordenar los ejercicios en pleno entreno: arrastrando desde el número y con Subir / Bajar */
(async()=>{let {b,p,errs}=await M();
await p.click('[data-vista="entreno"]');await p.waitForTimeout(400);await p.click('.toca');await p.waitForTimeout(900);
const orden=()=>p.evaluate(()=>sesion().ejercicios.map(e=>e.nombre));
const antes=await orden();
const a=await (await p.$('.list > .ex:nth-child(1) .ex-asa')).boundingBox(),c=await (await p.$('.list > .ex:nth-child(3)')).boundingBox();
await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down();await p.waitForTimeout(260);
await p.mouse.move(a.x+a.width/2,c.y+c.height/2+10,{steps:12});await p.mouse.up();await p.waitForTimeout(400);
const tras=await orden();
console.log('arrastrar',tras[0]===antes[1]&&tras.indexOf(antes[0])>=1, JSON.stringify(tras));
await p.evaluate(()=>{state.activo=sesion().ejercicios[1].clave;state.menu=state.activo;render(true)});await p.waitForTimeout(300);
await p.click('[data-accion="mover-ej"][data-d="-1"]');await p.waitForTimeout(300);
const tras2=await orden();console.log('subir',tras2[0]===tras[1]&&tras2[1]===tras[0]);
console.log(errs);await b.close()})();
