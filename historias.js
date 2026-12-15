/* GymClub · historias de 24 horas dentro de la app: un aro en tu foto, se ven a pantalla completa y se pasan tocando. */
const HI = {l: [], vistas: new Set(), fuerzas: new Set(), resp: new Map(), ok: false, falta: false, cargando: null};
const HIST_FOTO_MS = 5000;

async function cargarHistorias() {
  if (!cuenta?.uid || !nubeLista()) return;
  if (HI.cargando) return HI.cargando;
  HI.cargando = (async () => {
    try {
      const [l, v] = await Promise.all([pedir('historias?select=id,usuario,ruta,tipo,pegatina,creado,expira&order=creado.asc&limit=500'), pedir(`historia_vistas?select=historia,fuerza&usuario=eq.${cuenta.uid}&limit=2000`)]);
      const ahora = new Date().toISOString(), mias = l.filter(h => h.usuario === cuenta.uid && h.expira <= ahora);
      HI.l = l.filter(h => h.expira > ahora); HI.vistas = new Set(v.map(x => x.historia)); HI.fuerzas = new Set(v.filter(x => x.fuerza).map(x => x.historia)); HI.ok = true; HI.falta = false;
      /* las tuyas caducadas se borran solas, con su foto */
      if (mias.length) borrarArchivos(mias.map(h => h.ruta)).then(() => pedir(`historias?id=in.(${mias.map(h => h.id).join(',')})`, {method: 'DELETE'})).catch(() => {});
      if (HI.l.some(h => !urlMedio(h.ruta))) setTimeout(render, 900);
    } catch (e) { HI.falta = /historias|PGRST20|42P01/.test(`${e.code} ${e.message}`); }
    HI.cargando = null; render();
  })();
  return HI.cargando;
}
const histDe = u => HI.l.filter(h => h.usuario === u);
const histVista = u => histDe(u).every(h => HI.vistas.has(h.id));
const claseHist = u => u && HI.ok && histDe(u).length ? (u !== cuenta?.uid && histVista(u) ? ' hist visto' : ' hist') : '';
/* orden de la tira: tú, luego lo que no has visto (primero gente que sigues) y al final lo visto */
function gruposHist() {
  const sigo = new Set(sigoA()), us = [...new Set(HI.l.map(h => h.usuario))].filter(u => u !== cuenta.uid && !oculto(u));
  return us.sort((a, b) => histVista(a) - histVista(b) || sigo.has(b) - sigo.has(a) || Date.parse(histDe(b).at(-1).creado) - Date.parse(histDe(a).at(-1).creado));
}
/* círculos de historias para la tira de arriba del Inicio */
function circulosHist() {
  if (!cuenta?.nombre || HI.falta) return {mio: '', otros: '', usados: new Set()};
  const tengo = histDe(cuenta.uid).length, gs = gruposHist();
  const mio = `<button class="hc-yo" data-accion="${tengo ? 'hist-ver' : 'hist-nueva'}" data-u="${esc(cuenta.uid)}">${avatar(cuenta.nombre, cuenta.uid)}${tengo ? '' : `<i class="hc-mas">${ICON_MAS}</i>`}<small>Tu historia</small></button>`;
  const otros = gs.map(u => { const n = nombreDe(u); return `<button data-accion="hist-ver" data-u="${esc(u)}">${avatar(n, u)}<small>${esc(n)}</small></button>`; }).join('');
  return {mio, otros, usados: new Set(gs)};
}

/* ---------- ver historias ---------- */
function abrirHist(u) {
  const gs = u === cuenta.uid ? [u] : gruposHist();
  let gi = gs.indexOf(u); if (gi < 0) { gs.unshift(u); gi = 0; }
  const l = histDe(u), si = u === cuenta.uid ? 0 : Math.max(0, l.findIndex(h => !HI.vistas.has(h.id)));
  state.capa = {tipo: 'hist', g: gs, gi, si, t: 0, ini: performance.now(), pausa: false}; pintarCapa(); mostrarHist();
}
const histActual = c => histDe(c.g[c.gi])[c.si];
function mostrarHist() {
  const c = state.capa; if (c?.tipo !== 'hist') return;
  const h = histActual(c); if (!h) { cerrarHist(); return; }
  c.t = 0; c.ini = performance.now(); c.vistos = null;
  if (h.usuario !== cuenta.uid && !HI.vistas.has(h.id)) {
    HI.vistas.add(h.id);
    pedir('historia_vistas', {method: 'POST', body: {historia: h.id, usuario: cuenta.uid}, prefer: 'resolution=ignore-duplicates,return=minimal'}).catch(() => {});
  }
  if (!HI.bucle) { HI.bucle = true; requestAnimationFrame(bucleHist); }
}
function bucleHist(now) {
  const c = state.capa;
  if (c?.tipo !== 'hist') { HI.bucle = false; return; }
  const h = histActual(c), v = $('#hv-m video'), barra = document.querySelector(`#hv-b${c.si} b`);
  let p = 0;
  if (h?.tipo === 'video' && v) { if (c.pausa || c.vistos) v.pause(); else if (v.paused) v.play().catch(() => {}); p = v.duration ? v.currentTime / v.duration : 0; if (v.ended) p = 1; }
  else { if (!c.pausa && !c.vistos) c.t += now - (c.ult || now); p = c.t / HIST_FOTO_MS; }
  c.ult = now;
  if (barra) barra.style.width = `${Math.min(100, p * 100)}%`;
  if (p >= 1) sigHist();
  requestAnimationFrame(bucleHist);
}
function sigHist() {
  const c = state.capa; if (c?.tipo !== 'hist') return;
  if (c.si < histDe(c.g[c.gi]).length - 1) c.si++;
  else if (c.gi < c.g.length - 1) { c.gi++; const l = histDe(c.g[c.gi]); c.si = Math.max(0, l.findIndex(h => !HI.vistas.has(h.id))); }
  else { cerrarHist(); return; }
  pintarCapa(); mostrarHist();
}
function antHist() {
  const c = state.capa; if (c?.tipo !== 'hist') return;
  if (c.si > 0) c.si--;
  else if (c.gi > 0) { c.gi--; c.si = histDe(c.g[c.gi]).length - 1; }
  else c.t = 0;
  pintarCapa(); mostrarHist();
}
function cerrarHist() { state.capa = null; pintarCapa(); render(); }
function pegatinaHtml(p, cls = '') {
  if (!p?.t) return '';
  const cifras = [[+p.vol ? fmt(Math.round(+p.vol)) : '', 'kg'], [+p.mins ? minutos(+p.mins) : '', 'duración'], [+p.series ? fmt(+p.series) : '', 'series']].filter(x => x[0]);
  return `<div class="peg ${cls}"><span class="peg-m">gymclub${+p.rec ? ` · ${+p.rec === 1 ? 'récord' : `${+p.rec} récords`}` : ''}</span><b>${esc(String(p.t))}</b><span class="peg-n num">${cifras.map(([v, t]) => `<span><b>${v}</b><small>${t}</small></span>`).join('')}</span></div>`;
}
function capaHist(c) {
  const u = c.g[c.gi], l = histDe(u), h = l[c.si]; if (!h) return '';
  const mia = u === cuenta.uid, n = mia ? cuenta.nombre : nombreDe(u), url = urlMedio(h.ruta);
  const media = !url ? '<div class="hv-carga"><div class="giro"></div></div>' : h.tipo === 'video' ? `<video src="${url}" playsinline autoplay ${c.mudo === false ? '' : 'muted'}></video>` : `<img src="${url}" alt="Historia de ${esc(n)}">`;
  const nv = c.vistos;
  return `<div class="hv" id="hv">
    <div class="hv-m" id="hv-m">${media}</div>
    <div class="hv-sup"><div class="hv-barras">${l.map((x, i) => `<i id="hv-b${i}"><b style="width:${i < c.si ? 100 : 0}%"></b></i>`).join('')}</div>
      <div class="hv-cab"><button class="hv-q" data-accion="hist-perfil" data-u="${esc(u)}">${avatar(n, u)}<b>${esc(mia ? 'Tu historia' : n)}</b><small>${esc(hace(h.creado))}</small></button>
        ${h.tipo === 'video' ? `<button class="hv-i" data-accion="hist-sonido" aria-label="${c.mudo === false ? 'Silenciar' : 'Activar sonido'}">${c.mudo === false ? ICON_SON : ICON_MUDO}</button>` : ''}<button class="hv-i" data-accion="cerrar-capa" aria-label="Cerrar">${ICON_X}</button></div></div>
    ${pegatinaHtml(h.pegatina, 'en-hist')}
    <button class="hv-z iz" data-accion="hist-ant" aria-label="Anterior"></button><button class="hv-z de" data-accion="hist-sig" aria-label="Siguiente"></button>
    <div class="hv-pie">${mia ? `<button class="hv-p" data-accion="hist-vistos">${ICON_OJO}<span>Vistas</span></button><button class="hv-p" data-accion="hist-nueva">${ICON_MAS}<span>Añadir</span></button><button class="hv-p" data-accion="hist-borrar">${ICON_BASURA}<span>${c.borrar ? '¿Seguro?' : 'Borrar'}</span></button>`
      : `<div class="hv-emo" aria-label="Responder con un emoji">${HIST_EMOJIS.map(e => `<button data-accion="hist-emoji" data-e="${e}">${e}</button>`).join('')}</div>${HI.resp.has(h.id) ? `<span class="hv-ok">Respondido: ${esc(HI.resp.get(h.id))}</span>` : `<form class="hv-r" data-form="hist-resp"><input name="t" maxlength="200" placeholder="Responder a ${esc(n.split(' ')[0])}…" autocomplete="off" enterkeyhint="send" aria-label="Responder a la historia"></form>`}<button class="hv-f${HI.fuerzas.has(h.id) ? ' on' : ''}" data-accion="hist-fuerza" aria-pressed="${HI.fuerzas.has(h.id)}" aria-label="Dar fuerza">${ICON_LIKE}</button>`}</div>
    ${nv ? `<div class="hv-vis"><div class="hv-vis-h"><b>${nv.length} ${nv.length === 1 ? 'vista' : 'vistas'}</b><button class="mini" data-accion="hist-vistos-x">Cerrar</button></div>
      <div class="hv-vis-l">${nv.map(x => `<button class="persona" data-accion="hist-perfil" data-u="${esc(x.usuario)}"><span class="quien">${avatar(x.perfiles?.nombre || 'A', x.usuario)}<span class="mid"><b>${esc(x.perfiles?.nombre || 'Alguien')}</b><small>${x.respuesta ? `«${esc(x.respuesta)}»` : esc(hace(x.creado))}</small></span></span>${x.fuerza ? `<i class="hv-vf">${ICON_LIKE}</i>` : ''}</button>`).join('') || '<p class="note" style="text-align:center;margin:20px 0">Aún no la ha visto nadie.</p>'}</div></div>` : ''}
  </div>`;
}
async function vistosHist() {
  const c = state.capa, h = histActual(c); if (!h) return;
  c.vistos = []; pintarCapa();
  try { c.vistos = await pedir(`historia_vistas?select=${!HI.sinResp ? 'respuesta,' : ''}usuario,creado,fuerza,perfiles(nombre)&historia=eq.${h.id}&order=creado.desc&limit=500`); } catch { c.vistos = []; }
  if (state.capa === c) pintarCapa();
}
async function fuerzaHist() {
  const h = histActual(state.capa); if (!h) return;
  const on = !HI.fuerzas.has(h.id);
  on ? HI.fuerzas.add(h.id) : HI.fuerzas.delete(h.id);
  const b = $('.hv-f'); if (b) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); if (on && !quieto.matches) b.animate([{transform: 'scale(1)'}, {transform: 'scale(1.35)'}, {transform: 'scale(1)'}], {duration: 380, easing: 'cubic-bezier(.3,1.4,.4,1)'}); }
  try { await pedir('historia_vistas?on_conflict=historia,usuario', {method: 'POST', body: {historia: h.id, usuario: cuenta.uid, fuerza: on, fuerza_en: on ? new Date().toISOString() : null}, prefer: 'resolution=merge-duplicates,return=minimal'}); }
  catch { on ? HI.fuerzas.delete(h.id) : HI.fuerzas.add(h.id); toast('Sin conexión', 'Inténtalo otra vez'); }
}
/* responder a una historia: un emoji de un toque o un mensaje corto; le llega como aviso al dueño */
const HIST_EMOJIS = ['🔥', '💪', '👏', '😂', '😮', '🙌'];
async function responderHist(texto) {
  const c = state.capa, h = c?.tipo === 'hist' && histActual(c); if (!h) return;
  HI.resp.set(h.id, texto); c.pausa = false; pintarCapa();
  if (!quieto.matches && HIST_EMOJIS.includes(texto)) { const v = document.createElement('i'); v.className = 'hv-vuela'; v.textContent = texto; $('#hv')?.append(v); setTimeout(() => v.remove(), 900); }
  try { await pedir('historia_vistas?on_conflict=historia,usuario', {method: 'POST', body: {historia: h.id, usuario: cuenta.uid, respuesta: texto, respuesta_en: new Date().toISOString()}, prefer: 'resolution=merge-duplicates,return=minimal'}); toast('Respuesta enviada', `A ${nombreDe(h.usuario)}`); }
  catch (e) { HI.resp.delete(h.id); if (state.capa === c) pintarCapa(); toast('No se ha enviado', /respuesta|PGRST204|42703/.test(`${e.code} ${e.message}`) ? 'Falta un paso en Supabase' : 'Revisa tu conexión'); }
}
/* mientras escribes, la historia se para */
addEventListener('focusin', e => { if (e.target.closest?.('.hv-r') && state.capa?.tipo === 'hist') { state.capa.pausa = true; $('#hv')?.classList.add('escribe'); } });
addEventListener('focusout', e => { if (e.target.closest?.('.hv-r')) setTimeout(() => { if (state.capa?.tipo === 'hist' && !document.activeElement?.closest?.('.hv-r')) { state.capa.pausa = false; $('#hv')?.classList.remove('escribe'); } }, 250); });
async function borrarHist() {
  const c = state.capa, h = histActual(c); if (!h) return;
  if (!c.borrar) { c.borrar = true; c.pausa = true; pintarCapa(); return; }
  try {
    await pedir(`historias?id=eq.${h.id}`, {method: 'DELETE'}); borrarArchivos([h.ruta]).catch(() => {});
    HI.l = HI.l.filter(x => x.id !== h.id); toast('Historia borrada', '');
  } catch { toast('Sin conexión', 'No se ha borrado'); }
  c.borrar = false; c.pausa = false;
  if (!histDe(c.g[c.gi]).length) { cerrarHist(); return; }
  c.si = Math.min(c.si, histDe(c.g[c.gi]).length - 1); pintarCapa(); mostrarHist();
}
/* mantener pulsado pausa, como en Instagram; si fue una pulsación larga, no se pasa de historia */
document.addEventListener('pointerdown', ev => { const c = state.capa; if (c?.tipo !== 'hist' || !ev.target.closest('.hv-z')) return; HI.abajo = performance.now(); c.pausa = true; }, true);
document.addEventListener('pointerup', ev => { const c = state.capa; if (c?.tipo !== 'hist') return; c.pausa = !!c.borrar; HI.larga = HI.abajo && performance.now() - HI.abajo > 260; HI.abajo = 0; }, true);

/* ---------- crear una historia ---------- */
function datosPegatina() {
  const ss = state.sesiones.filter(conSets), s = ss.filter(x => x.fecha === hoy).at(-1) || ss.at(-1);
  if (!s) return null;
  const st = statsSesion(s);
  return {t: s.titulo || 'Mi entreno', vol: Math.round(st.vol), mins: st.mins, series: st.series, rec: nRecords(s), hoy: s.fecha === hoy};
}
function abrirNuevaHist() {
  if (HI.falta) { toast('Aún no está activado', 'Falta un paso en Supabase'); return; }
  const p = datosPegatina();
  state.capa = {tipo: 'hist-nueva', peg: !!p?.hoy, datos: p, sinCam: !navigator.mediaDevices?.getUserMedia}; pintarCapa();
  if (!state.capa.sinCam) encenderCam();
}
function capaHistNueva(c) {
  const p = c.datos, elegir = (id, t, ic, extra = '') => `<label class="cp-b${id === 'in-hist-cam' ? ' cam' : ''}">${ic}<span>${t}</span><input id="${id}" class="fileinp" type="file" accept="image/*,video/*" ${extra}></label>`;
  if (!c.url && !c.sinCam) return pantallaCam(c);
  const media = c.url ? (c.video ? `<video src="${c.url}" muted playsinline autoplay loop></video>` : `<img src="${c.url}" alt="Tu historia">`)
    : `<div class="hn-vacio"><span class="cp-marca">${marcaSvg(19)}</span><div class="cp-cta"><b>Tu día,<br>en una<br>historia.</b><span>Una foto o un vídeo que dura 24 horas. Con tu entreno encima, si quieres.</span><div class="cp-bs">${elegir('in-hist', 'Galería', ICON_GALERIA)}${elegir('in-hist-cam', 'Cámara', ICON_CAM_B, 'capture="environment"')}</div></div></div>`;
  return `<div class="hn"><header class="hn-h"><button class="bv-t" data-accion="cerrar-capa">Cancelar</button><b>Tu historia</b><button class="claro" data-accion="hist-subir" ${c.url && !c.enviando ? '' : 'disabled'}>${c.enviando ? 'Subiendo…' : 'Compartir'}</button></header>
    <div class="hn-v">${media}${c.url && c.peg && p ? pegatinaHtml(p, 'en-hist') : ''}</div>
    ${c.url ? `<div class="hn-op">${p ? `<button class="hn-t" role="switch" aria-checked="${!!c.peg}" data-accion="hist-peg"><span><b>Pegatina del entreno</b><small>${esc(p.t)}${p.hoy ? ', hoy' : ''}</small></span><i class="interr${c.peg ? ' on' : ''}"></i></button>` : ''}
      ${c.video ? `<button class="hn-c" data-accion="hist-recortar">${c.f?._tramo ? `Recortado ${textoTramo(c.f._tramo)}` : 'Recortar'}</button>` : ''}${c.sinCam ? '<label class="hn-c">Cambiar<input id="in-hist" class="fileinp" type="file" accept="image/*,video/*"></label>' : '<button class="hn-c" data-accion="hist-repetir">Repetir</button>'}</div>` : ''}</div>`;
}
function ponerHist(f) {
  const c = state.capa; if (c?.tipo !== 'hist-nueva' || !f || !/^(image|video)\//.test(f.type)) return;
  if (c.url) URL.revokeObjectURL(c.url);
  c.f = f; c.url = URL.createObjectURL(f); c.video = f.type.startsWith('video'); pintarCapa();
  if (c.video) recortarLargos([f], c, () => { if (state.capa === c) pintarCapa(); });
}
async function subirHist() {
  const c = state.capa; if (!c?.f || c.enviando) return;
  c.enviando = true; pintarCapa();
  try {
    const v = c.video ? await leerVideo(c.f).catch(() => null) : null;
    const {b, ext} = c.video ? await prepararVideo(c.f, c.f._tramo || (v && v.duration > VIDEO_MAX + 1 ? {desde: 0, hasta: VIDEO_MAX} : null)) : {b: await prepararFoto(c.f), ext: 'jpg'};
    const ruta = `${cuenta.uid}/h${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}.${ext}`;
    const r = await fetch(`${NUBE.url}/storage/v1/object/media/${ruta}`, {method: 'POST', headers: {apikey: NUBE.key, Authorization: 'Bearer ' + await token(), 'Content-Type': ext === 'jpg' ? 'image/jpeg' : ext === 'mov' ? 'video/quicktime' : 'video/mp4'}, body: b});
    if (!r.ok) { await errorSubida(r, 'historia'); throw Object.assign(new Error('subida'), {aviso: r.status === 413 ? 'Ese archivo pesa demasiado.' : 'No se ha podido subir.'}); }
    const peg = c.peg && c.datos ? (({hoy: _, ...x}) => x)(c.datos) : null;
    const [h] = await pedir('historias?select=id,usuario,ruta,tipo,pegatina,creado,expira', {method: 'POST', body: {usuario: cuenta.uid, ruta, tipo: c.video ? 'video' : 'foto', pegatina: peg}, prefer: 'return=representation'});
    HI.l.push(h); URL.revokeObjectURL(c.url);
    state.capa = null; pintarCapa(); render(true); toast('Historia compartida', 'Durante 24 horas');
  } catch (e) { c.enviando = false; pintarCapa(); toast('No se ha subido', e.aviso || 'Revisa tu conexión'); }
}

/* ---------- acciones de este módulo ---------- */
function accionHist(acc, b) {
  switch (acc) {
    case 'hist-ver': if (!histDe(b.dataset.u).length) { if (b.dataset.u === cuenta.uid) abrirNuevaHist(); break; } abrirHist(b.dataset.u); break;
    case 'hist-nueva': abrirNuevaHist(); break;
    case 'hist-sig': if (HI.larga) { HI.larga = false; break; } sigHist(); break;
    case 'hist-ant': if (HI.larga) { HI.larga = false; break; } antHist(); break;
    case 'hist-fuerza': fuerzaHist(); break;
    case 'hist-emoji': document.activeElement?.blur(); responderHist(b.dataset.e); break;
    case 'hist-vistos': vistosHist(); break;
    case 'hist-vistos-x': state.capa.vistos = null; pintarCapa(); break;
    case 'hist-borrar': borrarHist(); break;
    case 'hist-sonido': { const c = state.capa; c.mudo = c.mudo === false; const v = $('#hv-m video'); if (v) v.muted = c.mudo !== false; const t = document.createElement('div'); t.innerHTML = capaHist(c); $('[data-accion="hist-sonido"]').outerHTML = t.querySelector('[data-accion="hist-sonido"]').outerHTML; break; }
    case 'hist-perfil': state.capa = null; pintarCapa(); abrirPerfil(b.dataset.u); break;
    case 'hist-peg': state.capa.peg = !state.capa.peg; pintarCapa(); break;
    case 'hist-subir': subirHist(); break;
    case 'hist-repetir': { const c = state.capa; if (c.url) URL.revokeObjectURL(c.url); c.url = ''; c.f = null; pintarCapa(); encenderCam(); break; }
    case 'hist-recortar': { const c = state.capa; abrirRecorte(c.f, {vuelve: c, tramo: c.f._tramo, alUsar: t => { c.f._tramo = t; pintarCapa(); }}); break; }
    case 'hist-girar': CAM.cara = CAM.cara === 'user' ? 'environment' : 'user'; encenderCam(); break;
    default: return false;
  }
  return true;
}
const ICON_OJO = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const ICON_SON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const ICON_MUDO = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';


/* ---------- cámara propia para las historias, como en Instagram: toca para foto, mantén para vídeo ---------- */
/* la cámara está viva en la historia nueva (hasta hacer la foto) y al publicar un entreno cuando se pide */
const camActiva = c => !!c && ((c.tipo === 'hist-nueva' && !c.url && !c.sinCam) || (c.tipo === 'publicar' && c.cam));
const hayCam = () => !!navigator.mediaDevices?.getUserMedia;
function capturado(f) {
  const c = state.capa; if (!c) return;
  if (c.tipo === 'publicar') { c.cam = false; pintarCapa(); ponerFotos([f]); return; }
  ponerHist(f);
}
const CAM = {stream: null, cara: 'environment', rec: null, trozos: [], t0: 0, raf: 0, espera: 0};
const ICON_GIRAR = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.7M20 4v4.7h-4.7M20 12a8 8 0 0 1-13.7 5.6L4 15.3M4 20v-4.7h4.7"/></svg>';
function pantallaCam(c) {
  const pub = c.tipo === 'publicar', p = pub ? null : c.datos, grabando = !!CAM.rec;
  return `<div class="hn hn-cam${grabando ? ' rec' : ''}"><div class="hn-v"><video id="hn-cam" class="${CAM.cara === 'user' ? 'espejo' : ''}" playsinline muted autoplay></video>
      ${c.camError ? `<div class="hn-err"><b>No hay acceso a la cámara</b><span>Actívala en Ajustes del iPhone › gymclub, o sube una foto de tu galería.</span></div>` : ''}
      <header class="hn-ch"><button class="hn-r" data-accion="${pub ? 'pub-cam-x' : 'cerrar-capa'}" aria-label="Cerrar">${ICON_X}</button>${p && !pub ? `<button class="hn-pc${c.peg ? ' on' : ''}" data-accion="hist-peg" aria-pressed="${!!c.peg}">${c.peg ? 'Con tu entreno' : 'Sin entreno'}</button>` : '<span></span>'}</header>
      ${c.peg && p ? pegatinaHtml(p, 'en-hist') : ''}
      <span class="hn-ayuda">${grabando ? '<i></i>Grabando' : 'Toca para foto · mantén para vídeo'}</span></div>
    <div class="hn-bar"><label class="hn-gal" aria-label="Elegir de la galería">${ICON_GALERIA}<input id="${pub ? 'in-pub' : 'in-hist'}" class="fileinp" type="file" accept="image/*,video/*"${pub ? ' multiple' : ''}></label>
      <button class="hn-disp" id="hn-disp" aria-label="Toca para hacer una foto, mantén para grabar"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="hn-aro" cx="50" cy="50" r="46"/><circle class="hn-prog" cx="50" cy="50" r="46" pathLength="100"/></svg><i></i></button>
      <button class="hn-gira" data-accion="hist-girar" aria-label="Girar la cámara">${ICON_GIRAR}</button></div></div>`;
}
async function encenderCam() {
  apagarCam();
  const c = state.capa; if (!camActiva(c)) return;
  /* solo el ancho: pedir 1080×1920 hacía que el iPhone recortara el centro del sensor y lo ampliara (zoom de ~3x) */
  const v = {facingMode: CAM.cara, width: {ideal: 1920}};
  try { CAM.stream = await navigator.mediaDevices.getUserMedia({video: v, audio: true}).catch(() => navigator.mediaDevices.getUserMedia({video: v})); c.camError = false; }
  catch { c.camError = true; pintarCapa(); return; }
  if (state.capa !== c || !camActiva(c)) { apagarCam(); return; }
  /* vista normal, 1x: ni zoom ni gran angular (el mínimo en iPhone es la lente de 0,5x y sale con ojo de pez) */
  try { const t = CAM.stream.getVideoTracks()[0], z = t.getCapabilities?.().zoom, ya = t.getSettings().zoom; if (z && ya !== undefined && ya !== 1 && z.min <= 1 && z.max >= 1) await t.applyConstraints({advanced: [{zoom: 1}]}); } catch {}
  pintarCapa();
}
function enlazarCam() { const v = $('#hn-cam'); if (v && CAM.stream && v.srcObject !== CAM.stream) { v.srcObject = CAM.stream; v.play().catch(() => {}); } }
function apagarCam() { if (CAM.rec) { try { CAM.rec.onstop = null; CAM.rec.stop(); } catch {} CAM.rec = null; } cancelAnimationFrame(CAM.raf); CAM.stream?.getTracks().forEach(t => t.stop()); CAM.stream = null; }
function hacerFoto() {
  const v = $('#hn-cam'); if (!v?.videoWidth) return;
  const cv = document.createElement('canvas'); cv.width = v.videoWidth; cv.height = v.videoHeight;
  const x = cv.getContext('2d'); if (CAM.cara === 'user') { x.translate(cv.width, 0); x.scale(-1, 1); } x.drawImage(v, 0, 0);
  $('.hn-v')?.classList.add('flash'); navigator.vibrate?.(10);
  cv.toBlob(b => { if (!b) return; apagarCam(); capturado(new File([b], `foto-${Date.now()}.jpg`, {type: 'image/jpeg'})); }, 'image/jpeg', .9);
}
function empezarVideo() {
  if (!CAM.stream || !window.MediaRecorder) return hacerFoto();
  const tipo = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported?.(t)) || '';
  try { CAM.rec = new MediaRecorder(CAM.stream, tipo ? {mimeType: tipo} : {}); } catch { return hacerFoto(); }
  CAM.trozos = []; CAM.rec.ondataavailable = e => { if (e.data.size) CAM.trozos.push(e.data); };
  CAM.rec.onstop = () => {
    const t = (CAM.rec?.mimeType || tipo || 'video/mp4').split(';')[0], b = new Blob(CAM.trozos, {type: t}); CAM.rec = null; apagarCam();
    if (b.size) capturado(new File([b], `video-${Date.now()}.${t.includes('webm') ? 'webm' : 'mp4'}`, {type: t}));
  };
  CAM.rec.start(250); CAM.t0 = performance.now(); navigator.vibrate?.(15);
  $('.hn-cam')?.classList.add('rec'); const ay = $('.hn-ayuda'); if (ay) ay.innerHTML = '<i></i>Grabando';
  const paso = now => { const f = Math.min(1, (now - CAM.t0) / (VIDEO_MAX * 1000)); $('.hn-prog')?.style.setProperty('stroke-dashoffset', String(100 - f * 100)); if (f >= 1) return pararVideo(); CAM.raf = requestAnimationFrame(paso); };
  CAM.raf = requestAnimationFrame(paso);
}
function pararVideo() { cancelAnimationFrame(CAM.raf); if (CAM.rec?.state === 'recording') CAM.rec.stop(); }
/* el disparador: un toque corto hace foto; si lo mantienes más de un cuarto de segundo, graba hasta que sueltas */
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('#hn-disp') || !CAM.stream) return;
  e.preventDefault(); clearTimeout(CAM.espera);
  CAM.espera = setTimeout(() => { CAM.espera = 0; empezarVideo(); }, 260);
});
const soltarDisp = e => {
  if (!e.target.closest?.('#hn-disp') && !CAM.rec && !CAM.espera) return;
  if (CAM.espera) { clearTimeout(CAM.espera); CAM.espera = 0; if (e.type === 'pointerup' && e.target.closest?.('#hn-disp')) hacerFoto(); return; }
  if (CAM.rec) pararVideo();
};
document.addEventListener('pointerup', soltarDisp); document.addEventListener('pointercancel', soltarDisp);
document.addEventListener('contextmenu', e => { if (e.target.closest('#hn-disp')) e.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) apagarCam(); else if (camActiva(state.capa)) encenderCam(); });
