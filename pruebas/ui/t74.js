const M=require('./simulador.js');
/* «Para ti»: primero la gente que sigues, luego «Ya estás al día» y sugerencias de gente que no sigues */
(async()=>{let {b,p,errs,log}=await M();
await p.waitForTimeout(800);
const fases=await p.evaluate(()=>state.amigos.feed.map(x=>x._fase+':'+nombreDe(x.usuario)));
console.log(fases.join(' | '));
const sig=await p.evaluate(()=>sigoA());
console.log('primero los que sigues',await p.evaluate(()=>{const f=state.amigos.feed,i=f.findIndex(x=>x._fase==='sug');return i>0&&f.slice(0,i).every(x=>x._fase==='sigo')&&f.slice(i).every(x=>x._fase!=='sigo')}));
console.log('separador',await p.$$eval('.al-dia',l=>l.length)===1, await p.$$eval('.sug-s',l=>l.length)>=1);
await p.evaluate(()=>document.querySelector('.al-dia').scrollIntoView());await p.evaluate(()=>scrollBy(0,-80));await p.waitForTimeout(300);
await p.screenshot({path:'/private/tmp/claude-501/s/432275267337/scratchpad/aud/feed.png'});
console.log(errs);await b.close()})();
