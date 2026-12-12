/* GymClub · fluidez: cabecera compacta, tirar para recargar, más entrenos al bajar, doble toque, números que suben y hojas que se arrastran. */
const suave = () => !quieto.matches;

/* cabecera compacta: aparece al bajar con el título de la pantalla */
let cabT = 0;
function cabecera() {
  const c = $('#cabeza'), t = $('#main .tit, #main .bv b, #main .hero h1, #main .det h1, #main .pfh h1');
  const ver = scrollY > 64 && t && t.textContent.trim() && !$('.bien');
  c.classList.toggle('on', !!ver);
  if (ver && c.textContent !== t.textContent.trim()) c.textContent = t.textContent.trim();
}
addEventListener('scroll', () => { if (!cabT) cabT = requestAnimationFrame(() => { cabT = 0; cabecera(); masFeed(); }); }, {passive: true});

/* números que suben al entrar en una pantalla */
function subirNumeros() {
  if (!suave()) return;
  for (const el of document.querySelectorAll('#main .volu b, #main .pf-n b, #main .tres b, #main .nivel-n b, #main .reto-g > b, #main .finh .post-n b')) {
    const nodo = [...el.childNodes].find(n => n.nodeType === 3 && /\d/.test(n.data)); if (!nodo) continue;
    const txt0 = nodo.data, m = /^([^\d]*)([\d.]+(?:,\d+)?)(.*)$/s.exec(txt0); if (!m) continue;
    const fin = parseFloat(m[2].replace(/\./g, '').replace(',', '.')), dec = (m[2].split(',')[1] || '').length;
    if (!(fin > 1)) continue;
    const f = new Intl.NumberFormat('es-ES', {minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: m[2].includes('.') ? 'always' : false}), t0 = performance.now();
    const paso = t => { const k = Math.min(1, (t - t0) / 650), e = 1 - (1 - k) ** 3; if (!nodo.isConnected) return; nodo.data = m[1] + f.format(fin * e) + m[3]; if (k < 1) requestAnimationFrame(paso); else nodo.data = txt0; };
    requestAnimationFrame(paso);
  }
}
/* las fotos aparecen fundidas cuando ya han cargado */
const fundir = img => { if (!img.src.startsWith('data:')) img.classList.add('lista'); };
document.addEventListener('load', e => { if (e.target.tagName === 'IMG') fundir(e.target); }, true);
function trasPintar(nueva) {
  document.querySelectorAll('#main img:not(.lista)').forEach(i => { if (i.complete && i.naturalWidth) fundir(i); });
  cabecera();
  if (nueva) subirNumeros();
  masFeed();
}

/* más entrenos al llegar al final del feed */
const POR_PAGINA = 30;
let pidiendo = false;
function masFeed() {
  const a = state.amigos, s = $('#mas-feed');
  if (!s || pidiendo || a.finFeed || !a.feed?.length || s.getBoundingClientRect().top > innerHeight + 600) return;
  pidiendo = true;
  const f = a.filtro, n = a.feed.length;
  pedir(`${consultaFeed()}&offset=${n}`).then(r => {
    if (a.filtro !== f || a.feed?.length !== n) return;
    const ya = new Set(a.feed.map(p => p.id));
    a.feed = [...a.feed, ...r.filter(p => !ya.has(p.id) && !oculto(p.usuario))];
    if (r.length < POR_PAGINA) a.finFeed = true;
    render();
  }).catch(() => {}).finally(() => { pidiendo = false; });
}

/* tirar hacia abajo para recargar el inicio */
let tiro = null;
document.addEventListener('touchstart', e => {
  if (state.vista !== 'amigos' || state.capa || scrollY > 0 || subvista() || !cuenta?.nombre || e.touches.length > 1 || e.target.closest('.tira, .ahora, .tabs')) return;
  tiro = {y: e.touches[0].clientY, d: 0};
}, {passive: true});
document.addEventListener('touchmove', e => {
  if (!tiro) return;
  tiro.d = Math.max(0, e.touches[0].clientY - tiro.y);
  if (scrollY > 0) { tiro = null; $('#tirar').style.transform = ''; return; }
  const d = Math.min(110, tiro.d * .5), t = $('#tirar');
  t.style.transition = 'none'; t.style.transform = `translate3d(-50%,${d}px,0) rotate(${d * 3}deg)`; t.style.opacity = Math.min(1, d / 60);
}, {passive: true});
document.addEventListener('touchend', () => {
  if (!tiro) return;
  const t = $('#tirar'), listo = tiro.d * .5 > 70; tiro = null;
  t.style.transition = ''; t.style.opacity = listo ? 1 : 0;
  if (!listo) { t.style.transform = ''; return; }
  t.style.transform = 'translate3d(-50%,64px,0)'; t.classList.add('gira');
  const a = state.amigos; a.finFeed = false;
  Promise.all([pedir(consultaFeed()).then(r => { a.feed = r; ocultarBloqueados(); }), cargarExtras(), cargarAvisos()]).catch(() => toast('Sin conexión', 'No se ha actualizado'))
    .finally(() => { t.classList.remove('gira'); t.style.opacity = 0; t.style.transform = ''; render(); });
});

/* doble toque en la foto: dar fuerza, como en cualquier red */
let toque = null;
document.addEventListener('pointerdown', e => { const m = e.target.closest('.post-m'); toque = m ? {m, x: e.clientX, y: e.clientY, t: performance.now(), ult: toque?.m === m ? toque.ult : 0} : null; });
document.addEventListener('pointerup', e => {
  if (!toque || Math.hypot(e.clientX - toque.x, e.clientY - toque.y) > 12 || e.target.closest('video, button')) return;
  const ahora = performance.now();
  if (ahora - toque.ult < 320) {
    toque.ult = 0;
    const post = toque.m.closest('.post'), id = post?.dataset.id, b = post?.querySelector('[data-accion=fuerza]');
    if (!id || !b || b.disabled) return;
    if (b.getAttribute('aria-pressed') !== 'true') darFuerza(id);
    const c = document.createElement('i'); c.className = 'latido'; c.innerHTML = ICON_LIKE; c.style.left = `${e.clientX - toque.m.getBoundingClientRect().left}px`; c.style.top = `${e.clientY - toque.m.getBoundingClientRect().top}px`;
    toque.m.append(c); setTimeout(() => c.remove(), 900);
  } else toque.ult = ahora;
});

/* las hojas de abajo se cierran arrastrándolas */
let arr = null;
document.addEventListener('touchstart', e => { const h = e.target.closest('#capa.abajo .hoja'); if (h && !e.target.closest('input, textarea, .con > div')) arr = {h, y: e.touches[0].clientY, d: 0}; }, {passive: true});
document.addEventListener('touchmove', e => { if (!arr) return; arr.d = Math.max(0, e.touches[0].clientY - arr.y); arr.h.style.transition = 'none'; arr.h.style.transform = `translate3d(0,${arr.d}px,0)`; }, {passive: true});
document.addEventListener('touchend', () => {
  if (!arr) return;
  const {h, d} = arr; arr = null; h.style.transition = 'transform .28s cubic-bezier(.22,1,.36,1)';
  if (d > 90) { h.style.transform = 'translate3d(0,110%,0)'; setTimeout(() => { if (state.capa) { state.capa = null; pintarCapa(); render(true); } }, 220); }
  else h.style.transform = '';
});
