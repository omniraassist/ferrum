const M=require('./simulador.js');
(async()=>{let {b,p,errs}=await M();
await p.evaluate(()=>{const a=state.amigos;a.seg=a.seg.filter(x=>x.seguidor!==cuenta.uid);a.filtro='sigo';a.feed=[];render(true);scrollTo(0,0)});await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('.vacio-sigo').scrollIntoView());await p.waitForTimeout(300);await p.evaluate(()=>scrollBy(0,700));await p.waitForTimeout(300);
console.log('mejores',await p.evaluate(()=>state.amigos.mejores?.length));console.log(errs);await b.close()})();
