/* GymClub · mudanza de GitHub Pages a Cloudflare Pages.
   En la dirección antigua: los enlaces compartidos saltan solos a la nueva y quien tiene cuenta ve un aviso con un botón
   que le lleva a la nueva con la sesión ya iniciada (las cuentas sin email no podrían volver a entrar de otra forma).
   En la nueva: recoge esa sesión y la deja guardada. */
const NUEVA = 'https://gymclub-bez.pages.dev/';
const VIEJA = location.hostname.endsWith('github.io');

addEventListener('DOMContentLoaded', async function recogerTraslado() {
  const m = location.hash.match(/traslado=([^&]+)/);
  if (VIEJA || !m) return;
  history.replaceState(null, '', location.pathname + location.search);
  if (cuenta?.token) return;
  try {
    const j = await pedirAuth('token?grant_type=refresh_token', {body: {refresh_token: decodeURIComponent(m[1])}});
    guardarCuenta(j);
    const [p] = await pedir(`perfiles?select=nombre&id=eq.${cuenta.uid}`);
    if (p?.nombre) { cuenta.nombre = p.nombre; ls.set('fr_cuenta', cuenta); }
    ls.set('fr_privacidad', PRIVACIDAD);
    location.reload();
  } catch { toast('No se ha podido traer tu sesión', 'Entra con tu email y tu contraseña'); }
});

/* ¿responde la dirección nueva? Hay días en que las operadoras bloquean sus IP: entonces esta se queda como app de reserva */
async function nuevaResponde() {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 4000);
  try { await fetch(NUEVA + 'manifest.webmanifest', {mode: 'no-cors', cache: 'no-store', signal: c.signal}); return true; }
  catch { return false; } finally { clearTimeout(t); }
}
addEventListener('DOMContentLoaded', async function avisoMudanza() {
  if (!VIEJA) return;
  if (!await nuevaResponde()) return;
  /* quien llega por un enlace compartido o sin cuenta va directo a la nueva */
  if (!cuenta?.token) { location.replace(NUEVA + location.search); return; }
  if (ls.get('fr_mudanza_luego', 0) > Date.now()) return;
  const d = document.createElement('div');
  d.className = 'mud';
  d.innerHTML = `<div class="mud-in"><span class="logo" style="--t:84px"><b>gym<br>club</b></span>
    <h1>gymclub<br>se <em>muda.</em></h1>
    <p>Estrenamos casa: una dirección más rápida y fiable. Tus entrenos, tu perfil y tus fotos vienen contigo.</p>
    <button class="apuntar" id="mud-ir">Ir a la nueva gymclub</button>
    <ol><li>Toca el botón: entrarás ya con tu cuenta.</li><li>En Safari, toca <b>Compartir → Añadir a pantalla de inicio</b>.</li><li>Borra el icono antiguo de gymclub.</li></ol>
    <button class="mud-luego" id="mud-luego">Ahora no</button></div>`;
  document.body.append(d);
  d.querySelector('#mud-ir').onclick = () => {
    const r = cuenta?.refresh;
    /* la sesión pasa a la nueva y se borra de aquí, para que las dos no se pisen al renovarse */
    ls.set('fr_cuenta', null);
    location.href = NUEVA + (r ? `#traslado=${encodeURIComponent(r)}` : '');
  };
  d.querySelector('#mud-luego').onclick = () => { ls.set('fr_mudanza_luego', Date.now() + 864e5); d.remove(); };
});
