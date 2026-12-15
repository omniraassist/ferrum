const M=require('./simulador.js');const path=require('path'),fs=require('fs');
/* recortar un vídeo largo al publicar: se abre solo, la ventana se arrastra y el tramo llega a la subida */
const VID=process.env.VIDEO_LARGO||path.join(__dirname,'largo.webm');
(async()=>{if(!fs.existsSync(VID)){console.log('sin vídeo de prueba');console.log([]);return;}
let {b,p,errs}=await M();
await p.evaluate(()=>{state.capa={tipo:'publicar',ses:state.sesiones.at(-1).id,texto:''};pintarCapa()});await p.waitForTimeout(300);
await p.setInputFiles('#in-pub',VID);await p.waitForTimeout(2500);
console.log('se abre el recortador',await p.evaluate(()=>state.capa?.tipo==='recorte'), await p.evaluate(()=>Math.round(state.capa.largo))===45);
const ven=await (await p.$('#rc-ven')).boundingBox();
await p.mouse.move(ven.x+ven.width/2,ven.y+ven.height/2);await p.mouse.down();await p.mouse.move(ven.x+ven.width/2+60,ven.y+ven.height/2,{steps:6});await p.mouse.up();await p.waitForTimeout(300);
const ini=await p.evaluate(()=>state.capa.ini);console.log('mover la ventana',ini>3);
const de=await (await p.$('.rc-asa.de')).boundingBox();
await p.mouse.move(de.x+de.width/2,de.y+de.height/2);await p.mouse.down();await p.mouse.move(de.x-80,de.y+de.height/2,{steps:6});await p.mouse.up();await p.waitForTimeout(300);
console.log('acortar con el asa',await p.evaluate(()=>state.capa.largo<40));
await p.waitForTimeout(700);console.log('ventana a la vista',await p.evaluate(()=>{const a=$('#rc-scroll')?.getBoundingClientRect()||{left:0,right:innerWidth},b=$('#rc-ven').getBoundingClientRect();return b.left>=a.left-1&&b.right<=a.right+1}));
await p.screenshot({path:'/private/tmp/claude-501/s/432275267337/scratchpad/aud/recorte.png'});
await p.click('[data-accion="usar-recorte"]');await p.waitForTimeout(400);
console.log('vuelve a publicar con el tramo',await p.evaluate(()=>state.capa?.tipo==='publicar'&&!!state.capa.fotos[0].f._tramo), await p.$$eval('[data-accion="pub-recortar"]',l=>l[0]?.textContent.startsWith('Recortado')));
console.log(errs);await b.close()})();
