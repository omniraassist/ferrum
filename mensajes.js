/* ---------- mensajes privados, como en Instagram ----------
   Bandeja con «Principal» y «Solicitudes», chat uno a uno con reacciones (doble toque o mantener pulsado),
   responder a un mensaje concreto, anular el envío, enviar un entreno del feed y respuestas a historias.
   Se puede escribir a cualquiera salvo que haya un bloqueo; lo de gente que no sigues entra como solicitud. */
const MS = {band: null, falta: false, chats: {}, sinLeer: 0, cargando: false, carpeta: 'principal', busca: '', resp: null, basico: false};
const ICON_MSJ = ph('paper-plane-tilt', 22);
const REAC = ['❤️', '😂', '😮', '😢', '🔥', '👏'];
const yoMsj = () => cuenta?.uid;
const COLS_MSJ_V2 = 'id,de,para,texto,historia,creado,leido,reaccion,responde,publicacion,historias(ruta,expira),publicaciones(id,titulo,usuario,datos,medios(ruta,tipo))';
const COLS_MSJ_V1 = 'id,de,para,texto,historia,creado,leido';
const COLS_MSJ = COLS_MSJ_V2 + ',reto,retos(id,titulo,tipo,ejercicio,inicio,fin,creador,reto_gente(usuario,estado))';
const ICON_RETO = ph('sword', 22);
const colsMsj = () => [COLS_MSJ, COLS_MSJ_V2, COLS_MSJ_V1][MS.nivel || 0];

/* chats borrados (solo para ti): se esconden hasta que llegue algo nuevo */
const borrados = () => ls.get('fr_msj_borrados', {});
const aceptadas = () => ls.get('fr_msj_ok', []);
const vivo = x => !(borrados()[x.otro] >= Date.parse(x.creado));
/* solicitud: no sigues a esa persona, nunca le has contestado y no la has aceptado */
const esSolicitud = x => x.contestado === false && !sigoA().includes(x.otro) && !aceptadas().includes(x.otro);

async function cargarBandeja(pintar = true) {
  if (!yoMsj() || MS.cargando || MS.falta) return;
  MS.cargando = true;
  try {
    MS.band = (await pedir('rpc/bandeja', {method: 'POST', body: {}})).filter(vivo).sort((x, y) => y.creado.localeCompare(x.creado));
    const n = MS.band.filter(x => !esSolicitud(x)).reduce((a, x) => a + (x.sin_leer || 0), 0), cambia = n !== MS.sinLeer;
    MS.sinLeer = n;
    if (pintar && (cambia || (state.amigos.msj && !state.amigos.chat))) render();
  } catch (e) { if (/PGRST202|404|bandeja/.test(`${e.code} ${e.status} ${e.message}`)) { MS.falta = true; MS.band = []; if (state.amigos.msj) render(); } }
  finally { MS.cargando = false; }
}
/* la bandeja se mira al abrir la app, al volver a ella y cada 45 s */
setTimeout(() => cargarBandeja(), 2500);
setInterval(() => { if (document.visibilityState === 'visible') cargarBandeja(); }, 45000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { cargarBandeja(); if (state.amigos.chat) cargarChat(state.amigos.chat); } });

const resumenMsj = x => x.reto && !x.texto ? (x.mio ? 'Has enviado un reto' : 'Te ha retado') : x.publicacion && !x.texto ? (x.mio ? 'Has enviado un entreno' : 'Te ha enviado un entreno') : `${x.mio ? 'Tú: ' : ''}${String(x.texto).slice(0, 80)}`;
const filaMsj = x => {
  const n = x.nombre || nombreDe(x.otro), nuevo = x.sin_leer > 0, ent = state.amigos.ahora?.some(y => y.usuario === x.otro), reto = retosCon(x.otro).length;
  return `<button class="msj-f${nuevo ? ' nuevo' : ''}" data-accion="msj-abrir" data-u="${esc(x.otro)}" data-largo="msj-fila"><span class="msj-av${ent ? ' vivo' : ''}">${avatar(n, x.otro)}</span><span class="msj-t"><b>${esc(n)}${reto ? `<i class="msj-rt" title="Reto en marcha">${ICON_RETO}</i>` : ''}</b><small>${esc(resumenMsj(x))}</small></span><span class="msj-h"><small>${esc(hace(x.creado).replace(/^hace /, ''))}</small>${nuevo ? `<i class="num">${x.sin_leer}</i>` : ''}</span></button>`;
};
/* retos en marcha (o pendientes de aceptar) con una persona */
const retosCon = uid => (state.amigos.retos || []).filter(x => x.fin >= hoy && x.reto_gente?.some(g => g.usuario === uid) && x.reto_gente?.some(g => g.usuario === yoMsj()));
const ICON_LAPIZ = ph('pencil-simple', 20);
function tiraEnGym() {
  const l = (state.amigos.ahora || []).filter(x => x.usuario !== yoMsj() && !oculto(x.usuario)).slice(0, 12);
  if (!l.length) return '';
  return `<div class="sec-h" style="margin-top:4px"><h2>En el gym ahora</h2><span class="r">${l.length}</span></div><div class="msj-vivos">${l.map(x => { const n = nombreDe(x.usuario); return `<button data-accion="msj-abrir" data-u="${esc(x.usuario)}"><span class="msj-av vivo">${avatar(n, x.usuario)}</span><small>${esc(n.split(' ')[0])}</small><em>${esc(x.titulo || 'Entrenando')}</em></button>`; }).join('')}</div>`;
}
function tiraRetos() {
  const yo = yoMsj(), l = (state.amigos.retos || []).filter(x => x.fin >= hoy && x.reto_gente?.some(g => g.usuario === yo)).slice(0, 10);
  let h = `<div class="sec-h"><h2>Tus retos</h2><button class="r mini-l" data-accion="msj-nuevo">Retar a alguien</button></div>`;
  if (!l.length) return h + `<button class="mr-vacio" data-accion="msj-nuevo">${ICON_RETO}<span><b>Reta a alguien del gimnasio</b><small>Un ejercicio, entrenos o kilos. Se lo mandas por el chat y la app lleva el marcador.</small></span></button>`;
  return h + `<div class="mr-l">${l.map(x => {
    const riv = rivalDe(x), dos = (x.reto_gente || []).length <= 2, inv = x.reto_gente.find(g => g.usuario === yo)?.estado === 'invitado', espera = x.reto_gente.some(g => g.usuario !== yo && g.estado === 'invitado');
    const mk = !inv && !espera ? marcadorReto(x) : null, v = u => +(mk?.find(m => m.usuario === u)?.valor || 0);
    return `<button class="mr-c${inv ? ' inv' : ''}" ${dos && riv ? `data-accion="msj-abrir" data-u="${esc(riv)}"` : `data-accion="msj-ver-reto" data-id="${esc(x.id)}"`}><span class="mr-t">${inv ? 'Te reta' : espera ? 'Pendiente' : quedanReto(x)}</span><span class="mr-p">${avatar(nombreDe(yo), yo)}<i>vs</i>${riv ? avatar(nombreDe(riv), riv) : ''}</span><b>${esc(x.titulo)}</b>${mk ? `<span class="mr-mk num"><b class="${v(yo) >= v(riv) ? 'gana' : ''}">${valorReto(x, v(yo))}</b><b class="${v(riv) > v(yo) ? 'gana' : ''}">${valorReto(x, v(riv))}</b></span>` : `<small>${inv ? 'Toca para contestar' : `Esperando a ${esc(nombreDe(riv).split(' ')[0])}`}</small>`}</button>`;
  }).join('')}</div>`;
}
const filaPersona = g => `<button class="msj-f" data-accion="msj-abrir" data-u="${esc(g.id)}">${avatar(g.nombre, g.id)}<span class="msj-t"><b>${esc(g.nombre)}</b><small>${g.arroba ? '@' + esc(g.arroba) : 'Toca para escribir'}</small></span></button>`;
function vistaBandeja() {
  if (!MS.band) cargarBandeja();
  if (!state.amigos.retos && !MS.retosPedido && typeof cargarRetos === 'function') { MS.retosPedido = true; cargarRetos().then(() => { if (state.amigos.msj && !state.amigos.chat) render(); }); }
  let h = barraVolver('msj-volver', 'Mensajes', `<button class="ib" data-accion="msj-nuevo" aria-label="Nuevo mensaje">${ICON_LAPIZ}</button>`);
  if (MS.falta) return h + '<div class="empty"><b>Aún no está activado</b>Falta un paso en Supabase.</div>';
  if (!MS.band) return h + esqFilas(5);
  h += `<form class="search" data-form="nada" style="margin:4px 0 10px">${ICON_SEARCH}<input id="in-msj-busca" placeholder="Buscar" autocomplete="off" value="${esc(MS.busca)}" aria-label="Buscar a quién escribir"></form><div id="msj-res">${listaBandeja()}</div>`;
  return h;
}
function listaBandeja() {
  const q = norm(MS.busca || ''), sigo = new Set(sigoA()), ya = new Set(MS.band.map(x => x.otro));
  /* buscando: tus conversaciones que coinciden y, debajo, todo el mundo */
  if (q) {
    const conv = MS.band.filter(x => norm(x.nombre || nombreDe(x.otro)).includes(q));
    const gente = (state.amigos.gente || []).filter(g => puedoEscribir(g.id) && !ya.has(g.id) && norm(`${g.nombre} ${g.arroba || ''}`).includes(q)).sort((x, y) => sigo.has(y.id) - sigo.has(x.id) || x.nombre.localeCompare(y.nombre)).slice(0, 30);
    if (!conv.length && !gente.length) return '<div class="empty"><b>No lo encuentro</b>Prueba con otro nombre.</div>';
    return (conv.length ? `<div class="msj-l">${conv.map(filaMsj).join('')}</div>` : '') + (gente.length ? `<div class="sec-h"><h2>Más gente</h2></div><div class="msj-l">${gente.map(filaPersona).join('')}</div>` : '');
  }
  const sol = MS.band.filter(esSolicitud), prin = MS.band.filter(x => !esSolicitud(x)), carpeta = sol.length ? MS.carpeta : 'principal';
  let h = carpeta === 'principal' ? tiraEnGym() + tiraRetos() : '';
  h += sol.length ? `<div class="msj-car" role="group"><button data-accion="msj-carpeta" data-c="principal" aria-pressed="${carpeta === 'principal'}">Principal</button><button data-accion="msj-carpeta" data-c="sol" aria-pressed="${carpeta === 'sol'}">Solicitudes <span class="num">${sol.length}</span></button></div>` : '';
  if (carpeta === 'sol') return h + '<p class="msj-nota">Mensajes de gente que no sigues. No saben si los has visto hasta que contestes.</p>' + `<div class="msj-l">${sol.map(filaMsj).join('')}</div>`;
  h += prin.length ? `<div class="msj-l">${prin.map(filaMsj).join('')}</div>` : '<div class="msj-vacio"><b>Tus mensajes</b><span>Escribe a quien quieras del gimnasio, o envía un entreno desde el feed con el avión de papel.</span></div>';
  const sug = (state.amigos.gente || []).filter(g => sigo.has(g.id) && !ya.has(g.id) && puedoEscribir(g.id)).slice(0, 8);
  if (sug.length) h += `<div class="sec-h"><h2>Escribe a</h2></div><div class="msj-l">${sug.map(filaPersona).join('')}</div>`;
  return h;
}
/* a cualquiera, salvo a uno mismo o si hay un bloqueo (la base de datos lo vuelve a comprobar al enviar) */
const puedoEscribir = uid => !!uid && uid !== yoMsj() && !oculto(uid);

async function pedirChat(uid) {
  const yo = yoMsj(), filtro = `or=(and(de.eq.${yo},para.eq.${uid}),and(de.eq.${uid},para.eq.${yo}))&order=creado.desc&limit=200`;
  /* si a la base de datos aún le falta algún paso, se piden menos columnas */
  for (;;) {
    try { return await pedir(`mensajes?select=${colsMsj()}&${filtro}`); }
    catch (e) { if (!/PGRST|42703|column|relationship/.test(`${e.code} ${e.message}`) || (MS.nivel || 0) >= 2) throw e; MS.nivel = (MS.nivel || 0) + 1; }
  }
}
async function cargarChat(uid) {
  const yo = yoMsj(); if (!yo || MS.falta) return;
  try {
    const desde = borrados()[uid] || 0;
    const l = (await pedirChat(uid)).reverse().filter(m => Date.parse(m.creado) > desde);
    const antes = MS.chats[uid], firma = l.map(m => `${m.id}${m.reaccion || ''}${m.leido ? 1 : 0}`).join(), cambia = !antes || MS.firma !== firma;
    MS.firma = firma;
    MS.chats[uid] = [...l, ...(antes || []).filter(m => m.pendiente && !l.some(x => x.texto === m.texto && x.de === yo))];
    /* una solicitud no se marca como leída hasta que contestas: así no saben que la has visto */
    const bb = MS.band?.find(x => x.otro === uid);
    if (l.some(m => m.de === uid && !m.leido) && !(bb && esSolicitud(bb))) {
      pedir(`mensajes?de=eq.${uid}&para=eq.${yo}&leido=is.null`, {method: 'PATCH', prefer: 'return=minimal', body: {leido: new Date().toISOString()}}).then(() => cargarBandeja(false)).catch(() => {});
      if (bb) { MS.sinLeer = Math.max(0, MS.sinLeer - bb.sin_leer); bb.sin_leer = 0; }
    }
    if (cambia && state.amigos.chat === uid) pintarChat(!antes);
  } catch (e) { if (!MS.chats[uid]) { MS.chats[uid] = []; if (state.amigos.chat === uid) pintarChat(true); } }
}
/* la lista se repinta sola, sin tocar la caja de texto (aunque estés escribiendo) */
function pintarChat(abajo) {
  const l = $('#chat-l'); if (!l) { render(); return; }
  const alFinal = innerHeight + scrollY >= document.body.scrollHeight - 140;
  l.innerHTML = burbujas(state.amigos.chat);
  const s = $('#chat-sol'); if (s) s.outerHTML = avisoSolicitud(state.amigos.chat);
  if (abajo || alFinal) requestAnimationFrame(() => scrollTo(0, document.body.scrollHeight));
}
const hora = f => new Date(f).toLocaleTimeString('es-ES', {hour: '2-digit', minute: '2-digit'});
function tarjetaEntreno(p, mio) {
  if (!p) return '<div class="msj-post ido"><b>Entreno no disponible</b><small>Lo han borrado o es privado.</small></div>';
  const m = (p.medios || []).find(x => x.tipo !== 'video' && urlMedio(x.ruta)), d = p.datos || {};
  return `<button class="msj-post${mio ? ' mio' : ''}" data-accion="ver-post" data-id="${esc(p.id)}">${m ? `<img src="${urlMedio(m.ruta)}" alt="" loading="lazy">` : ''}<span><small>${esc(nombreDe(p.usuario))}</small><b>${esc(p.titulo || 'Entreno')}</b><em class="num">${[+d.vol ? `${fmt(Math.round(+d.vol))} kg` : '', +d.mins ? minutos(+d.mins) : ''].filter(Boolean).join(' · ')}</em></span></button>`;
}
/* ---------- retos por el chat ---------- */
const rivalDe = x => x.reto_gente?.find(g => g.usuario !== yoMsj())?.usuario || (x.creador !== yoMsj() ? x.creador : null);
function marcadorReto(x) {
  const mk = state.amigos.marcadores?.[x.id];
  if (!mk && !MS.mk?.has(x.id) && typeof cargarMarcador === 'function') { (MS.mk ||= new Set()).add(x.id); cargarMarcador(x).then(() => { if (state.amigos.chat) pintarChat(false); else if (state.amigos.msj) render(); }); }
  return mk;
}
function tarjetaRetoChat(x, mio) {
  if (!x) return '<div class="reto-chat ido"><b>Reto borrado</b></div>';
  const yo = x.reto_gente?.find(g => g.usuario === yoMsj()), riv = rivalDe(x), suyo = x.reto_gente?.find(g => g.usuario === riv), fin = x.fin < hoy;
  const n = nombreDe(riv).split(' ')[0], dias = Math.round((parseISO(x.fin) - parseISO(x.inicio)) / 864e5) + 1;
  let pie = '';
  if (yo?.estado === 'invitado' && !fin) pie = `<div class="rc-bs"><button class="mini" data-accion="msj-reto-no" data-id="${esc(x.id)}">Ahora no</button><button class="mini brasa" data-accion="msj-reto-si" data-id="${esc(x.id)}">Aceptar reto</button></div>`;
  else if (!suyo) pie = `<p class="rc-e">${esc(n)} ha dicho que ahora no</p>`;
  else if (suyo.estado === 'invitado' && !fin) pie = `<p class="rc-e">Esperando a que ${esc(n)} acepte…</p>`;
  else if (yo?.estado === 'dentro' && suyo.estado === 'dentro') {
    const mk = marcadorReto(x) || [], v = u => +(mk.find(m => m.usuario === u)?.valor || 0), a = v(yoMsj()), b = v(riv), tot = Math.max(1, a + b);
    pie = `<div class="rc-mk"><span><b class="num">${valorReto(x, a)}</b><small>Tú</small></span><span class="rc-vs">${fin ? (a === b ? 'Empate' : a > b ? '¡Has ganado!' : `Gana ${esc(n)}`) : 'vs'}</span><span><b class="num">${valorReto(x, b)}</b><small>${esc(n)}</small></span></div><div class="rc-barra"><i style="width:${(a / tot * 100).toFixed(1)}%"></i></div>
      <button class="rc-ver" data-accion="msj-ver-reto" data-id="${esc(x.id)}">${fin ? 'Ver resultado' : quedanReto(x)} ›</button>`;
  }
  return `<div class="reto-chat${fin ? ' fin' : ''}"><span class="rc-h">${ICON_RETO}<span>${mio ? `Has retado a ${esc(n)}` : `${esc(nombreDe(x.creador).split(' ')[0])} te reta`}</span></span><b>${esc(x.titulo)}</b><small>${esc(descReto(x))} · ${dias === 1 ? '1 día' : `${dias} días`}</small>${pie}</div>`;
}
const PLAZOS = [[3, '3 días'], [7, '1 semana'], [14, '2 semanas']];
function opcionesReto(c) {
  /* lo que se puede retar: los ejercicios del entreno desde el que retas o, si no, los que más haces tú */
  const p = c.post && postsDe(c.post)[0], dePost = (p?.datos?.ejercicios || []).map(e => String(e.nombre)).filter(Boolean);
  const mios = [...catalogo().values()].sort((a, b) => b.hist.length - a.hist.length).map(x => x.nombre);
  const ejs = [...new Set([...dePost, ...mios])].slice(0, 6);
  return [...ejs.map(e => ({k: 'kg_ej:' + e, tipo: 'kg_ej', ej: e, t: `${e}: quién mueve más`, s: `Kilos en ${e.toLowerCase()}`})),
    {k: 'entrenos', tipo: 'entrenos', t: 'Quién entrena más', s: 'Número de entrenos'}, {k: 'kg', tipo: 'kg', t: 'Más kilos en total', s: 'Todo lo que levantéis'}, {k: 'series', tipo: 'series', t: 'Más series', s: 'Series apuntadas'}];
}
function capaRetar(c) {
  const ops = opcionesReto(c), sel = ops.find(o => o.k === c.k) || ops[0], n = nombreDe(c.u).split(' ')[0];
  return `<div class="hoja retar"><div class="capa-txt"><span class="rt-ic">${ICON_RETO}</span><b>Retar a ${esc(n)}</b><span>Le llega por el chat. Si acepta, el marcador lo lleva la app con lo que apuntéis.</span></div>
    <span class="label">¿A qué?</span><div class="rt-ops">${ops.map(o => `<button data-accion="msj-reto-op" data-k="${esc(o.k)}" aria-pressed="${o === sel}"><b>${esc(o.ej || o.t)}</b><small>${esc(o.ej ? 'Quién mueve más kilos' : o.s)}</small></button>`).join('')}</div>
    <span class="label">¿Cuánto dura?</span><div class="seg" style="--n:3;margin:0 0 14px">${PLAZOS.map(([d, t]) => `<button type="button" data-accion="msj-reto-dias" data-d="${d}" aria-pressed="${(c.dias || 7) === d}">${t}</button>`).join('')}</div>
    <button class="apuntar" data-accion="msj-reto-enviar" ${c.enviando ? 'disabled' : ''}>${c.enviando ? 'Enviando…' : `${ICON_RETO}Enviar reto`}</button></div>`;
}
async function enviarReto() {
  const c = state.capa, ops = opcionesReto(c), o = ops.find(x => x.k === c.k) || ops[0], dias = c.dias || 7, u = c.u;
  c.enviando = true; pintarCapa();
  try {
    const [x] = await pedir('retos?select=id', {method: 'POST', prefer: 'return=representation', body: {creador: cuenta.uid, titulo: o.t.slice(0, 60), tipo: o.tipo, ejercicio: o.ej || null, inicio: hoy, fin: sumarDias(hoy, dias - 1)}});
    await pedir('reto_gente', {method: 'POST', prefer: 'return=minimal', body: [{reto: x.id, usuario: cuenta.uid, estado: 'dentro'}, {reto: x.id, usuario: u, estado: 'invitado'}]});
    await pedir('mensajes', {method: 'POST', prefer: 'return=minimal', body: {para: u, texto: '', reto: x.id}}).catch(() => {});
    state.capa = null; pintarCapa(); if (typeof cargarRetos === 'function') cargarRetos();
    delete MS.chats[u]; abrirChat(u); toast('Reto enviado', `A ${nombreDe(u)}`);
  } catch (e) { c.enviando = false; pintarCapa(); toast('No se ha enviado', /PGRST|42703|reto/.test(`${e.code} ${e.message}`) ? 'Falta un paso en Supabase' : 'Revisa tu conexión'); }
}
async function contestarRetoChat(id, si) {
  const uid = state.amigos.chat;
  try {
    if (si) await pedir(`reto_gente?reto=eq.${id}&usuario=eq.${cuenta.uid}`, {method: 'PATCH', prefer: 'return=minimal', body: {estado: 'dentro'}});
    else await pedir(`reto_gente?reto=eq.${id}&usuario=eq.${cuenta.uid}`, {method: 'DELETE'});
    if (uid) await mandar(uid, {texto: si ? '¡Acepto el reto! 💪' : 'Esta vez paso, otra vez será'}, false);
    if (typeof cargarRetos === 'function') cargarRetos();
    if (uid) { delete MS.firma; await cargarChat(uid); pintarChat(true); }
    toast(si ? 'Reto aceptado' : 'Reto rechazado', si ? 'A darlo todo' : '');
  } catch { toast('Sin conexión', 'Inténtalo otra vez'); }
}
function burbujas(uid) {
  const l = MS.chats[uid], yo = yoMsj();
  if (!l) return '<div class="chat-carga"><div class="giro"></div></div>';
  if (!l.length) { const g = state.amigos.gente?.find(x => x.id === uid); return `<div class="msj-vacio chat-v">${avatar(nombreDe(uid), uid)}<b>${esc(nombreDe(uid))}</b>${g?.arroba ? `<small>@${esc(g.arroba)}</small>` : ''}<button class="mini" data-accion="perfil" data-u="${esc(uid)}">Ver perfil</button></div>`; }
  const porId = new Map(l.map(m => [m.id, m])), ultMio = l.findLast(m => m.de === yo && !m.pendiente);
  let h = '', dia = '';
  l.forEach((m, i) => {
    const d = m.creado.slice(0, 10), mio = m.de === yo, sig = l[i + 1], ultimo = !sig || sig.de !== m.de || Date.parse(sig.creado) - Date.parse(m.creado) > 3e5;
    if (d !== dia) { dia = d; h += `<p class="chat-dia">${d === hoy ? 'Hoy' : d === sumarDias(hoy, -1) ? 'Ayer' : fechaCorta(d)}</p>`; }
    let extra = '';
    if (m.historia) { const u = m.historias && Date.parse(m.historias.expira) > Date.now() || m.historias && !mio ? urlMedio(m.historias.ruta) : ''; extra += `<span class="chat-hist">${mio ? 'Has respondido a su historia' : 'Ha respondido a tu historia'}</span>${u ? `<img class="chat-hist-img" src="${u}" alt="" loading="lazy">` : ''}`; }
    if (m.responde) { const r = porId.get(m.responde); extra += `<span class="chat-cita"><small>${r ? (r.de === yo ? 'Tú' : esc(nombreDe(r.de).split(' ')[0])) : ''}</small>${r ? esc(r.texto ? r.texto.slice(0, 90) : 'Entreno') : 'Mensaje anulado'}</span>`; }
    if (m.publicacion) extra += tarjetaEntreno(m.publicaciones, mio);
    if (m.reto) extra += tarjetaRetoChat(m.retos, mio);
    const solo = m.texto && /^\p{Extended_Pictographic}{1,3}$/u.test(m.texto.replace(/[\s️‍]/g, ''));
    h += `<div class="burb${mio ? ' mio' : ''}${solo ? ' emo' : ''}${ultimo ? ' fin' : ''}${m.pendiente ? ' pend' : ''}${m.reaccion ? ' con-r' : ''}" data-m="${esc(m.id)}">${extra}${m.texto ? `<p>${esc(m.texto)}</p>` : ''}${m.reaccion ? `<i class="reac">${esc(m.reaccion)}</i>` : ''}${ultimo ? `<small class="num">${hora(m.creado)}${m === ultMio && m.leido ? ' · Visto' : ''}</small>` : ''}</div>`;
  });
  return h;
}
const avisoSolicitud = uid => { const b = MS.band?.find(x => x.otro === uid); return b && esSolicitud(b) ? `<div id="chat-sol" class="chat-sol"><b>${esc(nombreDe(uid))} quiere enviarte un mensaje</b><span>Si aceptas, podrá ver cuándo lo has leído.</span><div><button class="mini" data-accion="perfil-menu" data-u="${esc(uid)}">Bloquear</button><button class="mini" data-accion="msj-borrar-chat" data-u="${esc(uid)}">Eliminar</button><button class="mini oscuro" data-accion="msj-aceptar" data-u="${esc(uid)}">Aceptar</button></div></div>` : '<div id="chat-sol"></div>'; };
function citaEscribiendo() {
  const m = MS.resp && MS.chats[state.amigos.chat]?.find(x => x.id === MS.resp);
  return m ? `<div class="chat-resp" id="chat-resp"><span><small>Respondiendo a ${m.de === yoMsj() ? 'ti' : esc(nombreDe(m.de).split(' ')[0])}</small>${esc((m.texto || 'Entreno').slice(0, 80))}</span><button type="button" data-accion="msj-resp-x" aria-label="Cancelar respuesta">${ICON_X}</button></div>` : '<div id="chat-resp"></div>';
}
function vistaChat(uid) {
  if (!MS.chats[uid]) cargarChat(uid);
  const n = nombreDe(uid), g = state.amigos.gente?.find(x => x.id === uid), ent = state.amigos.ahora?.some(x => x.usuario === uid);
  return `<header class="bv chat-h"><button class="bv-b" data-accion="msj-volver-chat" aria-label="Volver">${ICON_ATRAS}</button><button class="chat-q" data-accion="perfil" data-u="${esc(uid)}">${avatar(n, uid)}<span><b>${esc(n)}</b><small class="${ent ? 'vivo' : ''}">${ent ? 'Entrenando ahora' : g?.arroba ? '@' + esc(g.arroba) : 'Ver perfil'}</small></span></button><button class="ib" data-accion="msj-chat-menu" data-u="${esc(uid)}" aria-label="Opciones del chat">${ICON_DOTS}</button></header>
    <div class="chat">${avisoSolicitud(uid)}<div id="chat-l" class="chat-l">${burbujas(uid)}</div></div>
    <form class="chat-f" data-form="msj">${!ls.get('fr_push', 0) && instalada() && pushDisponible() && (typeof Notification === 'undefined' || Notification.permission === 'default') ? `<div class="chat-push"><span>Activa los avisos para enterarte cuando te contesten</span><button type="button" class="mini oscuro" data-accion="activar-push">Activar</button></div>` : ''}${citaEscribiendo()}<div class="chat-fi"><button type="button" class="chat-reto" data-accion="msj-retar" data-u="${esc(uid)}" aria-label="Retar a ${esc(n)}">${ICON_RETO}</button><input id="in-msj" name="t" maxlength="1000" placeholder="Mensaje…" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" aria-label="Escribe un mensaje"><button type="submit" aria-label="Enviar">${ICON_MSJ}</button></div></form>`;
}
async function mandar(uid, cuerpo, mostrar = true) {
  const m = {id: 'p' + Date.now(), de: yoMsj(), para: uid, texto: cuerpo.texto || '', responde: cuerpo.responde || null, creado: new Date().toISOString(), pendiente: true};
  if (mostrar) { (MS.chats[uid] ||= []).push(m); pintarChat(true); }
  try {
    const [r] = await pedir(`mensajes?select=${colsMsj()}`, {method: 'POST', body: {para: uid, ...cuerpo}, prefer: 'return=representation'});
    if (MS.chats[uid]) MS.chats[uid] = MS.chats[uid].map(x => x === m ? r : x);
    if (mostrar) pintarChat(false);
    if (!aceptadas().includes(uid)) ls.set('fr_msj_ok', [...aceptadas(), uid].slice(-500));
    cargarBandeja(false); return true;
  } catch (e) {
    if (MS.chats[uid]) MS.chats[uid] = MS.chats[uid].filter(x => x !== m);
    if (mostrar) pintarChat(false);
    toast('No se ha enviado', /row-level|42501|policy/.test(`${e.code} ${e.message}`) ? 'No puedes escribir a esta persona' : /PGRST|404|mensajes/.test(`${e.code} ${e.status}`) ? 'Falta un paso en Supabase' : 'Revisa tu conexión');
    return false;
  }
}
async function enviarMsj(f) {
  const uid = state.amigos.chat, t = f.t.value.trim(); if (!uid || !t) return;
  f.t.value = ''; const responde = MS.resp; MS.resp = null; $('#chat-resp').outerHTML = citaEscribiendo();
  if (!(await mandar(uid, {texto: t, ...(responde ? {responde} : {})}))) f.t.value = t;
}
/* reaccionar: doble toque da ❤️ (o la quita); mantener pulsado abre las demás */
async function reaccionar(id, e) {
  const uid = state.amigos.chat, m = MS.chats[uid]?.find(x => x.id === id); if (!m || m.de === yoMsj() || m.pendiente) return;
  const antes = m.reaccion; m.reaccion = antes === e ? null : e; pintarChat(false);
  if (m.reaccion && !quieto.matches) $(`.burb[data-m="${CSS.escape(id)}"] .reac`)?.animate([{transform: 'scale(.2)'}, {transform: 'scale(1.3)'}, {transform: 'scale(1)'}], {duration: 380, easing: 'cubic-bezier(.3,1.4,.4,1)'});
  try { await pedir(`mensajes?id=eq.${id}`, {method: 'PATCH', prefer: 'return=minimal', body: {reaccion: m.reaccion}}); }
  catch { m.reaccion = antes; pintarChat(false); toast('No se ha guardado', 'Revisa tu conexión'); }
}
async function anularMsj(id) {
  const uid = state.amigos.chat, l = MS.chats[uid]; if (!l) return;
  const m = l.find(x => x.id === id); MS.chats[uid] = l.filter(x => x !== m); pintarChat(false);
  try { await pedir(`mensajes?id=eq.${id}`, {method: 'DELETE', prefer: 'return=minimal'}); cargarBandeja(false); }
  catch { MS.chats[uid] = l; pintarChat(false); toast('No se ha anulado', 'Revisa tu conexión'); }
}
/* el chat abierto se pone al día cada 4 s */
setInterval(() => { const u = state.amigos?.chat; if (u && document.visibilityState === 'visible' && ['amigos', 'explorar', 'yo'].includes(state.vista)) cargarChat(u); }, 4000);

/* gestos en las burbujas: doble toque y mantener pulsado */
(() => {
  let t = 0, ult = {id: '', t: 0}, largo = false;
  addEventListener('pointerdown', e => {
    const b = e.target.closest?.('#chat-l .burb, .msj-f[data-largo]'); if (!b || e.target.closest('.msj-post')) return;
    largo = false; clearTimeout(t);
    t = setTimeout(() => {
      largo = true; navigator.vibrate?.(8);
      if (b.classList.contains('burb')) { state.capa = {tipo: 'msj-op', id: b.dataset.m}; pintarCapa(); }
      else { state.capa = {tipo: 'msj-fila', u: b.dataset.u}; pintarCapa(); }
    }, 450);
  }, true);
  const corta = () => clearTimeout(t);
  addEventListener('pointerup', corta, true); addEventListener('pointercancel', corta, true); addEventListener('scroll', corta, {passive: true});
  addEventListener('click', e => {
    if (largo) { largo = false; e.preventDefault(); e.stopPropagation(); return; }
    const b = e.target.closest?.('#chat-l .burb'); if (!b || b.classList.contains('mio') || e.target.closest('.msj-post')) return;
    const ahora = Date.now();
    if (ult.id === b.dataset.m && ahora - ult.t < 320) { ult = {id: '', t: 0}; reaccionar(b.dataset.m, '❤️'); }
    else ult = {id: b.dataset.m, t: ahora};
  }, true);
})();

/* hojas: opciones de un mensaje, de una conversación y enviar un entreno */
function capaMsj(c) {
  const uid = state.amigos.chat;
  if (c.tipo === 'msj-op') {
    const m = MS.chats[uid]?.find(x => x.id === c.id); if (!m) return '';
    const mio = m.de === yoMsj();
    return `<div class="hoja">${mio ? '' : `<div class="msj-reac">${REAC.map(e => `<button data-accion="msj-reac" data-id="${esc(m.id)}" data-e="${e}" aria-pressed="${m.reaccion === e}">${e}</button>`).join('')}</div>`}
      <button class="op" data-accion="msj-responder" data-id="${esc(m.id)}">Responder</button>${m.texto ? `<button class="op" data-accion="msj-copiar" data-id="${esc(m.id)}">Copiar</button>` : ''}${mio ? `<button class="op rojo" data-accion="msj-anular" data-id="${esc(m.id)}">Anular envío</button>` : ''}<button class="op fin" data-accion="cerrar-capa">Cancelar</button></div>`;
  }
  if (c.tipo === 'msj-fila' || c.tipo === 'msj-chat') return `<div class="hoja"><button class="op" data-accion="perfil" data-u="${esc(c.u)}">Ver perfil</button><button class="op rojo" data-accion="msj-borrar-chat" data-u="${esc(c.u)}">${c.seguro ? '¿Seguro? Toca otra vez' : 'Eliminar chat'}</button><button class="op rojo" data-accion="perfil-menu" data-u="${esc(c.u)}">Bloquear o denunciar</button><button class="op fin" data-accion="cerrar-capa">Cancelar</button></div>`;
  if (c.tipo === 'msj-retar') return capaRetar(c);
  if (c.tipo === 'msj-enviar') {
    const q = norm(c.q || ''), rec = (MS.band || []).map(x => x.otro), sigo = sigoA();
    const ids = [...new Set([...rec, ...sigo, ...(state.amigos.gente || []).map(g => g.id)])].filter(id => puedoEscribir(id) && (!q || norm(nombreDe(id)).includes(q))).slice(0, 40);
    return `<div class="hoja msj-env"><div class="capa-txt"><b>Enviar a</b></div><form class="search" data-form="nada">${ICON_SEARCH}<input id="in-msj-env" placeholder="Buscar" autocomplete="off" value="${esc(c.q || '')}" aria-label="Buscar a quién enviar"></form>
      <div class="msj-l" id="msj-env-l">${ids.map(id => `<div class="msj-f">${avatar(nombreDe(id), id)}<span class="msj-t"><b>${esc(nombreDe(id))}</b></span><button class="mini${c.hecho?.includes(id) ? ' hecho' : ' oscuro'}" data-accion="msj-env-a" data-u="${esc(id)}" ${c.hecho?.includes(id) ? 'disabled' : ''}>${c.hecho?.includes(id) ? 'Enviado' : 'Enviar'}</button></div>`).join('') || '<p class="note" style="text-align:center">No lo encuentro.</p>'}</div></div>`;
  }
  return '';
}
addEventListener('input', e => {
  if (e.target.id === 'in-msj-busca') { MS.busca = e.target.value; const d = $('#msj-res'); if (d) d.innerHTML = listaBandeja(); }
  if (e.target.id === 'in-msj-env' && state.capa?.tipo === 'msj-enviar') { state.capa.q = e.target.value; const t = document.createElement('div'); t.innerHTML = capaMsj(state.capa); $('#msj-env-l').innerHTML = t.querySelector('#msj-env-l').innerHTML; }
});

function abrirChat(uid) {
  const a = state.amigos; a.msj = true; a.chat = uid; a.perfil = null; a.verAvisos = false; MS.resp = null;
  render(true); requestAnimationFrame(() => scrollTo(0, document.body.scrollHeight));
}
function borrarChat(uid) {
  ls.set('fr_msj_borrados', {...borrados(), [uid]: Date.now()});
  MS.band = (MS.band || []).filter(x => x.otro !== uid); delete MS.chats[uid];
  state.capa = null; pintarCapa(); state.amigos.chat = null; render(true); toast('Chat eliminado', 'Solo para ti');
}
function accionMsj(acc, b) {
  const a = state.amigos, c = state.capa;
  switch (acc) {
    case 'msj-bandeja': state.capa = null; pintarCapa(); a.msj = true; a.chat = null; a.verAvisos = false; render(true); scrollTo(0, 0); cargarBandeja(); break;
    case 'msj-abrir': state.capa = null; pintarCapa(); abrirChat(b.dataset.u); if (MS.modoReto) { MS.modoReto = false; state.capa = {tipo: 'msj-retar', u: b.dataset.u, dias: 7}; pintarCapa(); } break;
    case 'msj-volver-chat': a.chat = null; MS.resp = null; render(true); scrollTo(0, 0); cargarBandeja(); break;
    case 'msj-volver': a.msj = false; a.chat = null; MS.busca = ''; MS.modoReto = false; render(true); break;
    case 'msj-nuevo': { MS.modoReto = !!b.closest('.sec-h, .mr-vacio'); const i = $('#in-msj-busca'); if (i) { i.placeholder = MS.modoReto ? '¿A quién quieres retar?' : 'Buscar'; i.focus(); scrollTo({top: 0, behavior: 'smooth'}); } break; }
    case 'msj-carpeta': MS.carpeta = b.dataset.c; $('#msj-res').innerHTML = listaBandeja(); break;
    case 'msj-aceptar': ls.set('fr_msj_ok', [...aceptadas(), b.dataset.u].slice(-500)); cargarChat(b.dataset.u); pintarChat(false); cargarBandeja(); $('#in-msj')?.focus(); break;
    case 'msj-chat-menu': state.capa = {tipo: 'msj-chat', u: b.dataset.u}; pintarCapa(); break;
    case 'msj-borrar-chat': if (c?.tipo?.startsWith('msj-') && !c.seguro) { c.seguro = true; pintarCapa(); break; } borrarChat(b.dataset.u); break;
    case 'msj-reac': state.capa = null; pintarCapa(); reaccionar(b.dataset.id, b.dataset.e); break;
    case 'msj-responder': state.capa = null; pintarCapa(); MS.resp = b.dataset.id; $('#chat-resp').outerHTML = citaEscribiendo(); $('#in-msj')?.focus(); break;
    case 'msj-resp-x': MS.resp = null; $('#chat-resp').outerHTML = citaEscribiendo(); break;
    case 'msj-copiar': { const m = MS.chats[a.chat]?.find(x => x.id === b.dataset.id); navigator.clipboard?.writeText(m?.texto || '').then(() => toast('Copiado', ''), () => {}); state.capa = null; pintarCapa(); break; }
    case 'msj-anular': state.capa = null; pintarCapa(); anularMsj(b.dataset.id); break;
    case 'msj-enviar': state.capa = {tipo: 'msj-enviar', post: b.dataset.id, hecho: []}; pintarCapa(); if (!MS.band) cargarBandeja(false); break;
    case 'msj-env-a': { const u = b.dataset.u, cc = state.capa; b.disabled = true; b.textContent = 'Enviando…';
      mandar(u, {texto: '', publicacion: cc.post}, false).then(ok => { if (state.capa === cc) { if (ok) cc.hecho.push(u); pintarCapa(); } }); break; }
    case 'msj-retar': state.capa = {tipo: 'msj-retar', u: b.dataset.u, post: b.dataset.id || null, dias: 7}; pintarCapa(); break;
    case 'msj-reto-op': state.capa.k = b.dataset.k; pintarCapa(); break;
    case 'msj-reto-dias': state.capa.dias = +b.dataset.d; pintarCapa(); break;
    case 'msj-reto-enviar': if (!state.capa?.enviando) enviarReto(); break;
    case 'msj-reto-si': contestarRetoChat(b.dataset.id, true); break;
    case 'msj-reto-no': contestarRetoChat(b.dataset.id, false); break;
    case 'msj-ver-reto': { const id = b.dataset.id; a.chat = null; a.msj = false; (typeof cargarRetos === 'function' ? cargarRetos() : Promise.resolve()).then(() => { a.reto = id; render(true); scrollTo(0, 0); }); break; }
    default: return false;
  }
  return true;
}

/* ---------- retos en la pantalla de Entreno: «Reto activo · Tú vs Gaba» antes de empezar ---------- */
const misRetosActivos = () => (state.amigos.retos || []).filter(x => x.fin >= hoy && x.inicio <= hoy && x.reto_gente?.some(g => g.usuario === yoMsj()));
const QUE_SUMA = x => x.tipo === 'kg_ej' ? `Hoy suma: ${String(x.ejercicio || '').toLowerCase()}` : x.tipo === 'entrenos' ? 'Cada entreno cuenta' : x.tipo === 'series' ? 'Cada serie cuenta' : 'Cada kilo cuenta';
function retosEntreno() {
  if (!state.amigos.retos && !MS.retosE && typeof cargarRetos === 'function' && cuenta?.uid) { MS.retosE = true; cargarRetos().then(() => { if (state.vista === 'entreno') render(); }).catch(() => {}); }
  const yo = yoMsj(), l = misRetosActivos(); if (!l.length) return '';
  return `<div class="re-cab"><b>Tus retos</b><span class="num">${l.length}</span></div><div class="re-l">${l.slice(0, 6).map(x => {
    const gente = x.reto_gente || [], riv = rivalDe(x), varios = gente.length > 2, mio = gente.find(g => g.usuario === yo), n = riv ? nombreDe(riv).split(' ')[0] : '';
    if (mio?.estado === 'invitado') return `<button class="re-c inv" data-accion="msj-abrir" data-u="${esc(x.creador)}"><span class="re-h">${ICON_RETO}<span>${esc(nombreDe(x.creador).split(' ')[0])} te reta</span><em>Contestar ›</em></span><b>${esc(x.titulo)}</b><small>${esc(descReto(x))} · ${quedanReto(x)}</small></button>`;
    const espera = gente.some(g => g.usuario !== yo && g.estado === 'invitado') && !gente.some(g => g.usuario !== yo && g.estado === 'dentro');
    const mk = espera ? null : marcadorReto(x), v = u => +(mk?.find(m => m.usuario === u)?.valor || 0), a = v(yo), b = varios ? Math.max(0, ...(mk || []).filter(m => m.usuario !== yo).map(m => +m.valor)) : v(riv), tot = Math.max(1, a + b);
    const lider = varios && mk?.length ? mk[0].usuario : null;
    return `<button class="re-c" data-accion="msj-ver-reto" data-id="${esc(x.id)}"><span class="re-h">${ICON_RETO}<span>${varios ? `Tú vs ${gente.length - 1}` : `Tú vs ${esc(n)}`}</span><em>${quedanReto(x)}</em></span><b>${esc(x.titulo)}</b>
      ${espera ? `<small>Esperando a que ${esc(n)} acepte</small>` : `<span class="re-mk num"><span class="${a >= b ? 'gana' : ''}">Tú <b>${valorReto(x, a)}</b></span><span class="${b > a ? 'gana' : ''}"><b>${valorReto(x, b)}</b> ${varios ? esc(nombreDe(lider || riv).split(' ')[0]) : esc(n)}</span></span><span class="re-barra"><i style="width:${(a / tot * 100).toFixed(1)}%"></i></span><small>${a > b ? 'Vas ganando. ' : a < b ? `${esc(varios ? nombreDe(lider || riv).split(' ')[0] : n)} va por delante. ` : 'Empate. '}${QUE_SUMA(x)}</small>`}</button>`;
  }).join('')}</div>`;
}
/* durante el entreno: el ejercicio que suma para un reto lo dice */
function etiquetaRetoEj(nombre) {
  const x = misRetosActivos().find(r => r.tipo === 'kg_ej' && r.ejercicio && r.reto_gente?.find(g => g.usuario === yoMsj())?.estado === 'dentro' && norm(nombre).includes(norm(r.ejercicio)));
  if (!x) return '';
  const riv = rivalDe(x);
  return `<span class="re-tag">${ICON_RETO}Cuenta para tu reto${riv && (x.reto_gente || []).length <= 2 ? ` con ${esc(nombreDe(riv).split(' ')[0])}` : ''}</span>`;
}

/* el número en el icono de la app (iPhone con la app instalada y avisos activados, Android, ordenador) */
function ponerInsignia() {
  try {
    const n = (MS.sinLeer || 0) + (typeof avisosNuevos === 'function' && state.amigos?.avisos ? avisosNuevos() : 0);
    if (!('setAppBadge' in navigator)) return;
    n ? navigator.setAppBadge(n).catch(() => {}) : navigator.clearAppBadge?.().catch(() => {});
  } catch {}
}
setInterval(ponerInsignia, 15000); document.addEventListener('visibilitychange', ponerInsignia);
