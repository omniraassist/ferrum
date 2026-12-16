const M=require('./simulador.js');
/* en la foto o el póster: un toque abre el entreno, dos dan fuerza (y no lo abren) */
(async()=>{let {b,p,errs,log}=await M();
await p.evaluate(()=>document.querySelectorAll('.post')[2].scrollIntoView({block:'center'}));await p.waitForTimeout(300);
const sel='.post:nth-of-type(2) .post-m';
const m=await p.evaluate(()=>{const x=document.querySelectorAll('.post')[2].querySelector('.post-m').getBoundingClientRect();return {x:x.x+x.width/2,y:x.y+x.height/2}});
await p.mouse.click(m.x,m.y);await p.waitForTimeout(500);
console.log('un toque abre',await p.evaluate(()=>document.querySelectorAll('.post')[2].classList.contains('open')));
await p.mouse.click(m.x,m.y);await p.waitForTimeout(500);
await p.mouse.click(m.x,m.y);await p.waitForTimeout(90);await p.mouse.click(m.x,m.y);await p.waitForTimeout(500);
console.log('dos toques: fuerza sin abrir',log.some(l=>l.startsWith('POST fuerzas')), await p.evaluate(()=>!document.querySelectorAll('.post')[2].classList.contains('open')));
console.log(errs);await b.close()})();
