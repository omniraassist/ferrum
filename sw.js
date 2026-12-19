// gymclub: la app se abre siempre desde su copia guardada, completa y de una sola versión, sin esperar a la red.
// Las versiones nuevas llegan por detrás: el móvil ve que sw.js ha cambiado, guarda la versión entera y entonces recarga.
// Así abre al instante y también cuando la web no responde (sin cobertura o con la IP bloqueada por la operadora).
const CACHE = 'gymclub-v180';
const ARCHIVOS = ['./', './index.html', './iconos.js', './manifest.webmanifest', './estilo.css', './oscuro.css', './fuentes/fuentes.css', './fuentes/inter-tight-latin.woff2', './fuentes/inter-tight-latin-ext.woff2', './privacidad.html', './terminos.html', './cuerpo.js', './emblemas.js', './stories.js', './social.js', './extras.js', './fluidez.js', './nutricion.js', './panel.js', './retos.js', './fotosprogreso.js', './bienvenida.js', './moderacion.js', './biblioteca.js', './programas.js', './historias.js', './metricas.js', './recorte.js', './video.js', './mensajes.js', './mudanza.js', './fotos/espalda.jpg', './fotos/muerto.jpg', './fotos/sala.jpg', './gymclub-180.png', './gymclub-192.png', './gymclub-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(ARCHIVOS.map(async a => {
    const r = await fetch(a, {cache: 'reload'});
    if (!r.ok) throw new Error(a + ' ' + r.status);
    await c.put(a, await limpia(r));
  }))).then(() => self.skipWaiting()));
});
/* una respuesta que viene de una redirección no vale para abrir una página: se guarda sin esa marca */
async function limpia(r) { return r.redirected ? new Response(await r.blob(), {status: 200, headers: r.headers}) : r; }
/* la red, con un límite de tiempo: una conexión bloqueada no da error, se queda esperando */
function red(req, ms = 8000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  return fetch(req, {cache: 'no-cache', signal: c.signal}).finally(() => clearTimeout(t));
}

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('fonts.googleapis.com') || url.hostname.endsWith('fonts.gstatic.com')) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)); return res;
    })));
    return;
  }
  if (url.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), nav = req.mode === 'navigate';
    /* la página de la app es la misma con cualquier enlace (?p=…, ?u=…); las legales, por su nombre con o sin .html */
    const legal = /\/(privacidad|terminos)(\.html)?$/.exec(url.pathname);
    const copia = legal ? await c.match(`./${legal[1]}.html`) : nav ? await c.match('./') : await c.match(req, {ignoreSearch: true});
    if (copia) return copia;
    try { return await red(req.url); } catch (err) { if (nav) { const p = await c.match('./'); if (p) return p; } throw err; }
  })());
});

self.addEventListener('push', e => {
  const d = e.data ? e.data.json() : {};
  /* la notificación y un punto en el icono de la app hasta que se abra */
  e.waitUntil(Promise.all([self.registration.showNotification(d.titulo || 'gymclub', {body: d.cuerpo || '', icon: './gymclub-192.png', badge: './gymclub-192.png'}), self.navigator.setAppBadge?.().catch(() => {})]));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type: 'window'}).then(cs => cs[0] ? cs[0].focus() : self.clients.openWindow('./')));
});
