/* ---------- reproductor de vídeo, como en Instagram ----------
   Sin controles del sistema: empieza solo (sin sonido y en bucle) cuando está a la vista y se para al salir.
   Un toque activa o quita el sonido de todos los vídeos; el altavoz pequeño y la barra fina dicen cómo va. */
const VIG = {mudo: true, vistos: new WeakSet()};
const ICON_VIG_MUDO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4zM22 9l-6 6M16 9l6 6"/></svg>';
const ICON_VIG_SON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const vigUI = () => `<button class="vig-son" data-accion="vig-son" aria-label="${VIG.mudo ? 'Activar sonido' : 'Quitar sonido'}">${VIG.mudo ? ICON_VIG_MUDO : ICON_VIG_SON}</button><i class="vig-bar" aria-hidden="true"><b></b></i>`;
const vigObs = 'IntersectionObserver' in window ? new IntersectionObserver(l => {
  for (const e of l) { const v = e.target; if (e.isIntersecting && e.intersectionRatio >= .6) { v.muted = VIG.mudo; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); } else v.pause(); }
}, {threshold: [0, .6]}) : null;
function vigPreparar(v) {
  if (VIG.vistos.has(v)) return; VIG.vistos.add(v);
  v.muted = VIG.mudo; v.removeAttribute('controls'); v.playsInline = true; v.loop = true;
  if (vigObs) vigObs.observe(v); else v.play().catch(() => {});
  /* si termina de cargar cuando ya está en pantalla, que arranque igual */
  const siVisible = () => { const r = v.getBoundingClientRect(), dentro = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); if (r.height && dentro / r.height >= .6 && v.paused) { v.muted = VIG.mudo; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); } };
  v.addEventListener('loadeddata', siVisible); v.addEventListener('canplay', siVisible);
}
/* cualquier vídeo nuevo en pantalla (feed, perfil, hojas) entra solo */
new MutationObserver(() => document.querySelectorAll('video.vig').forEach(vigPreparar)).observe(document.documentElement, {childList: true, subtree: true});
addEventListener('DOMContentLoaded', () => document.querySelectorAll('video.vig').forEach(vigPreparar));
/* la barra fina de progreso */
(function barra() {
  document.querySelectorAll('video.vig').forEach(v => { if (!v.paused && v.duration) { const b = v.parentElement?.querySelector('.vig-bar b'); if (b) b.style.width = `${v.currentTime / v.duration * 100}%`; } });
  requestAnimationFrame(barra);
})();
/* tocar el vídeo: sonido sí o no, en todos a la vez */
function vigSonido() {
  VIG.mudo = !VIG.mudo;
  document.querySelectorAll('video.vig').forEach(v => { v.muted = VIG.mudo; if (!VIG.mudo && !v.paused) v.play().catch(() => {}); });
  document.querySelectorAll('.vig-son').forEach(b => { b.innerHTML = VIG.mudo ? ICON_VIG_MUDO : ICON_VIG_SON; b.setAttribute('aria-label', VIG.mudo ? 'Activar sonido' : 'Quitar sonido'); b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta'); });
}
addEventListener('click', e => {
  const v = e.target.closest?.('video.vig'); if (!v) return;
  e.preventDefault(); vigSonido();
}, true);
/* al cambiar de app, todo en pausa */
document.addEventListener('visibilitychange', () => { if (document.hidden) document.querySelectorAll('video.vig').forEach(v => v.pause()); });
