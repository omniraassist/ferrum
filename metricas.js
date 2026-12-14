/* GymClub · medición propia, sin cookies ni terceros: qué funciones se usan y cuánta gente vuelve.
   Se apuntan nombres de acciones (nunca contenido) y se mandan en lotes. Solo el administrador ve las cifras agregadas. */
const EV = {cola: [], off: false};
/* acción de la app → evento que se mide */
const EV_ACC = {
  finalizar: 'entreno_terminado', 'publicar-ya': 'publicar', fuerza: 'fuerza', seguir: 'seguir', 'hist-subir': 'historia', 'hist-ver': 'ver_historia',
  'hist-fuerza': 'fuerza_historia', 'pg-seguir': 'programa', 'pg-empezar': 'programa_dia', 'st-copiar': 'story_ig', 'st-compartir': 'story_ig', 'st-ig': 'story_ig', 'st-wa': 'story_wa', 'st-guardar': 'story_guardar',
  'compartir-app': 'invitar', 'compartir-perfil': 'compartir', 'compartir-post': 'compartir', 'compartir-sesion': 'story_abrir', 'invitar-pareja': 'racha_pareja',
  'ver-ej': 'progreso_ejercicio', 'ver-biblio': 'biblioteca', 'replicar-post': 'replicar', desafiar: 'duelo', 'nuevo-reto': 'reto', quedar: 'voy_hoy',
  'cal-dia': 'calendario', 'ver-anio': 'tu_anio', 'mes-story': 'informe_mes', 'ver-gym': 'gimnasio', 'juntos-etiq': 'juntos', 'cuenta-privada': 'cuenta_privada',
  'ver-nutri': 'nutricion', 'empezar-rutina': 'rutina', 'ver-seg': 'seguidores', 'ver-emblemas': 'emblemas', 'ver-avisos': 'avisos', 'pg-lista': 'programas',
};
function ev(nombre) {
  if (EV.off || !/^[a-z_]{2,30}$/.test(nombre) || !cuenta?.uid || !cuenta?.nombre || !nubeLista()) return;
  EV.cola.push(nombre);
  clearTimeout(EV.t); EV.t = setTimeout(mandarEv, 8000);
}
async function mandarEv(salida) {
  if (!EV.cola.length || EV.off) return;
  const lote = EV.cola.splice(0, 50).map(nombre => ({usuario: cuenta.uid, nombre}));
  try {
    const r = await fetch(`${NUBE.url}/rest/v1/eventos`, {method: 'POST', keepalive: !!salida, headers: {apikey: NUBE.key, Authorization: 'Bearer ' + await token(), 'Content-Type': 'application/json', Prefer: 'return=minimal'}, body: JSON.stringify(lote)});
    if (r.status === 404) EV.off = true; /* aún sin el SQL: no se insiste */
  } catch {}
}
/* una vez al día: la persona ha abierto la app */
function abierta() { const d = hoy; if (ls.get('fr_ev_dia', '') !== d && cuenta?.nombre) { ls.set('fr_ev_dia', d); ev('app_abierta'); } }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-accion], [data-vista]'); if (!b) return;
  if (b.dataset.vista) ev(`tab_${b.dataset.vista}`);
  else if (EV_ACC[b.dataset.accion]) ev(EV_ACC[b.dataset.accion]);
}, true);
document.addEventListener('submit', e => { if (e.target.dataset?.form === 'comentar') ev('comentario'); }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) mandarEv(true); else abierta(); });
setTimeout(abierta, 4000);

/* ---------- panel de métricas (solo administrador) ---------- */
async function abrirMetricas() {
  state.capa = {tipo: 'metricas', d: null}; pintarCapa();
  try { state.capa.d = await pedir('rpc/admin_metricas', {method: 'POST', body: {}}); } catch (e) { state.capa.error = /admin_metricas|PGRST202|42883/.test(`${e.code} ${e.message}`) ? 'Falta pegar el SQL de métricas en Supabase.' : 'Sin conexión.'; }
  if (state.capa?.tipo === 'metricas') pintarCapa();
}
const NOMBRE_EV = {app_abierta: 'Abrir la app', entreno_terminado: 'Terminar entreno', publicar: 'Publicar', fuerza: 'Dar fuerza', fuerza_doble: 'Fuerza con doble toque', comentario: 'Comentar', seguir: 'Seguir',
  historia: 'Subir historia', ver_historia: 'Ver historias', fuerza_historia: 'Fuerza a historias', programa: 'Seguir programa', programa_dia: 'Día de programa',
  story_ig: 'Story a Instagram', story_wa: 'Story a WhatsApp', story_guardar: 'Guardar story', story_abrir: 'Abrir stories', invitar: 'Invitar', compartir: 'Compartir enlace', racha_pareja: 'Racha en pareja', progreso_ejercicio: 'Progreso por ejercicio',
  biblioteca: 'Biblioteca', replicar: 'Hacer el entreno de otro', duelo: 'Duelos', reto: 'Crear reto', voy_hoy: 'Voy hoy', calendario: 'Calendario', tu_anio: 'Tu año',
  informe_mes: 'Informe del mes', gimnasio: 'Página del gimnasio', juntos: 'Entrenasteis juntos', cuenta_privada: 'Cuenta privada', nutricion: 'Nutrición', rutina: 'Rutinas',
  seguidores: 'Ver seguidores', emblemas: 'Emblemas', avisos: 'Avisos', programas: 'Programas', tab_amigos: 'Pestaña Inicio', tab_explorar: 'Pestaña Comunidad',
  tab_entreno: 'Pestaña Entreno', tab_records: 'Pestaña Progreso', tab_yo: 'Pestaña Perfil'};
function capaMetricas(c) {
  const cab = `<header class="bv"><button class="bv-b" data-accion="cerrar-capa" aria-label="Cerrar">${ICON_ATRAS}</button><b>Métricas</b><button class="mini" data-accion="met-recargar">Actualizar</button></header>`;
  if (c.error) return `<div class="pub met">${cab}<div class="empty"><b>${esc(c.error)}</b></div></div>`;
  const d = c.d; if (!d) return `<div class="pub met">${cab}<div class="empty esq" style="height:300px"></div></div>`;
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const kpi = (v, t, s = '') => `<div><b class="num">${fmt(v)}</b><em>${t}</em>${s ? `<small>${s}</small>` : ''}</div>`;
  const sem = d.semanas || [], mx = Math.max(1, ...sem.map(x => x.activos));
  const cel = (n, b, w, k) => { if (sumarDias(w, 7 * k + 6) > hoy) return '<td class="met-x">–</td>'; const p = pct(n, b); return `<td style="background:rgba(255,77,46,${(p / 100 * .85 + .05).toFixed(2)});color:${p > 45 ? '#fff' : 'var(--ink)'}">${b ? `${p} %` : '–'}</td>`; };
  return `<div class="pub met">${cab}
    <p class="note" style="margin:0 0 14px">Medición propia y anónima para ti. «Activo» es quien abre la app o apunta un entreno ese día.</p>
    <div class="kpis met-k">${kpi(d.dau, 'Activos hoy')}${kpi(d.wau, 'Activos 7 días', `${pct(d.wau, d.usuarios)} % del total`)}${kpi(d.mau, 'Activos 30 días')}${kpi(d.usuarios, 'Usuarios', `+${d.nuevos7} esta semana`)}</div>
    <div class="sec-h"><h2>Activos por semana</h2><span class="r">12 semanas</span></div>
    <div class="met-b">${sem.map((x, i) => `<div title="${x.activos} activos"><i style="height:${Math.max(3, x.activos / mx * 100).toFixed(0)}%"${i === sem.length - 1 ? ' class="on"' : ''}></i><small class="num">${x.activos}</small></div>`).join('')}</div>
    <div class="sec-h"><h2>Esta semana</h2></div>
    <div class="kpis met-k">${kpi(d.entrenos7, 'Entrenos apuntados', d.wau ? `${fmt(Math.round(d.entrenos7 / d.wau * 10) / 10)} por activo` : '')}${kpi(d.publicaciones7, 'Publicaciones', `${pct(d.con_foto7, d.publicaciones7)} % con foto`)}${kpi(d.fuerzas7, 'Fuerzas')}${kpi(d.comentarios7, 'Comentarios')}</div>
    <div class="sec-h"><h2>Retención</h2><span class="r">por semana de alta</span></div>
    ${(d.cohortes || []).length ? `<table class="met-t"><thead><tr><th>Alta</th><th>Gente</th><th>Sem 1</th><th>Sem 2</th><th>Sem 4</th></tr></thead><tbody>${d.cohortes.map(x => `<tr><td>${fechaCorta(x.semana)}</td><td class="num">${x.altas}</td>${cel(x.s1, x.altas, x.semana, 1)}${cel(x.s2, x.altas, x.semana, 2)}${cel(x.s4, x.altas, x.semana, 4)}</tr>`).join('')}</tbody></table>
      <p class="note">Qué parte de la gente que se dio de alta esa semana volvió una, dos y cuatro semanas después. Las semanas recientes aún no tienen datos.</p>` : '<p class="note">Aún no hay altas en las últimas 12 semanas.</p>'}
    <div class="sec-h"><h2>Qué se usa</h2><span class="r">30 días</span></div>
    ${(d.funciones || []).length ? `<div class="rows">${d.funciones.map(f => `<div class="met-f"><span>${esc(NOMBRE_EV[f.nombre] || f.nombre)}</span><span class="barra"><i style="width:${pct(f.personas, d.mau || 1)}%"></i></span><span class="num">${f.personas} <small>pers.</small></span></div>`).join('')}</div>`
      : '<p class="note">Los usos se empiezan a contar desde hoy. Vuelve en unos días.</p>'}</div>`;
}
