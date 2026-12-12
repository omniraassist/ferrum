/* GymClub · programas de entrenadores: planes de varias semanas que un entrenador publica y la gente sigue día a día.
   Se avanza por días, no por fechas: si un día no vas, el programa te espera. */
const NIVELES = [['todos', 'Para todos'], ['empieza', 'Para empezar'], ['medio', 'Intermedio'], ['avanzado', 'Avanzado']];
const nivelTxt = n => (NIVELES.find(x => x[0] === n) || NIVELES[0])[1];
const PG = {lista: null, n: {}, ent: [], falta: false, cargando: null, alumnos: {}};

async function cargarProgramas() {
  if (!cuenta?.uid || !nubeLista()) return;
  if (PG.cargando) return PG.cargando;
  PG.cargando = (async () => {
    try {
      const [l, n, ent] = await Promise.all([pedir('programas?select=*,perfiles(nombre)&order=creado.desc&limit=200'), pedir('rpc/programas_alumnos', {method: 'POST', body: {}}), pedir('entrenadores?select=usuario')]);
      PG.lista = l; PG.n = Object.fromEntries(n.map(x => [x.programa, x.n])); PG.ent = ent.map(x => x.usuario); PG.falta = false;
      refrescarSeguido();
    } catch (e) { PG.falta = /programas|entrenadores|PGRST20|42P01|42883/.test(`${e.code} ${e.message}`); PG.lista ||= []; }
    PG.cargando = null; render();
  })();
  return PG.cargando;
}
const soyEntrenador = () => cuenta?.uid === ADMIN || PG.ent.includes(cuenta?.uid) || !!state.amigos.staff?.some(s => s.usuario === cuenta?.uid);
const esEntrenadorUid = u => PG.ent.includes(u) || !!PG.lista?.some(p => p.autor === u && p.publicado);
const programaDe = id => PG.lista?.find(p => p.id === id);

/* el que sigues viaja en tus ajustes; si el entrenador lo cambia, te llega la versión nueva */
const seguido = () => ajustes().programa || null;
function refrescarSeguido() {
  const s = seguido(), p = s && programaDe(s.id);
  if (p && (p.editado !== s.editado)) guardarAjustes({programa: {...s, titulo: p.titulo, semanas: p.semanas, dias: p.datos.dias, editado: p.editado}});
}
function puntoDe(s) {
  const len = s.dias.length || 1, total = s.semanas * len, n = Math.min(s.n, total);
  return {i: n % len, semana: Math.min(s.semanas, Math.floor(n / len) + 1), total, n, hecho: n >= total, pct: total ? n / total * 100 : 0};
}

/* ---------- Entrenar: el día que te toca ---------- */
function tarjetaPrograma() {
  const s = seguido();
  if (!s) return '';
  const q = puntoDe(s), d = s.dias[q.i] || {nombre: '', ejercicios: []}, ejs = d.ejercicios.map(e => e.nombre);
  if (q.hecho) return `<section class="pg-hoy fin"><span class="label">Programa completado</span><h2>${esc(s.titulo)}</h2>
    <p class="pg-ej">${q.total} de ${q.total} entrenos. Lo has terminado entero.</p>
    <div class="row2"><button class="ghost" data-accion="pg-repetir">Repetirlo</button><button class="apuntar" data-accion="pg-lista">Elegir otro</button></div></section>`;
  return `<section class="pg-hoy"><div class="pg-hoy-h"><span class="label">${esc(s.titulo)} · semana ${q.semana} de ${s.semanas}</span><button class="mini" data-accion="pg-ver" data-id="${esc(s.id)}">Ver</button></div>
    <h2>Día ${q.i + 1}${d.nombre ? ` · ${esc(d.nombre)}` : ''}</h2>
    <p class="pg-ej">${esc(ejs.slice(0, 4).join(' · '))}${ejs.length > 4 ? ` · y ${ejs.length - 4} más` : ''}</p>
    <div class="pg-barra" role="progressbar" aria-valuenow="${q.n}" aria-valuemin="0" aria-valuemax="${q.total}" aria-label="Progreso del programa"><i style="width:${q.pct.toFixed(1)}%"></i></div>
    <small class="pg-n num">${q.n} de ${q.total} entrenos${s.autorNombre ? ` · de ${esc(s.autorNombre)}` : ''}</small>
    <button class="apuntar" style="width:100%" data-accion="pg-empezar">Empezar el día ${q.i + 1}</button></section>`;
}
const filaProgramas = () => seguido() ? '' : `<button class="fila-l" data-accion="pg-lista"><span><b>Programas de entrenadores</b><small>Planes de varias semanas para seguir día a día</small></span>${ICON_RIGHT}</button>`;

function empezarDiaPrograma() {
  const s = seguido(); if (!s) return;
  const q = puntoDe(s), d = s.dias[q.i]; if (!d?.ejercicios.length) return;
  const copias = d.ejercicios.map(e => { const c = ejercicioCopiado(e.nombre); if (c) c.plan = {series: e.series, reps: e.reps}; return c; });
  const usados = new Set(copias.map(c => c?.grupo).filter(Boolean));
  state.prog = null;
  replicar(GRUPOS.map(g => g.id).filter(g => usados.has(g)), copias);
  const ses = sesion();
  if (ses && !ses.fin) { ses.programa = {id: s.id, t: s.titulo, s: q.semana, d: q.i + 1}; guardarSesion(ses); render(true); }
}
/* al terminar un entreno del programa, se avanza un día (una sola vez por sesión) */
function avanzarPrograma(ses) {
  const s = seguido();
  if (!s || ses.programa?.id !== s.id || (s.ult || []).includes(ses.id) || !conSets(ses)) return;
  const n = s.n + 1, total = s.semanas * s.dias.length;
  guardarAjustes({programa: {...s, n, ult: [...(s.ult || []), ses.id].slice(-60)}});
  pedir(`programa_alumnos?programa=eq.${s.id}&usuario=eq.${cuenta.uid}`, {method: 'PATCH', body: {hechos: Math.min(n, 200)}, prefer: 'return=minimal'}).catch(() => {});
  if (n === total) setTimeout(() => toast('Programa completado', s.titulo), 1600);
}

async function seguirPrograma(id) {
  const p = programaDe(id), antes = seguido();
  if (!p) return;
  if (antes && antes.id !== id) pedir(`programa_alumnos?programa=eq.${antes.id}&usuario=eq.${cuenta.uid}`, {method: 'DELETE'}).catch(() => {});
  guardarAjustes({programa: {id, titulo: p.titulo, autor: p.autor, autorNombre: p.perfiles?.nombre || '', semanas: p.semanas, dias: p.datos.dias, editado: p.editado, n: 0, ult: [], desde: hoy}});
  state.prog = null; state.vista = 'entreno'; render(true); scrollTo(0, 0);
  toast('Programa empezado', 'Hoy toca el día 1');
  try {
    await pedir('programa_alumnos', {method: 'POST', body: {programa: id, usuario: cuenta.uid, hechos: 0, desde: new Date().toISOString()}, prefer: 'resolution=merge-duplicates,return=minimal'});
    PG.n[id] = (PG.n[id] || 0) + (antes?.id === id ? 0 : 1);
  } catch {}
}
function dejarPrograma() {
  const s = seguido(); if (!s) return;
  guardarAjustes({programa: null}); state.pgSeguro = false;
  pedir(`programa_alumnos?programa=eq.${s.id}&usuario=eq.${cuenta.uid}`, {method: 'DELETE'}).then(() => { PG.n[s.id] = Math.max(0, (PG.n[s.id] || 1) - 1); render(); }).catch(() => {});
  render(true); toast('Has dejado el programa', s.titulo);
}

/* ---------- pantallas ---------- */
function vistaProgramas() {
  const v = state.prog;
  if (v.v === 'editar') return editorPrograma(v.p);
  if (v.v === 'ver') return detallePrograma(v.id);
  return listaProgramas(v.autor);
}
function filaPrograma(p) {
  const n = PG.n[p.id] || 0, dias = p.datos?.dias?.length || 0;
  return `<button class="pg-f" data-accion="pg-ver" data-id="${esc(p.id)}">${avatar(p.perfiles?.nombre || 'E', p.autor)}<span><b>${esc(p.titulo)}</b>
    <small>${esc(p.perfiles?.nombre || 'Entrenador')} · ${p.semanas} ${p.semanas === 1 ? 'semana' : 'semanas'} · ${dias} ${dias === 1 ? 'día' : 'días'}/semana</small>
    <small>${nivelTxt(p.nivel)}${n ? ` · ${compacto(n)} ${n === 1 ? 'lo sigue' : 'lo siguen'}` : ''}${p.publicado ? '' : ' · borrador'}</small></span>${ICON_RIGHT}</button>`;
}
function listaProgramas(autor) {
  const f = state.pgNivel || '', mios = (PG.lista || []).filter(p => p.autor === cuenta.uid);
  const conMios = !autor && soyEntrenador(), l = (PG.lista || []).filter(p => p.publicado && (!autor || p.autor === autor) && !(conMios && p.autor === cuenta.uid) && (!f || p.nivel === f || p.nivel === 'todos'))
    .sort((a, b) => (PG.n[b.id] || 0) - (PG.n[a.id] || 0) || b.creado.localeCompare(a.creado));
  const titulo = autor ? `Programas de ${autor === cuenta.uid ? 'ti' : nombreDe(autor)}` : 'Programas';
  let h = `${barraVolver('pg-volver', autor ? '' : 'Entrenar')}<h1 class="tit">${esc(titulo)}</h1>
    <p class="note" style="margin:6px 0 14px">Planes de varias semanas hechos por entrenadores. Sigues uno y cada día sabes qué toca. Si un día no vas, te espera.</p>`;
  if (PG.falta) return h + `<div class="empty"><b>Aún no está activado</b>Falta un paso en Supabase.</div>`;
  if (!PG.lista) return h + '<div class="empty esq" style="height:240px"></div>';
  if (!autor && soyEntrenador()) h += `<section class="pg-mios"><div class="sec-h" style="margin-top:0"><h2>Tus programas</h2><button class="mini" data-accion="pg-nuevo">+ Crear</button></div>
    ${mios.length ? `<div class="rows">${mios.map(filaPrograma).join('')}</div>` : '<p class="note" style="margin:0">Crea tu primer programa: días con sus ejercicios y cuántas semanas dura.</p>'}</section>`;
  if (!autor) h += `<div class="filters pg-fil">${[['', 'Todos'], ...NIVELES.slice(1)].map(([k, t]) => `<button class="gchip sm" data-accion="pg-nivel" data-n="${k}" aria-pressed="${f === k}">${t}</button>`).join('')}</div>`;
  return h + (l.length ? `<div class="rows">${l.map(filaPrograma).join('')}</div>` : `<div class="empty"><b>Aún no hay programas${f ? ' de este nivel' : ''}</b>Los entrenadores de GymClub los irán publicando aquí.</div>`);
}
function detallePrograma(id) {
  const p = programaDe(id), s = seguido();
  if (!p) return `${barraVolver('pg-volver')}${PG.lista ? '<div class="empty"><b>Este programa ya no está</b>Puede que su entrenador lo haya quitado.</div>' : '<div class="empty esq" style="height:240px"></div>'}`;
  const mio = p.autor === cuenta.uid, sigo = s?.id === id, dias = p.datos.dias, n = PG.n[id] || 0, q = sigo ? puntoDe(s) : null;
  const al = PG.alumnos[id];
  let h = `${barraVolver('pg-volver', '', mio ? `<button class="mini" data-accion="pg-editar" data-id="${esc(id)}">Editar</button>` : '')}
    <span class="label">${nivelTxt(p.nivel)}${p.publicado ? '' : ' · borrador, solo lo ves tú'}</span><h1 class="tit" style="margin-top:4px">${esc(p.titulo)}</h1>
    <button class="pg-autor" data-accion="perfil" data-u="${esc(p.autor)}">${avatar(p.perfiles?.nombre || 'E', p.autor)}<span><b>${esc(p.perfiles?.nombre || 'Entrenador')}</b><small>Entrenador</small></span></button>
    <div class="pg-k num"><span><b>${p.semanas}</b><small>${p.semanas === 1 ? 'semana' : 'semanas'}</small></span><span><b>${dias.length}</b><small>días/semana</small></span><span><b>${compacto(n)}</b><small>${n === 1 ? 'lo sigue' : 'lo siguen'}</small></span></div>
    ${p.descripcion ? `<p class="pg-d">${esc(p.descripcion)}</p>` : ''}`;
  if (sigo) h += `<div class="pg-sigo"><b>${q.hecho ? 'Completado' : `Vas por la semana ${q.semana}, día ${q.i + 1}`}</b><small class="num">${q.n} de ${q.total} entrenos</small><div class="pg-barra"><i style="width:${q.pct.toFixed(1)}%"></i></div></div>`;
  h += dias.map((d, i) => `<section class="pg-dia${sigo && !q.hecho && q.i === i ? ' hoy' : ''}"><div class="pg-dia-h"><b>Día ${i + 1}${d.nombre ? ` · ${esc(d.nombre)}` : ''}</b>${sigo && !q.hecho && q.i === i ? '<span class="tag">Te toca</span>' : ''}</div>
    ${d.ejercicios.map(e => `<div class="pg-ej-f"><span>${esc(e.nombre)}</span><span class="num">${e.series} × ${esc(String(e.reps))}</span>${fichaDe(e.nombre) ? `<button class="mini" data-accion="ver-ficha" data-n="${esc(fichaDe(e.nombre).n)}" aria-label="Cómo se hace ${esc(e.nombre)}">Cómo</button>` : '<span></span>'}</div>`).join('')}</section>`).join('');
  if (mio) h += `<div class="sec-h"><h2>Alumnos</h2><span class="r">${n}</span></div>${al ? (al.length ? `<div class="rows">${al.map(x => `<button class="pg-al" data-accion="perfil" data-u="${esc(x.usuario)}">${avatar(x.perfiles?.nombre || 'A', x.usuario)}<span><b>${esc(x.perfiles?.nombre || 'Alguien')}</b><small class="num">${Math.min(x.hechos, p.semanas * dias.length)} de ${p.semanas * dias.length} entrenos · desde el ${fechaCorta(x.desde.slice(0, 10))}</small></span></button>`).join('')}</div>` : '<p class="note">Aún no lo sigue nadie. Compártelo con tus clientes.</p>') : '<div class="empty esq" style="height:80px"></div>'}`;
  h += `<div class="pg-pie">${sigo ? (q.hecho ? `<button class="apuntar" data-accion="pg-repetir">Repetirlo</button>` : `<button class="apuntar" data-accion="pg-empezar">Empezar el día ${q.i + 1}</button>`)
      + `<button class="chip danger${state.pgSeguro ? ' sure' : ''}" data-accion="pg-dejar">${state.pgSeguro ? '¿Seguro? Pierdes por dónde vas' : 'Dejar el programa'}</button>`
    : p.publicado ? `<button class="apuntar" data-accion="pg-seguir" data-id="${esc(id)}">${s ? 'Cambiar a este programa' : 'Seguir este programa'}</button>${s ? `<p class="note" style="margin:8px 0 0;text-align:center">Dejarás ${esc(s.titulo)}.</p>` : ''}` : ''}</div>`;
  return h;
}
async function cargarAlumnos(id) {
  try { PG.alumnos[id] = await pedir(`programa_alumnos?programa=eq.${id}&select=usuario,hechos,desde,perfiles(nombre)&order=desde.desc&limit=500`); }
  catch { PG.alumnos[id] = []; }
  render();
}

/* ---------- editor (solo entrenadores) ---------- */
const programaVacio = () => ({id: '', titulo: '', descripcion: '', nivel: 'todos', semanas: 6, publicado: true, dias: [{nombre: '', ejercicios: []}]});
function editorPrograma(p) {
  const ideas = [...new Set([...BIBLIO.map(x => x.n), ...[...catalogo().values()].map(c => c.nombre)])];
  return `${barraVolver('pg-cancelar', p.id ? 'Editar programa' : 'Nuevo programa')}
    <section class="card pg-ed">
      <input class="campo" data-pg="titulo" maxlength="60" placeholder="Nombre, por ejemplo Fuerza base" autocomplete="off" value="${esc(p.titulo)}" aria-label="Nombre del programa">
      <textarea class="campo pg-ta" data-pg="descripcion" maxlength="600" rows="3" placeholder="Para quién es y cómo progresar. Por ejemplo: sube 2,5 kg cuando completes todas las series." aria-label="Descripción">${esc(p.descripcion)}</textarea>
      <div class="label" style="margin:14px 0 6px">Nivel</div>
      <div class="filters pg-fil" style="margin:0 -16px;padding:0 16px">${NIVELES.map(([k, t]) => `<button class="gchip sm" data-accion="pg-ed-nivel" data-n="${k}" aria-pressed="${p.nivel === k}">${t}</button>`).join('')}</div>
      <div class="pg-sem"><div><b>Semanas</b><small>Los días se repiten cada semana</small></div><span class="pg-st"><button class="mini" data-accion="pg-sem" data-d="-1" aria-label="Una semana menos">−</button><b class="num">${p.semanas}</b><button class="mini" data-accion="pg-sem" data-d="1" aria-label="Una semana más">+</button></span></div>
    </section>
    <datalist id="dl-pg">${ideas.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
    ${p.dias.map((d, i) => `<section class="card pg-ed-d"><div class="card-h"><h2>Día ${i + 1}</h2>${p.dias.length > 1 ? `<button class="del" data-accion="pg-dia-quitar" data-i="${i}">Quitar día</button>` : ''}</div>
      <input class="campo" data-pg="dia" data-i="${i}" maxlength="40" placeholder="Nombre del día, por ejemplo Empuje" autocomplete="off" value="${esc(d.nombre)}" aria-label="Nombre del día ${i + 1}">
      ${d.ejercicios.map((e, k) => `<div class="fila"><span class="fila-a"><b>${esc(e.nombre)}</b><small class="num">${e.series} series × ${esc(String(e.reps))}</small></span><button class="del" data-accion="pg-ej-quitar" data-i="${i}" data-k="${k}">Quitar</button></div>`).join('') || '<p class="note" style="margin:8px 0">Añade al menos un ejercicio.</p>'}
      <form class="crear" data-form="pg-ej" data-i="${i}" style="margin:12px 0 0;flex-wrap:wrap"><input name="nombre" list="dl-pg" placeholder="Ejercicio" autocomplete="off" aria-label="Ejercicio" style="flex:1 1 100%;background:var(--surface-2)">
        <input name="series" inputmode="numeric" value="3" aria-label="Series" style="flex:1 1 56px;background:var(--surface-2)"><input name="reps" value="8-12" maxlength="8" aria-label="Repeticiones" style="flex:1 1 64px;background:var(--surface-2)"><button type="submit">Añadir</button></form></section>`).join('')}
    ${p.dias.length < 7 ? `<button class="ghost" style="width:100%" data-accion="pg-dia-nuevo">+ Añadir otro día</button>` : ''}
    <button class="fila-l pg-pub" role="switch" aria-checked="${p.publicado}" data-accion="pg-publicado"><span><b>Publicado</b><small>${p.publicado ? 'Cualquiera puede verlo y seguirlo' : 'Borrador: solo lo ves tú'}</small></span><i class="interr${p.publicado ? ' on' : ''}"></i></button>
    <div class="row2" style="margin-top:14px"><button class="ghost" data-accion="pg-cancelar">Cancelar</button><button class="apuntar" data-accion="pg-guardar">${p.id ? 'Guardar' : 'Publicar'}</button></div>
    ${p.id ? `<button class="chip danger${state.pgBorrar ? ' sure' : ''}" style="display:block;margin:14px auto 0" data-accion="pg-borrar">${state.pgBorrar ? '¿Seguro? Lo pierden sus alumnos' : 'Borrar programa'}</button>` : ''}`;
}
async function guardarPrograma() {
  const p = state.prog.p, titulo = p.titulo.trim().replace(/\s+/g, ' ');
  const dias = p.dias.filter(d => d.ejercicios.length).map(d => ({nombre: d.nombre.trim().slice(0, 40), ejercicios: d.ejercicios}));
  if (titulo.length < 3) { toast('Falta el nombre', 'Usa al menos 3 letras'); return; }
  if (!dias.length) { toast('Falta un ejercicio', 'Cada día necesita al menos uno'); return; }
  const body = {titulo, descripcion: p.descripcion.trim().slice(0, 600) || null, nivel: p.nivel, semanas: p.semanas, publicado: p.publicado, datos: {dias}, editado: new Date().toISOString()};
  document.activeElement?.blur();
  try {
    const [r] = p.id ? await pedir(`programas?id=eq.${p.id}&select=*,perfiles(nombre)`, {method: 'PATCH', body, prefer: 'return=representation'})
      : await pedir('programas?select=*,perfiles(nombre)', {method: 'POST', body, prefer: 'return=representation'});
    PG.lista = [r, ...(PG.lista || []).filter(x => x.id !== r.id)];
    state.prog = {v: 'ver', id: r.id}; refrescarSeguido(); render(true); scrollTo(0, 0);
    toast(p.id ? 'Programa guardado' : p.publicado ? 'Programa publicado' : 'Borrador guardado', titulo);
  } catch (e) { toast('No se ha guardado', /security|42501/.test(e.message + e.code) ? 'Solo pueden publicar entrenadores' : 'Revisa la conexión'); }
}
async function borrarPrograma() {
  const p = state.prog.p;
  if (!state.pgBorrar) { state.pgBorrar = true; render(); return; }
  state.pgBorrar = false;
  try {
    await pedir(`programas?id=eq.${p.id}`, {method: 'DELETE'});
    PG.lista = PG.lista.filter(x => x.id !== p.id);
    if (seguido()?.id === p.id) guardarAjustes({programa: null});
    state.prog = {v: 'lista'}; render(true); scrollTo(0, 0); toast('Programa borrado', p.titulo);
  } catch { toast('No se ha borrado', 'Revisa la conexión'); }
}

/* ---------- entrenadores: los nombra el administrador ---------- */
async function abrirEntrenadores() {
  state.capa = {tipo: 'pg-ent', gente: null}; pintarCapa();
  await cargarProgramas();
  try { state.capa.gente = await pedir('perfiles?select=id,nombre&order=nombre&limit=2000'); } catch { state.capa.gente = []; }
  if (state.capa?.tipo === 'pg-ent') pintarCapa();
}
function capaEntrenadores(c) {
  const cab = '<div class="gym-sel-h"><h2>Entrenadores</h2><button class="mini" data-accion="cerrar-capa">Cerrar</button></div>';
  if (PG.falta) return `<div class="gym-sel">${cab}<p class="note">Falta pegar el SQL de programas en Supabase.</p></div>`;
  if (!c.gente) return `<div class="gym-sel">${cab}<div class="empty esq"></div></div>`;
  const nom = u => c.gente.find(g => g.id === u)?.nombre || 'Alguien', resto = c.gente.filter(g => !PG.ent.includes(g.id));
  return `<div class="gym-sel">${cab}<p class="note" style="margin:0 0 10px">Pueden publicar programas. El staff de cada gimnasio también puede.</p>
    <div class="rows">${PG.ent.map(u => `<div class="frow"><span class="tt">${esc(nom(u))}</span><button class="mini" data-accion="pg-ent" data-u="${esc(u)}" data-p="0">Quitar</button></div>`).join('') || '<p class="note" style="margin:0">Aún no hay ninguno.</p>'}</div>
    <form class="campos" data-form="pg-ent" style="margin-top:12px"><select class="campo" name="u" aria-label="Persona">${resto.map(g => `<option value="${esc(g.id)}">${esc(g.nombre)}</option>`).join('')}</select>
      <button class="apuntar" type="submit">Hacer entrenador</button></form></div>`;
}
async function ponerEntrenador(u, poner) {
  try { await pedir('rpc/admin_entrenador', {method: 'POST', body: {usuario_: u, poner}}); PG.ent = poner ? [...new Set([...PG.ent, u])] : PG.ent.filter(x => x !== u); toast(poner ? 'Ya es entrenador' : 'Ya no es entrenador', state.capa?.gente?.find(g => g.id === u)?.nombre || ''); }
  catch { toast('No se ha podido', 'Revisa la conexión'); }
  if (state.capa?.tipo === 'pg-ent') pintarCapa();
}

/* ---------- acciones, formularios y campos de este módulo ---------- */
function accionPrograma(acc, b) {
  const ir = v => { state.prog = v; state.vista = 'entreno'; state.biblio = false; render(true); scrollTo(0, 0); };
  switch (acc) {
    case 'pg-lista': ir({v: 'lista'}); cargarProgramas(); break;
    case 'pg-de': ir({v: 'lista', autor: b.dataset.u}); cargarProgramas(); break;
    case 'pg-ver': {
      state.capa = null; pintarCapa(); state.pgSeguro = false;
      Object.assign(state.amigos, {perfil: null, perfilPosts: null});
      ir({v: 'ver', id: b.dataset.id, desde: state.prog, vuelta: state.vista});
      cargarProgramas().then(() => { if (programaDe(b.dataset.id)?.autor === cuenta.uid) cargarAlumnos(b.dataset.id); });
      break;
    }
    case 'pg-volver': { const v = state.prog; state.prog = v?.desde || null; if (!v?.desde && v?.vuelta) state.vista = v.vuelta; state.pgSeguro = false; render(true); scrollTo(0, 0); break; }
    case 'pg-nivel': state.pgNivel = b.dataset.n; render(true); break;
    case 'pg-seguir': seguirPrograma(b.dataset.id); break;
    case 'pg-empezar': empezarDiaPrograma(); break;
    case 'pg-repetir': { const s = seguido(); if (s) { guardarAjustes({programa: {...s, n: 0, ult: [], desde: hoy}}); pedir(`programa_alumnos?programa=eq.${s.id}&usuario=eq.${cuenta.uid}`, {method: 'PATCH', body: {hechos: 0}, prefer: 'return=minimal'}).catch(() => {}); state.prog = null; render(true); scrollTo(0, 0); } break; }
    case 'pg-dejar': if (!state.pgSeguro) { state.pgSeguro = true; render(); } else { dejarPrograma(); state.prog = {v: 'lista'}; render(true); } break;
    case 'pg-nuevo': state.pgBorrar = false; ir({v: 'editar', p: programaVacio(), desde: state.prog}); break;
    case 'pg-editar': { const p = programaDe(b.dataset.id); if (p) { state.pgBorrar = false; ir({v: 'editar', desde: state.prog, p: {id: p.id, titulo: p.titulo, descripcion: p.descripcion || '', nivel: p.nivel, semanas: p.semanas, publicado: p.publicado, dias: clone(p.datos.dias)}}); } break; }
    case 'pg-cancelar': { state.prog = state.prog?.desde || {v: 'lista'}; render(true); scrollTo(0, 0); break; }
    case 'pg-ed-nivel': state.prog.p.nivel = b.dataset.n; render(); break;
    case 'pg-sem': { const p = state.prog.p; p.semanas = Math.min(16, Math.max(1, p.semanas + +b.dataset.d)); render(); break; }
    case 'pg-publicado': state.prog.p.publicado = !state.prog.p.publicado; render(); break;
    case 'pg-dia-nuevo': state.prog.p.dias.push({nombre: '', ejercicios: []}); render(); requestAnimationFrame(() => document.querySelector(`[data-pg="dia"][data-i="${state.prog.p.dias.length - 1}"]`)?.scrollIntoView({block: 'center', behavior: 'smooth'})); break;
    case 'pg-dia-quitar': state.prog.p.dias.splice(+b.dataset.i, 1); render(); break;
    case 'pg-ej-quitar': state.prog.p.dias[+b.dataset.i].ejercicios.splice(+b.dataset.k, 1); render(); break;
    case 'pg-guardar': guardarPrograma(); break;
    case 'pg-borrar': borrarPrograma(); break;
    case 'pg-ent-abrir': abrirEntrenadores(); break;
    case 'pg-ent': ponerEntrenador(b.dataset.u, b.dataset.p === '1'); break;
    default: return false;
  }
  return true;
}
function formPrograma(f) {
  if (f.dataset.form === 'pg-ent') { ponerEntrenador(f.u.value, true); return true; }
  if (f.dataset.form !== 'pg-ej') return false;
  const nombre = mejorCoincidencia(f.nombre.value).trim(), d = state.prog?.p?.dias[+f.dataset.i];
  if (!nombre || !d) return true;
  const reps = f.reps.value.trim().replace(/\s+/g, ' ').slice(0, 8) || '10';
  d.ejercicios.push({nombre: nombre[0].toUpperCase() + nombre.slice(1), series: Math.min(12, Math.max(1, Math.round(num(f.series.value) || 3))), reps: /^\d+$/.test(reps) ? +reps : reps});
  render(); requestAnimationFrame(() => document.querySelector(`[data-form="pg-ej"][data-i="${f.dataset.i}"] [name="nombre"]`)?.focus());
  return true;
}
function campoPrograma(el) {
  const p = state.prog?.p; if (!p || !el.dataset.pg) return false;
  if (el.dataset.pg === 'dia') p.dias[+el.dataset.i].nombre = el.value; else p[el.dataset.pg] = el.value;
  return true;
}
