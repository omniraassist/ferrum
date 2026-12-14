/* GymClub · retos entre amigos. La clasificación la calcula el servidor con los entrenos guardados. */
const TIPOS_RETO = [['kg', 'Kilos', 'Kilos levantados en total'], ['kg_ej', 'Un ejercicio', 'Kilos en un ejercicio'], ['entrenos', 'Entrenos', 'Número de entrenos'], ['series', 'Series', 'Número de series']];
const unidadReto = t => t === 'entrenos' ? 'entrenos' : t === 'series' ? 'series' : 'kg';
const descReto = x => x.tipo === 'kg_ej' ? `Kilos en ${x.ejercicio}` : TIPOS_RETO.find(t => t[0] === x.tipo)?.[2] || '';
async function cargarRetos() {
  const a = state.amigos;
  try { a.retos = await pedir('retos?select=*,reto_gente(usuario,estado)&order=fin.desc&limit=50'); a.retosOk = true; }
  catch { a.retos = []; a.retosOk = false; return; }
  a.marcadores ||= {};
  await Promise.all(a.retos.filter(x => x.reto_gente.some(g => g.usuario === cuenta.uid && g.estado === 'dentro') && x.fin >= sumarDias(hoy, -14)).map(cargarMarcador));
}
async function cargarMarcador(x) {
  try { state.amigos.marcadores[x.id] = (await pedir('rpc/marcador_reto', {method: 'POST', body: {r: x.id}})).sort((p, q) => q.valor - p.valor); } catch {}
}
const quedanReto = x => { const n = Math.round((parseISO(x.fin) - parseISO(hoy)) / 864e5); return n < 0 ? 'Terminado' : n === 0 ? 'Último día' : n === 1 ? 'Queda 1 día' : `Quedan ${n} días`; };
const valorReto = (x, v) => x.tipo.startsWith('kg') ? `${fmt(Math.round(v))} kg` : `${fmt(v)} ${unidadReto(x.tipo)}`;
function vistaRetos() {
  const a = state.amigos;
  if (!a.retosOk) return '<div class="empty"><b>Retos entre amigos</b>Falta un paso en Supabase para activarlos.</div>';
  const mio = x => x.reto_gente.find(g => g.usuario === cuenta.uid), inv = a.retos.filter(x => mio(x)?.estado === 'invitado' && x.fin >= hoy);
  const act = a.retos.filter(x => mio(x)?.estado === 'dentro' && x.fin >= hoy), fin = a.retos.filter(x => mio(x)?.estado === 'dentro' && x.fin < hoy).slice(0, 6);
  const fila = x => { const m = a.marcadores?.[x.id] || [], yo = m.findIndex(r => r.usuario === cuenta.uid), lider = m[0];
    return `<button class="reto-f" data-accion="ver-reto" data-id="${esc(x.id)}"><span><b>${esc(x.titulo)}</b><small>${esc(descReto(x))} · ${quedanReto(x)}</small></span><span class="num">${x.fin < hoy ? (lider ? (lider.usuario === cuenta.uid ? 'Has ganado tú' : `Ganó ${esc(nombreDe(lider.usuario))}`) : '') : yo >= 0 ? `${yo + 1}.º de ${m.length}` : ''}</span>${ICON_RIGHT}</button>`; };
  return `<button class="apuntar" style="width:100%;margin-bottom:18px" data-accion="nuevo-reto">Crear un reto</button>
    ${inv.map(x => `<section class="aviso-gym"><div><span>${esc(nombreDe(x.creador))} te reta</span></div><p>${esc(x.titulo)}</p><small>${esc(descReto(x))} · hasta el ${fechaCorta(x.fin)}</small><div class="row2" style="margin-top:12px"><button class="ghost" data-accion="reto-no" data-id="${esc(x.id)}">Ahora no</button><button class="apuntar" data-accion="reto-si" data-id="${esc(x.id)}">Aceptar</button></div></section>`).join('')}
    ${act.length ? `<div class="sec-h" style="margin-top:6px"><h2>En marcha</h2></div><div class="rows">${act.map(fila).join('')}</div>` : !inv.length ? '<div class="empty"><b>Reta a tus amigos</b>Kilos, un ejercicio, entrenos o series: tú pones la fecha final y quién se apunta.</div>' : ''}
    ${fin.length ? `<div class="sec-h"><h2>Terminados</h2></div><div class="rows">${fin.map(fila).join('')}</div>` : ''}`;
}
function vistaReto(id) {
  const a = state.amigos, x = a.retos?.find(r => r.id === id);
  if (!x) return barraVolver('volver-reto', 'Reto') + '<div class="empty">Este reto ya no existe.</div>';
  const m = a.marcadores?.[id], mx = Math.max(1, ...(m || []).map(r => +r.valor)), creo = x.creador === cuenta.uid, pend = x.reto_gente.filter(g => g.estado === 'invitado');
  return `${barraVolver('volver-reto', 'Reto')}
    <section class="reto-cab"><span class="label">${esc(descReto(x))}</span><h1 class="tit">${esc(x.titulo)}</h1><p>${fechaCorta(x.inicio)} – ${fechaCorta(x.fin)} · ${quedanReto(x)}</p></section>
    ${m ? `<div class="clasif-reto">${m.map((r, i) => `<button data-accion="perfil" data-u="${esc(r.usuario)}" class="${r.usuario === cuenta.uid ? 'yo' : ''}"><span class="num">${i + 1}</span>${avatar(nombreDe(r.usuario), r.usuario)}<span class="mk"><b>${esc(r.usuario === cuenta.uid ? 'Tú' : nombreDe(r.usuario))}</b><span class="barra"><i style="width:${(r.valor / mx * 100).toFixed(1)}%"></i></span></span><span class="num v">${valorReto(x, +r.valor)}</span></button>`).join('')}</div>` : '<div class="empty esq" style="height:180px"></div>'}
    ${pend.length ? `<p class="note">Sin contestar: ${pend.map(g => esc(nombreDe(g.usuario))).join(', ')}</p>` : ''}
    <p class="note">Cuenta lo que apuntáis entre esas fechas. Lo calcula el servidor con los entrenos guardados: series imposibles y entrenos importados no suman.</p>
    <div class="salir">${creo && x.fin >= hoy ? `<button class="ghost" data-accion="reto-invitar" data-id="${esc(id)}">Invitar a más gente</button>` : ''}<button class="chip danger${state.retoSeguro === id ? ' sure' : ''}" data-accion="${creo ? 'reto-borrar' : 'reto-salir'}" data-id="${esc(id)}">${state.retoSeguro === id ? '¿Seguro? Toca otra vez' : creo ? 'Borrar el reto' : 'Salir del reto'}</button></div>`;
}
function capaRetoNuevo(c) {
  const sel = c.con ||= new Set();
  return `<form class="hoja campos" data-form="reto-nuevo"><div class="capa-txt"><b>Nuevo reto</b></div>
    <input class="campo" name="titulo" maxlength="60" placeholder="Ej. Sentadilla de diciembre" autocomplete="off" value="${esc(c.titulo || '')}" aria-label="Nombre del reto">
    <div class="seg" style="--n:4;margin:0">${TIPOS_RETO.map(([k, n]) => `<button type="button" data-accion="reto-tipo" data-t="${k}" aria-pressed="${(c.tr || 'kg') === k}">${n}</button>`).join('')}</div>
    ${(c.tr || 'kg') === 'kg_ej' ? `<input class="campo" name="ejercicio" maxlength="40" placeholder="Ejercicio, por ejemplo sentadilla" autocomplete="off" value="${esc(c.ejercicio || '')}" aria-label="Ejercicio">` : ''}
    <div class="seg" style="--n:3;margin:0">${[[7, '1 semana'], [14, '2 semanas'], [30, '1 mes']].map(([d, n]) => `<button type="button" data-accion="reto-dias" data-d="${d}" aria-pressed="${(c.dias || 14) === d}">${n}</button>`).join('')}</div>
    ${chipsCon(sel)}
    <button class="apuntar" type="submit">Crear y retar</button><button type="button" class="op fin" style="text-align:center" data-accion="cerrar-capa">Cancelar</button></form>`;
}
function guardarFormReto() { const f = $('[data-form=reto-nuevo]'), c = state.capa; if (!f || !c) return; c.titulo = f.titulo.value; if (f.ejercicio) c.ejercicio = f.ejercicio.value; }
async function crearReto(f) {
  const c = state.capa, titulo = f.titulo.value.trim(), tipo = c.tr || 'kg', ejercicio = f.ejercicio?.value.trim() || null, dias = c.dias || 14;
  if (titulo.length < 3) { toast('Ponle nombre', 'Mínimo 3 letras'); return; }
  if (tipo === 'kg_ej' && (!ejercicio || ejercicio.length < 3)) { toast('Falta el ejercicio', 'Por ejemplo sentadilla'); return; }
  document.activeElement?.blur();
  try {
    const [x] = await pedir('retos?select=id', {method: 'POST', prefer: 'return=representation', body: {creador: cuenta.uid, titulo, tipo, ejercicio, inicio: hoy, fin: sumarDias(hoy, dias - 1)}});
    await pedir('reto_gente', {method: 'POST', prefer: 'return=minimal', body: [{reto: x.id, usuario: cuenta.uid, estado: 'dentro'}, ...[...c.con].map(usuario => ({reto: x.id, usuario, estado: 'invitado'}))]});
    state.capa = null; pintarCapa(); await cargarRetos(); state.amigos.reto = x.id; render(true); scrollTo(0, 0);
    toast('Reto creado', c.con.size ? `Has retado a ${c.con.size === 1 ? '1 persona' : `${c.con.size} personas`}` : 'Invita a alguien para competir');
  } catch { toast('No se ha creado', 'Revisa la conexión'); }
}
async function invitarReto(id, sel) {
  const x = state.amigos.retos.find(r => r.id === id), ya = new Set(x.reto_gente.map(g => g.usuario)), nuevos = [...sel].filter(u => !ya.has(u));
  if (!nuevos.length) return;
  try { await pedir('reto_gente', {method: 'POST', prefer: 'return=minimal', body: nuevos.map(usuario => ({reto: id, usuario, estado: 'invitado'}))}); await cargarRetos(); render(true); toast('Invitados', `${nuevos.length} más`); }
  catch { toast('Sin conexión', 'No se ha invitado'); }
}
async function contestarReto(id, si) {
  try {
    if (si) await pedir(`reto_gente?reto=eq.${id}&usuario=eq.${cuenta.uid}`, {method: 'PATCH', prefer: 'return=minimal', body: {estado: 'dentro'}});
    else await pedir(`reto_gente?reto=eq.${id}&usuario=eq.${cuenta.uid}`, {method: 'DELETE'});
    await cargarRetos(); if (si) state.amigos.reto = id; render(true);
  } catch { toast('Sin conexión', 'Inténtalo otra vez'); }
}
