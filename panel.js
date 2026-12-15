/* gymclub · panel para gimnasios: el staff ve cómo usan la app sus socios, publica avisos y pone el reto del mes con premio. */
async function cargarPanel() {
  const a = state.amigos;
  try { [a.avisosGym, a.retosGym] = await Promise.all([pedir(`avisos_gym?select=*&hasta=gte.${hoy}&order=creado.desc&limit=200`), pedir(`retos_gym?select=*&mes=eq.${hoy.slice(0, 7)}`)]); a.panelOk = true; }
  catch { a.avisosGym = []; a.retosGym = []; a.panelOk = false; }
}
const idGym = t => gymPor(t)?.id || t || '';
const avisosDeGym = id => (state.amigos.avisosGym || []).filter(x => x.gym === id && x.hasta >= hoy);
const retoDeGym = id => (state.amigos.retosGym || []).find(x => x.gym === id && x.mes === hoy.slice(0, 7));
const misGymsStaff = () => { const a = state.amigos, mio = idGym(miGym()); const l = (a.staff || []).filter(s => s.usuario === cuenta?.uid).map(s => s.gym); if (cuenta?.uid === ADMIN && mio) l.unshift(mio); return [...new Set(l)].filter(Boolean); };
/* avisos del gimnasio de cada uno, arriba del inicio hasta que los cierra */
function avisosInicio() {
  const id = idGym(miGym()), vistos = ls.get('fr_avisos_gym', []);
  return avisosDeGym(id).filter(x => !vistos.includes(x.id)).slice(0, 2).map(x => `<section class="aviso-ini"><i aria-hidden="true"></i><p><span>${esc(nombreGym(x.gym))} · ${hace(x.creado)}</span>${esc(x.texto)}</p><button class="ib" data-accion="cerrar-aviso-gym" data-id="${esc(x.id)}" aria-label="Cerrar aviso">${ICON_X}</button></section>`).join('');
}
/* semanas (lunes) en que entrenó alguien */
const semanasDe = uid => new Set(uid === cuenta?.uid ? misSemanas() : state.amigos.gente?.find(g => g.id === uid)?.resumen?.semanas || []);
function vistaPanel(id) {
  const a = state.amigos, g = GYMS.find(x => x.id === id), nombre = g?.n || id, gente = (a.gente || []).filter(x => idGym(x.gimnasio) === id);
  const nums = gente.map(x => ({x, n: numeros(x.id)})), activos = nums.filter(y => y.n.activo), sem = lunesDe(hoy);
  const ses = nums.reduce((s, y) => s + (y.x.id === cuenta.uid ? semanaActual().series && state.sesiones.filter(z => conSets(z) && z.fecha >= sem).length : a.stats?.get(y.x.id)?.semana === sem ? a.stats.get(y.x.id).ses_sem : 0), 0);
  const kg = nums.reduce((s, y) => s + y.n.vol, 0), mes = hoy.slice(0, 7), nuevos = gente.filter(x => String(x.creado || '').startsWith(mes)).length;
  const semanas = [...Array(8)].map((_, i) => sumarDias(sem, (i - 7) * 7)), porSem = semanas.map(l => gente.filter(x => semanasDe(x.id).has(l)).length), mx = Math.max(1, ...porSem, gente.length);
  /* venían y han dejado de venir: entrenaron alguna de las 4 semanas anteriores y ninguna de las 2 últimas */
  const recientes = [sem, sumarDias(sem, -7)], antes = [2, 3, 4, 5].map(i => sumarDias(sem, -7 * i));
  const perdidos = gente.filter(x => { const s = semanasDe(x.id); return !recientes.some(l => s.has(l)) && antes.some(l => s.has(l)); });
  const reto = retoDeGym(id), avs = avisosDeGym(id), top = [...nums].sort((p, q) => q.n.vol - p.n.vol).filter(y => y.n.vol > 0).slice(0, 5);
  const kpi = (t, v, s = '') => `<div><span class="label">${t}</span><b class="num">${v}</b>${s ? `<em class="baja">${s}</em>` : ''}</div>`;
  return `${barraVolver('volver-panel', 'Panel del staff')}
    <section class="panel-h">${g ? logoGym(g) : ''}<div><b>${esc(nombre)}</b><small>Datos de los socios que usan gymclub</small></div></section>
    ${!a.panelOk ? '<div class="aviso">Falta un paso en Supabase para publicar avisos y retos. Lo demás ya funciona.</div>' : ''}
    <div class="kpis">${kpi('Socios en gymclub', gente.length, nuevos ? `+${nuevos} este mes` : '')}${kpi('Activos esta semana', activos.length, gente.length ? `${Math.round(activos.length / gente.length * 100)} %` : '')}${kpi('Entrenos esta semana', ses)}${kpi('Kilos esta semana', fmt(Math.round(kg)))}</div>
    <div class="sec-h"><h2>Socios activos por semana</h2></div>
    <div class="semana-n">${porSem.map((n, i) => `<span><i style="height:${Math.max(3, n / mx * 100).toFixed(0)}%" class="${i === 7 ? 'ok' : ''}"></i><small class="num">${i === 7 ? 'esta' : fechaCorta(semanas[i]).replace(/ .*/, '')}</small></span>`).join('')}</div>
    <div class="sec-h"><h2>Reto de ${MESES[+mes.slice(5) - 1]}</h2></div>
    ${retoGym(id)}
    ${a.panelOk ? `<form class="campos" data-form="reto-gym" data-g="${esc(id)}"><div class="row2"><input class="campo" name="meta" inputmode="numeric" placeholder="Meta en kg" value="${reto ? reto.meta : ''}" aria-label="Meta en kilos"><input class="campo" name="premio" maxlength="120" placeholder="Premio (opcional)" value="${esc(reto?.premio || '')}" aria-label="Premio"></div><button class="apuntar" type="submit">${reto ? 'Cambiar el reto' : 'Poner reto oficial'}</button>${reto ? `<button type="button" class="ghost" data-accion="quitar-reto-gym" data-g="${esc(id)}">Quitar y volver a las metas automáticas</button>` : ''}</form>` : ''}
    <div class="sec-h"><h2>Avisos a los socios</h2></div>
    ${a.panelOk ? `<form class="campos" data-form="aviso-gym" data-g="${esc(id)}"><textarea class="nota-ej" name="texto" maxlength="280" rows="3" placeholder="Ej. El sábado abrimos de 9 a 14 h" aria-label="Texto del aviso"></textarea><div class="seg" style="--n:3;margin:0">${[[3, '3 días'], [7, '1 semana'], [14, '2 semanas']].map(([d, t]) => `<button type="button" data-accion="dias-aviso" data-d="${d}" aria-pressed="${(state.diasAviso || 7) === d}">${t}</button>`).join('')}</div><button class="apuntar" type="submit">Publicar y avisar</button><p class="note" style="margin:0">Les llega una notificación a los ${gente.length} socios con gymclub y lo ven arriba del inicio.</p></form>
      ${avs.length ? `<div class="rows">${avs.map(x => `<div class="frow"><span class="mid"><span class="tt" style="font-weight:500">${esc(x.texto)}</span><span class="meta">Hasta el ${fechaCorta(x.hasta)}</span></span><span class="rt"><button class="del" data-accion="borrar-aviso-gym" data-id="${esc(x.id)}">Quitar</button></span></div>`).join('')}</div>` : ''}` : ''}
    ${perdidos.length ? `<div class="sec-h"><h2>Han dejado de venir</h2><span class="r">${perdidos.length}</span></div><p class="note" style="margin:0 0 8px">Entrenaban hace unas semanas y llevan dos sin apuntar nada.</p><div class="rows">${perdidos.map(x => `<button class="rk ava-rk" data-accion="perfil" data-u="${esc(x.id)}"><span class="p"></span>${avatar(x.nombre, x.id)}<span class="mid"><b>${esc(x.nombre)}</b><small>Último: semana del ${fechaCorta([...semanasDe(x.id)].sort().at(-1))}</small></span><span></span></button>`).join('')}</div>` : ''}
    ${top.length ? `<div class="sec-h"><h2>Los que más mueven</h2></div><div class="rows">${top.map((y, i) => `<button class="rk ava-rk" data-accion="perfil" data-u="${esc(y.x.id)}"><span class="p num">${i + 1}</span>${avatar(y.x.nombre, y.x.id)}<span class="mid"><b>${esc(y.x.nombre)}</b></span><span class="v num">${fmt(y.n.vol)}<small>kg</small></span></button>`).join('')}</div>` : ''}
    ${seccionVerifGym(id)}
    <p class="note">Solo cuentan los socios que han elegido ${esc(nombre)} como su gimnasio en gymclub.</p>`;
}
async function publicarAvisoGym(f) {
  const texto = f.texto.value.trim(); if (!texto) return;
  document.activeElement?.blur();
  try { await pedir('avisos_gym', {method: 'POST', prefer: 'return=minimal', body: {gym: f.dataset.g, autor: cuenta.uid, texto, hasta: sumarDias(hoy, state.diasAviso || 7)}}); await cargarPanel(); render(true); toast('Aviso publicado', 'Les llega a tus socios'); }
  catch { toast('No se ha publicado', 'Revisa la conexión'); }
}
async function guardarRetoGym(f) {
  const meta = Math.round(num(f.meta.value) || 0), premio = f.premio.value.trim() || null;
  if (!(meta >= 1000 && meta <= 1e8)) { toast('Revisa la meta', 'Pon los kilos del reto, mínimo 1.000'); return; }
  document.activeElement?.blur();
  try { await pedir('retos_gym?on_conflict=gym,mes', {method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: {gym: f.dataset.g, mes: hoy.slice(0, 7), meta, premio, autor: cuenta.uid}}); await cargarPanel(); render(true); toast('Reto guardado', `${miles(meta)} kg`); }
  catch { toast('No se ha guardado', 'Revisa la conexión'); }
}
