/* gymclub · tu año, reto del gimnasio, enlaces, quedadas, compañeros e importar de otras apps. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
/* pon esto a true cuando Supabase tenga un correo (SMTP) configurado */
const CORREO = true;

/* ---------- tu año ---------- */
const anioResumen = () => hoy.slice(5) <= '01-15' ? +hoy.slice(0, 4) - 1 : +hoy.slice(0, 4);
const tocaAnio = () => hoy.slice(5) >= '12-01' || hoy.slice(5) <= '01-15';
const sesionesAnio = a => state.sesiones.filter(s => conSets(s) && s.fecha.startsWith(a + '-'));
function datosAnio() {
  const a = anioResumen(), ss = sesionesAnio(a), d = resumirSesiones(ss), meses = Array(12).fill(0), dias = Array(7).fill(0);
  ss.forEach(s => { meses[+s.fecha.slice(5, 7) - 1] += statsSesion(s).vol; dias[diaSemana(s.fecha)]++; });
  const mes = meses.indexOf(Math.max(...meses)), dia = dias.indexOf(Math.max(...dias));
  let mejor = null;
  for (const s of ss) for (const e of s.ejercicios) for (const x of e.sets) if (!previa(x) && pesoLibre(e.nombre) && (!mejor || x.peso > mejor.peso)) mejor = {nombre: e.nombre, peso: x.peso, reps: x.reps};
  if (!mejor) for (const s of ss) for (const e of s.ejercicios) for (const x of e.sets) if (!previa(x) && (!mejor || x.peso > mejor.peso)) mejor = {nombre: e.nombre, peso: x.peso, reps: x.reps};
  const top = Object.entries(d.musculos).sort((x, y) => y[1] - x[1])[0];
  return {...d, res: 'anio', anio: a, titulo: `Mi ${a}`, cuando: `${ss.length} ${ss.length === 1 ? 'entreno' : 'entrenos'}`, usuario: miArroba(), meses, mes, dia: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados', 'domingos'][dia], nDia: dias[dia], mejor, grupo: top, racha: mejorRacha(ss)};
}
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function abrirAnio() {
  const d = datosAnio();
  if (!d.sesiones) { toast(`Aún no hay ${d.anio}`, 'Apunta tu primer entreno'); return; }
  ls.set('fr_anio', d.anio); state.capa = {tipo: 'anio', d, paso: 0}; pintarCapa(); render();
}
function paginasAnio(d) {
  const P = [], g = (a, b, c) => `<p class="an-a">${a}</p><b class="an-b num">${b}</b><p class="an-c">${c}</p>`;
  P.push(`${marcaSvg(54)}<h2 class="an-t">Tu ${d.anio},<br>a peso.</h2><p class="an-c">Toca para empezar</p>`);
  if (d.vol) P.push(g('Has movido', miles(d.vol), enCosas(d.vol) ? `kilos. Es como levantar ${enCosas(d.vol)}.` : 'kilos'));
  P.push(g('Has entrenado', d.sesiones, `${d.sesiones === 1 ? 'vez' : 'veces'}${d.mins >= 60 ? `, unas ${Math.round(d.mins / 60)} horas` : ''}. Tu día, los ${d.dia}.`));
  if (d.grupo) P.push(`<p class="an-a">Tu músculo del año</p><div class="an-f">${figura(d.musculos, ladoDe(d.grupo[0]), 'osc')}</div><b class="an-m">${GRUPO[d.grupo[0]]?.n || ''}</b><p class="an-c">${d.grupo[1]} series le han caído</p>`);
  if (d.ejercicios[0]) P.push(`<p class="an-a">Tu ejercicio favorito</p><b class="an-m">${esc(d.ejercicios[0].nombre)}</b><p class="an-c">${d.ejercicios[0].v ? `${miles(Math.round(d.ejercicios[0].v))} kg solo ahí` : `${d.ejercicios[0].sets.length} series`}</p>`);
  if (d.mejor) P.push(g('Lo más pesado', d.mejor.peso ? `${fmt(d.mejor.peso)} kg` : `${fmt(d.mejor.reps)} reps`, `${esc(d.mejor.nombre)}${d.records ? `. Y ${d.records} ${d.records === 1 ? 'récord' : 'récords'} en total` : ''}.`));
  if (d.vol) { const mx = Math.max(...d.meses, 1); P.push(`<p class="an-a">Tu mes más fuerte</p><b class="an-m">${MESES[d.mes][0].toUpperCase() + MESES[d.mes].slice(1)}</b><div class="an-g">${d.meses.map((v, i) => `<i class="${i === d.mes ? 'on' : ''}" style="height:${Math.max(3, v / mx * 100).toFixed(0)}%"></i>`).join('')}</div><p class="an-c">${d.racha > 1 ? `Mejor racha: ${d.racha} semanas seguidas` : ''}</p>`); }
  P.push(`<p class="an-a">Tu ${d.anio}</p><div class="an-r num">${cifras({...d, mins: d.mins}).concat(d.records ? [['Récords', fmt(d.records)]] : []).filter((x, i, l) => l.findIndex(y => y[0] === x[0]) === i).map(([k, v]) => `<span><small>${k}</small><b>${v}</b></span>`).join('')}</div><button class="claro" data-accion="anio-story">Llévalo a tu story</button>`);
  return P;
}
function capaAnio(c) {
  const P = paginasAnio(c.d), i = Math.min(c.paso, P.length - 1);
  return `<div class="an"><div class="an-p">${P.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div><button class="st-x" data-accion="cerrar-capa" aria-label="Cerrar">${ICON_X}</button>
    <div class="an-in">${P[i]}</div>${i ? '<button class="an-z iz" data-accion="anio-paso" data-d="-1" aria-label="Anterior"></button>' : ''}${i < P.length - 1 ? '<button class="an-z de" data-accion="anio-paso" data-d="1" aria-label="Siguiente"></button>' : ''}</div>`;
}
function avisoAnio() {
  const a = anioResumen();
  if (!tocaAnio() || ls.get('fr_anio', 0) === a || sesionesAnio(a).length < 3) return '';
  return `<button class="banda" data-accion="ver-anio"><span><b>Tu ${a}</b><small>Tu año en el gimnasio, resumido</small></span>${ICON_RIGHT}</button>`;
}

/* informe del mes: la primera semana de cada mes, tu mes anterior listo para la story */
function tarjetaMes() {
  const d = +hoy.slice(8), fin = sumarDias(hoy.slice(0, 8) + '01', -1), ini = fin.slice(0, 8) + '01', clave = fin.slice(0, 7);
  if (d > 7 || ls.get('fr_mes', '') === clave) return '';
  const ss = state.sesiones.filter(s => conSets(s) && s.fecha >= ini && s.fecha <= fin);
  if (ss.length < 3) return '';
  const st = ss.map(statsSesion), vol = st.reduce((a, x) => a + x.vol, 0), recs = ss.reduce((a, s) => a + nRecords(s), 0), mes = MESES[+fin.slice(5, 7) - 1];
  return `<section class="mes-b"><div class="mes-h"><span class="label">Tu ${mes}</span><button class="mes-x" data-accion="mes-no" data-m="${clave}" aria-label="Ahora no">${ICON_X}</button></div>
    <b class="num">${ss.length} <span>entrenos</span></b><small class="num">${fmt(Math.round(vol))} kg movidos${recs ? ` · ${recs} ${recs === 1 ? 'récord' : 'récords'}` : ''}</small>
    <button class="claro" data-accion="mes-story" data-m="${clave}">Crear la story de ${mes}</button></section>`;
}

/* ---------- reto del gimnasio: los kilos del mes de todos sus miembros ---------- */
const METAS_GYM = [1e5, 25e4, 5e5, 1e6, 2e6, 3e6, 5e6, 1e7, 2e7, 5e7];
const volAnio = () => Math.round(state.sesiones.filter(s => conSets(s) && !s.importada && s.fecha.startsWith(hoy.slice(0, 4))).reduce((a, s) => a + statsSesion(s).vol, 0));
const volMes = () => Math.round(state.sesiones.filter(s => conSets(s) && !s.importada && s.fecha.startsWith(hoy.slice(0, 7))).reduce((a, s) => a + statsSesion(s).vol, 0));
function retoGym(id) {
  const g = GYMS.find(x => x.id === id); if (!g) return '';
  const mes = hoy.slice(0, 7), filas = genteGym(id).map(x => ({x, v: numeros(x.id).mes})).filter(f => f.v > 0).sort((a, b) => b.v - a.v);
  const tot = filas.reduce((a, f) => a + f.v, 0), oficial = typeof retoDeGym === 'function' ? retoDeGym(id) : null, meta = oficial ? +oficial.meta : METAS_GYM.find(m => m > tot) || METAS_GYM.at(-1), hechas = oficial ? 0 : METAS_GYM.filter(m => m <= tot).length, f = new Date(), quedan = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate() - f.getDate();
  return `<section class="reto-g"><div class="rg-h"><span>Reto de ${MESES[f.getMonth()]}</span><span>${quedan ? `${quedan === 1 ? 'Queda' : 'Quedan'} ${quedan} ${quedan === 1 ? 'día' : 'días'}` : 'Último día'}</span></div>
    <b class="num">${miles(tot)} kg</b><p>${oficial ? `Reto oficial: ${tn(meta)}${tot >= meta ? '. ¡Conseguido!' : ''}` : `${esc(g.n)} va a por ${tn(meta)}${hechas ? `. ${hechas === 1 ? 'Una meta superada' : `${hechas} metas superadas`}` : ''}`}.</p>${oficial?.premio ? `<p class="rg-p">Premio: <b>${esc(oficial.premio)}</b></p>` : ''}
    <div class="barra"><i style="width:${Math.min(100, tot / meta * 100).toFixed(1)}%"></i></div>
    ${filas.length ? `<div class="rg-t">${filas.slice(0, 3).map(({x, v}) => `<button data-accion="perfil" data-u="${esc(x.id)}">${avatar(x.nombre, x.id)}<span><b>${esc(x.nombre)}</b><small class="num">${fmt(v)} kg</small></span></button>`).join('')}</div>` : '<p>Cada kilo que muevas este mes suma.</p>'}</section>`;
}

/* ---------- enlaces ---------- */
async function compartirEnlace(tipo, id, texto) {
  const url = `${location.origin}${location.pathname}?${tipo}=${id}`;
  try { if (navigator.share) { await navigator.share({title: 'gymclub', text: texto, url}); return; } } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); toast('Enlace copiado', 'Pásalo a quien quieras'); } catch { toast('Enlace', url); }
}
function leerEnlace() {
  const q = new URLSearchParams(location.search), t = q.has('e') ? 'e' : q.has('u') ? 'u' : '', id = q.get(t) || '';
  if (!t || !UUID.test(id)) return;
  history.replaceState(null, '', location.pathname);
  state.vista = 'amigos';
  if (cuenta?.nombre) { t === 'u' ? abrirPerfil(id) : abrirPost(id); return; }
  ls.set('fr_enlace', {t, id});
  state.amigos.publico = {t, id, d: null};
  fetch(`${NUBE.url}/rest/v1/rpc/ver_enlace`, {method: 'POST', headers: {apikey: NUBE.key, 'Content-Type': 'application/json'}, body: JSON.stringify({tipo: t, ref: id})})
    .then(r => r.ok ? r.json() : null).then(d => { if (state.amigos.publico) { state.amigos.publico.d = d || false; render(true); } })
    .catch(() => { if (state.amigos.publico) { state.amigos.publico.d = false; render(true); } });
}
/* tras crear la cuenta o entrar, se abre lo que le habían mandado */
function seguirEnlace() {
  const e = ls.get('fr_enlace', null); if (!e || !cuenta?.nombre) return;
  ls.set('fr_enlace', null);
  if (UUID.test(e.id || '')) { state.vista = 'amigos'; e.t === 'u' ? abrirPerfil(e.id) : abrirPost(e.id); }
}
async function abrirPost(id) {
  const a = state.amigos; a.post = id; a.postVer = null; a.verAvisos = false; render(true); scrollTo(0, 0);
  try { const r = await pedir(`publicaciones?${colsPost()}&id=eq.${id}`); if (a.post === id) { a.postVer = r; a.abiertos.add(id); render(true); } }
  catch { if (a.post === id) { a.postVer = []; render(true); } }
}
function vistaPost() {
  const a = state.amigos;
  return barraVolver('volver-post', 'Entreno') + (a.postVer?.length ? a.postVer.map(tarjetaPublicacion).join('') : a.postVer ? '<div class="empty"><b>Ya no está</b>Este entreno se ha borrado o es privado.</div>' : esqPost());
}
function vistaPublica() {
  const {t, d} = state.amigos.publico;
  const pie = `<div class="pb-pie"><button class="apuntar" data-accion="acceso" data-m="crear">Únete a gymclub</button><button class="bien-l" style="color:var(--muted)" data-accion="acceso" data-m="entrar">Ya tengo cuenta</button></div>`;
  const cab = `<header class="cab">${marcaSvg(24)}</header>`;
  if (d === null) return cab + '<div class="empty esq"></div>';
  if (!d) return cab + `<div class="empty"><b>Este enlace ya no funciona</b>Puede que lo hayan borrado o puesto en privado.</div>${pie}`;
  const u = urlMedio(d.avatar || ''), ava = c => u ? `<span class="ava ${c}" style="background-image:url(${u})"></span>` : `<span class="ava ${c}">${esc(String(d.nombre || '?')[0].toUpperCase())}</span>`;
  if (t === 'u') return cab + `<section class="pfh" style="margin-top:20px">${ava('')}<h1>${esc(d.nombre)}</h1><p>${[d.arroba ? `@${d.arroba}` : '', nombreGym(d.gimnasio)].filter(Boolean).map(esc).join(' · ')}</p>${d.bio ? `<p class="pf-bio">${esc(d.bio)}</p>` : ''}<div class="pf-n num"><span><b>${fmt(+d.ses || 0)}</b><small>Entrenos</small></span><span><b>${fmt(+d.seguidores || 0)}</b><small>Seguidores</small></span><span><b>${fmt(+d.nivel || 1)}</b><small>Nivel</small></span></div></section><p class="pb-t">Entra para ver sus entrenos y seguir a ${esc(d.nombre)}.</p>${pie}`;
  const x = d.datos || {}, ejs = (Array.isArray(x.ejercicios) ? x.ejercicios : []).filter(Boolean), m = (d.medios || []).find(y => y.tipo === 'foto' && urlMedio(y.ruta));
  return cab + `<article class="post" style="border:0"><div class="post-h"><div class="quien">${ava('')}<span class="mid"><b>${esc(d.nombre)}</b><small>${[hace(d.creado), nombreGym(x.gym)].filter(Boolean).map(esc).join(' · ')}</small></span></div></div>
    <div class="post-m">${m ? `<img src="${urlMedio(m.ruta)}" alt="Foto del entreno" style="filter:none">` : portada(x)}</div><span class="post-t">${esc(d.titulo)}</span>${x.texto ? `<span class="post-x">${esc(x.texto)}</span>` : ''}
    <span class="post-n num"><span><b>${fmt(+x.vol || 0)}</b><small>Volumen (kg)</small></span><span><b>${+x.mins ? minutos(+x.mins) : ejs.length}</b><small>${+x.mins ? 'Duración' : 'Ejercicios'}</small></span><span><b>${fmt(+x.series || 0)}</b><small>Series</small></span></span></article>${pie}`;
}

/* ---------- quién entrena hoy ---------- */
async function cargarExtras() {
  const a = state.amigos;
  try {
    const [q, g] = await Promise.all([pedir(`quedadas?select=*&fecha=gte.${hoy}&fecha=lte.${sumarDias(hoy, 7)}&order=fecha,hora`), pedir('quedada_gente?select=quedada,usuario&limit=1000')]);
    a.quedadas = q.filter(x => !oculto(x.usuario)); a.quedGente = g; a.quedOk = true;
  } catch { a.quedOk = false; a.quedadas = []; a.quedGente = []; }
  try { await pedir('etiquetas?select=id&limit=1'); a.etiqOk = true; } catch { a.etiqOk = false; }
  try { await pedir('comentarios?select=respuesta_a&limit=1'); ls.set('fr_resp', 1); } catch (e) { if (e?.code) ls.set('fr_resp', 0); }
  try { await pedir('fuerzas_com?select=comentario&limit=1'); ls.set('fr_fcom', 1); } catch (e) { if (e?.code) ls.set('fr_fcom', 0); }
  ls.set('fr_etiq', a.etiqOk ? 1 : 0);
}
const colsPost = () => (ls.get('fr_resp', 1) ? COLS_POST.replace('comentarios(id,usuario,texto,creado,', 'comentarios(id,usuario,texto,creado,respuesta_a,para,') : COLS_POST).replace('comentarios(id,', ls.get('fr_fcom', 1) ? 'comentarios(fuerzas_com(usuario),id,' : 'comentarios(id,') + (ls.get('fr_etiq', 0) ? ',etiquetas(usuario)&comentarios.order=creado.asc&medios.order=creado.asc' : '&comentarios.order=creado.asc&medios.order=creado.asc');
const apuntados = id => (state.amigos.quedGente || []).filter(x => x.quedada === id).map(x => x.usuario);
/* un «voy hoy a las 17:30» deja de salir dos horas después de esa hora */
function quedadaVigente(q) {
  if (q.fecha && q.fecha > hoy) return true;
  const [h, m] = String(q.hora || '').split(':').map(Number); if (!Number.isFinite(h)) return true;
  const d = new Date(); d.setHours(h, m || 0, 0, 0); return Date.now() < d.getTime() + 2 * 36e5;
}
/* tira de arriba: quién va hoy y quién está ya */
function tiraHoy() {
  const a = state.amigos, qs = (a.quedadas || []).filter(quedadaVigente), mia = qs.find(q => q.usuario === cuenta.uid && q.fecha === hoy) || qs.find(q => q.usuario === cuenta.uid), yaEsta = new Set(a.ahora.map(x => x.usuario)), sigo = new Set(sigoA());
  const vistos = new Set(), van = qs.filter(q => q.usuario !== cuenta.uid && !(q.fecha === hoy && yaEsta.has(q.usuario))).sort((x, y) => x.fecha.localeCompare(y.fecha) || x.hora.localeCompare(y.hora)).filter(q => !vistos.has(q.usuario) && vistos.add(q.usuario)), l = [...a.ahora].sort((x, y) => sigo.has(y.usuario) - sigo.has(x.usuario)).slice(0, 8);
  const hc = circulosHist();
  if (!a.quedOk && !l.length && !hc.mio) return '';
  return `<div class="ahora"><span class="label">Hoy</span><div>${hc.mio}${hc.otros}${a.quedOk ? `<button data-accion="quedar" class="${mia ? 'ido' : ''}">${mia ? avatar(cuenta.nombre, cuenta.uid) : `<span class="ava mas">${ICON_MAS}</span>`}<small>${mia ? `Tú, ${diaQuedada(mia.fecha, true)}${mia.hora}` : 'Voy hoy'}</small></button>` : ''}
    ${van.filter(q => !hc.usados.has(q.usuario)).map(q => { const n = nombreDe(q.usuario); return `<button class="ido${q.fecha > hoy ? ' luego' : ''}" data-accion="ver-quedada" data-id="${esc(q.id)}"><span class="q-av">${avatar(n, q.usuario)}<em class="num">${esc(diaQuedada(q.fecha, true) + q.hora)}</em></span><small>${esc(n.split(' ')[0])}</small></button>`; }).join('')}${l.filter(x => !hc.usados.has(x.usuario)).map(x => { const n = nombreDe(x.usuario); return `<button class="esta" data-accion="ver-entrena" data-u="${esc(x.usuario)}">${avatar(n, x.usuario)}<small>${esc(n)}</small></button>`; }).join('')}</div></div>`;
}
/* «Hoy», «Mañana», «Jue 18»… para los avisos de entrenar */
const DSEM = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
function diaQuedada(f, corto) {
  if (!f || f === hoy) return corto ? '' : 'Hoy';
  if (f === sumarDias(hoy, 1)) return corto ? 'Mañ. ' : 'Mañana';
  const d = parseISO(f); return corto ? `${DSEM[d.getDay()]} ` : `${DSEM[d.getDay()]} ${d.getDate()}`;
}
/* lo que te toca ese día: tu rutina de ese día de la semana o, si no, la sesión que más tiempo llevas sin hacer */
function tocaEl(f) {
  const r = ajustes().rutinas.find(x => x.dias?.includes((parseISO(f).getDay() + 6) % 7));
  return r?.nombre || sesionQueToca()?.titulo || '';
}
function capaQuedar(c = {}) {
  const mias = (state.amigos.quedadas || []).filter(q => q.usuario === cuenta.uid && quedadaVigente(q));
  const f = c.f || mias.find(q => q.fecha === hoy)?.fecha || mias[0]?.fecha || hoy, mia = mias.find(q => q.fecha === f), d = new Date(Date.now() + 36e5), gente = mia ? apuntados(mia.id) : [];
  const dias = [...Array(7)].map((_, i) => sumarDias(hoy, i));
  const hora = mia ? mia.hora : f === hoy ? (d.getDate() === new Date().getDate() ? `${String(d.getHours()).padStart(2, '0')}:00` : '23:30') : (mias[0]?.hora || '18:00');
  return `<form class="hoja campos" data-form="quedar"><div class="capa-txt"><b>${mia ? `${diaQuedada(f)} entrenas` : '¿Cuándo entrenas?'}</b><span>Lo verá solo la gente a la que sigues.</span></div>
    <div class="q-dias" role="group" aria-label="Día">${dias.map(x => `<button type="button" data-accion="quedar-dia" data-f="${x}" aria-pressed="${x === f}"${mias.some(q => q.fecha === x) ? ' class="hay"' : ''}>${esc(diaQuedada(x))}</button>`).join('')}</div>
    ${gente.length ? `<p class="note" style="margin:0">Se ${gente.length === 1 ? 'apunta' : 'apuntan'}: <b>${gente.map(u => esc(nombreDe(u))).join(', ')}</b></p>` : ''}
    <label class="q-c"><span>Hora</span><input class="campo" type="time" name="hora" required value="${esc(hora)}" aria-label="Hora"></label>
    <label class="q-c"><span>Te toca</span><input class="campo" name="nota" maxlength="80" autocomplete="off" placeholder="Pecho y tríceps, pierna…" value="${esc(mia ? mia.nota || '' : tocaEl(f))}" aria-label="Qué te toca"></label>
    <button class="apuntar" type="submit">${mia ? 'Guardar' : 'Avisar'}</button>${mia ? '<button type="button" class="ghost" data-accion="quedada-borrar">Al final no voy</button>' : ''}<button type="button" class="op fin" style="text-align:center" data-accion="cerrar-capa">Cancelar</button></form>`;
}
function capaQuedada(c) {
  const q = (state.amigos.quedadas || []).find(x => x.id === c.id); if (!q) return '';
  const n = nombreDe(q.usuario), g = apuntados(q.id), ya = g.includes(cuenta.uid);
  return `<div class="hoja campos"><div class="capa-txt"><b>${esc(n)}, ${esc(diaQuedada(q.fecha).toLowerCase())} a las ${esc(q.hora)}</b><span>${[q.nota ? `Le toca ${q.nota}` : '', nombreGym(q.gym)].filter(Boolean).map(esc).join(' · ') || 'Va a entrenar'}</span></div>${g.length ? `<p class="note" style="margin:0">También ${g.length === 1 ? 'va' : 'van'}: <b>${g.map(u => esc(u === cuenta.uid ? 'tú' : nombreDe(u))).join(', ')}</b></p>` : ''}
    <button class="${ya ? 'ghost' : 'apuntar'}" data-accion="quedada-ir" data-id="${esc(q.id)}">${ya ? 'Ya no voy' : 'Me apunto'}</button><button class="ghost" data-accion="quedada-perfil" data-u="${esc(q.usuario)}">Ver perfil</button><button class="op fin" style="text-align:center" data-accion="cerrar-capa">Cerrar</button></div>`;
}
async function guardarQuedada(f) {
  const hora = f.hora.value.slice(0, 5), nota = f.nota.value.trim() || null, fecha = state.capa?.f || hoy;
  if (!/^\d\d:\d\d$/.test(hora)) return;
  document.activeElement?.blur();
  try { await pedir('quedadas?on_conflict=usuario,fecha', {method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: {usuario: cuenta.uid, fecha, hora, nota, gym: String(miGym() || '').slice(0, 60) || null}}); await cargarExtras(); state.capa = null; pintarCapa(); render(true); toast('Avisado', `${diaQuedada(fecha)} a las ${hora}${nota ? `, ${nota}` : ''}`); }
  catch { toast('Sin conexión', 'No se ha guardado'); }
}
async function borrarQuedada() {
  try { await pedir(`quedadas?usuario=eq.${cuenta.uid}&fecha=eq.${state.capa?.f || hoy}`, {method: 'DELETE'}); await cargarExtras(); state.capa = null; pintarCapa(); render(true); } catch { toast('Sin conexión', 'Inténtalo otra vez'); }
}
async function irQuedada(id) {
  const ya = apuntados(id).includes(cuenta.uid);
  try {
    if (ya) await pedir(`quedada_gente?quedada=eq.${id}&usuario=eq.${cuenta.uid}`, {method: 'DELETE'});
    else await pedir('quedada_gente', {method: 'POST', prefer: 'return=minimal', body: {quedada: id, usuario: cuenta.uid}});
    await cargarExtras(); pintarCapa(); render(true); if (!ya) toast('Apuntado', 'Ya lo sabe');
  } catch { toast('Sin conexión', 'Inténtalo otra vez'); }
}

/* ---------- compañeros etiquetados ---------- */
const conQuien = p => (p.etiquetas || []).map(x => x.usuario).filter(u => !oculto(u));
function chipsCon(sel) {
  const g = (state.amigos.gente || []).filter(x => sigoA().includes(x.id) && !oculto(x.id));
  return g.length ? `<div class="con"><span class="label">¿Con quién?</span><div>${g.map(x => `<button type="button" data-accion="con" data-u="${esc(x.id)}" aria-pressed="${sel.has(x.id)}">${avatar(x.nombre, x.id)}<small>${esc(x.nombre)}</small></button>`).join('')}</div></div>` : '';
}
async function guardarCon(post, antes, sel) {
  const mas = [...sel].filter(u => !antes.includes(u)), menos = antes.filter(u => !sel.has(u));
  if (mas.length) await pedir('etiquetas', {method: 'POST', prefer: 'return=minimal', body: mas.map(usuario => ({publicacion: post, usuario}))});
  if (menos.length) await pedir(`etiquetas?publicacion=eq.${post}&usuario=in.(${menos.join(',')})`, {method: 'DELETE'});
  for (const p of postsDe(post)) p.etiquetas = [...sel].map(usuario => ({usuario}));
}
const capaCon = c => `<div class="hoja">${chipsCon(c.sel) || '<p class="note">Sigue a alguien en Comunidad y podrás etiquetarle.</p>'}<button class="apuntar" style="width:100%;margin-top:14px" data-accion="con-guardar">Guardar</button><button class="op fin" style="text-align:center" data-accion="cerrar-capa">Cancelar</button></div>`;
async function quitarmeDe(post) {
  try { await pedir(`etiquetas?publicacion=eq.${post}&usuario=eq.${cuenta.uid}`, {method: 'DELETE'}); for (const p of postsDe(post)) p.etiquetas = (p.etiquetas || []).filter(x => x.usuario !== cuenta.uid); const a = state.amigos; a.yoPosts = a.yoPosts?.filter(p => String(p.id) !== post || p.usuario === cuenta.uid); state.capa = null; pintarCapa(); render(true); toast('Etiqueta quitada', 'Ya no sale en tu perfil'); }
  catch { toast('Sin conexión', 'Inténtalo otra vez'); }
}
/* entrenos de un perfil: solo los suyos; en los que sale etiquetado van aparte, en la pestaña «Etiquetas» */
async function postsDePerfil(uid) {
  return pedir(`publicaciones?${colsPost()}&usuario=eq.${uid}&order=creado.desc&limit=30`);
}
const ETQ = {};
function vistaEtiquetado(uid, propio) {
  const e = ETQ[uid];
  if (!e || (!e.cargando && Date.now() - e.t > 6e4)) {
    ETQ[uid] = {cargando: true, t: Date.now(), l: e?.l || null};
    (async () => {
      let l = [];
      try {
        const ids = (await pedir(`etiquetas?select=publicacion&usuario=eq.${uid}&order=creado.desc&limit=60`)).map(x => x.publicacion);
        if (ids.length) { const orden = new Map(ids.map((x, i) => [x, i])); l = (await pedir(`publicaciones?${colsPost()}&id=in.(${ids.join(',')})`)).filter(p => p.usuario !== uid && !p.privada).sort((x, y) => orden.get(x.id) - orden.get(y.id)); }
      } catch {}
      ETQ[uid] = {cargando: false, t: Date.now(), l}; const a = state.amigos; a.postVer = [...(a.postVer || []), ...l]; render();
    })();
  }
  const l = ETQ[uid].l;
  if (!l) return esqPost();
  return l.length ? l.map(tarjetaPublicacion).join('') : `<div class="empty ig-vacio">${ICON_ETIQ}<b>${propio ? 'Aún no te han etiquetado' : 'Sin etiquetas'}</b>${propio ? 'Los entrenos que hagas con alguien y te etiquete saldrán aquí, no en tus fotos.' : 'Aquí saldrán los entrenos en los que le etiqueten.'}</div>`;
}

/* ---------- importar de Hevy o Strong ---------- */
function leerCSV(t) {
  t = t.replace(/^\uFEFF/, '');
  const sep = (t.split('\n')[0].match(/;/g) || []).length > (t.split('\n')[0].match(/,/g) || []).length ? ';' : ',', filas = [[]];
  let campo = '', com = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (com) { if (c === '"') { if (t[i + 1] === '"') { campo += '"'; i++; } else com = false; } else campo += c; }
    else if (c === '"') com = true;
    else if (c === sep) { filas.at(-1).push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; filas.at(-1).push(campo); campo = ''; filas.push([]); }
    else campo += c;
  }
  if (campo || filas.at(-1).length) filas.at(-1).push(campo);
  const cab = filas.shift().map(x => x.trim().toLowerCase());
  return filas.filter(f => f.some(x => x.trim())).map(f => Object.fromEntries(cab.map((k, i) => [k, (f[i] ?? '').trim()])));
}
const MES3 = {jan: 0, ene: 0, feb: 1, mar: 2, apr: 3, abr: 3, may: 4, jun: 5, jul: 6, aug: 7, ago: 7, sep: 8, oct: 9, nov: 10, dec: 11, dic: 11};
function leerFecha(s) {
  let m = /^(\d{4})-(\d\d)-(\d\d)[T ](\d\d?):(\d\d)/.exec(s);
  if (m) return new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]);
  m = /^(\d{1,2})\s+([a-záé]{3})[a-z.]*\s+(\d{4}),?\s+(\d{1,2}):(\d\d)/i.exec(s);
  if (m && MES3[norm(m[2])] != null) return new Date(+m[3], MES3[norm(m[2])], +m[1], +m[4], +m[5]);
  return null;
}
const DURA = s => { const h = /(\d+)\s*h/.exec(s), m = /(\d+)\s*m/.exec(s); return ((h ? +h[1] : 0) * 60 + (m ? +m[1] : 0)) * 6e4; };
/* nombres de otras apps → los de aquí */
const TRADUCE = [['bench press dumbbell', 'Press banca con mancuernas', 'pecho'], ['incline bench press dumbbell', 'Press inclinado con mancuernas', 'pecho'], ['incline bench press barbell', 'Press inclinado con barra', 'pecho'], ['bench press barbell', 'Press banca', 'pecho'], ['decline bench press barbell', 'Press declinado', 'pecho'], ['chest fly machine', 'Pec deck', 'pecho'], ['butterfly pec deck', 'Pec deck', 'pecho'], ['pec deck', 'Pec deck', 'pecho'], ['cable fly crossovers', 'Aperturas en polea', 'pecho'], ['cable crossover', 'Aperturas en polea', 'pecho'], ['chest press machine', 'Press de pecho en máquina', 'pecho'], ['chest dip', 'Fondos', 'pecho'], ['push up', 'Flexiones', 'pecho'],
  ['lat pulldown cable', 'Jalón al pecho', 'espalda'], ['lat pulldown machine', 'Jalón al pecho', 'espalda'], ['pull up', 'Dominadas', 'espalda'], ['chin up', 'Dominadas supinas', 'espalda'], ['bent over row barbell', 'Remo con barra', 'espalda'], ['dumbbell row', 'Remo con mancuerna', 'espalda'], ['bent over one arm row dumbbell', 'Remo con mancuerna', 'espalda'], ['seated cable row v grip cable', 'Remo en polea baja', 'espalda'], ['seated row cable', 'Remo en polea baja', 'espalda'], ['seated row machine', 'Remo en máquina', 'espalda'], ['t bar row', 'Remo en T', 'espalda'], ['straight arm lat pulldown cable', 'Pullover en polea', 'espalda'], ['deadlift barbell', 'Peso muerto', 'espalda'],
  ['overhead press barbell', 'Press militar', 'hombros'], ['shoulder press dumbbell', 'Press de hombros con mancuernas', 'hombros'], ['overhead press dumbbell', 'Press de hombros con mancuernas', 'hombros'], ['shoulder press machine plates', 'Press de hombros en máquina', 'hombros'], ['lateral raise dumbbell', 'Elevaciones laterales', 'hombros'], ['lateral raise cable', 'Elevaciones laterales en polea', 'hombros'], ['face pull', 'Face pull', 'hombros'], ['face pull cable', 'Face pull', 'hombros'], ['arnold press dumbbell', 'Press Arnold', 'hombros'], ['reverse fly dumbbell', 'Pájaros', 'hombros'], ['rear delt reverse fly machine', 'Pájaros en máquina', 'hombros'],
  ['bicep curl barbell', 'Curl con barra', 'biceps'], ['bicep curl dumbbell', 'Curl con mancuernas', 'biceps'], ['bicep curl cable', 'Curl en polea', 'biceps'], ['hammer curl dumbbell', 'Curl martillo', 'biceps'], ['preacher curl barbell', 'Curl predicador', 'biceps'], ['seated incline curl dumbbell', 'Curl inclinado', 'biceps'],
  ['triceps pushdown', 'Extensión de tríceps en polea', 'triceps'], ['triceps pushdown cable straight bar', 'Extensión de tríceps en polea', 'triceps'], ['triceps rope pushdown', 'Extensión de tríceps en polea', 'triceps'], ['skullcrusher barbell', 'Press francés', 'triceps'], ['skullcrusher dumbbell', 'Press francés con mancuernas', 'triceps'], ['bench press close grip barbell', 'Press cerrado', 'triceps'], ['triceps dip', 'Fondos', 'triceps'],
  ['squat barbell', 'Sentadilla', 'cuadriceps'], ['front squat barbell', 'Sentadilla frontal', 'cuadriceps'], ['leg press machine', 'Prensa', 'cuadriceps'], ['leg press', 'Prensa', 'cuadriceps'], ['leg extension machine', 'Extensión de cuádriceps', 'cuadriceps'], ['bulgarian split squat', 'Sentadilla búlgara', 'cuadriceps'], ['hack squat machine', 'Hack squat', 'cuadriceps'], ['hack squat', 'Hack squat', 'cuadriceps'], ['lunge dumbbell', 'Zancadas', 'cuadriceps'],
  ['romanian deadlift barbell', 'Peso muerto rumano', 'femoral'], ['romanian deadlift dumbbell', 'Peso muerto rumano con mancuernas', 'femoral'], ['lying leg curl machine', 'Curl femoral tumbado', 'femoral'], ['seated leg curl machine', 'Curl femoral sentado', 'femoral'], ['good morning barbell', 'Buenos días', 'femoral'], ['hip thrust barbell', 'Hip thrust', 'gluteo'], ['hip abduction machine', 'Abducción', 'gluteo'], ['glute bridge', 'Puente de glúteo', 'gluteo'],
  ['standing calf raise machine', 'Gemelo de pie', 'gemelo'], ['seated calf raise', 'Gemelo sentado', 'gemelo'], ['calf press machine', 'Gemelo en prensa', 'gemelo'], ['cable crunch', 'Crunch en polea', 'abdominales'], ['hanging leg raise', 'Elevación de piernas', 'abdominales'], ['plank', 'Plancha', 'abdominales'], ['ab wheel', 'Rueda abdominal', 'abdominales'], ['crunch', 'Crunch', 'abdominales']];
const TRAD = new Map(TRADUCE.map(([a, b, g]) => [a.split(' ').sort().join(' '), [b, g]]));
const PISTAS = [[/curl femoral|leg curl|romanian|rdl|femoral|rumano/, 'femoral'], [/calf|gemelo/, 'gemelo'], [/hip thrust|glute|abduct|gluteo/, 'gluteo'], [/squat|leg (press|ext)|lunge|sentadilla|prensa|cuadriceps|zancada/, 'cuadriceps'], [/tricep|skull|pushdown/, 'triceps'], [/wrist|forearm|antebrazo|muneca/, 'antebrazo'], [/curl|bicep/, 'biceps'], [/row|pull ?down|pull ?up|chin|deadlift|lat |remo|jalon|dominada|peso muerto|espalda/, 'espalda'], [/shoulder|lateral raise|overhead|delt|face pull|militar|hombro|elevacion/, 'hombros'], [/bench|chest|pec|fly|banca|pecho|apertura/, 'pecho'], [/crunch|plank|abs?\b|sit up|abdominal|plancha/, 'abdominales']];
function ejercicioDe(nombre) {
  const k = norm(nombre), t = TRAD.get(k.split(' ').sort().join(' '));
  if (t) return {nombre: t[0], grupo: t[1]};
  const c = ejercicioCopiado(nombre);
  return {nombre: c?.nombre || nombre.slice(0, 80), grupo: c?.grupo || PISTAS.find(([r]) => r.test(k))?.[1] || null};
}
/* devuelve las sesiones de un CSV de Hevy o de Strong; libras = los pesos vienen en lb y no lo dicen */
function sesionesCSV(texto, libras) {
  const filas = leerCSV(texto); if (!filas.length) return null;
  const k = Object.keys(filas[0]), hevy = k.includes('exercise_title'), strong = k.includes('exercise name');
  if (!hevy && !strong) return null;
  const lb = hevy ? k.includes('weight_lbs') : k.includes('weight (lbs)'), kg = k.includes('weight_kg') || k.includes('weight (kg)'), cp = hevy ? (lb ? 'weight_lbs' : 'weight_kg') : k.find(x => x.startsWith('weight') && !x.includes('unit')), mapa = new Map();
  for (const f of filas) {
    const ini = leerFecha(hevy ? f.start_time : f.date), nom = hevy ? f.exercise_title : f['exercise name'], reps = Math.round(num(f.reps) || 0);
    if (!ini || isNaN(ini) || ini > Date.now() || !nom || reps < 1 || reps > 200) continue;
    const orden_ = String(hevy ? f.set_type : f['set order'] ?? '').toLowerCase();
    if (/rest|note/.test(orden_)) continue;
    const u = String(f['weight unit'] || '').toLowerCase(), enLb = lb || u.startsWith('lb') || (libras && !kg && !u);
    const peso = Math.max(0, Math.round((num(f[cp]) || 0) * (enLb ? .45359237 : 1) * 4) / 4);
    if (peso > 1000) continue;
    const clave = +ini + (hevy ? f.title : f['workout name']);
    if (!mapa.has(clave)) { const fin = hevy ? leerFecha(f.end_time || '') : new Date(+ini + DURA(f.duration || '')); mapa.set(clave, {ini, fin: fin && fin > ini ? fin : new Date(+ini + 36e5), nombre: (hevy ? f.title : f['workout name']) || '', ejs: new Map()}); }
    const s = mapa.get(clave), e = ejercicioDe(nom), cl = ejercicioCopiado(e.nombre, e.grupo)?.clave || claveDe(e.nombre), rpe = Math.round(num(f.rpe) || 0);
    if (!s.ejs.has(cl)) s.ejs.set(cl, {clave: cl, nombre: e.nombre, grupo: e.grupo, sets: []});
    const tipo = /^w|warm/.test(orden_) ? 'c' : /^f|fail/.test(orden_) ? 'f' : /^d|drop/.test(orden_) ? 'd' : '';
    s.ejs.get(cl).sets.push({peso, reps, ...(tipo ? {tipo} : {}), ...(rpe >= 7 && rpe <= 10 ? {rpe} : {})});
  }
  const ss = [...mapa.values()].map(s => {
    const fecha = iso(s.ini), ejs = [...s.ejs.values()], n = ejs.reduce((a, e) => a + e.sets.length, 0), paso = (s.fin - s.ini) / (n + 1); let i = 0;
    for (const e of ejs) for (const x of e.sets) x.t = Math.round(+s.ini + paso * ++i);
    const gs = new Set(ejs.map(e => e.grupo).filter(Boolean)), grupos = GRUPOS.map(g => g.id).filter(g => gs.has(g));
    return {id: `imp-${fecha}-${(+s.ini).toString(36)}`, fecha, grupos, nombre: s.nombre.slice(0, 60) || undefined, titulo: s.nombre.slice(0, 60) || tituloGrupos(grupos), creada: +s.ini, inicio: +s.ini, fin: +s.fin, ts: Date.now(), importada: hevy ? 'hevy' : 'strong', ejercicios: ejs};
  });
  return {app: hevy ? 'Hevy' : 'Strong', ss, dudoso: strong && !lb && !kg && !k.includes('weight unit')};
}
function abrirImportar(texto) {
  const r = sesionesCSV(texto, false);
  if (!r?.ss.length) { state.msgCopia = r ? 'No he encontrado entrenos en ese archivo.' : 'Ese archivo no es de Hevy ni de Strong.'; render(true); return; }
  state.capa = {tipo: 'importar', texto, lb: false, r}; pintarCapa();
}
function capaImportar(c) {
  const {r} = c, fs = r.ss.map(s => s.fecha).sort(), ya = new Set(state.sesiones.map(s => s.id)), n = r.ss.filter(s => !ya.has(s.id)).length;
  return `<div class="hoja campos"><div class="capa-txt"><b>Importar de ${r.app}</b><span>${n} ${n === 1 ? 'entreno' : 'entrenos'}${n < r.ss.length ? ` nuevos de ${r.ss.length}` : ''}, del ${fechaCorta(fs[0])} de ${fs[0].slice(0, 4)} al ${fechaCorta(fs.at(-1))} de ${fs.at(-1).slice(0, 4)}.</span></div>
    ${r.dudoso ? `<div class="seg" style="--n:2;margin:0"><button data-accion="imp-lb" data-v="" aria-pressed="${!c.lb}">Estaba en kilos</button><button data-accion="imp-lb" data-v="1" aria-pressed="${c.lb}">Estaba en libras</button></div>` : ''}
    <p class="note" style="margin:0">Cuentan para tu historial, tus gráficas y tus marcas. No dan nivel ni emblemas: eso se gana aquí.</p>
    <button class="apuntar" data-accion="imp-si" ${n ? '' : 'disabled'}>${n ? 'Importar' : 'Ya los tienes todos'}</button><button class="op fin" style="text-align:center" data-accion="cerrar-capa">Cancelar</button></div>`;
}
function importarCSV() {
  const c = state.capa, ya = new Set(state.sesiones.map(s => s.id)), nuevas = c.r.ss.filter(s => !ya.has(s.id));
  try { const t = ordenar([...state.sesiones, ...nuevas.map(normalizar)]); ls.set('lh3_sesiones', t); if (ls.get('lh3_sesiones', []).length !== t.length) throw 0; state.sesiones = t; }
  catch { ls.set('lh3_sesiones', state.sesiones); toast('No caben', 'El archivo es demasiado grande para este móvil'); return; }
  state.actual = null; state.capa = null; pintarCapa(); programarSync();
  state.msgCopia = `${nuevas.length} ${nuevas.length === 1 ? 'entreno importado' : 'entrenos importados'} de ${c.r.app}.`;
  render(true); if (nubeLista() && cuenta?.nombre) subirMarcas().catch(() => {});
}
function deshacerImportacion() {
  const ids = state.sesiones.filter(s => s.importada), ahora = Date.now();
  if (cuenta?.email) ls.set('fr_borradas', {...ls.get('fr_borradas', {}), ...Object.fromEntries(ids.map(s => [s.id, ahora]))});
  state.sesiones = state.sesiones.filter(s => !s.importada); ls.set('lh3_sesiones', state.sesiones); state.actual = null; programarSync();
  state.msgCopia = `Quitados ${ids.length} entrenos importados.`; render(true); if (nubeLista() && cuenta?.nombre) subirMarcas().catch(() => {});
}

/* ---------- privacidad: se acepta al crear la cuenta; a quien ya la tenía se le pide una vez ---------- */
const PRIVACIDAD = '2026-12-14';
const casillaPrivacidad = () => `<label class="acepto"><input type="checkbox" name="acepto"><span>Tengo 14 años o más y acepto los <a href="terminos.html" target="_blank" rel="noopener">términos de uso</a> y la <a href="privacidad.html" target="_blank" rel="noopener">política de privacidad</a></span></label>`;
async function revisarPrivacidad() {
  if (!cuenta?.refresh || ls.get('fr_privacidad', '') === PRIVACIDAD || state.capa) return;
  try {
    const u = await pedirAuth('user', {method: 'GET', token: await token()});
    if (u.user_metadata?.privacidad === PRIVACIDAD) { ls.set('fr_privacidad', PRIVACIDAD); return; }
    if (!state.capa) { state.capa = {tipo: 'privacidad'}; pintarCapa(); }
  } catch {}
}
async function aceptarPrivacidad(callado) {
  ls.set('fr_privacidad', PRIVACIDAD);
  if (!callado) { state.capa = null; pintarCapa(); }
  try { await pedirAuth('user', {method: 'PUT', token: await token(), body: {data: {privacidad: PRIVACIDAD}}}); } catch {}
}

/* ---------- recuperar contraseña por correo ---------- */
async function pedirClave(f) {
  const a = state.amigos, email = f.email.value.trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) { toast('Revisa el email', 'Escríbelo arriba'); return; }
  try { await pedirAuth(`recover?redirect_to=${encodeURIComponent(location.origin + location.pathname)}`, {body: {email}}); toast('Mira tu correo', 'Te llega un enlace para cambiarla'); }
  catch { toast('No se ha enviado', 'Inténtalo dentro de un rato'); }
}

/* tocar a alguien que está entrenando: qué sesión hace y por dónde va */
function capaEntrena(c) {
  const x = (state.amigos.ahora || []).find(y => y.usuario === c.u); if (!x) return '';
  const n = nombreDe(x.usuario), min = Math.max(1, Math.round((Date.now() - Date.parse(x.inicio)) / 6e4)), ejs = Array.isArray(x.detalle?.ejs) ? x.detalle.ejs : [];
  return `<div class="hoja campos ent-h"><div class="ent-q">${avatar(n, x.usuario)}<div><b>${esc(n)}</b><small><i></i>Entrenando · hace ${min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`}</small></div></div>
    <div class="ent-t"><span class="label">Le toca</span><b>${esc(x.titulo || 'Entreno')}</b></div>
    ${ejs.length ? `<div class="ent-l">${ejs.map((e, i) => `<div class="${i === ejs.length - 1 ? 'ya' : ''}"><span>${esc(e.n)}</span><small class="num">${e.s ? `${e.s} ${e.s === 1 ? 'serie' : 'series'}${e.u ? ` · ${esc(e.u)}` : ''}` : 'empezando'}</small></div>`).join('')}</div>` : '<p class="note" style="margin:0">Aún no ha apuntado ningún ejercicio.</p>'}
    <button class="ghost" data-accion="quedada-perfil" data-u="${esc(x.usuario)}">Ver perfil</button><button class="op fin" style="text-align:center" data-accion="cerrar-capa">Cerrar</button></div>`;
}
