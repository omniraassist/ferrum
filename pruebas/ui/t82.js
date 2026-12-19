const M=require('./simulador.js');
/* hojas: un golpe rápido las cierra, un tirón corto vuelve a su sitio, y con la lista de dentro a medias se mueve la lista. Quieta, la app no repinta */
(async()=>{let {b,p,errs}=await M();await p.emulateMedia({reducedMotion:'no-preference'});
const abrir=async()=>{await p.evaluate(()=>{state.capa={tipo:'msj-retar',u:'00000000-0000-4000-8000-000000000002',dias:7};pintarCapa()});await p.waitForFunction(()=>{const h=document.querySelector('#capa .hoja');return h&&h.getAnimations().every(a=>a.playState==='finished')})};
const tirar=(sel,d,ms)=>p.evaluate(async([sel,d,ms])=>{const e=document.querySelector(sel),r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+12,ev=(t,yy)=>{const q=new Touch({identifier:1,target:e,clientX:x,clientY:yy});e.dispatchEvent(new TouchEvent(t,{bubbles:true,cancelable:true,touches:t==='touchend'?[]:[q],changedTouches:[q]}))};ev('touchstart',y);for(let i=1;i<=6;i++){await new Promise(k=>setTimeout(k,ms/6));ev('touchmove',y+d*i/6)}ev('touchend',y+d)},[sel,d,ms]);
const abierta=()=>p.evaluate(()=>!!state.capa);const ok=(n,v)=>{console.log(n,v);if(!v)errs.push(n)};
await abrir();await tirar('.retar .capa-txt',50,600);await p.waitForTimeout(750);ok('tirón corto y lento: vuelve',await abierta()&&await p.evaluate(()=>new DOMMatrix(getComputedStyle(document.querySelector('#capa .hoja')).transform).m42===0));
await p.evaluate(()=>{document.querySelector('.rt-ops').style.maxHeight='120px';document.querySelector('.rt-ops').scrollTop=60});await tirar('.rt-ops button:nth-child(4)',200,120);await p.waitForTimeout(350);ok('con la lista a medias no se cierra',await abierta());
await p.evaluate(()=>{state.capa=null;pintarCapa()});await p.waitForTimeout(300);await abrir();await tirar('.retar .capa-txt',80,70);await p.waitForTimeout(400);ok('golpe rápido: se cierra',!await abierta());
await p.click('[data-vista="yo"]');await p.waitForTimeout(700);ok('nada anima el fondo',await p.evaluate(()=>document.getAnimations().filter(a=>a.effect?.getKeyframes().some(k=>'backgroundPosition' in k||'backgroundPositionX' in k||'width' in k||'left' in k)).length===0));
ok('bucles parados sin vídeo',await p.evaluate(()=>!vigRaf&&!RC.bucle));
console.log(errs);await b.close()})();
