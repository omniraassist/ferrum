/* GymClub · figura muscular: los mismos trazos sirven para la pantalla (SVG) y para las stories (lienzo). Se dibuja media figura y se refleja. */
const CUERPO = {
  comun: [
    'M100 8C114 8 120.5 19 119.5 33C118.5 47 110 57 100 57Z',
    'M100 54L109.5 51L111 65C115 70 121 72 127 74.5L100 84Z',
    'M163.5 207L171.5 204.5C177 212 179.5 222 176.5 231C172 235 167 229 165.5 221Z',
    'M103 209L118 189L136 180C139 188 140 194 140 201L122 206L108 214Z',
    'M116.5 289C122 292 130 292 136 288.5C137 296 136 302 134 307C129 310 122 310 118 307C116 301 115.5 295 116.5 289Z',
    'M121 371L132.5 371C135 379 141 384 143 391L119.5 391Z',
    'M123 163C130 157 134 148 135.5 139C134 156 135 168 136.5 179L120 187Z',
  ],
  frente: {
    hombros: ['M129 75C143 75 152.5 85 153.5 100C153.5 107 152 111 148.5 115C142 110 136 103 133.5 95.5C131.5 88 130 82 129 75Z'],
    pecho: ['M101.5 83C110 77.5 120 76.5 127 78.5C129.5 88 131.5 96.5 135 104C132 116 122.5 121.5 112 120.5C106 119.5 102.5 116.5 101.5 112Z'],
    biceps: ['M137 107C142 113.5 147 117.5 152 118.5C156.5 128 158.5 140 157.5 151C152.5 153.5 147.5 151.5 145.5 147.5C140 135 137 121 137 107Z'],
    antebrazo: ['M146.5 153C151 156 155.5 156 158.5 154C165.5 167 170 185 171 202L163.5 205C155.5 192 149 173 146.5 153Z'],
    abdominales: ['M101.5 123.5L113.5 124.5C116.5 127 117.5 132 116.5 138L101.5 139Z', 'M101.5 142L116.5 141L117 156L101.5 157Z', 'M101.5 160L116.5 159L115.5 174L101.5 175Z', 'M101.5 178L115 177C113.5 190 108 201 101.5 206Z',
      'M120 125C126 123.5 131 119.5 134.5 113C134 128 131.5 142 132.5 155C133.5 165 134 170 134 177L118.5 185C120 165 121 146 120 125Z'],
    cuadriceps: ['M124.5 208C132 204 138 203 140.5 204C145.5 226 143 256 136 284C131.5 286.5 129 284 128 280C126 254 124.5 230 124.5 208Z', 'M107 217C112 212 117 209.5 121.5 209C121.5 232 123 258 125 282C122 287 117 286 115 281C109 260 105.5 238 107 217Z'],
    gemelo: ['M117.5 311C122.5 314 130 314 135 311C140 326 138 346 131.5 368L122.5 368C116.5 346 114.5 328 117.5 311Z'],
  },
  espalda: {
    espalda: ['M101.5 60L109 57C112 67 119 72.5 128 75.5C120 82 111 98 101.5 126Z', 'M104 127C112 107 120 94 129 89C132 98 136 105 140 112C138.5 132 130.5 150 120.5 162C112 158 106 146 104 127Z', 'M101.5 136C104.5 150 110.5 161 117.5 167C118.5 173 118.5 178 118.5 182L101.5 189Z'],
    hombros: ['M130.5 77C143.5 76 152.5 85.5 153.5 100C153.5 107 152 111 148.5 114.5C140.5 112 134.5 104 131.5 95Z'],
    triceps: ['M139.5 113C144 117 148 118.5 152 118.5C156.5 128 158.5 140 157.5 151C152.5 153.5 147.5 151.5 145.5 147.5C141.5 137 139.5 126 139.5 113Z'],
    antebrazo: ['M146.5 153C151 156 155.5 156 158.5 154C165.5 167 170 185 171 202L163.5 205C155.5 192 149 173 146.5 153Z'],
    gluteo: ['M101.5 193L120 186.5L138 184C143.5 196 144.5 208 141.5 220C132 230 114 230 103.5 224Z'],
    femoral: ['M106 230.5C112 232.5 118 232.5 122.5 231.5C122 252 123 268 125 284C121 288 117 286 115 282C109 264 105.5 248 106 230.5Z', 'M126.5 231.5C132 230.5 138 228.5 141.5 225C144.5 246 142 266 136 284C132 287 129 285 128 282C126 264 126 248 126.5 231.5Z'],
    gemelo: ['M116.5 310C120 313 124 314 125 314L125 346C121 346 117 342 116 336C113.5 326 114.5 317 116.5 310Z', 'M128.5 314C131 314 134 313 136 310C140 318 140 330 138 338C135.5 344 131.5 346 128.5 345Z', 'M119.5 349L135 348L131.5 369L123 369Z'],
  },
};
/* figura femenina: la misma anatomía con hombros y brazos más estrechos, cintura marcada, cadera más ancha,
   pecho y pelo recogido. Se deforma en horizontal según la altura de cada punto, así cuadran todos los grupos. */
const anchoM = (y, brazo) => {
  if (brazo) return .87;
  const t = [[0, .94], [56, .94], [80, .88], [112, .88], [150, .82], [172, .84], [194, 1.04], [222, 1.1], [262, 1.05], [300, 1.01], [400, 1]];
  for (let k = 1; k < t.length; k++) if (y <= t[k][0]) { const [y0, a] = t[k - 1], [y1, b] = t[k]; return a + (b - a) * (y - y0) / (y1 - y0); }
  return 1;
};
const deformar = (d, brazo) => d.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${(100 + (x - 100) * anchoM(+y, brazo)).toFixed(1)} ${y}`);
const BRAZO = new Set(['hombros', 'biceps', 'triceps', 'antebrazo']);
const CUERPO_M = {
  comun: [
    'M100 6C113 6 120 16 119.5 30C119 44 111 54 100 55Z',
    ...CUERPO.comun.slice(1).map((d, i) => deformar(d, i === 1)),
  ],
  pelo: {detras: ['M98.5 1C117 1 125.5 12 125 29C124.6 41 122.5 52 119 62C116.5 66 113 67 110.5 64C116 55 118.5 44 118.5 33C118.5 22 112.5 14.5 98.5 14Z'],
    delante: ['M98.5 0.5C114 0.5 123.5 9 124.5 24C121.5 19 116.5 15.5 110 14C106 13.3 103 13.2 98.5 13.5Z']},
  frente: Object.fromEntries(Object.entries(CUERPO.frente).map(([g, ds]) => [g, g === 'pecho'
    ? ['M101.5 84C108 81 117 80.5 124 82.5C129 88 132 96 131 104C129.5 113 122 119 113.5 119C107 119 102.5 115.5 101.5 110Z']
    : ds.map(d => deformar(d, BRAZO.has(g)))])),
  espalda: Object.fromEntries(Object.entries(CUERPO.espalda).map(([g, ds]) => [g, ds.map(d => deformar(d, BRAZO.has(g)))])),
};
CUERPO_M.espalda.pelo = {detras: [], delante: ['M98.5 0.5C116 0.5 124.5 11 124 27C123.6 39 120 49 112 55C108 57.5 104 58 98.5 58Z', 'M98.5 50C105 50 108 54 107.5 60C107 68 104 78 98.5 84Z']};
/* figura neutra para quien aún no ha elegido: proporciones a medio camino y sin pelo */
const deformarN = (d, brazo) => d.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${(100 + (x - 100) * (1 + anchoM(+y, brazo)) / 2).toFixed(1)} ${y}`);
const CUERPO_N = {
  comun: CUERPO.comun.map((d, i) => i ? deformarN(d, i === 1) : d),
  frente: Object.fromEntries(Object.entries(CUERPO.frente).map(([g, ds]) => [g, ds.map(d => deformarN(d, BRAZO.has(g)))])),
  espalda: Object.fromEntries(Object.entries(CUERPO.espalda).map(([g, ds]) => [g, ds.map(d => deformarN(d, BRAZO.has(g)))])),
};
/* figura de cada persona: la que haya elegido en su perfil; si no ha elegido, la neutra */
const sexoDe = uid => (uid === cuenta?.uid ? ls.get('fr_cuerpo', '') : '') || state.amigos.gente?.find(g => g.id === uid)?.cuerpo || 'n';
const cuerpoDe = sexo => sexo === 'm' ? CUERPO_M : sexo === 'h' ? CUERPO : CUERPO_N;
const fuerzaMusculo = (m, g, max) => { const n = +m?.[g] || 0; return n ? .4 + .6 * n / max : 0; };
function figura(m, lado, cls = '', sexo = sexoDe(cuenta?.uid)) {
  const C = cuerpoDe(sexo), max = Math.max(1, ...Object.values(m || {}).map(v => +v || 0));
  const P = sexo === 'm' ? (lado === 'espalda' ? C.espalda.pelo : C.pelo) : {detras: [], delante: []}, pelo = l => l.map(d => `<path class="cu-p" d="${d}"/>`).join('');
  const media = pelo(P.detras) + C.comun.map(d => `<path class="cu-b" d="${d}"/>`).join('') + pelo(P.delante) + Object.entries(C[lado]).filter(([g]) => g !== 'pelo').map(([g, ds]) => { const f = fuerzaMusculo(m, g, max); return ds.map(d => `<path class="cu-m" d="${d}"${f ? ` style="fill:var(--rojo);fill-opacity:${f.toFixed(2)}"` : ''}/>`).join(''); }).join('');
  return `<svg class="figura ${cls}" viewBox="18 0 164 396" aria-hidden="true"><g>${media}</g><g transform="translate(200 0) scale(-1 1)">${media}</g></svg>`;
}
const mapaMuscular = (m, sexo) => `<div class="mapa" role="img" aria-label="Músculos trabajados">${figura(m, 'frente', '', sexo)}${figura(m, 'espalda', '', sexo)}</div>`;
/* de qué lado se ve mejor un grupo */
const ladoDe = g => CUERPO.frente[g] ? 'frente' : 'espalda';
function pintarFigura(x, m, lado, X, Y, alto, tonos, sexo = sexoDe(cuenta?.uid)) {
  const C = cuerpoDe(sexo), k = alto / 396, max = Math.max(1, ...Object.values(m || {}).map(v => +v || 0));
  for (const espejo of [1, -1]) {
    x.save(); x.translate(X, Y); x.scale(k, k); x.translate(-18, 0);
    if (espejo < 0) { x.translate(200, 0); x.scale(-1, 1); }
    const P = sexo === 'm' ? (lado === 'espalda' ? C.espalda.pelo : C.pelo) : {detras: [], delante: []};
    x.fillStyle = tonos.pelo || tonos.musculo; for (const d of P.detras) x.fill(new Path2D(d));
    x.fillStyle = tonos.cuerpo; for (const d of C.comun) x.fill(new Path2D(d));
    x.fillStyle = tonos.pelo || tonos.musculo; for (const d of P.delante) x.fill(new Path2D(d));
    for (const [g, ds] of Object.entries(C[lado])) if (g !== 'pelo') for (const d of ds) {
      const P = new Path2D(d), f = fuerzaMusculo(m, g, max);
      x.fillStyle = tonos.musculo; x.fill(P);
      if (f) { x.globalAlpha = f; x.fillStyle = tonos.activo; x.fill(P); x.globalAlpha = 1; }
    }
    x.restore();
  }
}
