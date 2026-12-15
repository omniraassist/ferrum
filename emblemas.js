/* gymclub · mérito: nivel, emblemas y obsequios. Todo se calcula de lo entrenado; nada depende de la suerte. */
const hash = t => { let h = 2166136261; for (const c of String(t)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 2 ** 32; };

function rachaSemanas(ss = state.sesiones) {
  const semanas = new Set(ss.filter(s => conSets(s) && !s.importada).map(s => lunesDe(s.fecha)));
  let l = lunesDe(hoy), n = 0;
  if (!semanas.has(l)) l = sumarDias(l, -7);
  while (semanas.has(l)) { n++; l = sumarDias(l, -7); }
  return n;
}
/* la racha de hoy puede romperse, pero un emblema ganado no se quita: cuenta la mejor racha de siempre */
function mejorRacha(ss) {
  const ls_ = [...new Set(ss.filter(conSets).map(s => lunesDe(s.fecha)))].sort();
  let mejor = 0, n = 0, antes = '';
  for (const l of ls_) { n = antes && sumarDias(antes, 7) === l ? n + 1 : 1; antes = l; mejor = Math.max(mejor, n); }
  return mejor;
}
const objetivoSemana = () => ls.get('fr_objetivo', 3);
const metasFuerza = () => ls.get('fr_metas', []);
function datosSemana(lunes, todas = state.sesiones) {
  const fin = sumarDias(lunes, 6), ss = todas.filter(s => conSets(s) && s.fecha >= lunes && s.fecha <= fin), st = ss.map(statsSesion);
  return {dias: new Set(ss.map(s => s.fecha)).size, series: st.reduce((a, x) => a + x.series, 0), vol: st.reduce((a, x) => a + x.vol, 0),
    recs: ss.reduce((a, s) => a + recordsMerito(s), 0), grupos: new Set(ss.flatMap(s => s.ejercicios.filter(e => e.sets.length).map(grupoDe)).filter(Boolean)).size};
}
const MISIONES = [
  {n: 'Entrena 3 días', k: 'dias', meta: 3}, {n: 'Completa 30 series', k: 'series', meta: 30}, {n: 'Bate 1 récord', k: 'recs', meta: 1},
  {n: 'Levanta 10.000 kg', k: 'vol', meta: 10000}, {n: 'Trabaja 4 grupos musculares', k: 'grupos', meta: 4}, {n: 'Completa 50 series', k: 'series', meta: 50},
];
function misionesDe(lunes, todas) {
  const d = datosSemana(lunes, todas), orden = [...MISIONES].sort((a, b) => hash(lunes + a.n) - hash(lunes + b.n)).slice(0, 3);
  return orden.map(m => ({...m, v: d[m.k], hecha: d[m.k] >= m.meta}));
}
function estadisticas(todas = state.sesiones) {
  const ss = todas.filter(s => conSets(s) && !s.importada), st = ss.map(statsSesion), horas = ss.flatMap(s => s.ejercicios.flatMap(e => e.sets.map(x => x.t))).filter(Boolean).map(t => new Date(t).getHours());
  const lunes = [...new Set(ss.map(s => lunesDe(s.fecha)))];
  return {ses: ss.length, vol: st.reduce((a, x) => a + x.vol, 0), series: st.reduce((a, x) => a + x.series, 0), recs: ss.reduce((a, s) => a + recordsMerito(s), 0),
    ganados: ss.filter(s => s.desafio?.res?.ganado).length, racha: mejorRacha(ss), misiones: lunes.reduce((a, l) => a + misionesDe(l, ss).filter(m => m.hecha).length, 0),
    temprano: horas.some(h => h >= 4 && h < 9) ? 1 : 0, noche: horas.some(h => h >= 21) ? 1 : 0};
}

/* importar un historial viejo no quita récords ya ganados aquí */
const recordsMerito = s => state.sesiones.some(x => x.importada) ? s.ejercicios.reduce((a, e) => a + etiquetas(e, s, true).filter(t => t === 'pr').length, 0) : nRecords(s);

/* ---------- emblemas ---------- */
const tn = v => v >= 1e6 ? `${fmt(v / 1e6)} ${v === 1e6 ? 'millón' : 'millones'} de kg` : `${fmt(v)} kg`;
const FAMILIAS = [
  {id: 'constancia', n: 'Constancia', k: 'ses', niveles: [1, 5, 10, 20, 40, 60, 100, 200, 365], t: v => v === 1 ? 'Haz tu primer entreno.' : `Completa ${v} entrenos.`,
    i: '<path d="M7.2 8v8M4.6 10v4M16.8 8v8M19.4 10v4M7.2 12h9.6"/>'},
  {id: 'racha', n: 'Racha', k: 'racha', niveles: [2, 4, 8, 12, 26, 52], t: v => `Entrena ${v} semanas seguidas.`,
    i: '<path d="M12 4c.5 3 4.6 4.8 4.6 9.200A4.6 4.6 0 0 1 12 18a4.6 4.6 0 0 1-4.6-4.600c0-1.9 1-3 1.9-3.9.2 1.3.8 2 1.6 2.300C10.6 9 10.8 6.2 12 4z"/>'},
  {id: 'tonelaje', n: 'Tonelaje', k: 'vol', niveles: [1e4, 5e4, 1e5, 25e4, 5e5, 1e6, 2e6], t: v => `Levanta ${tn(v)} en total.`,
    i: '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="12" cy="12" r=".7"/>'},
  {id: 'records', n: 'Récords', k: 'recs', niveles: [5, 15, 25, 50, 100, 250], t: v => `Bate ${v} récords personales.`,
    i: '<path d="M8.5 6h7v4.500a3.5 3.5 0 0 1-7 0zM8.5 7.200H6a2.7 2.7 0 0 0 2.8 3M15.5 7.200H18a2.7 2.7 0 0 1-2.8 3M12 14v3M9.3 18h5.4"/>'},
  {id: 'series', n: 'Volumen', k: 'series', niveles: [50, 150, 500, 1000, 2500, 5000], t: v => `Completa ${fmt(v)} series.`,
    i: '<path d="M7 17v-3M10.3 17v-5.500M13.7 17V9M17 17V6.5"/>'},
  {id: 'duelos', n: 'Duelos', k: 'ganados', niveles: [1, 5, 20, 50], t: v => v === 1 ? 'Gana tu primer duelo.' : `Gana ${v} duelos.`,
    i: '<path d="M6 6l9 9M18 6l-9 9M6 6v2.500M6 6h2.500M18 6v2.500M18 6h-2.500M13.5 16.500l3-3M10.5 16.500l-3-3M15 15l2.5 2.500M9 15l-2.5 2.5"/>'},
  {id: 'misiones', n: 'Misiones', k: 'misiones', niveles: [3, 10, 25, 50, 100], t: v => `Cumple ${v} misiones semanales.`,
    i: '<path d="M8 18V6M8 6.500h8.500l-2 3 2 3H8"/>'},
  {id: 'alba', n: 'Madrugada', k: 'temprano', niveles: [1], t: () => 'Entrena antes de las 9 de la mañana.',
    i: '<path d="M8 15a4 4 0 0 1 8 0M5 15h14M8 18h8M12 8V6M6.5 10.500L5.3 9.300M17.5 10.500l1.2-1.2"/>'},
  {id: 'noche', n: 'Nocturno', k: 'noche', niveles: [1], t: () => 'Entrena después de las 21 h.',
    i: '<path d="M17 14.200A6 6 0 1 1 10.2 6.200a4.8 4.8 0 0 0 6.8 8z"/>'},
];
const ROMANOS = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
let emblemasMemo = {};
/* [{f, v, grado, sig}] de una lista de sesiones; la mía se recuerda hasta que cambian */
function emblemasDe(todas = state.sesiones) {
  if (emblemasMemo.de === todas && emblemasMemo.hoy === hoy) return emblemasMemo.r;
  const e = estadisticas(todas), r = {e, lista: FAMILIAS.map(f => { const v = e[f.k], grado = f.niveles.filter(n => v >= n).length; return {f, v, grado, sig: f.niveles[grado]}; })};
  if (todas === state.sesiones) emblemasMemo = {de: todas, hoy, r};
  return r;
}
const gradosTotales = () => emblemasDe().lista.reduce((a, x) => a + x.grado, 0);
/* los de otra persona llegan en su resumen público: "constancia.3,racha.1" */
const codigoEmblemas = () => emblemasDe().lista.filter(x => x.grado).map(x => `${x.f.id}.${x.grado}`).join();
function emblemasDeUid(uid) {
  if (uid === cuenta?.uid) return emblemasDe().lista;
  const t = state.amigos.gente?.find(g => g.id === uid)?.resumen?.em, m = new Map();
  for (const x of typeof t === 'string' ? t.split(',') : []) { const [id, n] = x.split('.'); m.set(id, +n || 0); }
  return FAMILIAS.map(f => ({f, v: null, grado: Math.max(0, Math.min(f.niveles.length, m.get(f.id) || 0))}));
}
/* los que ha dado una sesión concreta: con ella menos sin ella */
function emblemasNuevos(ses) {
  const antes = emblemasDe(state.sesiones.filter(s => s.id !== ses.id)).lista;
  return emblemasDe().lista.filter((x, i) => x.grado > antes[i].grado);
}
const METAL = ['#8F8F8F', '#7A7A7A', '#8F8F8F', '#A6A6A6', '#BDBDBD', '#D4D4D4', '#E6E6E6', '#F2F2F2', '#FFFFFF', '#FFFFFF'];
const HEX = 'M30 2.800a4 4 0 0 1 4 0l22.5 13a4 4 0 0 1 2 3.460v25.480a4 4 0 0 1-2 3.460l-22.5 13a4 4 0 0 1-4 0l-22.5-13a4 4 0 0 1-2-3.460V19.260a4 4 0 0 1 2-3.460z';
/* grados con materiales cada vez más valiosos: hierro, bronce, plata, oro, platino, esmeralda, zafiro, rubí y brasa */
/* qué mide cada emblema, en una frase */
const QUE_ES = {constancia: 'Cuenta cada entreno que terminas. Premia venir, no machacarse.', racha: 'Semanas seguidas con al menos un entreno. Si una semana fallas, vuelve a cero.',
  tonelaje: 'La suma de todos los kilos que has levantado (peso × repeticiones) desde que usas gymclub.', records: 'Cada vez que superas tu mejor marca en un ejercicio.',
  series: 'Todas las series que has apuntado. Mide el trabajo acumulado.', duelos: 'Duelos ganados al retar la sesión de otra persona y superarla.',
  misiones: 'Misiones semanales cumplidas: pequeños objetivos que cambian cada lunes.', alba: 'Para quien entrena temprano: un entreno empezado antes de las 9 de la mañana.', noche: 'Para quien entrena tarde: un entreno empezado después de las 21 h.'};
const GRADOS = [null,
  {n: 'Hierro', a: '#4A4A48', b: '#2A2A29', l: '#9A9A96', i: '#D6D6D2'},
  {n: 'Bronce', a: '#9A6236', b: '#5E3618', l: '#E0A574', i: '#F6D2B2'},
  {n: 'Plata', a: '#8E959C', b: '#4D5359', l: '#E9EDF0', i: '#FFFFFF'},
  {n: 'Oro', a: '#B88A2E', b: '#6E4F12', l: '#F4D27A', i: '#FFF1C8'},
  {n: 'Platino', a: '#6F8C98', b: '#2F4650', l: '#D8EEF5', i: '#FFFFFF'},
  {n: 'Esmeralda', a: '#1E7A56', b: '#0B3B29', l: '#7FE0B4', i: '#D8FFEC'},
  {n: 'Zafiro', a: '#2A55A8', b: '#0F2552', l: '#9DBCF7', i: '#E4EEFF'},
  {n: 'Rubí', a: '#A3243A', b: '#4E0B17', l: '#FF97A6', i: '#FFE1E6'},
  {n: 'Brasa', a: '#FF4D2E', b: '#7A1508', l: '#FFC2A8', i: '#FFFFFF'}];
const gradoEstilo = g => GRADOS[Math.max(1, Math.min(9, g))];
let hexN = 0;
function hexEmblema(f, grado, cls = '') {
  const on = grado > 0, m = on ? gradoEstilo(grado) : null, id = `hg${++hexN}`;
  const relleno = on ? `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${m.a}"/><stop offset=".55" stop-color="${m.b}"/><stop offset="1" stop-color="${m.a}"/></linearGradient>${grado >= 9 ? `<linearGradient id="${id}h" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFB199"/><stop offset=".5" stop-color="#FFE3A3"/><stop offset="1" stop-color="#FF8FB8"/></linearGradient>` : ''}</defs>` : '';
  return `<svg class="hex ${cls}${on ? ` g${Math.min(9, grado)}` : ' no'}" viewBox="0 0 64 64" aria-hidden="true">${relleno}<path class="hx-f" d="${HEX}"${on ? ` style="fill:url(#${id})"` : ''}/>
    <path class="hx-b" d="${HEX}" transform="translate(32 32) scale(.86) translate(-32 -32)"${on ? ` style="stroke:${grado >= 9 ? `url(#${id}h)` : m.l}"` : ''}/>
    <g class="hx-i" transform="translate(32 32) scale(1.35) translate(-12 -12)"${on ? ` style="stroke:${m.i}"` : ''}>${f.i}</g></svg>`;
}

/* ---------- nivel ---------- */
const RANGOS = [[30, 'Titán'], [20, 'Élite'], [15, 'Guerrero'], [10, 'Atleta'], [5, 'Aprendiz'], [1, 'Novato']];
const rangoDe = n => RANGOS.find(r => n >= r[0])[1];
const marcoDe = n => 6 - RANGOS.findIndex(r => n >= r[0]);
const XP_EMBLEMA = 150;
function progresoNivel() {
  const {e} = emblemasDe(), obj = objetivoSemana();
  const cumplidas = [...new Set(state.sesiones.filter(s => conSets(s) && !s.importada).map(s => lunesDe(s.fecha)))].filter(l => datosSemana(l).dias >= obj).length;
  const metas = metasFuerza().filter(m => (marcas(m.clave)?.max.peso || 0) >= m.kg).length;
  const xp = e.series * 10 + state.sesiones.filter(s => s.fin && conSets(s) && !s.importada).length * 100 + e.recs * 150 + cumplidas * 300 + metas * 500 + gradosTotales() * XP_EMBLEMA + e.ganados * 300 + (filaLiga(cuenta?.uid)?.ganados || 0) * 200;
  let n = 1; while (100 * n * (n + 1) <= xp) n++;
  const base = 100 * (n - 1) * n, sig = 100 * n * (n + 1);
  return {xp, n, rango: rangoDe(n), falta: sig - xp, pct: (xp - base) / (sig - base) * 100};
}
function mensajeHoy() {
  const {e} = emblemasDe(), obj = objetivoSemana(), d = datosSemana(lunesDe(hoy)).dias;
  const c = emblemasDe().lista[0], f = c.sig ? c.sig - c.v : 0;
  const extra = f > 0 && f <= 5 ? ` A ${f} ${f === 1 ? 'entreno' : 'entrenos'} de ${c.f.n} ${ROMANOS[c.grado + 1]}.` : '';
  if (d >= obj) return `Semana cumplida, sigue sumando.${extra}`;
  const racha = rachaSemanas();
  if (racha && !d) return `Tu racha de ${racha} ${racha === 1 ? 'semana' : 'semanas'} está en juego: entrena antes del domingo.`;
  return `Te ${obj - d === 1 ? 'falta 1 día' : `faltan ${obj - d} días`} para tu objetivo semanal.${extra}`;
}

/* ---------- obsequios: se desbloquean al subir de nivel y no se pierden ---------- */
const OBSEQUIOS = [
  {nv: 1, n: 'Marco Novato', d: 'El aro de tu foto de perfil'},
  {nv: 5, n: 'Marco Aprendiz', d: 'Aro doble para tu foto'},
  {nv: 10, n: 'Marco Atleta y título', d: 'Aro de acero y «Atleta» bajo tu nombre', titulo: 'Atleta'},
  {nv: 15, n: 'Marco Guerrero y título', d: 'Aro de bronce y «Guerrero»', titulo: 'Guerrero'},
  {nv: 20, n: 'Marco Élite y título', d: 'Aro de plata y «Élite»', titulo: 'Élite'},
  {nv: 30, n: 'Marco Titán y título', d: 'Aro de oro y «Titán»', titulo: 'Titán'},
];
const titulosDe = n => OBSEQUIOS.filter(o => o.titulo && n >= o.nv).map(o => o.titulo);
const tituloDe = uid => {
  const t = uid === cuenta?.uid ? ajustes().premios?.titulo : state.amigos.gente?.find(g => g.id === uid)?.resumen?.titulo;
  return t && titulosDe(nivelDe(uid)).includes(t) ? t : '';
};

function vistaEmblemas(uid) {
  const propio = uid === cuenta?.uid, nombre = propio ? '' : nombreDe(uid), n = nivelDe(uid), lista = emblemasDeUid(uid), total = lista.reduce((a, x) => a + x.grado, 0);
  const max = FAMILIAS.reduce((a, f) => a + f.niveles.length, 0), p = propio ? progresoNivel() : null;
  const sinDatos = !propio && typeof state.amigos.gente?.find(g => g.id === uid)?.resumen?.em !== 'string';
  let h = `${barraVolver('volver-emblemas', propio ? 'Emblemas' : `Emblemas de ${nombre}`)}
    <section class="nivel-g" data-r="${marcoDe(n)}"><div class="nivel-n"><b class="num">${n}</b><span>Nivel</span></div><div><b>${rangoDe(n)}</b>
      ${p ? `<div class="barra"><i style="width:${p.pct.toFixed(1)}%"></i></div><small class="num">${fmt(p.falta)} XP para el nivel ${n + 1}</small>` : `<small class="num">${total} de ${max} grados</small>`}</div></section>`;
  if (sinDatos) h += `<p class="note">Sus emblemas aparecerán cuando abra esta versión de gymclub.</p>`;
  h += `<div class="hexes">${lista.map(x => `<button class="hexb" data-accion="ver-emblema" data-f="${x.f.id}"${propio ? '' : ` data-u="${esc(uid)}"`}>${hexEmblema(x.f, x.grado)}<b>${x.f.n}</b><small>${x.grado ? (x.f.niveles.length > 1 ? `${gradoEstilo(x.grado).n} · ${ROMANOS[x.grado]}` : 'Conseguido') : 'Sin conseguir'}</small></button>`).join('')}</div>`;
  if (!propio) return h;
  const tit = titulosDe(n), puesto = tituloDe(uid);
  h += `<div class="sec-h"><h2>Obsequios</h2></div><p class="note" style="margin:0 0 6px">Se abren al subir de nivel. Aquí no hay suerte: solo entrenos.</p>
    <div class="obs">${OBSEQUIOS.map(o => `<div class="ob${n >= o.nv ? '' : ' no'}"><span class="ob-n num">${o.nv}</span><span><b>${o.n}</b><small>${o.d}</small></span><i>${n >= o.nv ? ICON_OK : ICON_CANDADO}</i></div>`).join('')}</div>`;
  if (tit.length) h += `<div class="sec-h"><h2>Título</h2></div><div class="filters">${['', ...tit].map(t => `<button class="gchip sm" data-accion="poner-titulo" data-t="${t}" aria-pressed="${puesto === t}">${t || 'Ninguno'}</button>`).join('')}</div>`;
  return h;
}
function capaEmblema(c) {
  if (c.u && c.u !== cuenta?.uid) { const y = emblemasDeUid(c.u).find(z => z.f.id === c.f); if (!y) return '';
    const f = y.f, lista2 = f.niveles.map((m, i) => `<div class="emb-g2${i < y.grado ? ' ok' : ''}"><span>${hexEmblema(f, i < y.grado ? i + 1 : 0)}</span><span><b>${f.niveles.length > 1 ? `${gradoEstilo(i + 1).n} · ${ROMANOS[i + 1]}` : f.n}</b><small>${esc(f.t(m))}</small></span>${i < y.grado ? ICON_OK : ''}</div>`).join('');
    return `<div class="hoja emb-h"><div class="emb-hh"><span class="emb-gr">${hexEmblema(f, y.grado)}</span><div><span class="label">${y.grado ? (f.niveles.length > 1 ? `${gradoEstilo(y.grado).n} · grado ${ROMANOS[y.grado]}` : 'Conseguido') : 'Sin conseguir'}</span><b>${f.n}</b></div></div>
      <p class="emb-q">${esc(QUE_ES[f.id] || '')}</p><div class="emb-l">${lista2}</div><button class="op fin" style="text-align:center" data-accion="cerrar-capa">Cerrar</button></div>`; }
  const x = emblemasDe().lista.find(y => y.f.id === c.f), f = x.f, g = Math.max(1, x.grado), meta = c.nuevo ? f.niveles[x.grado - 1] : x.sig ?? f.niveles.at(-1), v = Math.min(x.v, meta);
  const sube = c.nuevo;
  const lista2 = f.niveles.map((m, i) => `<div class="emb-g2${i < x.grado ? ' ok' : ''}"><span>${hexEmblema(f, i < x.grado ? i + 1 : 0)}</span><span><b>${f.niveles.length > 1 ? `${gradoEstilo(i + 1).n} · ${ROMANOS[i + 1]}` : f.n}</b><small>${esc(f.t(m))}</small></span>${i < x.grado ? ICON_OK : ''}</div>`).join('');
  if (!sube) return `<div class="hoja emb-h"><div class="emb-hh"><span class="emb-gr">${hexEmblema(f, x.grado)}</span><div><span class="label">${x.grado ? (f.niveles.length > 1 ? `${gradoEstilo(x.grado).n} · grado ${ROMANOS[x.grado]}` : 'Conseguido') : 'Sin conseguir'}</span><b>${f.n}</b></div></div>
    <p class="emb-q">${esc(QUE_ES[f.id] || f.t(meta))}</p>
    ${x.sig !== undefined || x.grado < f.niveles.length ? `<div style="width:100%"><div class="barra"><i style="width:${Math.min(100, v / meta * 100).toFixed(1)}%"></i></div><p class="emb-p num">${fmt(Math.round(v))} / ${fmt(meta)} · ${esc(f.t(meta))}</p></div>` : ''}
    <div class="emb-l">${lista2}</div>
    <button class="op fin" style="text-align:center" data-accion="cerrar-capa">Cerrar</button></div>`;
  return `<div class="capa-in emb-v">${sube ? '<span class="label">Emblema conseguido</span>' : ''}<div class="emb-g${sube ? ' entra' : ''}">${hexEmblema(f, x.grado)}</div>
    <div class="capa-txt"><b>${f.n}${f.niveles.length > 1 ? ` ${ROMANOS[sube ? x.grado : x.sig ? x.grado + 1 : g]}` : ''}</b><span>${f.t(meta)}</span></div>
    <div style="width:100%"><div class="barra"><i style="width:${Math.min(100, v / meta * 100).toFixed(1)}%"></i></div><p class="emb-p num">${fmt(Math.round(v))} / ${fmt(meta)}</p></div>
    ${f.niveles.length > 1 ? `<div class="emb-t">${f.niveles.map((n, i) => `<span class="${i < x.grado ? 'ok' : ''}">${hexEmblema(f, i < x.grado ? i + 1 : 0)}<small>${ROMANOS[i + 1]}</small></span>`).join('')}</div>` : ''}
    <button class="apuntar" data-accion="${sube ? 'seguir-emblemas' : 'cerrar-capa'}">${sube ? `Seguir · +${XP_EMBLEMA} XP` : 'Cerrar'}</button></div>`;
}
