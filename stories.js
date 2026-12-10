/* Ferrum · stories: el resumen del entreno en 1080×1920 para subirlo a Instagram. */
const ST = {W: 1080, H: 1920, M: 84, ARRIBA: 270, ABAJO: 1600}; /* entre ARRIBA y ABAJO no tapa nada la interfaz de Instagram */
const MARCA = 'M11 40L22.4 2H34L22.6 40ZM37.4 2H64L60.4 14H33.8ZM32.200 19.400H53L49.400 31.400H28.600Z';
const TINTA = '#121212', HUESO = '#F4F2EE', ROJO = '#E0604C';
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
function datosResumen(tipo) {
  let desde = tipo === 'mes' ? hoy.slice(0, 8) + '01' : lunesDe(hoy), hasta = hoy;
  const en = () => state.sesiones.filter(s => conSets(s) && s.fecha >= desde && s.fecha <= hasta);
  /* recién empezada la semana o el mes, se enseña el anterior: un resumen a cero no se comparte */
  if (!en().length) { hasta = sumarDias(desde, -1); desde = tipo === 'mes' ? hasta.slice(0, 8) + '01' : lunesDe(hasta); }
  const ss = en(), st = ss.map(statsSesion), porEj = new Map(), mus = {};
  for (const s of ss) {
    for (const [g, n] of Object.entries(musculos(s))) mus[g] = (mus[g] || 0) + n;
    for (const e of s.ejercicios) {
      const sets = e.sets.filter(x => !previa(x)).map(x => [x.peso, x.reps]), y = porEj.get(e.nombre) || {nombre: e.nombre, sets: [], record: false, v: 0};
      y.sets.push(...sets); y.v += volDe(e.sets); y.record ||= etiquetas(e, s).includes('pr');
      if (y.sets.length) porEj.set(e.nombre, y);
    }
  }
  const mes = parseISO(desde).toLocaleDateString('es-ES', {month: 'long'});
  return {res: tipo, titulo: tipo === 'mes' ? `Mi ${mes}` : 'Mi semana', cuando: tipo === 'mes' ? `${ss.length} ${ss.length === 1 ? 'entreno' : 'entrenos'}` : `${fechaCorta(desde)} – ${fechaCorta(sumarDias(desde, 6))}`, usuario: miArroba(), sesiones: ss.length,
    vol: Math.round(st.reduce((a, x) => a + x.vol, 0)), series: st.reduce((a, x) => a + x.series, 0), mins: st.reduce((a, x) => a + x.mins, 0), records: ss.reduce((a, s) => a + nRecords(s), 0),
    musculos: mus, ejercicios: [...porEj.values()].sort((a, b) => b.v - a.v)};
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
function txt(x, s, X, Y, {t = 40, w = 500, c = '#fff', a = 'left', max = 0, ls: tr = 0, f = 'Inter, system-ui, sans-serif'} = {}) {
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
  x.font = `${w} ${t}px Inter, system-ui, sans-serif`; if ('letterSpacing' in x) x.letterSpacing = `${tr * t}px`;
  const out = [''];
  for (const p of String(s).split(/\s+/)) { const q = out.at(-1) ? `${out.at(-1)} ${p}` : p; if (x.measureText(q).width > max && out.at(-1)) out.push(p); else out[out.length - 1] = q; }
  if (out.length > n) { out.length = n; out[n - 1] = out[n - 1].replace(/.{0,2}$/, '…'); }
  return out;
}
function marca(x, X, Y, alto, c) { x.save(); x.translate(X, Y); const k = alto / 38; x.scale(k, k); x.translate(-11, -2); x.fillStyle = c; x.fill(new Path2D(MARCA)); x.restore(); }
const raya = (x, X, Y, W, c, g = 2) => { x.fillStyle = c; x.fillRect(X, Y, W, g); };
function cabezaSt(x, d, c, suave) { marca(x, ST.M, ST.ARRIBA, 50, c); txt(x, d.cuando, ST.W - ST.M, ST.ARRIBA + 39, {t: 34, w: 500, c: suave, a: 'right', max: 640}); }
function filaCifras(x, lista, Y, c, suave, X = ST.M, W = ST.W - 2 * ST.M) {
  const paso = W / lista.length;
  lista.forEach(([k, v], i) => { txt(x, k, X + i * paso, Y, {t: 32, c: suave}); txt(x, v, X + i * paso, Y + 70, {t: 62, w: 600, c, ls: -.03, max: paso - 28}); });
}

/* ---------- plantillas ---------- */
const DIBUJO = {
  bloque(x, d) {
    x.fillStyle = HUESO; x.fillRect(0, 0, ST.W, ST.H);
    cabezaSt(x, d, TINTA, '#6C6862');
    txt(x, d.titulo, ST.M, 500, {t: 56, w: 600, c: TINTA, ls: -.02, max: 912});
    const p = txt(x, d.vol ? miles(d.vol) : fmt(d.series), ST.M - 12, 790, {t: 330, w: 600, c: TINTA, ls: -.065, max: 930});
    txt(x, d.vol ? 'kilos movidos' : 'series', ST.M, 870, {t: 46, c: '#6C6862'});
    const cosa = d.vol ? enCosas(d.vol) : '';
    let Y = 960;
    if (cosa) { const l = partir(x, `Es como levantar ${cosa}.`, 912, 76, 600, 2, -.03); Y = 1010; l.forEach((s, i) => txt(x, s, ST.M, Y + i * 86, {t: 76, w: 600, c: ROJO, ls: -.03, max: 912})); Y += l.length * 86; }
    const ejs = (d.ejercicios || []).slice(0, Math.max(0, Math.floor((1500 - Y) / 80)));
    ejs.forEach((e, i) => { const y = Y + 30 + i * 80, s = mejorSet(e); raya(x, ST.M, y - 52, 912, '#DDD8D0'); txt(x, e.nombre, ST.M, y, {t: 38, c: TINTA, max: 620}); txt(x, +s[0] ? `${fmt(+s[0])} kg × ${fmt(+s[1])}` : `${fmt(+s[1])} reps`, ST.W - ST.M, y, {t: 38, w: 600, c: TINTA, a: 'right'}); });
    txt(x, d.usuario, ST.M, 1590, {t: 36, c: '#6C6862'});
  },
  ticket(x, d) {
    x.fillStyle = '#161616'; x.fillRect(0, 0, ST.W, ST.H);
    const f = 'ui-monospace, Menlo, Consolas, monospace', X0 = 140, X1 = 940, Xi = 196, Xd = 884, ejs = (d.ejercicios || []).slice(0, 8), alto = 770 + ejs.length * 58, Y0 = Math.max(250, Math.round((ST.ARRIBA + ST.ABAJO - alto) / 2) - 10);
    x.fillStyle = '#F7F5F0'; x.beginPath(); x.moveTo(X0, Y0);
    for (let i = 0; i < 20; i++) { x.lineTo(X0 + 20 + i * 40, Y0 + (i % 1 ? 0 : 16)); x.lineTo(X0 + 40 + i * 40, Y0); }
    x.lineTo(X1, Y0 + alto);
    for (let i = 0; i < 20; i++) { x.lineTo(X1 - 20 - i * 40, Y0 + alto - 16); x.lineTo(X1 - 40 - i * 40, Y0 + alto); }
    x.closePath(); x.fill();
    const t = (a, b, y, w = 500, z = 32) => { txt(x, a, Xi, y, {t: z, w, c: TINTA, f, max: b ? 440 : 688}); if (b) txt(x, b, Xd, y, {t: z, w, c: TINTA, f, a: 'right'}); };
    const guion = y => { x.fillStyle = '#8D8880'; for (let q = Xi; q < Xd; q += 18) x.fillRect(q, y, 10, 2); };
    marca(x, 540 - 35, Y0 + 70, 52, TINTA);
    txt(x, d.titulo, 540, Y0 + 190, {t: 42, w: 700, c: TINTA, a: 'center', f, max: 688});
    txt(x, d.cuando, 540, Y0 + 238, {t: 28, c: '#6C6862', a: 'center', f, max: 688});
    let y = Y0 + 280; guion(y); y += 54;
    for (const e of ejs) { const s = mejorSet(e); t(e.nombre, +s[0] ? `${fmt(+s[0])}kg×${fmt(+s[1])}` : `${fmt(+s[1])} reps`, y, e.record ? 700 : 500, 30); y += 58; }
    guion(y - 18); y += 40;
    t('Series', fmt(d.series), y); y += 48;
    if (d.mins) { t('Tiempo', minutos(d.mins), y); y += 48; }
    if (d.records) { t('Récords', `+${fmt(d.records)}`, y); y += 48; }
    guion(y - 14); y += 58;
    t('TOTAL', d.vol ? `${miles(d.vol)} kg` : `${fmt(d.series)} series`, y, 700, 50); y += 44;
    let q = Xi, i = 0; x.fillStyle = TINTA; const semilla = d.titulo + d.cuando;
    while (q < Xd - 8) { const w = 2 + Math.floor(hash(semilla + i++) * 7), h = 2 + Math.floor(hash(semilla + i++ + 'h') * 6); x.fillRect(q, y, Math.min(w, Xd - q), 86); q += w + h; }
    txt(x, 'Sin devoluciones. Mañana, agujetas.', 540, y + 132, {t: 27, c: '#6C6862', a: 'center', f});
    if (d.usuario) txt(x, d.usuario, 540, Math.min(Y0 + alto + 70, 1640), {t: 34, c: 'rgba(255,255,255,.6)', a: 'center'});
  },
  musculos(x, d) {
    x.fillStyle = '#121212'; x.fillRect(0, 0, ST.W, ST.H);
    cabezaSt(x, d, HUESO, 'rgba(244,242,238,.6)');
    txt(x, d.titulo, ST.M - 4, 470, {t: 92, w: 600, c: HUESO, ls: -.035, max: 912});
    const tonos = {cuerpo: '#262626', musculo: '#363636', activo: ROJO}, alto = 760, an = alto * 164 / 396;
    pintarFigura(x, d.musculos, 'frente', 540 - an - 24, 540, alto, tonos); pintarFigura(x, d.musculos, 'espalda', 540 + 24, 540, alto, tonos);
    const gs = Object.entries(d.musculos || {}).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([g]) => GRUPO[g]?.n).filter(Boolean).join(', ');
    txt(x, gs, 540, 1368, {t: 38, c: 'rgba(244,242,238,.72)', a: 'center', max: 912});
    raya(x, ST.M, 1410, 912, 'rgba(244,242,238,.2)');
    filaCifras(x, cifras(d), 1476, HUESO, 'rgba(244,242,238,.6)');
    txt(x, d.usuario, ST.M, 1612, {t: 34, c: 'rgba(244,242,238,.6)'});
  },
  pegatina(x, d) {
    x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 24; x.shadowOffsetY = 4;
    const lista = cifras(d); let y = 960 - lista.length * 92 - 90;
    txt(x, d.titulo, 540, y, {t: 54, w: 600, a: 'center', max: 820, ls: -.02}); y += 100;
    for (const [k, v] of lista) { txt(x, k, 540, y, {t: 38, w: 500, a: 'center', c: 'rgba(255,255,255,.92)'}); txt(x, v, 540, y + 92, {t: 100, w: 600, a: 'center', ls: -.035, max: 900}); y += 184; }
    marca(x, 540 - 47, y + 4, 70, '#fff');
    x.shadowColor = 'transparent';
  },
};
async function lienzoStory(tpl, d, escala = 1) {
  await Promise.all(['500 40px Inter', '600 40px Inter'].map(f => document.fonts?.load(f).catch(() => {})));
  const cv = document.createElement('canvas');
  cv.width = ST.W * escala; cv.height = ST.H * escala;
  const x = cv.getContext('2d'); x.scale(escala, escala); x.textBaseline = 'alphabetic';
  DIBUJO[tpl](x, d);
  return cv;
}
const aBlob = (cv, tipo = 'image/png') => new Promise(r => cv.toBlob(r, tipo, .92));

/* ---------- editor ---------- */
function abrirStory(d, tpl) {
  state.capa = {tipo: 'story', d, tpl: PLANTILLAS.some(p => p.id === tpl) ? tpl : 'bloque', url: '', turno: 0};
  pintarStory();
}
async function pintarStory() {
  const c = state.capa; if (c?.tipo !== 'story') return;
  const turno = ++c.turno; c.listo = false; pintarCapa();
  const b = await aBlob(await lienzoStory(c.tpl, c.d));
  if (state.capa !== c || c.turno !== turno) return;
  if (c.url) URL.revokeObjectURL(c.url);
  c.blob = b; c.url = URL.createObjectURL(b); c.listo = true; pintarCapa();
}
function capaStory(c) {
  const pega = c.tpl === 'pegatina', copia = pega && navigator.clipboard?.write && window.ClipboardItem;
  return `<div class="st"><div class="st-h"><button class="st-x" data-accion="cerrar-capa" aria-label="Cerrar">${ICON_X}</button>${c.d.res ? `<div class="st-r">${[['semana', 'Semana'], ['mes', 'Mes']].map(([k, n]) => `<button data-accion="resumen-tipo" data-t="${k}" aria-pressed="${c.d.res === k}">${n}</button>`).join('')}</div>` : '<b>Tu story</b>'}<span class="st-x"></span></div>
    <div class="st-p${pega ? ' pega' : ''}"${c.foto ? ` style="--f:url(${c.foto})"` : ''}>${c.url ? `<img src="${c.url}" alt="Vista previa de tu story"${c.listo ? '' : ' class="va"'}>` : ''}</div>
    <div class="st-t">${PLANTILLAS.filter(p => !(c.d.res && p.id === 'ticket')).map(p => `<button data-accion="st-tpl" data-t="${p.id}" aria-pressed="${p.id === c.tpl}">${p.n}</button>`).join('')}</div>
    ${pega ? '<p class="st-nota">Fondo transparente: cópiala y pégala encima de tu foto en Instagram.</p>' : ''}
    <div class="st-b"><button class="apuntar" data-accion="${copia ? 'st-copiar' : 'st-compartir'}" ${c.listo ? '' : 'disabled'}>${copia ? 'Copiar pegatina' : 'Compartir en stories'}</button>${copia ? `<button class="ghost" data-accion="st-compartir" ${c.listo ? '' : 'disabled'}>Guardar</button>` : ''}</div></div>`;
}
async function compartirStory() {
  const c = state.capa, file = new File([c.blob], `ferrum-${c.tpl}-${hoy}.png`, {type: 'image/png'});
  try { if (navigator.canShare?.({files: [file]})) { await navigator.share({files: [file]}); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = c.url; a.download = file.name; a.click();
  toast('Imagen guardada', 'Súbela desde Instagram');
}
function copiarStory() {
  const b = state.capa.blob;
  navigator.clipboard.write([new ClipboardItem({'image/png': b})]).then(() => toast('Pegatina copiada', 'Pégala en tu story'), () => compartirStory());
}
const abrirResumen = tipo => abrirStory(datosResumen(tipo), state.capa?.tpl || 'bloque');
function compartirSesion(id) { const s = state.sesiones.find(x => x.id === id); if (s) abrirStory(datosStory(s)); }
/* miniatura para el final del entreno: se pinta una vez por sesión */
function miniStory(ses) {
  const k = `${ses.id}:${ses.ts}:${ses.titulo}`;
  if (state.mini?.k !== k) {
    state.mini = {k, url: ''};
    const d = datosStory(ses);
    lienzoStory('bloque', d, .3).then(cv => { if (state.mini.k === k) { state.mini.url = cv.toDataURL('image/jpeg', .85); render(); } }).catch(() => {});
  }
  return state.mini.url;
}
