/* GymClub · stories: el resumen del entreno en 1080×1920 para subirlo a Instagram. */
const ST = {W: 1080, H: 1920, M: 84, ARRIBA: 270, ABAJO: 1600}; /* entre ARRIBA y ABAJO no tapa nada la interfaz de Instagram */
const TINTA = '#111111', HUESO = '#F2F1EC', ROJO = '#FF4D2E';
const PLANTILLAS = [
  {id: 'bloque', n: 'Cifra'},
  {id: 'ticket', n: 'Ticket'},
  {id: 'musculos', n: 'Músculos'},
  {id: 'pegatina', n: 'Pegatina'},
];

/* ---------- datos ---------- */
const miArroba = () => cuenta?.nombre ? '@' + (state.amigos.gente?.find(g => g.id === cuenta.uid)?.arroba || cuenta.nombre) : '';
const datosStory = ses => ({titulo: ses.titulo, cuando: fechaLarga(ses.fecha).replace(/ de \d{4}$/, ''), usuario: miArroba(), ...datosPublicacion(ses)});
const datosStoryPost = p => ({titulo: p.titulo, cuando: fechaLarga(String(p.fecha)).replace(/ de \d{4}$/, ''), usuario: miArroba(), ...p.datos});
const mejorSet = e => (e.sets || []).filter(Array.isArray).reduce((a, s) => +s[0] > +a[0] || (+s[0] === +a[0] && +s[1] > +a[1]) ? s : a, [0, 0]);
const recordDe = d => (d.ejercicios || []).filter(e => e?.record).map(e => ({nombre: e.nombre, s: mejorSet(e)})).sort((a, b) => b.s[0] - a.s[0])[0];
function resumirSesiones(ss) {
  const st = ss.map(statsSesion), porEj = new Map(), mus = {};
  for (const s of ss) {
    for (const [g, n] of Object.entries(musculos(s))) mus[g] = (mus[g] || 0) + n;
    for (const e of s.ejercicios) {
      const sets = e.sets.filter(x => !previa(x)).map(x => [x.peso, x.reps]), y = porEj.get(e.nombre) || {nombre: e.nombre, sets: [], record: false, v: 0};
      y.sets.push(...sets); y.v += volDe(e.sets); y.record ||= etiquetas(e, s).includes('pr');
      if (y.sets.length) porEj.set(e.nombre, y);
    }
  }
  return {sesiones: ss.length, vol: Math.round(st.reduce((a, x) => a + x.vol, 0)), series: st.reduce((a, x) => a + x.series, 0), mins: st.reduce((a, x) => a + x.mins, 0), records: ss.reduce((a, s) => a + nRecords(s), 0),
    musculos: mus, ejercicios: [...porEj.values()].sort((a, b) => b.v - a.v)};
}
function datosResumen(tipo) {
  if (tipo === 'anio') return datosAnio();
  let desde = tipo === 'mes' ? hoy.slice(0, 8) + '01' : lunesDe(hoy), hasta = hoy;
  /* el mes anterior completo, para el informe de principio de mes */
  if (tipo === 'mesant') { hasta = sumarDias(hoy.slice(0, 8) + '01', -1); desde = hasta.slice(0, 8) + '01'; tipo = 'mes'; }
  const en = () => state.sesiones.filter(s => conSets(s) && s.fecha >= desde && s.fecha <= hasta);
  /* recién empezada la semana o el mes, se enseña el anterior: un resumen a cero no se comparte */
  if (!en().length && hasta === hoy) { hasta = sumarDias(desde, -1); desde = tipo === 'mes' ? hasta.slice(0, 8) + '01' : lunesDe(hasta); }
  const ss = en(), d = resumirSesiones(ss);
  const mes = parseISO(desde).toLocaleDateString('es-ES', {month: 'long'});
  return {res: tipo, titulo: tipo === 'mes' ? `Mi ${mes}` : 'Mi semana', cuando: tipo === 'mes' ? `${ss.length} ${ss.length === 1 ? 'entreno' : 'entrenos'}` : `${fechaCorta(desde)} – ${fechaCorta(sumarDias(desde, 6))}`, usuario: miArroba(), ...d};
}
/* el dato que hace gracia: lo movido, en cosas que se entienden */
const COSAS = [[70, 'un sofá', 'sofás'], [190, 'una moto', 'motos'], [400, 'un oso polar', 'osos polares'], [1300, 'un coche', 'coches'], [2000, 'un hipopótamo', 'hipopótamos'], [5500, 'un elefante', 'elefantes'], [12000, 'un autobús', 'autobuses'], [40000, 'un camión cargado', 'camiones cargados'], [180000, 'una ballena azul', 'ballenas azules']];
function enCosas(kg) {
  const c = [...COSAS].reverse().find(x => kg >= x[0]);
  if (!c) return '';
  const n = Math.floor(kg / c[0]);
  return n === 1 ? c[1] : `${n} ${c[2]}`;
}
const minutos = m => m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ''}`.trim() : `${m} min`;
const miles = n => new Intl.NumberFormat('es-ES', {useGrouping: 'always'}).format(n);
const cifras = d => [d.vol ? ['Volumen', `${miles(d.vol)} kg`] : null, d.mins ? ['Tiempo', minutos(d.mins)] : null, d.sesiones ? ['Entrenos', fmt(d.sesiones)] : null, ['Series', fmt(d.series)], d.records ? ['Récords', fmt(d.records)] : null].filter(Boolean).slice(0, 3);

/* ---------- lápiz ---------- */
function txt(x, s, X, Y, {t = 40, w = 500, c = '#fff', a = 'left', max = 0, ls: tr = 0, f = '"Inter Tight", system-ui, sans-serif'} = {}) {
  s = String(s);
  const pon = z => { x.font = `${w} ${z}px ${f}`; if ('letterSpacing' in x) x.letterSpacing = `${tr * z}px`; };
  pon(t);
  if (max) while (t > 16 && x.measureText(s).width > max) pon(--t);
  x.fillStyle = c; x.textAlign = a; x.fillText(s, X, Y);
  const ancho = x.measureText(s).width;
  x.textAlign = 'left';
  return {ancho, t};
}
function partir(x, s, max, t, w, n, tr = 0) {
  x.font = `${w} ${t}px 'Inter Tight', system-ui, sans-serif`; if ('letterSpacing' in x) x.letterSpacing = `${tr * t}px`;
  const out = [''];
  for (const p of String(s).split(/\s+/)) { const q = out.at(-1) ? `${out.at(-1)} ${p}` : p; if (x.measureText(q).width > max && out.at(-1)) out.push(p); else out[out.length - 1] = q; }
  if (out.length > n) { out.length = n; out[n - 1] = out[n - 1].replace(/.{0,2}$/, '…'); }
  return out;
}
/* marca en las stories: solo el nombre, «gymclub», con la tipografía de la app y el color de las letras */
function marca(x, X, Y, alto, c, centro) {
  txt(x, 'gymclub', X, Y + alto * .86, {t: alto * 1.15, w: 600, c, ls: -.03, a: centro ? 'center' : 'left'});
}
const raya = (x, X, Y, W, c, g = 2) => { x.fillStyle = c; x.fillRect(X, Y, W, g); };
function cabezaSt(x, d, t) { marca(x, ST.M, 100, 50, t.ink); txt(x, d.cuando, ST.W - ST.M, 139, {t: 34, w: 500, c: t.suave, a: 'right', max: 640}); }
function filaCifras(x, lista, Y, c, suave, X = ST.M, W = ST.W - 2 * ST.M) {
  const paso = W / lista.length;
  lista.forEach(([k, v], i) => { txt(x, k, X + i * paso, Y, {t: 32, c: suave}); txt(x, v, X + i * paso, Y + 70, {t: 62, w: 600, c, ls: -.05, max: paso - 28}); });
}

/* ---------- plantillas: solo el dibujo, sin fondo. Se pintan en una capa transparente y luego se recorta o se pone encima de un color ---------- */
const DIBUJO = {
  bloque(x, d, t) {
    cabezaSt(x, d, t);
    txt(x, d.titulo, ST.M, 262, {t: 56, w: 600, c: t.ink, ls: -.04, max: 912});
    txt(x, d.vol ? miles(d.vol) : fmt(d.series), ST.M - 12, 548, {t: 330, w: 600, c: t.ink, ls: -.065, max: 924});
    txt(x, d.vol ? 'kilos movidos' : 'series', ST.M, 630, {t: 46, w: 500, c: t.suave});
    const cosa = d.vol ? enCosas(d.vol) : '';
    let Y = 700;
    if (cosa) { const l = partir(x, `Es como levantar ${cosa}.`, 912, 76, 600, 2, -.03); Y = 762; l.forEach((v, i) => txt(x, v, ST.M, Y + i * 86, {t: 76, w: 600, c: t.acento, ls: -.05, max: 912})); Y += l.length * 86; }
    raya(x, ST.M, Y, 912, t.linea);
    filaCifras(x, cifras({...d, vol: 0}), Y + 64, t.ink, t.suave);
    if (d.usuario) txt(x, d.usuario, ST.M, Y + 218, {t: 36, w: 500, c: t.suave});
  },
  ticket(x, d, t) {
    const f = 'ui-monospace, Menlo, Consolas, monospace', X0 = 140, X1 = 940, Xi = 196, Xd = 884, ejs = (d.ejercicios || []).slice(0, 8), opc = (d.mins ? 48 : 0) + (d.records ? 48 : 0), Y0 = 60, alto = 724 + opc + ejs.length * 58 + (d.usuario ? 44 : 0);
    x.save(); x.shadowColor = 'transparent';
    x.fillStyle = '#FFFFFF'; x.beginPath(); x.moveTo(X0, Y0);
    for (let i = 0; i < 20; i++) { x.lineTo(X0 + 20 + i * 40, Y0 + 16); x.lineTo(X0 + 40 + i * 40, Y0); }
    x.lineTo(X1, Y0 + alto);
    for (let i = 0; i < 20; i++) { x.lineTo(X1 - 20 - i * 40, Y0 + alto - 16); x.lineTo(X1 - 40 - i * 40, Y0 + alto); }
    x.closePath(); x.fill();
    const li = (a, b, y, w = 500, z = 32) => { txt(x, a, Xi, y, {t: z, w, c: TINTA, f, max: b ? 440 : 688}); if (b) txt(x, b, Xd, y, {t: z, w, c: TINTA, f, a: 'right'}); };
    const guion = y => { x.fillStyle = '#8F8F8F'; for (let q = Xi; q < Xd; q += 18) x.fillRect(q, y, 10, 2); };
    marca(x, 540, Y0 + 72, 44, TINTA, true);
    txt(x, d.titulo, 540, Y0 + 190, {t: 42, w: 700, c: TINTA, a: 'center', f, max: 688});
    txt(x, d.cuando, 540, Y0 + 238, {t: 28, c: '#6B6B6B', a: 'center', f, max: 688});
    let y = Y0 + 280; guion(y); y += 54;
    for (const e of ejs) { const v = mejorSet(e); li(e.nombre, +v[0] ? `${fmt(+v[0])}kg×${fmt(+v[1])}` : `${fmt(+v[1])} reps`, y, e.record ? 700 : 500, 30); y += 58; }
    guion(y - 18); y += 40;
    li('Series', fmt(d.series), y); y += 48;
    if (d.mins) { li('Tiempo', minutos(d.mins), y); y += 48; }
    if (d.records) { li('Récords', `+${fmt(d.records)}`, y); y += 48; }
    guion(y - 14); y += 58;
    li('TOTAL', d.vol ? `${miles(d.vol)} kg` : `${fmt(d.series)} series`, y, 700, 50); y += 44;
    let q = Xi, i = 0; x.fillStyle = TINTA; const semilla = d.titulo + d.cuando;
    while (q < Xd - 8) { const w = 2 + Math.floor(hash(semilla + i++) * 7), h = 2 + Math.floor(hash(semilla + i++ + 'h') * 6); x.fillRect(q, y, Math.min(w, Xd - q), 86); q += w + h; }
    txt(x, 'Sin devoluciones. Mañana, agujetas.', 540, y + 132, {t: 27, c: '#6B6B6B', a: 'center', f});
    if (d.usuario) txt(x, d.usuario, 540, y + 176, {t: 28, w: 700, c: TINTA, a: 'center', f});
    x.restore();
  },
  musculos(x, d, t) {
    cabezaSt(x, d, t);
    txt(x, d.titulo, ST.M - 4, 276, {t: 92, w: 600, c: t.ink, ls: -.05, max: 912});
    const alto = 760, an = alto * 164 / 396;
    x.save(); x.shadowColor = 'transparent';
    pintarFigura(x, d.musculos, 'frente', 540 - an - 24, 330, alto, t.fig); pintarFigura(x, d.musculos, 'espalda', 540 + 24, 330, alto, t.fig);
    x.restore();
    const gs = Object.entries(d.musculos || {}).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([g]) => GRUPO[g]?.n).filter(Boolean).join(', ');
    txt(x, gs, 540, 1158, {t: 38, w: 500, c: t.suave, a: 'center', max: 912});
    raya(x, ST.M, 1200, 912, t.linea);
    filaCifras(x, cifras(d), 1264, t.ink, t.suave);
    if (d.usuario) txt(x, d.usuario, ST.M, 1404, {t: 34, w: 500, c: t.suave});
  },
  pegatina(x, d, t) {
    let y = 120;
    txt(x, d.titulo, 540, y, {t: 54, w: 600, a: 'center', c: t.ink, max: 820, ls: -.04}); y += 100;
    for (const [k, v] of cifras(d)) { txt(x, k, 540, y, {t: 38, w: 500, a: 'center', c: t.suave}); txt(x, v, 540, y + 92, {t: 100, w: 600, a: 'center', c: t.ink, ls: -.05, max: 900}); y += 184; }
    marca(x, 540, y + 10, 56, t.ink, true);
  },
};

/* ---------- fondo y tono ---------- */
/* los cuatro primeros son los de la marca */
const FONDOS = [['#111111', 'Negro'], ['#F2F1EC', 'Hueso'], ['reticula', 'Retícula'], ['#FF4D2E', 'Brasa'], ['#E4E2DB', 'Piedra'], ['#1F3D2E', 'Verde'], ['#1D2B4A', 'Azul'], ['#6B2737', 'Granate'], ['#D9B48F', 'Arena'], ['#E6B8B7', 'Rosa'], ['#DDF3A2', 'Lima']];
const luz = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const contraste = (a, b) => { const [p, q] = [luz(a), luz(b)].sort((m, n) => n - m); return (p + .05) / (q + .05); };
function tonosDe(fondo, letras) {
  if (fondo === 'reticula') fondo = '#F2F1EC';
  const claro = fondo ? contraste('#FFFFFF', fondo) >= contraste(TINTA, fondo) : letras !== 'negro', v = claro ? '255,255,255' : '18,18,18';
  const acento = String(fondo).toUpperCase() === ROJO ? (claro ? '#FFFFFF' : TINTA) : ROJO, al = fondo ? [.7, .26, .13, .22] : [.9, .5, .3, .48];
  return {claro, ink: claro ? '#FFFFFF' : TINTA, suave: `rgba(${v},${al[0]})`, linea: `rgba(${v},${al[1]})`, acento, fig: {cuerpo: `rgba(${v},${al[2]})`, musculo: `rgba(${v},${al[3]})`, activo: acento}};
}
/* caja de lo pintado */
function cajaTinta(x, W, H) {
  const p = x.getImageData(0, 0, W, H).data; let a = W, b = H, c = -1, e = -1;
  for (let y = 0; y < H; y += 2) for (let q = 0; q < W; q += 2) if (p[(y * W + q) * 4 + 3] > 8) { if (q < a) a = q; if (q > c) c = q; if (y < b) b = y; if (y > e) e = y; }
  return c < 0 ? {X: 0, Y: 0, w: W, h: H} : {X: a, Y: b, w: c - a + 2, h: e - b + 2};
}
/* sin fondo: el dibujo recortado en PNG transparente. Con fondo: 1080×1920 entero */
async function lienzoStory(tpl, d, {fondo = '', letras = 'blanco', ancho = 0} = {}) {
  await Promise.all(['500 40px "Inter Tight"', '600 40px "Inter Tight"', '700 40px "Inter Tight"'].map(f => document.fonts?.load(f).catch(() => {})));
  const t = tonosDe(fondo, letras), capa = document.createElement('canvas'); capa.width = ST.W; capa.height = ST.H;
  const x = capa.getContext('2d', {willReadFrequently: true}); x.textBaseline = 'alphabetic';
  if (!fondo && t.claro) { x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 18; x.shadowOffsetY = 2; }
  DIBUJO[tpl](x, d, t);
  const k = cajaTinta(x, ST.W, ST.H), cv = document.createElement('canvas'), z = cv.getContext('2d'), m = 24;
  if (!fondo) {
    const e = ancho ? ancho / (k.w + 2 * m) : 1; cv.width = Math.round((k.w + 2 * m) * e); cv.height = Math.round((k.h + 2 * m) * e);
    z.drawImage(capa, k.X, k.Y, k.w, k.h, m * e, m * e, k.w * e, k.h * e);
  } else {
    cv.width = ST.W; cv.height = ST.H; z.fillStyle = fondo === 'reticula' ? '#F2F1EC' : fondo; z.fillRect(0, 0, ST.W, ST.H);
    if (fondo === 'reticula') { z.fillStyle = '#DAD8D0'; for (let q = 0; q <= ST.W; q += 54) z.fillRect(q, 0, 2, ST.H); for (let q = 0; q <= ST.H; q += 54) z.fillRect(0, q, ST.W, 2); }
    const hueco = ST.ABAJO - ST.ARRIBA + 60, e = Math.min(1, hueco / k.h);
    z.drawImage(capa, k.X, k.Y, k.w, k.h, (ST.W - k.w * e) / 2, ST.ARRIBA - 30 + (hueco - k.h * e) / 2, k.w * e, k.h * e);
  }
  return cv;
}
const aBlob = cv => new Promise(r => cv.toBlob(r, 'image/png'));

/* ---------- editor ---------- */
function abrirStory(d, tpl) {
  state.capa = {tipo: 'story', d, tpl: PLANTILLAS.some(p => p.id === tpl) ? tpl : 'bloque', fondo: '', letras: 'blanco', url: '', turno: 0};
  pintarStory();
}
async function pintarStory() {
  const c = state.capa; if (c?.tipo !== 'story') return;
  const turno = ++c.turno; c.listo = false; pintarCapa();
  const fondo = c.fondo, b = await aBlob(await lienzoStory(c.tpl, c.d, {fondo, letras: c.letras}));
  if (state.capa !== c || c.turno !== turno) return;
  if (c.url) URL.revokeObjectURL(c.url);
  c.blob = b; c.url = URL.createObjectURL(b); c.conFondo = !!fondo; c.listo = true; pintarCapa();
  c.jpg = null; if (fondo) createImageBitmap(b).then(bm => { const cv = document.createElement('canvas'); cv.width = bm.width; cv.height = bm.height; cv.getContext('2d').drawImage(bm, 0, 0); cv.toBlob(j => { if (state.capa === c) c.jpg = j; }, 'image/jpeg', .92); }).catch(() => {});
}
function capaStory(c) {
  const propio = c.fondo && c.fondo !== 'reticula' && !FONDOS.some(f => f[0] === c.fondo), copia = !c.fondo && navigator.clipboard?.write && window.ClipboardItem, dis = c.listo ? '' : 'disabled';
  return `<div class="st"><div class="st-h"><button class="st-x" data-accion="cerrar-capa" aria-label="Cerrar">${ICON_X}</button>${c.d.res ? `<div class="st-r">${[['semana', 'Semana'], ['mes', 'Mes'], ['anio', 'Año']].map(([k, n]) => `<button data-accion="resumen-tipo" data-t="${k}" aria-pressed="${c.d.res === k}">${n}</button>`).join('')}</div>` : '<b>Tu story</b>'}<span class="st-x"></span></div>
    <div class="st-p${c.conFondo ? '' : ` png${c.letras === 'negro' ? ' clara' : ''}`}">${c.url ? `<img src="${c.url}" alt="Vista previa de tu story"${c.listo ? '' : ' class="va"'}>` : ''}</div>
    <div class="st-t">${PLANTILLAS.filter(p => !(c.d.res && p.id === 'ticket')).map(p => `<button data-accion="st-tpl" data-t="${p.id}" aria-pressed="${p.id === c.tpl}">${p.n}</button>`).join('')}</div>
    <div class="st-c"><button class="nada" data-accion="st-fondo" data-c="" aria-pressed="${!c.fondo}" aria-label="Sin fondo"></button>${FONDOS.map(([h, n]) => `<button data-accion="st-fondo" data-c="${h}" class="${h === 'reticula' ? 'ret' : ''}" style="${h === 'reticula' ? '' : `background:${h}`}" aria-pressed="${c.fondo === h}" aria-label="Fondo ${n}"></button>`).join('')}<label class="rueda-c${propio ? ' on' : ''}"${propio ? ` style="background:${c.fondo}"` : ''}><input id="in-fondo" type="color" value="${propio ? c.fondo : '#0A0A0A'}" aria-label="Elegir otro color"></label></div>
    <p class="st-nota">${c.fondo ? 'Con fondo de color, a tamaño de story.' : `Sin fondo. Cópiala y pégala encima de tu foto en Instagram.${c.tpl === 'ticket' ? '' : ` <button data-accion="st-letras">Letras en ${c.letras === 'negro' ? 'blanco' : 'negro'}</button>`}`}</p>
    <div class="st-dest" role="group" aria-label="Dónde la subes">
      ${destino('st-ig', 'ig', 'Instagram', 'Stories', dis)}${destino('st-wa', 'wa', 'WhatsApp', 'Estado o chat', dis)}${destino('st-guardar', 'baja', 'Guardar', 'En Fotos', dis)}${copia ? destino('st-copiar', 'copia', 'Copiar', 'Para pegar', dis) : ''}${destino('st-compartir', 'mas', 'Más', 'Otras apps', dis)}</div></div>`;
}
/* destinos propios, con el estilo de la app, en lugar de ir directos al menú de compartir del móvil */
const ICON_DEST = {
  ig: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.6" cy="7.4" r=".9" fill="currentColor" stroke="none"/>',
  wa: '<path d="M4.5 19.5l1.2-3.6A7.8 7.8 0 1 1 8.6 18.6z"/><path d="M9.3 9.2c.3 2.3 2.3 4.4 4.7 4.9l1-1.1 1.8.8-.5 1.6c-3.9.4-7.6-3.3-7.3-7.2l1.6-.5.8 1.8z" fill="currentColor" stroke="none"/>',
  baja: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>',
  copia: '<rect x="8" y="8" width="11" height="12" rx="2.5"/><path d="M5 15.5V6.5A2.5 2.5 0 0 1 7.5 4H14"/>',
  mas: '<circle cx="6" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18" cy="12" r="1.3" fill="currentColor"/>',
};
const destino = (acc, ic, t, sub, dis) => `<button class="dest dest-${ic}" data-accion="${acc}" ${dis}><i><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_DEST[ic]}</svg></i><b>${t}</b><small>${sub}</small></button>`;
/* el archivo con nombre de verdad; con fondo va en JPG, que el móvil enseña en miniatura al compartir */
function archivoStory(c) {
  const jpg = c.conFondo && c.jpg, n = `Mi entreno en gymclub ${fechaCorta(hoy)}`.replace(/\s+/g, ' ');
  return new File([jpg || c.blob], `${n}.${jpg ? 'jpg' : 'png'}`, {type: jpg ? 'image/jpeg' : 'image/png'});
}
async function compartirStory(extra = {}) {
  const c = state.capa, file = archivoStory(c);
  try { if (navigator.canShare?.({files: [file]})) { await navigator.share({files: [file], title: 'Mi entreno en gymclub', ...extra}); return true; } } catch (e) { if (e.name === 'AbortError') return true; }
  const a = document.createElement('a'); a.href = c.url; a.download = file.name; a.click();
  toast('Imagen guardada', 'Búscala en tus descargas'); return false;
}
function copiarStory(silencio) {
  return navigator.clipboard.write([new ClipboardItem({'image/png': state.capa.blob})]).then(() => { if (!silencio) toast('Copiada', 'Pégala en tu story o en un chat'); return true; }, () => false);
}
/* Instagram: sin fondo, se copia y se abre la cámara de stories para pegarla encima de tu foto; con fondo, va entera como story */
async function storyInstagram() {
  const c = state.capa, puedeCopiar = navigator.clipboard?.write && window.ClipboardItem;
  if (!c.conFondo && puedeCopiar && await copiarStory(true)) {
    toast('Copiada para Instagram', 'Haz o elige tu foto y toca «Pegar» o mantén pulsado para pegarla');
    setTimeout(() => { location.href = 'instagram://story-camera'; }, 700);
    return;
  }
  await compartirStory();
}
async function storyWhatsapp() {
  const c = state.capa;
  if (!await compartirStory({text: c.d?.titulo ? `${c.d.titulo} · gymclub` : 'Mi entreno en gymclub'})) toast('Imagen guardada', 'Envíala desde WhatsApp');
}
async function guardarStory() {
  const c = state.capa, file = archivoStory(c);
  /* en el iPhone, «Guardar imagen» está en la hoja del sistema: se abre ya con el archivo listo */
  try { if (navigator.canShare?.({files: [file]})) { await navigator.share({files: [file]}); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = c.url; a.download = file.name; a.click(); toast('Imagen guardada', 'Está en tus descargas');
}
const abrirResumen = tipo => abrirStory(datosResumen(tipo), state.capa?.tpl || 'bloque');
function compartirSesion(id) { const s = state.sesiones.find(x => x.id === id); if (s) abrirStory(datosStory(s)); }
/* miniatura para el final del entreno: se pinta una vez por sesión */
function miniStory(ses) {
  const k = `${ses.id}:${ses.ts}:${ses.titulo}`;
  if (state.mini?.k !== k) {
    state.mini = {k, url: ''};
    lienzoStory('bloque', datosStory(ses), {ancho: 300}).then(cv => { if (state.mini.k === k) { state.mini.url = cv.toDataURL('image/png'); render(); } }).catch(() => {});
  }
  return state.mini.url;
}
