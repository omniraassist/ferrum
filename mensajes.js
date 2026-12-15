/* ---------- mensajes privados, como en Instagram ----------
   Bandeja con «Principal» y «Solicitudes», chat uno a uno con reacciones (doble toque o mantener pulsado),
   responder a un mensaje concreto, anular el envío, enviar un entreno del feed y respuestas a historias.
   Se puede escribir a cualquiera salvo que haya un bloqueo; lo de gente que no sigues entra como solicitud. */
const MS = {band: null, falta: false, chats: {}, sinLeer: 0, cargando: false, carpeta: 'principal', busca: '', resp: null, basico: false};
const ICON_MSJ = svg('<path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5z"/>', 22, 1.9);
const REAC = ['❤️', '😂', '😮', '😢', '🔥', '👏'];
const yoMsj = () => cuenta?.uid;
const COLS_MSJ = 'id,de,para,texto,historia,creado,leido,reaccion,responde,publicacion,historias(ruta,expira),publicaciones(id,titulo,usuario,datos,medios(ruta,tipo))';
const COLS_MSJ_V1 = 'id,de,para,texto,historia,creado,leido';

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

const resumenMsj = x => x.publicacion && !x.texto ? (x.mio ? 'Has enviado un entreno' : 'Te ha enviado un entreno') : `${x.mio ? 'Tú: ' : ''}${String(x.texto).slice(0, 80)}`;
const filaMsj = x => {
  const n = x.nombre || nombreDe(x.otro), nuevo = x.sin_leer > 0;
  return `<button class="msj-f${nuevo ? ' nuevo' : ''}" data-accion="msj-abrir" data-u="${esc(x.otro)}" data-largo="msj-fila">${avatar(n, x.otro)}<span class="msj-t"><b>${esc(n)}</b><small>${esc(resumenMsj(x))}</small></span><span class="msj-h"><small>${esc(hace(x.creado).replace(/^hace /, ''))}</small>${nuevo ? `<i class="num">${x.sin_leer}</i>` : ''}</span></button>`;
};
const filaPersona = g => `<button class="msj-f" data-accion="msj-abrir" data-u="${esc(g.id)}">${avatar(g.nombre, g.id)}<span class="msj-t"><b>${esc(g.nombre)}</b><small>${g.arroba ? '@' + esc(g.arroba) : 'Toca para escribir'}</small></span></button>`;
function vistaBandeja() {
  if (!MS.band) cargarBandeja();
  let h = barraVolver('msj-volver', 'Mensajes');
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
  let h = sol.length ? `<div class="msj-car" role="group"><button data-accion="msj-carpeta" data-c="principal" aria-pressed="${carpeta === 'principal'}">Principal</button><button data-accion="msj-carpeta" data-c="sol" aria-pressed="${carpeta === 'sol'}">Solicitudes <span class="num">${sol.length}</span></button></div>` : '';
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
  if (!MS.basico) try { return await pedir(`mensajes?select=${COLS_MSJ}&${filtro}`); } catch (e) { if (!/PGRST|42703|column|relationship/.test(`${e.code} ${e.message}`)) throw e; MS.basico = true; }
  return pedir(`mensajes?select=${COLS_MSJ_V1}&${filtro}`);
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
    <form class="chat-f" data-form="msj">${citaEscribiendo()}<div class="chat-fi"><input id="in-msj" name="t" maxlength="1000" placeholder="Mensaje…" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" aria-label="Escribe un mensaje"><button type="submit" aria-label="Enviar">${ICON_MSJ}</button></div></form>`;
}
async function mandar(uid, cuerpo, mostrar = true) {
  const m = {id: 'p' + Date.now(), de: yoMsj(), para: uid, texto: cuerpo.texto || '', responde: cuerpo.responde || null, creado: new Date().toISOString(), pendiente: true};
  if (mostrar) { (MS.chats[uid] ||= []).push(m); pintarChat(true); }
  try {
    const [r] = await pedir(`mensajes?select=${MS.basico ? COLS_MSJ_V1 : COLS_MSJ}`, {method: 'POST', body: {para: uid, ...cuerpo}, prefer: 'return=representation'});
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
    case 'msj-abrir': state.capa = null; pintarCapa(); abrirChat(b.dataset.u); break;
    case 'msj-volver-chat': a.chat = null; MS.resp = null; render(true); scrollTo(0, 0); cargarBandeja(); break;
    case 'msj-volver': a.msj = false; a.chat = null; MS.busca = ''; render(true); break;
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
    default: return false;
  }
  return true;
}
