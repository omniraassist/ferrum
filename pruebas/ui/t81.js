/* la app instalada abre aunque la web no responda (IP bloqueada: la conexión ni falla ni contesta), abre enlaces, y se actualiza por detrás */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..','..'),tipos={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
(async()=>{let colgado=false,nueva=false;const errs=[];
const s=http.createServer((q,r)=>{if(colgado)return; /* nunca contesta */
 let u=decodeURIComponent(new URL(q.url,'http://x').pathname);
 if(u==='/index.html'){r.writeHead(308,{Location:'/'});return r.end();} /* como Cloudflare */
 if(u==='/privacidad.html'||u==='/terminos.html'){r.writeHead(308,{Location:u.replace('.html','')});return r.end();}
 if(u==='/')u='/index.html';if(u==='/privacidad'||u==='/terminos')u+='.html';
 const f=path.join(raiz,u);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end();}
  if(nueva&&u==='/sw.js')d=String(d).replace(/gymclub-v\d+/,'gymclub-v9999');if(nueva&&u==='/index.html')d=String(d).replace(/const VERSION = \d+/,'const VERSION = 9999');
  r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});r.end(d);});});
await new Promise(ok=>s.listen(0,ok));const O=`http://localhost:${s.address().port}/`;
const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:390,height:844}});
await ctx.route('https://**',r=>r.abort());
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto(O);await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:20000});
const v1=await p.evaluate(()=>VERSION);
colgado=true;s.closeAllConnections();
let t=Date.now();await p.goto(O,{timeout:8000});await p.waitForFunction(()=>typeof VERSION==='number'&&document.querySelector('#main').children.length,null,{timeout:8000});
const ms=Date.now()-t;console.log('abre con la web colgada',ms<4000,ms+' ms');
await p.goto(O+'?p=123',{timeout:8000});console.log('abre un enlace compartido',await p.evaluate(()=>typeof VERSION==='number'));
const q=await ctx.newPage();await q.goto(O+'privacidad',{timeout:8000});console.log('abre las páginas legales',/privacidad/i.test(await q.title()));await q.close();
colgado=false;nueva=true;
await p.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r.update()));
await p.waitForFunction(()=>typeof VERSION==='number'&&VERSION===9999,null,{timeout:20000}).catch(()=>errs.push('no se actualiza'));
console.log('se actualiza sola',v1,'→',await p.evaluate(()=>VERSION),'copias guardadas',(await p.evaluate(()=>caches.keys())).join());
if(!(ms<4000))errs.push('tarda en abrir');
console.log(errs);await b.close();s.closeAllConnections();s.close()})().catch(e=>{console.log(String(e.message).split('\n')[0]);process.exit(1)});
