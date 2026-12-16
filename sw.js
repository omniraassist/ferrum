// gymclub: la app abre sin conexión. La página se pide primero a la red para recibir actualizaciones.
const CACHE = 'gymclub-v177';
const ARCHIVOS = ['./', './index.html', './iconos.js', './manifest.webmanifest', './estilo.css', './oscuro.css', './fuentes/fuentes.css', './fuentes/inter-tight-latin.woff2', './fuentes/inter-tight-latin-ext.woff2', './privacidad.html', './terminos.html', './cuerpo.js', './emblemas.js', './stories.js', './social.js', './extras.js', './fluidez.js', './nutricion.js', './panel.js', './retos.js', './fotosprogreso.js', './bienvenida.js', './moderacion.js', './biblioteca.js', './programas.js', './historias.js', './metricas.js', './recorte.js', './video.js', './mensajes.js', './mudanza.js', './fotos/espalda.jpg', './fotos/muerto.jpg', './fotos/sala.jpg', './gymclub-180.png', './gymclub-192.png', './gymclub-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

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
  e.respondWith(fetch(req.url, {cache: 'no-cache'}).then(res => {
    const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)); return res;
  }).catch(() => caches.match(req).then(hit => hit || caches.match('./index.html'))));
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
