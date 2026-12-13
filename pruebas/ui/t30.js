const M=require('./simulador.js');
const u=i=>`00000000-0000-4000-8000-00000000000${i}`;
const dias=[{nombre:'Empuje',ejercicios:[{nombre:'Press banca',series:4,reps:'6-8'},{nombre:'Press militar',series:3,reps:'8-10'},{nombre:'Fondos',series:3,reps:10},{nombre:'Extensión de tríceps en polea',series:3,reps:12},{nombre:'Elevaciones laterales',series:3,reps:15}]},{nombre:'Tirón',ejercicios:[{nombre:'Dominadas',series:4,reps:'6-8'},{nombre:'Remo con barra',series:3,reps:8}]},{nombre:'Pierna',ejercicios:[{nombre:'Sentadilla',series:4,reps:'5'},{nombre:'Peso muerto rumano',series:3,reps:8}]}];
const P=[{id:'p1',autor:u(2),titulo:'Fuerza base',descripcion:'Para quien lleva unos meses entrenando.\nSube 2,5 kg cuando completes todas las series.',nivel:'medio',semanas:8,publicado:true,datos:{dias},creado:'2026-12-10T10:00:00Z',editado:'2026-12-10T10:00:00Z',perfiles:{nombre:'Gaba'}},
 {id:'p2',autor:u(1),titulo:'Glúteo en casa',descripcion:'',nivel:'empieza',semanas:4,publicado:true,datos:{dias:dias.slice(2)},creado:'2026-12-11T10:00:00Z',editado:'2026-12-11T10:00:00Z',perfiles:{nombre:'Xavi'}}];
global.RUTA=(t,q,url)=>{const m=q.method();
 if(t==='programas'&&m==='GET')return P; if(t==='programas_alumnos')return [{programa:'p1',n:12},{programa:'p2',n:1}];
 if(t==='entrenadores')return [{usuario:u(1)},{usuario:u(2)}];
 if(t==='programa_alumnos'&&m==='GET')return [{usuario:u(3),hechos:5,desde:'2026-12-01T09:00:00Z',perfiles:{nombre:'Sergi Mora'}}];
 if(t==='programas'&&(m==='POST'||m==='PATCH')){const b=JSON.parse(q.postData());return [{id:'p3',autor:u(1),creado:new Date().toISOString(),perfiles:{nombre:'Xavi'},...b}];}
 if(t==='programa_alumnos')return null;};
(async()=>{let {b,p,errs,log}=await M();const sh=n=>Promise.resolve();const cl=async s=>{await p.click(s);await p.waitForTimeout(450)};
await cl('[data-vista="entreno"]');await p.evaluate(()=>cargarProgramas());await p.waitForTimeout(300);
await p.evaluate(()=>{const e=document.querySelector('[data-accion="pg-lista"]');e.scrollIntoView({block:'center'})});await sh('300');
await cl('[data-accion="pg-lista"]');await sh('301');
await cl('[data-accion="pg-ver"][data-id="p1"]');await sh('302');await p.evaluate(()=>scrollTo(0,99999));await p.waitForTimeout(200);await sh('303');
await cl('[data-accion="pg-seguir"]');await p.evaluate(()=>scrollTo(0,0));await sh('304');
await cl('[data-accion="pg-empezar"]');const s=await p.evaluate(()=>({t:sesion()?.programa,ej:sesion()?.ejercicios.map(e=>e.nombre+' '+JSON.stringify(e.plan))}));console.log('sesión',JSON.stringify(s));await sh('305');
await p.evaluate(()=>{const s=sesion();s.ejercicios[0].sets.push({peso:80,reps:8,t:Date.now()});guardarSesion(s);render(true)});
await cl('[data-accion="finalizar"]');console.log('tras finalizar',JSON.stringify(await p.evaluate(()=>({n:ajustes().programa.n,ult:ajustes().programa.ult,pub:datosPublicacion(state.sesiones.at(-1)).programa}))));
await p.evaluate(()=>{state.actual=null;state.fecha=hoy;render(true)});await p.waitForTimeout(200);
await p.evaluate(()=>{ state.prog=null; state.actual=null; render(true)});
console.log('PATCH',log.filter(l=>l.includes('programa_alumnos')).join('\n'));
// mi programa: alumnos
await p.evaluate(()=>{state.prog={v:'ver',id:'p2'};render(true);cargarAlumnos('p2')});await p.waitForTimeout(300);await p.evaluate(()=>scrollTo(0,99999));await sh('306');
// editor
console.log('capa abierta:',await p.evaluate(()=>state.capa?.tipo));await p.evaluate(()=>{state.capa=null;pintarCapa();state.prog={v:'lista'};render(true)});await cl('[data-accion="pg-nuevo"]');
await p.fill('[data-pg="titulo"]','Hipertrofia 4 días');await p.fill('[data-pg="dia"][data-i="0"]','Torso');
await p.fill('[data-form="pg-ej"][data-i="0"] [name="nombre"]','press banca');await p.press('[data-form="pg-ej"][data-i="0"] [name="reps"]','Enter');await p.waitForTimeout(200);
await p.fill('[data-form="pg-ej"][data-i="0"] [name="nombre"]','Jalón al pecho');await p.fill('[data-form="pg-ej"][data-i="0"] [name="reps"]','10');await p.press('[data-form="pg-ej"][data-i="0"] [name="reps"]','Enter');await p.waitForTimeout(200);
await cl('[data-accion="pg-dia-nuevo"]');await cl('[data-accion="pg-sem"][data-d="1"]');await p.evaluate(()=>scrollTo(0,0));await sh('307');
await cl('[data-accion="pg-guardar"]');console.log('POST',log.filter(l=>l.startsWith('POST programas')).join('\n').slice(0,500));await sh('308');
// perfil de Gaba y post con programa
await p.evaluate(()=>{state.prog=null;});await cl('[data-vista="amigos"]').catch(()=>{});
await p.evaluate(u=>abrirPerfil(u),u(2));await p.waitForTimeout(500);await sh('309');
console.log(errs);await b.close()})();
