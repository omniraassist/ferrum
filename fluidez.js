/* GymClub · fluidez: cabecera compacta, tirar para recargar, más entrenos al bajar, doble toque, números que suben y hojas que se arrastran. */
const suave = () => !quieto.matches;
/* muelles calculados con Motion (herramientas/muelles.mjs); en iPhone anteriores a iOS 17.2, una curva parecida */
const CON_MUELLE = !!window.CSS?.supports?.('animation-timing-function', 'linear(0, 1)');
const MUELLE = CON_MUELLE ? {easing: 'linear(0, 0.192, 0.5036, 0.7502, 0.9, 0.9745, 1.0038, 1.011, 1.0095, 1.0061, 1.0032, 1.0013, 1.0004, 1, 1)', duration: 450} : {easing: 'cubic-bezier(.3,1.4,.4,1)', duration: 240};
const ASENTAR = CON_MUELLE ? {easing: 'linear(0, 0.0832, 0.2471, 0.4185, 0.5681, 0.6879, 0.7789, 0.8458, 0.8937, 0.9275, 0.9509, 0.967, 0.978, 0.9853, 0.9903, 0.9936, 0.9958, 0.9972, 0.9982, 0.9988, 0.9992, 1)', duration: 650} : {easing: 'cubic-bezier(.32,.72,0,1)', duration: 340};

/* cabecera compacta: aparece al bajar con el título de la pantalla */
let cabT = 0;
/* el título y la banda se buscan una vez por pantalla; al hacer scroll solo se miden */
let cabCache = null;
function cabecera() {
  if (!cabCache || !cabCache.c?.isConnected || (cabCache.t && !cabCache.t.isConnected)) cabCache = {c: $('#cabeza'), t: $('#main .tit, #main .marca-ini, #main .bv:not(.pf3-bar) b, #main .pf3 .ig-nom, #main .hero h1, #main .det h1, #main .pfh h1'), banda: $('#main .pf3-banda'), bien: !!$('.bien'), sonda: $('#sonda')?.offsetHeight || 0};
  const {c, t} = cabCache;
  /* aparece justo cuando el título se esconde bajo ella, a la vez que se pegan las pestañas: sin tramos intermedios */
  const tope = 44 + cabCache.sonda, ver = t && !cabCache.bien && t.textContent.trim() && t.getBoundingClientRect().bottom < tope;
  c.classList.toggle('on', !!ver);
  /* con la banda naranja del perfil a la vista, la barra de la hora del iPhone también en naranja */
  const banda = cabCache.banda?.isConnected ? cabCache.banda : null, naranja = banda && banda.getBoundingClientRect().bottom > 20 && !state.capa, m = document.querySelector('meta[name="theme-color"]');
  if (m) { const v = naranja ? '#111111' : document.documentElement.dataset.tema === 'oscuro' ? '#0F0F0E' : '#F2F1EC'; if (m.content !== v) m.content = v; }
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
  cabCache = null;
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
  paginaFeed(false).then(({r, fin}) => {
    if (a.filtro !== f || a.feed?.length !== n) return;
    a.feed = [...a.feed, ...r.filter(p => !oculto(p.usuario))];
    if (fin) a.finFeed = true;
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

/* en la foto o el póster: un toque abre el entreno y dos dan fuerza, como en cualquier red */
let toque = null, unToque = 0;
document.addEventListener('pointerdown', e => { const m = e.target.closest('.post-m'); toque = m ? {m, x: e.clientX, y: e.clientY, t: performance.now(), ult: toque?.m === m ? toque.ult : 0} : null; });
document.addEventListener('pointerup', e => {
  if (!toque || Math.hypot(e.clientX - toque.x, e.clientY - toque.y) > 12 || e.target.closest('video, button')) return;
  const ahora = performance.now();
  clearTimeout(unToque);
  if (ahora - toque.ult < 320) {
    toque.ult = 0;
    const post = toque.m.closest('.post'), id = post?.dataset.id, b = post?.querySelector('[data-accion=fuerza]');
    if (!id || !b || b.disabled) return;
    if (b.getAttribute('aria-pressed') !== 'true') darFuerza(id);
    const c = document.createElement('i'); c.className = 'latido'; c.innerHTML = ICON_LIKE; c.style.left = `${e.clientX - toque.m.getBoundingClientRect().left}px`; c.style.top = `${e.clientY - toque.m.getBoundingClientRect().top}px`;
    toque.m.append(c); setTimeout(() => c.remove(), 900);
  } else {
    toque.ult = ahora;
    /* un solo toque (si no llega el segundo): abre el entreno */
    const post = toque.m.closest('.post');
    unToque = setTimeout(() => post?.querySelector('[data-accion="post"].pa, .pa.fin[data-accion="post"]')?.click(), 330);
  }
});

/* las hojas de abajo se cierran arrastrándolas: siguen al dedo, un golpe rápido hacia abajo basta, hacia arriba frenan,
   y si la lista de dentro está a medias, se mueve la lista y no la hoja */
let arr = null;
const conScroll = (e, h) => { for (let n = e; n && n !== h.parentElement; n = n.parentElement) if (n.scrollTop > 0) return true; return false; };
document.addEventListener('touchstart', e => {
  const h = e.target.closest('#capa.abajo .hoja');
  if (arr || !h || e.touches.length > 1 || e.target.closest('input, textarea, .con > div') || conScroll(e.target, h)) return;
  arr = {h, x: e.touches[0].clientX, y: e.touches[0].clientY, d: 0, va: false, p: []};
}, {passive: true});
document.addEventListener('touchmove', e => {
  if (!arr) return;
  const t = e.touches[0], dy = t.clientY - arr.y;
  if (!arr.va) {
    if (Math.abs(dy) < 6 && Math.abs(t.clientX - arr.x) < 6) return;
    if (dy <= 0 || Math.abs(t.clientX - arr.x) > dy) { arr = null; return; }
    arr.va = true; arr.y = t.clientY; arr.h.style.animation = 'none'; arr.h.style.transition = 'none';
  }
  const d = t.clientY - arr.y; arr.d = d > 0 ? d : -Math.sqrt(-d) * 1.5;
  arr.p.push([performance.now(), arr.d]); if (arr.p.length > 5) arr.p.shift();
  arr.h.style.transform = `translate3d(0,${arr.d}px,0)`;
}, {passive: true});
const soltarHoja = () => {
  if (!arr) return;
  const {h, d, va, p} = arr; arr = null; if (!va) return;
  const a = p[0], z = p.at(-1), vel = a && z ? (z[1] - a[1]) / Math.max(1, z[0] - a[0]) : 0;
  if (d > h.offsetHeight * .3 || (vel > .5 && d > 16)) {
    const ms = Math.round(Math.max(130, Math.min(260, (h.offsetHeight - d) / Math.max(1.6, vel))));
    h.style.transition = `transform ${ms}ms cubic-bezier(.2,.9,.3,1)`; h.style.transform = 'translate3d(0,110%,0)';
    setTimeout(() => { if (state.capa) { state.capa = null; pintarCapa(); render(true); } }, ms - 20);
  } else { h.style.transition = `transform ${ASENTAR.duration}ms ${ASENTAR.easing}`; h.style.transform = ''; }
};
document.addEventListener('touchend', soltarHoja); document.addEventListener('touchcancel', soltarHoja);

/* zoom con dos dedos en las fotos, como en Instagram: crece por encima de todo y vuelve a su sitio al soltar */
document.addEventListener('gesturestart', e => e.preventDefault());
let lupa = null;
const dist2 = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY), medio = t => [(t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2];
document.addEventListener('touchstart', e => {
  if (e.touches.length !== 2 || lupa) return;
  const img = e.target.closest('.post-m img, .foto img, .rej img, .ver img, .pub-fs img');
  if (!img || img.src.startsWith('data:')) return;
  const r = img.getBoundingClientRect(), [mx, my] = medio(e.touches);
  const velo = document.createElement('div'); velo.className = 'lupa-velo';
  const c = img.cloneNode(); c.className = 'lupa';
  Object.assign(c.style, {left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', transformOrigin: `${mx - r.left}px ${my - r.top}px`});
  document.body.append(velo, c); img.style.visibility = 'hidden';
  lupa = {img, c, velo, d0: dist2(e.touches), m0: [mx, my]};
}, {passive: true});
document.addEventListener('touchmove', e => {
  if (!lupa || e.touches.length !== 2) return;
  e.preventDefault();
  const k = Math.max(1, Math.min(4, dist2(e.touches) / lupa.d0)), [mx, my] = medio(e.touches);
  lupa.c.style.transform = `translate3d(${mx - lupa.m0[0]}px,${my - lupa.m0[1]}px,0) scale(${k})`;
  lupa.velo.style.opacity = Math.min(.85, (k - 1) * 1.2);
}, {passive: false});
const soltarLupa = e => {
  if (!lupa || e.touches.length > 1) return;
  const {img, c, velo} = lupa; lupa = null;
  c.style.transition = velo.style.transition = 'transform .32s cubic-bezier(.22,1,.36,1),opacity .32s';
  c.style.transform = ''; velo.style.opacity = 0;
  setTimeout(() => { c.remove(); velo.remove(); img.style.visibility = ''; }, 330);
};
document.addEventListener('touchend', soltarLupa); document.addEventListener('touchcancel', soltarLupa);

/* pantalla encendida mientras entrenas: el móvil no se bloquea entre series (se suelta al terminar o al salir) */
let candado = null;
async function pantallaEncendida() {
  const ses = typeof sesion === 'function' ? sesion() : null, toca = !document.hidden && state.vista === 'entreno' && ses && !ses.fin && ses.ejercicios?.length && ls.get('fr_pantalla', 1);
  try {
    if (toca && !candado && navigator.wakeLock) { candado = await navigator.wakeLock.request('screen'); candado.addEventListener('release', () => { candado = null; }); }
    else if (!toca && candado) { await candado.release(); candado = null; }
  } catch { candado = null; }
}
document.addEventListener('visibilitychange', pantallaEncendida);
document.addEventListener('click', () => setTimeout(pantallaEncendida, 300), true);
setInterval(pantallaEncendida, 15000);

/* barra inferior: deslizar el dedo por encima mueve la lente y, al soltar, cambia de pantalla (como Instagram) */
(() => {
  let ini = null, movido = false, sobre = null, ignorarHasta = 0;
  addEventListener('click', ev => { if (ev.isTrusted && Date.now() < ignorarHasta && ev.target.closest('.tabbar')) { ev.stopPropagation(); ev.preventDefault(); } }, true);
  const bar = () => $('.tabbar');
  const tabEn = x => [...document.querySelectorAll('.tabbar .tab')].find(t => { const r = t.getBoundingClientRect(); return x >= r.left && x <= r.right; });
  addEventListener('pointerdown', e => {
    const b = e.target.closest('.tabbar'); if (!b) return;
    ini = {x: e.clientX, id: e.pointerId}; movido = false; sobre = tabEn(e.clientX);
  }, true);
  addEventListener('pointermove', e => {
    if (!ini || e.pointerId !== ini.id) return;
    const b = bar(); if (!b) return;
    if (!movido && Math.abs(e.clientX - ini.x) < 8) return;
    movido = true; b.classList.add('arrastra');
    const rb = b.getBoundingClientRect(), w = parseFloat(getComputedStyle(b).getPropertyValue('--w')) || 64;
    const x = Math.max(5, Math.min(rb.width - w - 5, e.clientX - rb.left - w / 2));
    b.style.setProperty('--x', x + 'px');
    const t = tabEn(e.clientX);
    if (t !== sobre) { sobre?.classList.remove('toca-dedo'); sobre = t; t?.classList.add('toca-dedo'); navigator.vibrate?.(6); }
  }, true);
  const fin = e => {
    if (!ini) return;
    const b = bar(); b?.classList.remove('arrastra'); document.querySelectorAll('.tab.toca-dedo').forEach(t => t.classList.remove('toca-dedo'));
    if (movido) {
      const t = e.type === 'pointerup' ? tabEn(e.clientX) : null;
      /* el clic que llega justo después no debe repetir el cambio */
      ignorarHasta = Date.now() + 450;
      setTimeout(() => { if (t && t.dataset.vista !== state.vista) t.click(); else moverIndicador(); }, 0);
    }
    ini = null; movido = false;
  };
  addEventListener('pointerup', fin, true); addEventListener('pointercancel', fin, true);
})();

/* volver atrás deslizando desde el borde izquierdo, como en una app nativa.
   En los primeros píxeles decide la dirección: si es hacia la derecha, la página no se mueve en vertical
   y solo se desliza de lado, siguiendo al dedo en cada fotograma; si es vertical, se anula y hay scroll normal.
   Al soltar cuenta la velocidad: un golpe rápido vuelve aunque se haya recorrido poco.
   Solo con la app instalada: en Safari ese gesto ya es el «atrás» del navegador. */
(() => {
  const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (!instalada) return;
  let x0 = 0, y0 = 0, dx = 0, estado = '', boton = null, sy = 0, raf = 0, hist = [];
  const main = () => document.getElementById('main');
  const atras = () => (state.capa ? null : document.querySelector('#main .bv-b[data-accion], #main [aria-label="Volver"][data-accion]'));
  const pinta = () => { raf = 0; const m = main(); m.style.transform = `translate3d(${dx}px,0,0)`; m.style.boxShadow = `-12px 0 32px rgba(0,0,0,${(.12 * (1 - dx / innerWidth)).toFixed(3)})`; };
  addEventListener('touchstart', e => {
    const t = e.touches[0];
    estado = '';
    if (e.touches.length !== 1 || t.clientX > 28 || e.target.closest?.('.tabbar') || !(boton = atras())) return;
    x0 = t.clientX; y0 = t.clientY; dx = 0; sy = scrollY; estado = 'duda'; hist = [[performance.now(), 0]];
  }, {passive: true});
  addEventListener('touchmove', e => {
    if (!estado) return;
    const t = e.touches[0], mx = t.clientX - x0, my = t.clientY - y0;
    if (estado === 'duda') {
      if (Math.abs(mx) < 6 && Math.abs(my) < 6) return;
      if (mx > 0 && mx > Math.abs(my) * 1.2) { estado = 'lado'; document.documentElement.style.overflow = 'hidden'; const m = main(); m.style.transition = 'none'; m.style.willChange = 'transform'; }
      else { estado = ''; return; }
    }
    e.preventDefault();
    if (scrollY !== sy) scrollTo(0, sy);
    dx = Math.max(0, mx); hist.push([performance.now(), dx]); if (hist.length > 6) hist.shift();
    if (!raf) raf = requestAnimationFrame(pinta);
  }, {passive: false});
  const fin = () => {
    if (estado !== 'lado') { estado = ''; return; }
    estado = ''; cancelAnimationFrame(raf); raf = 0;
    const m = main(), [t1, x1] = hist[0], [t2, x2] = hist.at(-1), vel = (x2 - x1) / Math.max(1, t2 - t1); /* px por ms */
    const vale = dx > innerWidth * .35 || (vel > .45 && dx > 30);
    const resto = vale ? innerWidth - dx : dx, ms = Math.round(Math.min(320, Math.max(160, resto / Math.max(.8, Math.abs(vel)))));
    m.style.transition = `transform ${ms}ms cubic-bezier(.2,.9,.3,1), box-shadow ${ms}ms`;
    m.style.transform = vale ? `translate3d(${innerWidth}px,0,0)` : 'translate3d(0,0,0)';
    m.style.boxShadow = vale ? '-12px 0 32px rgba(0,0,0,0)' : '';
    setTimeout(() => {
      m.style.transition = 'none'; m.style.transform = ''; m.style.boxShadow = ''; m.style.willChange = ''; document.documentElement.style.overflow = '';
      if (vale) {
        boton?.click();
        /* la pantalla de antes entra desde un poco a la izquierda, como en iOS */
        if (!quieto.matches) main().animate([{transform: 'translate3d(-22%,0,0)', opacity: .7}, {transform: 'none', opacity: 1}], {duration: 260, easing: 'cubic-bezier(.2,.9,.3,1)'});
      }
    }, ms);
  };
  addEventListener('touchend', fin, {passive: true});
  addEventListener('touchcancel', fin, {passive: true});
})();

/* la barra de abajo siempre pegada abajo: en el iPhone, tras un scroll rápido, a veces se queda a media pantalla.
   Al acabar de moverse la página se comprueba y, si se ha ido de su sitio, se recoloca */
(() => {
  let t = 0;
  const mira = () => {
    const b = document.querySelector('.tabbar'); if (!b || getComputedStyle(b).display === 'none') return;
    const r = b.getBoundingClientRect(), abajo = (window.visualViewport?.height || innerHeight) + (window.visualViewport?.offsetTop || 0);
    if (abajo - r.bottom > 60) { b.style.display = 'none'; void b.offsetHeight; b.style.display = ''; }
  };
  const luego = () => { clearTimeout(t); t = setTimeout(mira, 180); };
  addEventListener('scroll', luego, {passive: true});
  addEventListener('touchend', luego, {passive: true});
  window.visualViewport?.addEventListener('resize', luego);
  window.visualViewport?.addEventListener('scroll', luego);
})();

/* mientras se hace scroll, los brillos decorativos se paran: todo el móvil para mover la página */
(() => {
  let t = 0; const h = document.documentElement;
  addEventListener('scroll', () => { if (!h.classList.contains('desliza')) h.classList.add('desliza'); clearTimeout(t); t = setTimeout(() => h.classList.remove('desliza'), 160); }, {passive: true});
})();

/* respuesta al tocar, igual en todo: al apoyar el dedo se hunde al instante (3 %), al soltar vuelve con un muelle corto.
   Se queda hundido un mínimo de 90 ms para que se vea aunque el toque sea rapidísimo; si el dedo se mueve, es scroll y se cancela.
   Va con la API de animaciones (propiedad «scale»), así no choca con las transiciones ni las transformaciones de cada botón. */
(() => {
  const QUE = 'button, [data-accion], [data-vista], label.cp-b, summary, .hit, .fila-l, .rk, .prow, .msj-f';
  const FILA = '.fila-l, .rk, .prow, .msj-f, .hit, .frow, .persona, .op, .av-f, .q-va, .ej-f';
  const NO = '.tab, input, textarea, select, .post-m, video, .rc-tira, .ex-h, [disabled], .hn-disp';
  let el = null, t0 = 0, x0 = 0, y0 = 0, anim = null, hundido = '.97';
  const tamano = e => { const r = e.getBoundingClientRect(); return r.width * r.height; };
  const soltar = (cancela) => {
    if (!el) return;
    const e = el, a = anim, k = hundido; el = null;
    const espera = cancela ? 0 : Math.max(0, 90 - (performance.now() - t0));
    setTimeout(() => {
      a?.cancel();
      if (!quieto.matches && e.isConnected) e.animate([{scale: k}, {scale: '1'}], MUELLE);
      e.classList.remove('pulsado');
    }, espera);
  };
  addEventListener('pointerdown', ev => {
    if (ev.button > 0) return;
    const e = ev.target.closest?.(QUE); if (!e || e.closest(NO) || e.matches(NO)) return;
    el = e; t0 = performance.now(); x0 = ev.clientX; y0 = ev.clientY;
    if (e.matches(FILA)) e.classList.add('pulsado');
    /* las piezas grandes (tarjetas enteras) se hunden menos */
    const k = hundido = tamano(e) > 60000 ? '.985' : '.97';
    if (!quieto.matches) anim = e.animate([{scale: '1'}, {scale: k}], {duration: 90, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards'});
  }, {passive: true, capture: true});
  addEventListener('pointermove', ev => { if (el && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 10) soltar(true); }, {passive: true, capture: true});
  addEventListener('pointerup', () => soltar(false), {passive: true, capture: true});
  addEventListener('pointercancel', () => soltar(true), {passive: true, capture: true});
  addEventListener('scroll', () => soltar(true), {passive: true, capture: true});
})();
