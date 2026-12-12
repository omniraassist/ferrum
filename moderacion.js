/* GymClub · moderación (solo el administrador) y cola para publicar sin cobertura. */
async function abrirModeracion() {
  state.capa = {tipo: 'moderar', datos: null}; pintarCapa();
  try { state.capa.datos = await pedir('rpc/admin_denuncias', {method: 'POST', body: {}}); } catch { state.capa.error = 'Falta un paso en Supabase o no hay conexión.'; }
  if (state.capa?.tipo === 'moderar') pintarCapa();
}
function capaModerar(c) {
  const d = c.datos, cab = '<div class="gym-sel-h"><h2>Moderación</h2><button class="mini" data-accion="cerrar-capa">Cerrar</button></div>';
  if (c.error) return `<div class="gym-sel">${cab}<p class="note">${esc(c.error)}</p></div>`;
  if (!d) return `<div class="gym-sel">${cab}<div class="empty esq"></div></div>`;
  const btn = (tipo, id, accion, t, cl = 'mini') => `<button class="${cl}" data-accion="moderar" data-t="${tipo}" data-id="${esc(id)}" data-a="${accion}">${t}</button>`;
  return `<div class="gym-sel">${cab}<div class="mod">
    <div class="sec-h" style="margin-top:4px"><h2>Fotos y vídeos</h2><span class="r">${d.medios.length}</span></div>
    ${d.medios.length ? d.medios.map(m => `<div class="mod-m"><div class="mod-f">${m.tipo === 'video' ? `<video src="${urlMedio(m.ruta)}" controls playsinline preload="metadata"></video>` : `<img src="${urlMedio(m.ruta)}" alt="">`}</div>
      <div><b>${esc(m.nombre)}</b><small>${esc(m.titulo || '')} · ${m.n} ${m.n === 1 ? 'denuncia' : 'denuncias'} · ${m.oculto ? 'oculta' : 'visible'}</small>
      <div class="mod-b">${m.oculto ? btn('medio', m.id, 'mostrar', 'Volver a mostrar') : btn('medio', m.id, 'ocultar', 'Ocultar', 'mini neg')}${btn('medio', m.id, 'descartar', 'Descartar')}</div></div></div>`).join('') : '<p class="note">Nada denunciado.</p>'}
    <div class="sec-h"><h2>Personas</h2><span class="r">${d.usuarios.length}</span></div>
    ${d.usuarios.length ? d.usuarios.map(u => `<div class="mod-u"><button class="quien" data-accion="mod-perfil" data-u="${esc(u.id)}">${avatar(u.nombre, u.id)}<span class="mid"><b>${esc(u.nombre)}</b><small>${u.n} ${u.n === 1 ? 'denuncia' : 'denuncias'}${(u.motivos || []).length ? ` · ${u.motivos.map(esc).join(', ')}` : ''}</small></span></button>${btn('usuario', u.id, 'descartar', 'Descartar')}</div>`).join('') : '<p class="note">Nadie denunciado.</p>'}
    <p class="note">Para borrar una cuenta que no cumple las normas: Supabase → Authentication → Users.</p></div></div>`;
}
async function moderar(tipo, ref, accion) {
  try { await pedir('rpc/admin_moderar', {method: 'POST', body: {tipo, ref, accion}}); toast('Hecho', accion === 'ocultar' ? 'Ya no la ve nadie' : accion === 'mostrar' ? 'Vuelve a verse' : 'Denuncia descartada'); }
  catch { toast('No se ha podido', 'Revisa la conexión'); }
  abrirModeracion();
}

/* ---------- publicar sin cobertura: la publicación y sus fotos esperan en el móvil ---------- */
const bd = () => new Promise((ok, mal) => { const r = indexedDB.open('gymclub', 1); r.onupgradeneeded = () => r.result.createObjectStore('cola', {keyPath: 'ses'}); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
async function colaHacer(modo, f) { const db = await bd(); return new Promise((ok, mal) => { const t = db.transaction('cola', modo), q = f(t.objectStore('cola')); t.oncomplete = () => ok(q?.result); t.onerror = () => mal(t.error); }); }
const colaPoner = x => colaHacer('readwrite', s => s.put(x));
const colaQuitar = ses => colaHacer('readwrite', s => s.delete(ses));
const colaTodo = () => colaHacer('readonly', s => s.getAll());
const sinRed = e => e instanceof TypeError || !navigator.onLine;
let colaEnMarcha = false;
async function procesarCola() {
  if (colaEnMarcha || !navigator.onLine || !cuenta?.nombre) return;
  colaEnMarcha = true;
  try {
    for (const x of await colaTodo()) {
      const s = state.sesiones.find(y => y.id === x.ses);
      if (!s) { await colaQuitar(x.ses); continue; }
      const ses = clone(s); if (x.texto) ses.texto = x.texto; if (x.privada) ses.privada = true;
      if (!await publicar(ses, true)) break;
      const id = await idPublicacion(ses.id).catch(() => '');
      if (id && x.con?.length) await guardarCon(id, [], new Set(x.con)).catch(() => {});
      await colaQuitar(x.ses);
      if (id && x.fotos?.length) await subirVarios(id, x.fotos.map((b, i) => new File([b], `foto-${i}.${b.type.includes('video') ? 'mp4' : 'jpg'}`, {type: b.type})));
      else toast('Publicada al volver la cobertura', ses.titulo);
    }
  } catch {}
  colaEnMarcha = false; state.enCola = new Set((await colaTodo().catch(() => [])).map(x => x.ses)); render();
}
addEventListener('online', () => setTimeout(procesarCola, 1500));
