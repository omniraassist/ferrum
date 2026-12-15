/* ---------- mensajes privados ----------
   Bandeja (la última línea de cada conversación) y chat uno a uno.
   Se puede escribir a quien sigues o a quien te sigue; las respuestas a historias entran aquí. */
const MS = {band: null, falta: false, chats: {}, sinLeer: 0, cargando: false, enviando: false, reloj: 0};
const ICON_MSJ = svg('<path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5z"/>', 22, 1.9);
const yoMsj = () => cuenta?.uid;

async function cargarBandeja(pintar = true) {
  if (!yoMsj() || MS.cargando || MS.falta) return;
  MS.cargando = true;
  try {
    MS.band = (await pedir('rpc/bandeja', {method: 'POST', body: {}})).sort((x, y) => y.creado.localeCompare(x.creado));
    const n = MS.band.reduce((a, x) => a + (x.sin_leer || 0), 0), cambia = n !== MS.sinLeer;
    MS.sinLeer = n;
    if (pintar && (cambia || state.amigos.msj)) render();
  } catch (e) { if (/PGRST202|404|bandeja/.test(`${e.code} ${e.status} ${e.message}`)) { MS.falta = true; MS.band = []; if (state.amigos.msj) render(); } }
  finally { MS.cargando = false; }
}
/* la bandeja se mira al abrir la app, al volver a ella y cada 45 s */
setTimeout(() => cargarBandeja(), 2500);
setInterval(() => { if (document.visibilityState === 'visible') cargarBandeja(); }, 45000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { cargarBandeja(); if (state.amigos.chat) cargarChat(state.amigos.chat); } });

const filaMsj = x => {
  const n = x.nombre || nombreDe(x.otro), nuevo = x.sin_leer > 0;
  return `<button class="msj-f${nuevo ? ' nuevo' : ''}" data-accion="msj-abrir" data-u="${esc(x.otro)}">${avatar(n, x.otro)}<span class="msj-t"><b>${esc(n)}</b><small>${x.mio ? 'Tú: ' : ''}${esc(String(x.texto).slice(0, 80))}</small></span><span class="msj-h"><small>${esc(hace(x.creado).replace(/^hace /, ''))}</small>${nuevo ? `<i class="num">${x.sin_leer}</i>` : ''}</span></button>`;
};
function vistaBandeja() {
  if (!MS.band) cargarBandeja();
  let h = barraVolver('msj-volver', 'Mensajes');
  if (MS.falta) return h + '<div class="empty"><b>Aún no está activado</b>Falta un paso en Supabase.</div>';
  if (!MS.band) return h + esqFilas(5);
  const ya = new Set(MS.band.map(x => x.otro)), gente = (state.amigos.gente || []).filter(g => g.id !== yoMsj() && !ya.has(g.id) && puedoEscribir(g.id)).slice(0, 12);
  if (MS.band.length) h += `<div class="msj-l">${MS.band.map(filaMsj).join('')}</div>`;
  else h += '<div class="msj-vacio"><b>Tus mensajes</b><span>Escribe a la gente que sigues o que te sigue. Lo que contesten a tus historias también llega aquí.</span></div>';
  if (gente.length) h += `<div class="sec-h"><h2>Escribe a</h2></div><div class="msj-l">${gente.map(g => `<button class="msj-f" data-accion="msj-abrir" data-u="${esc(g.id)}">${avatar(g.nombre, g.id)}<span class="msj-t"><b>${esc(g.nombre)}</b><small>${g.arroba ? '@' + esc(g.arroba) : 'Toca para escribir'}</small></span></button>`).join('')}</div>`;
  return h;
}
/* os seguís en algún sentido (la base de datos lo vuelve a comprobar al enviar) */
const puedoEscribir = uid => (state.amigos.seg || []).some(x => x.aceptado !== false && ((x.seguidor === yoMsj() && x.seguido === uid) || (x.seguidor === uid && x.seguido === yoMsj())));

async function cargarChat(uid) {
  const yo = yoMsj(); if (!yo || MS.falta) return;
  try {
    const l = (await pedir(`mensajes?select=id,de,para,texto,historia,creado,leido&or=(and(de.eq.${yo},para.eq.${uid}),and(de.eq.${uid},para.eq.${yo}))&order=creado.desc&limit=200`)).reverse();
    const antes = MS.chats[uid], cambia = !antes || antes.length !== l.length || antes.at(-1)?.id !== l.at(-1)?.id;
    MS.chats[uid] = [...l, ...(antes || []).filter(m => m.pendiente && !l.some(x => x.texto === m.texto && x.de === yo))];
    if (l.some(m => m.de === uid && !m.leido)) {
      pedir(`mensajes?de=eq.${uid}&para=eq.${yo}&leido=is.null`, {method: 'PATCH', prefer: 'return=minimal', body: {leido: new Date().toISOString()}}).then(() => cargarBandeja(false)).catch(() => {});
      const b = MS.band?.find(x => x.otro === uid); if (b) { MS.sinLeer -= b.sin_leer; b.sin_leer = 0; }
    }
    if (cambia && state.amigos.chat === uid) pintarChat(!antes);
  } catch (e) { if (!MS.chats[uid]) { MS.chats[uid] = []; if (state.amigos.chat === uid) pintarChat(true); } }
}
/* la lista se repinta sola, sin tocar la caja de texto (aunque estés escribiendo) */
function pintarChat(abajo) {
  const l = $('#chat-l'); if (!l) { render(); return; }
  const alFinal = innerHeight + scrollY >= document.body.scrollHeight - 120;
  l.innerHTML = burbujas(state.amigos.chat);
  if (abajo || alFinal) requestAnimationFrame(() => scrollTo(0, document.body.scrollHeight));
}
function burbujas(uid) {
  const l = MS.chats[uid], yo = yoMsj();
  if (!l) return '<div class="chat-carga"><div class="giro"></div></div>';
  if (!l.length) return `<div class="msj-vacio chat-v">${avatar(nombreDe(uid), uid)}<b>${esc(nombreDe(uid))}</b><span>Aún no os habéis escrito. Di algo.</span></div>`;
  let h = '', dia = '';
  l.forEach((m, i) => {
    const d = m.creado.slice(0, 10), mio = m.de === yo, sig = l[i + 1], ultimo = !sig || sig.de !== m.de || Date.parse(sig.creado) - Date.parse(m.creado) > 3e5;
    if (d !== dia) { dia = d; h += `<p class="chat-dia">${d === hoy ? 'Hoy' : d === sumarDias(hoy, -1) ? 'Ayer' : fechaCorta(d)}</p>`; }
    if (m.historia) h += `<span class="chat-hist${mio ? ' mio' : ''}">${mio ? 'Has respondido a su historia' : 'Ha respondido a tu historia'}</span>`;
    const solo = /^\p{Extended_Pictographic}{1,3}$/u.test(m.texto.replace(/\s/g, ''));
    h += `<div class="burb${mio ? ' mio' : ''}${solo ? ' emo' : ''}${ultimo ? ' fin' : ''}${m.pendiente ? ' pend' : ''}"><p>${esc(m.texto)}</p>${ultimo ? `<small class="num">${new Date(m.creado).toLocaleTimeString('es-ES', {hour: '2-digit', minute: '2-digit'})}${mio && m.leido && i === l.length - 1 ? ' · Visto' : ''}</small>` : ''}</div>`;
  });
  return h;
}
function vistaChat(uid) {
  if (!MS.chats[uid]) cargarChat(uid);
  const n = nombreDe(uid);
  return `<header class="bv chat-h"><button class="bv-b" data-accion="msj-volver-chat" aria-label="Volver">${ICON_ATRAS}</button><button class="chat-q" data-accion="perfil" data-u="${esc(uid)}">${avatar(n, uid)}<b>${esc(n)}</b></button><span></span></header>
    <div class="chat"><div id="chat-l" class="chat-l">${burbujas(uid)}</div></div>
    <form class="chat-f" data-form="msj"><input id="in-msj" name="t" maxlength="1000" placeholder="Mensaje…" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" aria-label="Escribe un mensaje"><button type="submit" aria-label="Enviar">${ICON_MSJ}</button></form>`;
}
async function enviarMsj(f) {
  const uid = state.amigos.chat, t = f.t.value.trim(); if (!uid || !t) return;
  f.t.value = '';
  const m = {id: 'p' + Date.now(), de: yoMsj(), para: uid, texto: t, creado: new Date().toISOString(), pendiente: true};
  (MS.chats[uid] ||= []).push(m); pintarChat(true);
  try {
    const [r] = await pedir('mensajes?select=id,de,para,texto,historia,creado,leido', {method: 'POST', body: {para: uid, texto: t}, prefer: 'return=representation'});
    MS.chats[uid] = MS.chats[uid].map(x => x === m ? r : x); pintarChat(false); cargarBandeja(false);
  } catch (e) {
    MS.chats[uid] = MS.chats[uid].filter(x => x !== m); pintarChat(false); f.t.value = t;
    toast('No se ha enviado', /row-level|42501|policy/.test(`${e.code} ${e.message}`) ? 'Solo puedes escribir a quien sigues o te sigue' : /PGRST205|404|mensajes/.test(`${e.code} ${e.status}`) ? 'Falta un paso en Supabase' : 'Revisa tu conexión');
  }
}
/* el chat abierto se pone al día cada 4 s */
setInterval(() => { const u = state.amigos?.chat; if (u && document.visibilityState === 'visible' && ['amigos', 'explorar', 'yo'].includes(state.vista)) cargarChat(u); }, 4000);

function abrirChat(uid) {
  const a = state.amigos; a.msj = true; a.chat = uid; a.perfil = null; a.verAvisos = false;
  render(true); requestAnimationFrame(() => scrollTo(0, document.body.scrollHeight));
}
function accionMsj(acc, b) {
  const a = state.amigos;
  switch (acc) {
    case 'msj-bandeja': state.capa = null; pintarCapa(); a.msj = true; a.chat = null; a.verAvisos = false; render(true); scrollTo(0, 0); cargarBandeja(); break;
    case 'msj-abrir': state.capa = null; pintarCapa(); abrirChat(b.dataset.u); break;
    case 'msj-volver-chat': a.chat = null; render(true); scrollTo(0, 0); cargarBandeja(); break;
    case 'msj-volver': a.msj = false; a.chat = null; render(true); break;
    default: return false;
  }
  return true;
}
