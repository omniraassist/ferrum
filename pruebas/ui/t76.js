const M=require('./simulador.js');const path=require('path');
/* vídeos como en Instagram: sin controles, empiezan solos en silencio y un toque activa el sonido */
const u=i=>`00000000-0000-4000-8000-00000000000${i}`;
global.RUTA=(t,q,url)=>{if(url.pathname.includes('/storage/')&&q.method()==='GET')return undefined;};
(async()=>{let {b,p,errs}=await M();
await p.evaluate(()=>{const f=state.amigos.feed[0];f.medios=[{id:'mv',usuario:f.usuario,ruta:f.usuario+'/vid.mp4',tipo:'video'}];render(true)});
await p.waitForSelector('video.vig',{timeout:8000});
await p.evaluate(()=>{document.querySelector('video.vig').src='/pruebas/ui/largo.webm'});
await p.waitForTimeout(800);await p.evaluate(()=>document.querySelector('video.vig').scrollIntoView({block:'center'}));await p.waitForTimeout(1500);
await p.screenshot({path:'/private/tmp/claude-501/s/432275267337/scratchpad/aud/vid.png'});
console.log('sin controles',await p.$eval('video.vig',v=>!v.controls), await p.$$eval('.vig-son',l=>l.length)===1);
console.log('empieza solo',await p.$eval('video.vig',v=>!v.paused&&v.muted));
await p.click('video.vig');await p.waitForTimeout(300);
console.log('toque = sonido',await p.$eval('video.vig',v=>!v.muted), await p.evaluate(()=>VIG.mudo===false));
await p.evaluate(()=>scrollTo(0,4000));await p.waitForTimeout(800);
console.log('se para fuera de pantalla',await p.$eval('video.vig',v=>v.paused));
console.log(errs);await b.close()})();
