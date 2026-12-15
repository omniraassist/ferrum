/* ---------- recortar un vídeo antes de subirlo, como en Instagram ----------
   Tira de fotogramas con una ventana que se arrastra (mover) y dos asas (alargar o acortar).
   El vídeo de arriba se repite solo dentro del tramo elegido. Máximo VIDEO_MAX segundos. */
const RC = {fotos: {}, arrastre: null};

/* abre el recortador; al terminar vuelve a la hoja de antes (publicar, historia…) y llama a alUsar({desde, hasta}) */
async function abrirRecorte(file, {vuelve = null, alUsar, alCancelar, tramo} = {}) {
  const v = await leerVideo(file).catch(() => null); if (!v) { toast('No puedo abrir el vídeo', 'Prueba con otro'); return; }
  const total = await duracionReal(v); if (!total) { toast('No puedo leer el vídeo', 'Prueba con otro'); return; }
  const largo = Math.min(VIDEO_MAX, total), desde = Math.min(tramo?.desde || 0, Math.max(0, total - 3));
  state.capa = {tipo: 'recorte', file, url: v.src, total, ini: desde, largo: Math.min(tramo ? tramo.hasta - tramo.desde : largo, total - desde), vuelve, alUsar, alCancelar};
  pintarCapa(); fotogramas(file, v.src, total);
}
/* el iPhone a veces da la duración como «infinita» (vídeos grabados en el móvil): se busca saltando al final */
async function duracionReal(v) {
  if (isFinite(v.duration) && v.duration > 0) return v.duration;
  await new Promise(ok => { const fin = () => { v.removeEventListener('durationchange', mira); ok(); }, mira = () => { if (isFinite(v.duration)) fin(); }; v.addEventListener('durationchange', mira); setTimeout(fin, 4000); v.currentTime = 1e7; });
  const d = isFinite(v.duration) ? v.duration : 0; v.currentTime = 0; return d;
}
function capaRecorte(c) {
  const f = RC.fotos[c.url];
  return `<div class="capa-in recorte rc2"><div class="capa-txt"><b>Recorta tu vídeo</b><span>Dura ${mmss(c.total)}. Arrastra la ventana o sus bordes: hasta ${VIDEO_MAX} segundos.</span></div>
    <div class="rc-v"><video id="rc-video" src="${c.url}#t=${c.ini.toFixed(1)}" muted playsinline autoplay preload="auto"></video><span class="rc-dur num" id="rc-dur">${Math.round(c.largo)} s</span></div>
    <div class="rc-tira" id="rc-tira">${f ? f.map(u => `<img src="${u}" alt="">`).join('') : '<i class="rc-cargando"></i>'}
      <span class="rc-fuera iz" id="rc-fi"></span><span class="rc-fuera de" id="rc-fd"></span>
      <div class="rc-ven" id="rc-ven"><span class="rc-asa iz" data-asa="iz"></span><span class="rc-asa de" data-asa="de"></span><i class="rc-cab" id="rc-cab"></i></div></div>
    <p class="rc-t num" id="rc-t">${mmss(c.ini)} – ${mmss(c.ini + c.largo)}</p>
    <button class="apuntar" data-accion="usar-recorte">Usar este tramo</button>
    <button class="ghost" style="width:100%" data-accion="cancelar-recorte">Cancelar</button></div>`;
}
/* coloca la ventana según el tramo y deja el vídeo dentro de él */
function pintarVentana() {
  const c = state.capa; if (c?.tipo !== 'recorte') return;
  const ven = $('#rc-ven'); if (!ven || !(c.total > 0)) return;
  /* en porcentajes: no depende de medir la tira (en el iPhone, al abrir, aún no tiene medida) */
  const p0 = c.ini / c.total * 100, p1 = Math.min(100, (c.ini + c.largo) / c.total * 100);
  ven.style.left = `${p0}%`; ven.style.width = `${p1 - p0}%`;
  $('#rc-fi').style.width = `${p0}%`; $('#rc-fd').style.width = `${100 - p1}%`;
  $('#rc-t').textContent = `${mmss(c.ini)} – ${mmss(c.ini + c.largo)}`; $('#rc-dur').textContent = `${Math.round(c.largo)} s`;
}
/* fotogramas para la tira (8, en segundo plano); si el móvil no deja, la tira queda lisa */
async function fotogramas(file, url, total) {
  if (RC.fotos[url]) return;
  try {
    /* el iPhone no decodifica imágenes de un vídeo que no se reproduce: se reproduce en silencio, oculto, y se para */
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
    v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none'; document.body.append(v); v.src = url;
    await new Promise((ok, mal) => { v.onloadeddata = ok; v.onerror = mal; setTimeout(ok, 6000); v.play().then(() => v.pause()).catch(() => {}); });
    if (!v.videoWidth) throw new Error('sin imagen');
    const n = 8, cv = document.createElement('canvas'), k = 120 / Math.max(v.videoWidth, v.videoHeight);
    cv.width = Math.round(v.videoWidth * k); cv.height = Math.round(v.videoHeight * k);
    const ctx = cv.getContext('2d'), l = [];
    for (let i = 0; i < n; i++) {
      v.currentTime = Math.min(total - .1, (i + .5) * total / n);
      await new Promise(ok => { v.onseeked = () => requestAnimationFrame(ok); setTimeout(ok, 1500); });
      ctx.drawImage(v, 0, 0, cv.width, cv.height); l.push(cv.toDataURL('image/jpeg', .6));
    }
    v.remove(); RC.fotos[url] = l;
    const c = state.capa; if (c?.tipo === 'recorte' && c.url === url) { const t = $('#rc-tira'); t.querySelector('.rc-cargando')?.replaceWith(...l.map(u => Object.assign(document.createElement('img'), {src: u, alt: ''}))); }
  } catch {}
}
/* el vídeo de arriba da vueltas dentro del tramo, y la línea blanca marca por dónde va */
function bucleRecorte() {
  const c = typeof state !== 'undefined' && state.capa, v = c?.tipo === 'recorte' && $('#rc-video');
  /* la ventana se coloca en cuanto la tira tiene medida (al abrir, la hoja aún está entrando) */
  if (c?.tipo === 'recorte') {
    const ven = $('#rc-ven'), w = $('#rc-tira')?.clientWidth; if (ven && w && +ven.dataset.w !== w) { ven.dataset.w = w; pintarVentana(); }
    /* plan B: si la tira sigue vacía, se llena con lo que se ve del propio vídeo mientras se reproduce */
    const tv = $('#rc-video'), hueco = $('#rc-tira .rc-cargando');
    if (hueco && tv?.readyState >= 2 && tv.videoWidth && !tv.paused && performance.now() - (RC.planB || 0) > 400) {
      RC.planB = performance.now();
      try {
        const cv = document.createElement('canvas'), k = 120 / Math.max(tv.videoWidth, tv.videoHeight); cv.width = Math.round(tv.videoWidth * k); cv.height = Math.round(tv.videoHeight * k);
        cv.getContext('2d').drawImage(tv, 0, 0, cv.width, cv.height); const u = cv.toDataURL('image/jpeg', .6);
        if (!RC.fotos[c.url]) hueco.replaceWith(...Array.from({length: 8}, () => Object.assign(document.createElement('img'), {src: u, alt: ''})));
      } catch {}
    }
  }
  if (c?.tipo === 'recorte' && v && v.readyState > 1 && !RC.arrastre) {
    if (v.currentTime < c.ini - .2 || v.currentTime > c.ini + c.largo) { v.currentTime = c.ini; v.play().catch(() => {}); }
    const cab = $('#rc-cab'); if (cab) cab.style.left = `${Math.max(0, Math.min(1, (v.currentTime - c.ini) / c.largo)) * 100}%`;
  }
  requestAnimationFrame(bucleRecorte);
}
addEventListener('DOMContentLoaded', () => requestAnimationFrame(bucleRecorte));
addEventListener('pointerdown', e => {
  const c = state.capa; if (c?.tipo !== 'recorte') return;
  const ven = e.target.closest?.('#rc-ven'), tira = e.target.closest?.('#rc-tira'); if (!tira) return;
  const w = $('#rc-tira').clientWidth, asa = e.target.dataset?.asa;
  /* tocar fuera de la ventana la lleva allí */
  if (!ven) { const r = $('#rc-tira').getBoundingClientRect(), t = (e.clientX - r.left) / w * c.total; c.ini = Math.max(0, Math.min(c.total - c.largo, t - c.largo / 2)); pintarVentana(); }
  RC.arrastre = {x: e.clientX, ini: c.ini, largo: c.largo, asa: asa || 'mover', seg: c.total / w};
  e.preventDefault();
}, {passive: false});
addEventListener('pointermove', e => {
  const a = RC.arrastre, c = state.capa; if (!a || c?.tipo !== 'recorte') return;
  const dt = (e.clientX - a.x) * a.seg, MIN = Math.min(3, c.total);
  if (a.asa === 'mover') c.ini = Math.max(0, Math.min(c.total - a.largo, a.ini + dt));
  else if (a.asa === 'iz') { const fin = a.ini + a.largo, ini = Math.max(0, Math.max(fin - VIDEO_MAX, Math.min(fin - MIN, a.ini + dt))); c.ini = ini; c.largo = fin - ini; }
  else c.largo = Math.max(MIN, Math.min(VIDEO_MAX, c.total - a.ini, a.largo + dt));
  pintarVentana();
  const v = $('#rc-video'); if (v) { v.pause(); v.currentTime = a.asa === 'de' ? c.ini + c.largo : c.ini; }
});
const soltarRecorte = () => { if (!RC.arrastre) return; RC.arrastre = null; const v = $('#rc-video'), c = state.capa; if (v && c?.tipo === 'recorte') { v.currentTime = c.ini; v.play().catch(() => {}); } };
addEventListener('pointerup', soltarRecorte); addEventListener('pointercancel', soltarRecorte);
addEventListener('resize', pintarVentana);

function usarRecorte() {
  const c = state.capa, t = {desde: +c.ini.toFixed(2), hasta: +(c.ini + c.largo).toFixed(2)};
  state.capa = c.vuelve; pintarCapa(); c.alUsar?.(t);
}
function cancelarRecorte() { const c = state.capa; state.capa = c.vuelve; pintarCapa(); c.alCancelar?.(); }

/* vídeos que pasan del máximo, uno detrás de otro: se abre el recortador con cada uno */
async function recortarLargos(files, vuelve, alHecho) {
  for (const f of files) {
    if (!f.type.startsWith('video') || f._tramo) continue;
    const v = await leerVideo(f).catch(() => null);
    if (!v || v.duration <= VIDEO_MAX + 1) continue;
    await new Promise(ok => abrirRecorte(f, {vuelve, alUsar: t => { f._tramo = t; ok(); }, alCancelar: () => { f._tramo = {desde: 0, hasta: VIDEO_MAX}; ok(); }}));
  }
  alHecho?.();
}
const textoTramo = t => t ? `${mmss(t.desde)}–${mmss(t.hasta)}` : '';
