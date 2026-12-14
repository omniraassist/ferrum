/* gymclub · cómo se hace cada ejercicio, en movimiento.
   Una figura de perfil (o de frente) que va y vuelve entre dos posturas, con su banco, máquina, polea, barra o mancuernas.
   Ángulos en grados: 0 = hacia abajo, 90 = hacia delante, 180 = hacia arriba, -90 = hacia atrás.
   t: tronco (absoluto) · b: brazo (respecto al tronco: 0 pegado, 90 al frente, 180 arriba) · a: codo (0 recto, + doblado)
   m: muslo (absoluto) · p: rodilla (respecto al muslo: - doblada) · f: pie (respecto a la pierna, 90 plano). m2/p2: la otra pierna. */
const AN_L = {brazo: 15, ante: 14, muslo: 21, pierna: 21, pie: 6};
const anDir = a => { const r = a * Math.PI / 180; return [Math.sin(r), Math.cos(r)]; };
const anSum = (p, l, a) => { const d = anDir(a); return [p[0] + l * d[0], p[1] + l * d[1]]; };
const DE_PIE = {t: 180, b: 0, a: 0, m: 0, p: 0};
const SENTADO = {cad: [40, 71], t: 180, b: 0, a: 0, m: 90, p: -90};
const TUMBADO = {cad: [58, 62], t: -90, m: 70, p: -70};
const ESC = {
  banco: [['rect', 14, 64, 50, 4], ['line', 20, 68, 20, 92], ['line', 58, 68, 58, 92]],
  bancoInc: [['line', 62, 67, 30, 45, 5], ['rect', 50, 67, 18, 4], ['line', 56, 71, 56, 92], ['line', 36, 50, 30, 92]],
  asiento: [['rect', 26, 73, 22, 4], ['rect', 30, 38, 4, 35], ['line', 38, 77, 38, 92]],
  asientoBajo: [['rect', 20, 82, 26, 4], ['line', 33, 86, 33, 92], ['rect', 84, 70, 4, 22]],
  columna: [['rect', 82, 8, 9, 84]],
  bancoProno: [['rect', 16, 66, 58, 4], ['line', 22, 70, 22, 92], ['line', 68, 70, 68, 92]],
  prensa: [['line', 46, 76, 18, 46, 5], ['rect', 34, 74, 18, 4], ['line', 40, 78, 40, 92], ['line', 70, 10, 92, 32, 3]],
  rodillo: [['rect', 42, 52, 10, 6]],
  rack: [['line', 18, 8, 18, 92, 3], ['line', 82, 8, 82, 92, 3]],
  hiper: [['line', 30, 92, 58, 58, 4], ['rect', 46, 54, 14, 6], ['rect', 14, 74, 8, 5]],
  cajon: [['rect', 6, 66, 22, 26]],
  banquito: [['rect', 10, 60, 26, 4], ['line', 16, 64, 16, 92], ['line', 30, 64, 30, 92]],
};
/* patrones de movimiento: A y B son las dos posturas; ancla fija ese punto (pie, mano, punta, rodilla, cadera) en «en» */
const PAT = {
  banca: {A: {...TUMBADO, b: -80, a: 160}, B: {...TUMBADO, b: 90, a: 0}, esc: 'banco', foco: ['brazo', 'ante']},
  inclinado: {A: {cad: [58, 64], t: -125, b: -35, a: 125, m: 75, p: -75}, B: {cad: [58, 64], t: -125, b: 90, a: 0, m: 75, p: -75}, esc: 'bancoInc', foco: ['brazo', 'ante']},
  aperturasT: {A: {...TUMBADO, b: -55, a: 15}, B: {...TUMBADO, b: 90, a: 8}, esc: 'banco', foco: ['brazo']},
  pressSentado: {A: {...SENTADO, b: -40, a: 130}, B: {...SENTADO, b: 88, a: 2}, esc: 'asiento', palanca: {pivote: [80, 20]}, foco: ['brazo', 'ante']},
  pecdeck: {A: {...SENTADO, b: -55, a: 25}, B: {...SENTADO, b: 88, a: 10}, esc: 'asiento', palanca: {pivote: [40, 18]}, foco: ['brazo']},
  aperturasP: {A: {...DE_PIE, cad: [50, 50], b: -50, a: 15}, B: {...DE_PIE, cad: [50, 50], b: 80, a: 10}, polea: [14, 14], foco: ['brazo']},
  flexion: {A: {t: -114, b: -66, a: 0, m: 66, p: 0}, B: {t: -100, b: -36, a: -62, m: 80, p: 0}, ancla: 'pie', en: [88, 90], foco: ['brazo', 'ante', 'tronco']},
  fondos: {A: {t: 176, b: 0, a: 0, m: 12, p: -55}, B: {t: 165, b: -70, a: 80, m: 20, p: -60}, ancla: 'mano', en: [50, 50], esc: 'paralelas', foco: ['brazo', 'ante']},
  fondosBanco: {A: {t: 180, b: 0, a: 0, m: 85, p: -10}, B: {t: 176, b: -70, a: 80, m: 80, p: -8}, ancla: 'mano', en: [34, 62], esc: 'banquito', foco: ['brazo', 'ante']},
  fondosMaq: {A: {...SENTADO, b: -60, a: 80}, B: {...SENTADO, b: -5, a: 5}, esc: 'asiento', palanca: {pivote: [24, 50]}, foco: ['brazo', 'ante']},
  jalon: {A: {...SENTADO, t: 186, b: 176, a: 2}, B: {...SENTADO, t: 190, b: 12, a: 150}, esc: 'asiento', polea: [46, 2], foco: ['brazo', 'tronco']},
  dominada: {A: {t: 180, b: 178, a: 0, m: 8, p: -30}, B: {t: 184, b: 22, a: 140, m: 12, p: -35}, ancla: 'mano', en: [50, 12], esc: 'barraFija', foco: ['brazo', 'tronco']},
  remoPolea: {A: {cad: [32, 79], t: 150, b: 120, a: 0, m: 84, p: -44}, B: {cad: [32, 79], t: 182, b: -32, a: 118, m: 84, p: -44}, esc: 'asientoBajo', polea: [94, 73], foco: ['brazo', 'tronco']},
  remoMaq: {A: {...SENTADO, t: 172, b: 92, a: 0}, B: {...SENTADO, t: 182, b: -38, a: 128}, esc: 'asiento', palanca: {pivote: [82, 22]}, foco: ['brazo', 'tronco']},
  remoInc: {A: {t: 112, b: 68, a: 0, m: 16, p: -24}, B: {t: 114, b: 12, a: 62, m: 16, p: -24}, ancla: 'pie', en: [52, 90], foco: ['brazo', 'tronco']},
  remoInv: {A: {t: -118, b: 115, a: 0, m: 62, p: 0}, B: {t: -102, b: 35, a: 112, m: 78, p: 0}, ancla: 'pie', en: [88, 90], esc: 'barraMano', foco: ['brazo', 'tronco']},
  pulloverP: {A: {...DE_PIE, t: 170, b: 160, a: 4}, B: {...DE_PIE, t: 172, b: 18, a: 2}, polea: [82, 4], foco: ['brazo', 'tronco']},
  pullover: {A: {...TUMBADO, b: 170, a: 12}, B: {...TUMBADO, b: 90, a: 6}, esc: 'banco', foco: ['brazo', 'tronco']},
  pesoMuerto: {A: {t: 122, b: 58, a: 0, m: 55, p: -78}, B: {t: 180, b: 0, a: 0, m: 0, p: 0}, ancla: 'pie', en: [50, 90], foco: ['tronco', 'muslo']},
  rdl: {A: {t: 98, b: 82, a: 0, m: 12, p: -14}, B: {t: 180, b: 0, a: 0, m: 0, p: 0}, ancla: 'pie', en: [50, 90], foco: ['tronco', 'muslo']},
  buenosDias: {A: {t: 180, b: -40, a: 140, m: 0, p: 0}, B: {t: 100, b: -40, a: 140, m: 10, p: -12}, ancla: 'pie', en: [50, 90], foco: ['tronco', 'muslo']},
  hiper: {A: {cad: [54, 58], t: 14, b: 40, a: 110, m: -128, p: 0}, B: {cad: [54, 58], t: 100, b: 40, a: 110, m: -128, p: 0}, esc: 'hiper', foco: ['tronco']},
  encogimiento: {A: {...DE_PIE, b: 0, a: 0}, B: {...DE_PIE, b: 0, a: 0, tl: 32}, ancla: 'pie', en: [50, 90], foco: ['tronco']},
  pressHombro: {A: {...SENTADO, b: 22, a: 158}, B: {...SENTADO, b: 176, a: 4}, esc: 'asiento', foco: ['brazo', 'ante']},
  pressHombroPie: {A: {...DE_PIE, b: 22, a: 158}, B: {...DE_PIE, b: 176, a: 4}, ancla: 'pie', en: [50, 90], foco: ['brazo', 'ante']},
  frontal: {A: {...DE_PIE, b: 6, a: 4}, B: {...DE_PIE, b: 92, a: 4}, ancla: 'pie', en: [50, 90], foco: ['brazo']},
  pajaro: {A: {t: 112, b: 66, a: 6, m: 14, p: -20}, B: {t: 112, b: -14, a: 10, m: 14, p: -20}, ancla: 'pie', en: [52, 90], foco: ['brazo']},
  pajaroMaq: {A: {...SENTADO, b: 90, a: 4}, B: {...SENTADO, b: -38, a: 6}, esc: 'asiento', palanca: {pivote: [40, 18]}, foco: ['brazo']},
  facePull: {A: {...DE_PIE, b: 90, a: 0}, B: {...DE_PIE, b: -68, a: 188}, ancla: 'pie', en: [46, 90], polea: [94, 36], foco: ['brazo']},
  remoMenton: {A: {...DE_PIE, b: 4, a: 0}, B: {...DE_PIE, b: 110, a: 160}, ancla: 'pie', en: [50, 90], foco: ['brazo']},
  curl: {A: {...DE_PIE, b: 2, a: 0}, B: {...DE_PIE, b: 8, a: 145}, ancla: 'pie', en: [50, 90], foco: ['ante']},
  curlPred: {A: {...SENTADO, t: 168, b: 55, a: 8}, B: {...SENTADO, t: 168, b: 55, a: 120}, esc: 'atril', foco: ['ante']},
  curlInc: {A: {cad: [58, 64], t: -125, b: -55, a: 0, m: 75, p: -75}, B: {cad: [58, 64], t: -125, b: -55, a: 140, m: 75, p: -75}, esc: 'bancoInc', foco: ['ante']},
  curlAlto: {A: {...DE_PIE, b: 90, a: 0}, B: {...DE_PIE, b: 92, a: 130}, ancla: 'pie', en: [46, 90], polea: [94, 28], foco: ['ante']},
  pushdown: {A: {...DE_PIE, t: 172, b: 4, a: 125}, B: {...DE_PIE, t: 172, b: 2, a: 0}, ancla: 'pie', en: [46, 90], polea: [54, 3], foco: ['ante']},
  overhead: {A: {...DE_PIE, b: 172, a: 150}, B: {...DE_PIE, b: 172, a: 4}, ancla: 'pie', en: [50, 90], foco: ['ante']},
  skull: {A: {...TUMBADO, b: 100, a: 125}, B: {...TUMBADO, b: 96, a: 2}, esc: 'banco', foco: ['ante']},
  patadaTri: {A: {t: 112, b: -12, a: 90, m: 14, p: -22}, B: {t: 112, b: -12, a: 0, m: 14, p: -22}, ancla: 'pie', en: [54, 90], foco: ['ante']},
  extTriMaq: {A: {...SENTADO, b: 62, a: 110}, B: {...SENTADO, b: 62, a: 4}, esc: 'asiento', foco: ['ante']},
  sentadilla: {A: {t: 180, b: -40, a: 145, m: 0, p: 0}, B: {t: 142, b: -40, a: 145, m: 86, p: -126}, ancla: 'pie', en: [50, 90], foco: ['muslo', 'pierna']},
  sentadillaF: {A: {t: 180, b: 62, a: 120, m: 0, p: 0}, B: {t: 158, b: 62, a: 120, m: 88, p: -128}, ancla: 'pie', en: [50, 90], foco: ['muslo', 'pierna']},
  hack: {A: {t: 172, b: -20, a: 150, m: 4, p: -4}, B: {t: 150, b: -20, a: 150, m: 88, p: -118}, ancla: 'pie', en: [56, 86], esc: 'hack', foco: ['muslo', 'pierna']},
  prensa: {A: {cad: [42, 70], t: -135, b: 20, a: 10, m: 150, p: -112}, B: {cad: [42, 70], t: -135, b: 20, a: 10, m: 118, p: -6}, esc: 'prensa', placa: true, foco: ['muslo', 'pierna']},
  extension: {A: {...SENTADO, b: 12, a: 40, p: -95}, B: {...SENTADO, b: 12, a: 40, p: -6}, esc: 'asiento', rodillo: true, foco: ['muslo']},
  curlTumbado: {A: {cad: [55, 62], t: -90, b: 170, a: -20, m: 92, p: 0}, B: {cad: [55, 62], t: -90, b: 170, a: -20, m: 92, p: 118}, esc: 'bancoProno', rodillo: true, foco: ['pierna']},
  curlSentado: {A: {...SENTADO, b: 12, a: 40, p: -12}, B: {...SENTADO, b: 12, a: 40, p: -102}, esc: 'asiento', rodillo: true, foco: ['pierna']},
  curlPie: {A: {...DE_PIE, t: 172, b: 70, a: 20, m2: 0, p2: 0}, B: {...DE_PIE, t: 172, b: 70, a: 20, m: 6, p: -118, m2: 0, p2: 0}, ancla: 'pie2', en: [50, 90], rodillo: true, foco: ['pierna']},
  zancada: {A: {t: 180, b: 0, a: 0, m: 0, p: 0, m2: 0, p2: 0}, B: {t: 178, b: 0, a: 0, m: 82, p: -84, m2: -28, p2: -72}, ancla: 'pie', en: [58, 90], foco: ['muslo']},
  bulgara: {A: {t: 176, b: 0, a: 0, m: 10, p: -10, m2: -40, p2: -60}, B: {t: 168, b: 0, a: 0, m: 82, p: -86, m2: -6, p2: -100}, ancla: 'pie', en: [60, 90], esc: 'banquito', foco: ['muslo']},
  hipThrust: {A: {t: -122, b: 0, a: 10, m: 112, p: -120}, B: {t: -92, b: 0, a: 10, m: 84, p: -86}, ancla: 'pie', en: [74, 90], esc: 'bancoHip', foco: ['muslo']},
  puente: {A: {t: -92, b: 0, a: 0, m: 118, p: -122}, B: {t: -74, b: 0, a: 0, m: 98, p: -98}, ancla: 'hombro', en: [24, 88], foco: ['muslo']},
  patada: {A: {t: 118, b: 62, a: 0, m: 22, p: -40, m2: 0, p2: 0}, B: {t: 118, b: 62, a: 0, m: -62, p: -10, m2: 0, p2: 0}, ancla: 'pie2', en: [50, 90], cable: 'tob', polea: [8, 84], foco: ['muslo']},
  swing: {A: {t: 108, b: 52, a: 0, m: 24, p: -30}, B: {t: 182, b: 90, a: 0, m: 0, p: 0}, ancla: 'pie', en: [50, 90], foco: ['tronco', 'muslo']},
  gemelo: {A: {...DE_PIE, f: 90}, B: {...DE_PIE, f: 45}, ancla: 'punta', en: [56, 90], esc: 'escalon', foco: ['pierna']},
  gemeloSentado: {A: {...SENTADO, b: 10, a: 50, f: 100}, B: {...SENTADO, b: 10, a: 50, f: 50}, ancla: 'punta', en: [66, 90], esc: 'asiento', rodilloRodilla: true, foco: ['pierna']},
  gemeloPrensa: {A: {cad: [42, 70], t: -135, b: 20, a: 10, m: 118, p: -6, f: 110}, B: {cad: [42, 70], t: -135, b: 20, a: 10, m: 118, p: -6, f: 50}, esc: 'prensa', placa: 'punta', foco: ['pierna']},
  crunch: {A: {cad: [56, 86], t: -92, b: 150, a: 150, m: 132, p: -108}, B: {cad: [56, 86], t: -140, b: 150, a: 150, m: 132, p: -108}, foco: ['tronco']},
  crunchPolea: {A: {t: 172, b: 165, a: 150, m: 0, p: -90}, B: {t: 104, b: 165, a: 150, m: 0, p: -90}, ancla: 'rodilla', en: [52, 90], polea: [54, 2], foco: ['tronco']},
  crunchMaq: {A: {...SENTADO, t: 182, b: 160, a: 150}, B: {...SENTADO, t: 128, b: 160, a: 150}, esc: 'asiento', foco: ['tronco']},
  piernasColgado: {A: {t: 180, b: 178, a: 0, m: 0, p: 0}, B: {t: 182, b: 178, a: 0, m: 96, p: -4}, ancla: 'mano', en: [50, 10], esc: 'barraFija', foco: ['muslo', 'tronco']},
  rodillasParalelas: {A: {t: 180, b: 0, a: 92, m: 2, p: -6}, B: {t: 180, b: 0, a: 92, m: 104, p: -100}, ancla: 'codo', en: [44, 46], esc: 'capitan', foco: ['muslo', 'tronco']},
  piernasSuelo: {A: {cad: [56, 88], t: -90, b: 6, a: 0, m: 92, p: 0}, B: {cad: [56, 88], t: -90, b: 6, a: 0, m: 168, p: 0}, foco: ['muslo', 'tronco']},
  plancha: {A: {t: -98, b: -82, a: -90, m: 96, p: 0}, B: {t: -96, b: -84, a: -90, m: 94, p: 0}, ancla: 'pie', en: [86, 90], foco: ['tronco']},
  escaladores: {A: {t: -110, b: -70, a: 0, m: 72, p: 0, m2: 160, p2: -140}, B: {t: -110, b: -70, a: 0, m: 160, p: -140, m2: 72, p2: 0}, ancla: 'mano', en: [26, 90], foco: ['muslo', 'tronco']},
  rueda: {A: {t: 128, b: 52, a: 0, m: 0, p: -90}, B: {t: 98, b: 160, a: 0, m: -60, p: -30}, ancla: 'rodilla', en: [36, 90], foco: ['tronco']},
  lenador: {A: {...DE_PIE, t: 178, b: 150, a: 6}, B: {...DE_PIE, t: 172, b: 24, a: 6}, ancla: 'pie', en: [46, 90], polea: [92, 6], foco: ['tronco']},
  nordico: {A: {t: 180, b: 30, a: 40, m: 0, p: -90}, B: {t: 112, b: 70, a: 30, m: -68, p: -22}, ancla: 'rodilla', en: [40, 90], foco: ['muslo']},
  paseo: {A: {t: 180, b: 0, a: 0, m: 22, p: -12, m2: -18, p2: -28}, B: {t: 180, b: 0, a: 0, m: -18, p: -28, m2: 22, p2: -12}, ancla: 'cadera', en: [50, 50], foco: ['ante']},
  muneca: {A: {...SENTADO, b: 50, a: 60}, B: {...SENTADO, b: 50, a: 76}, esc: 'asiento', foco: ['ante']},
  /* de frente */
  lateral: {fr: 1, A: {e: 8, c: 6}, B: {e: 86, c: 10}, foco: ['brazo']},
  abduccion: {fr: 1, sent: 1, A: {s: 4}, B: {s: 34}, foco: ['muslo']},
  aduccion: {fr: 1, sent: 1, A: {s: 34}, B: {s: 4}, foco: ['muslo']},
  abduccionPie: {fr: 1, A: {e: 4, s: 0, s1: 0}, B: {e: 4, s: 0, s1: 34}, foco: ['muslo']},
};
/* qué lleva en las manos según el material */
const MAT = {
  maquina: 'Máquina', discos: 'Máquina de discos', polea: 'Polea', manc: 'Mancuernas', barra: 'Barra', smith: 'Multipower',
  corporal: 'Peso corporal', kb: 'Kettlebell', disco: 'Disco', banda: 'Banda elástica',
};
const facil = e => e < .5 ? 2 * e * e : 1 - (-2 * e + 2) ** 2 / 2;
const mezclar = (A, B, k) => { const o = {}; for (const x of new Set([...Object.keys(A), ...Object.keys(B)])) { const a = A[x] ?? B[x], b = B[x] ?? A[x]; o[x] = Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : typeof a === 'number' ? a + (b - a) * k : a; } return o; };

/* posiciones de las articulaciones de una postura */
function anArticular(P, pat) {
  const t = P.t ?? 180, tl = P.tl ?? 29, cad = P.cad || [50, 50];
  const hom = anSum(cad, tl, t), cab = anSum(hom, 6.5, t);
  const bAbs = t - 180 + (P.b ?? 0), aAbs = bAbs + (P.a ?? 0);
  const codo = anSum(hom, AN_L.brazo, bAbs), mano = anSum(codo, AN_L.ante, aAbs);
  const pierna = (m, p) => { const rod = anSum(cad, AN_L.muslo, m), tob = anSum(rod, AN_L.pierna, m + p), punta = anSum(tob, AN_L.pie, m + p + (P.f ?? 90)); return {rod, tob, punta}; };
  const L1 = pierna(P.m ?? 0, P.p ?? 0), L2 = pierna(P.m2 ?? P.m ?? 0, P.p2 ?? P.p ?? 0);
  const J = {cad, hom, cab, codo, mano, ...L1, rod2: L2.rod, tob2: L2.tob, punta2: L2.punta};
  /* el punto anclado se queda quieto: el resto del cuerpo se mueve a su alrededor */
  if (pat.ancla && pat.en) {
    const ref = {pie: J.tob, pie2: J.tob2, mano: J.mano, punta: J.punta, rodilla: J.rod, codo: J.codo, hombro: J.hom, cadera: J.cad}[pat.ancla];
    const dx = pat.en[0] - ref[0], dy = pat.en[1] - ref[1];
    for (const k in J) J[k] = [J[k][0] + dx, J[k][1] + dy];
  }
  return J;
}
const anLinea = (p, q, cls, w) => `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}"${cls ? ` class="${cls}"` : ''}${w ? ` stroke-width="${w}"` : ''}/>`;
function anEscena(nombre, J0) {
  if (nombre === 'barraFija') return `<line class="an-p" x1="22" y1="${(J0.mano[1] - 1.5).toFixed(1)}" x2="78" y2="${(J0.mano[1] - 1.5).toFixed(1)}" stroke-width="3"/><line class="an-p" x1="22" y1="${J0.mano[1] - 1.5}" x2="22" y2="92" stroke-width="2"/><line class="an-p" x1="78" y1="${J0.mano[1] - 1.5}" x2="78" y2="92" stroke-width="2"/>`;
  if (nombre === 'barraMano') return `<line class="an-p" x1="${J0.mano[0] - 14}" y1="${J0.mano[1] - 1}" x2="${J0.mano[0] + 14}" y2="${J0.mano[1] - 1}" stroke-width="3"/><line class="an-p" x1="${J0.mano[0] + 12}" y1="${J0.mano[1] - 1}" x2="${J0.mano[0] + 12}" y2="92" stroke-width="2.2"/>`;
  if (nombre === 'paralelas') return `<line class="an-p" x1="${J0.mano[0] - 12}" y1="${J0.mano[1] + 1.5}" x2="${J0.mano[0] + 12}" y2="${J0.mano[1] + 1.5}" stroke-width="3.2"/><line class="an-p" x1="${J0.mano[0] + 8}" y1="${J0.mano[1] + 1.5}" x2="${J0.mano[0] + 8}" y2="92" stroke-width="2.4"/>`;
  if (nombre === 'capitan') return `<rect class="an-e" x="${J0.codo[0] - 9}" y="${J0.codo[1] + 1}" width="14" height="4" rx="1.5"/><rect class="an-e" x="18" y="${J0.cad[1] - 30}" width="5" height="40" rx="2"/><line class="an-p" x1="20" y1="${J0.cad[1] + 10}" x2="20" y2="92" stroke-width="3"/>`;
  if (nombre === 'atril') return `<line class="an-p" x1="${J0.codo[0] - 4}" y1="${J0.codo[1] + 3}" x2="${J0.hom[0] - 2}" y2="${J0.hom[1] + 6}" stroke-width="5"/><line class="an-p" x1="${J0.codo[0] - 2}" y1="${J0.codo[1] + 4}" x2="${J0.codo[0] - 2}" y2="92" stroke-width="2.4"/>` + anEscena('asiento');
  if (nombre === 'hack') return `<line class="an-p" x1="${J0.cad[0] - 6}" y1="${J0.cad[1] + 18}" x2="${J0.cab[0] - 10}" y2="${J0.cab[1] - 4}" stroke-width="4"/><rect class="an-e" x="34" y="86" width="40" height="5" rx="1"/>`;
  if (nombre === 'bancoHip') return `<rect class="an-e" x="8" y="64" width="24" height="5" rx="1.5"/><line class="an-p" x1="14" y1="69" x2="14" y2="92" stroke-width="2"/><line class="an-p" x1="28" y1="69" x2="28" y2="92" stroke-width="2"/>`;
  if (nombre === 'escalon') return `<rect class="an-e" x="44" y="90" width="18" height="3" rx="1"/>`;
  return (ESC[nombre] || []).map(([k, ...v]) => k === 'rect' ? `<rect class="an-e" x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" rx="1.5"/>` : `<line class="an-p" x1="${v[0]}" y1="${v[1]}" x2="${v[2]}" y2="${v[3]}" stroke-width="${v[4] || 2.2}"/>`).join('');
}
function anMano(mat, J, pat) {
  const [x, y] = J.mano;
  if (mat === 'barra' || mat === 'smith') return `<circle class="an-d" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7"/><circle class="an-c" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.6"/>`;
  if (mat === 'disco') return `<circle class="an-d" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5"/>`;
  if (mat === 'manc') return `<rect class="an-m" x="${(x - 4.5).toFixed(1)}" y="${(y - 1.8).toFixed(1)}" width="9" height="3.6" rx="1.2"/>`;
  if (mat === 'kb') return `<circle class="an-m" cx="${x.toFixed(1)}" cy="${(y + 4.4).toFixed(1)}" r="4"/><circle class="an-k" cx="${x.toFixed(1)}" cy="${(y + 0.6).toFixed(1)}" r="2"/>`;
  if (mat === 'banda') return '';
  if (mat === 'polea' || mat === 'maquina' || mat === 'discos') return `<circle class="an-c" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2"/>`;
  return '';
}
/* dibuja una postura */
function anDibujo(pat, mat, P, J0) {
  if (pat.fr) return anFrente(pat, mat, P);
  const J = anArticular(P, pat), foco = new Set(pat.foco || []), c = k => foco.has(k) ? 'an-f' : '';
  let h = '<line class="an-s" x1="4" y1="92" x2="96" y2="92"/>';
  if (pat.esc) h += anEscena(pat.esc, J0);
  if (mat === 'smith') h += `<line class="an-p" x1="${(J0.mano[0] - 9).toFixed(1)}" y1="6" x2="${(J0.mano[0] - 9).toFixed(1)}" y2="92" stroke-width="2"/><line class="an-p" x1="${(J0.mano[0] + 9).toFixed(1)}" y1="6" x2="${(J0.mano[0] + 9).toFixed(1)}" y2="92" stroke-width="2"/>`;
  const usaPolea = mat === 'polea' || mat === 'banda' || (pat.polea && pat.cable === 'tob' && mat !== 'maquina');
  if (usaPolea) { const an = mat === 'banda' ? [J0.tob[0] + 2, 90] : pat.polea || [90, 40], fin = pat.cable === 'tob' ? J.tob : J.mano;
    if (mat !== 'banda') h += `<rect class="an-e" x="${(an[0] > 50 ? an[0] - 1 : an[0] - 5).toFixed(1)}" y="${Math.min(an[1], 60) - 2}" width="6" height="${Math.abs(92 - Math.min(an[1], 60)) + 2}" rx="1.5" opacity=".55"/><circle class="an-c" cx="${an[0]}" cy="${an[1]}" r="2.2"/>`;
    h += anLinea(an, fin, mat === 'banda' ? 'an-b' : 'an-cb'); }
  if (pat.palanca && (mat === 'maquina' || mat === 'discos')) h += `<circle class="an-c" cx="${pat.palanca.pivote[0]}" cy="${pat.palanca.pivote[1]}" r="2.6"/>` + anLinea(pat.palanca.pivote, J.mano, 'an-p', 3.4) + (mat === 'discos' ? `<circle class="an-d" cx="${((pat.palanca.pivote[0] + J.mano[0]) / 2).toFixed(1)}" cy="${((pat.palanca.pivote[1] + J.mano[1]) / 2).toFixed(1)}" r="5"/>` : '');
  else if ((mat === 'maquina' || mat === 'discos') && !pat.esc && !pat.rodillo && !pat.placa) h += anEscena('columna');
  if (pat.rodillo) h += anLinea(J.rod, J.tob, 'an-p', 2.4) + `<rect class="an-e" x="${(J.tob[0] - 3.5).toFixed(1)}" y="${(J.tob[1] - 3.5).toFixed(1)}" width="7" height="7" rx="3.5"/>`;
  if (pat.rodilloRodilla) h += `<rect class="an-e" x="${(J.rod[0] - 6).toFixed(1)}" y="${(J.rod[1] - 7).toFixed(1)}" width="12" height="5" rx="2.5"/>`;
  if (pat.placa) { const pnt = pat.placa === 'punta' ? J.punta : J.tob, d = anDir((P.m ?? 0) + 90); h += anLinea([pnt[0] - 9 * d[0], pnt[1] - 9 * d[1]], [pnt[0] + 9 * d[0], pnt[1] + 9 * d[1]], 'an-p', 4); }
  /* la pierna y el brazo de atrás, más claros */
  h += `<g class="an-atras">${anLinea(J.cad, J.rod2)}${anLinea(J.rod2, J.tob2)}${anLinea(J.tob2, J.punta2, '', 3)}</g>`;
  h += anLinea(J.cad, J.hom, c('tronco'), 5.4) + anLinea(J.cad, J.rod, c('muslo')) + anLinea(J.rod, J.tob, c('pierna')) + anLinea(J.tob, J.punta, '', 3);
  h += `<circle class="an-h" cx="${J.cab[0].toFixed(1)}" cy="${J.cab[1].toFixed(1)}" r="5.2"/>`;
  h += anLinea(J.hom, J.codo, c('brazo')) + anLinea(J.codo, J.mano, c('ante'));
  return h + anMano(mat, J, pat);
}
/* de frente: elevaciones laterales y aperturas de piernas */
function anFrente(pat, mat, P) {
  const sent = !!pat.sent, cy = sent ? 66 : 52, foco = new Set(pat.foco || []), c = k => foco.has(k) ? 'an-f' : '';
  let h = '<line class="an-s" x1="4" y1="92" x2="96" y2="92"/>';
  const hi = [44, cy], hd = [56, cy], hom = [[40, cy - 26], [60, cy - 26]];
  if (sent) h += '<rect class="an-e" x="30" y="68" width="40" height="5" rx="1.5"/><line class="an-p" x1="50" y1="73" x2="50" y2="92" stroke-width="2.4"/>';
  h += anLinea([50, cy], [50, cy - 25], c('tronco'), 5.4) + anLinea(hom[0], hom[1], '', 4.4) + anLinea(hi, hd, '', 4.4) + `<circle class="an-h" cx="50" cy="${cy - 33}" r="5.2"/>`;
  const e = P.e ?? 6, cb = P.c ?? 4;
  for (const s of [-1, 1]) {
    const codo = anSum(hom[s > 0 ? 1 : 0], AN_L.brazo, s * e), mano = anSum(codo, AN_L.ante, s * (e + cb));
    h += anLinea(hom[s > 0 ? 1 : 0], codo, c('brazo')) + anLinea(codo, mano, c('brazo'));
    if (mat === 'manc') h += `<rect class="an-m" x="${(mano[0] - 1.8).toFixed(1)}" y="${(mano[1] - 4.5).toFixed(1)}" width="3.6" height="9" rx="1.2"/>`;
    if (mat === 'polea' && s > 0) h += anLinea([30, 90], mano, 'an-cb') + '<circle class="an-c" cx="30" cy="90" r="2.2"/>';
    if (mat === 'maquina' && pat === PAT.lateral) h += `<rect class="an-e" x="${(codo[0] - 3).toFixed(1)}" y="${(codo[1] - 3).toFixed(1)}" width="6" height="6" rx="3"/>`;
    const cad = s > 0 ? hd : hi;
    if (sent) { const ab = s * (P.s ?? 4), rod = [cad[0] + s * 2 + ab * .42, cy + 7], tob = [rod[0] + ab * .18, 90];
      h += anLinea(cad, rod, c('muslo')) + anLinea(rod, tob, '') + `<rect class="an-e" x="${(rod[0] + (s > 0 ? 2.5 : -7.5)).toFixed(1)}" y="${rod[1] - 4}" width="5" height="9" rx="2"/>`; }
    else { const ang = s * (s > 0 ? (P.s1 ?? P.s ?? 0) : (P.s ?? 0)) + s * 4, rod = anSum(cad, AN_L.muslo, ang), tob = anSum(rod, AN_L.pierna, ang);
      h += anLinea(cad, rod, s > 0 ? c('muslo') : '') + anLinea(rod, tob, '');
      if (s > 0 && (mat === 'polea' || mat === 'banda') && pat === PAT.abduccionPie) h += anLinea([36, 90], tob, mat === 'banda' ? 'an-b' : 'an-cb'); }
  }
  return h;
}
const patDe = ej => PAT[ej?.pat] || PAT.curl;
/* imagen quieta (listas): a mitad del movimiento, que se entiende mejor */
function figuraEj(ej, cls = '') {
  const pat = patDe(ej), J0 = pat.fr ? null : anArticular(pat.A, pat);
  return `<svg class="an ${cls}" viewBox="0 0 100 100" aria-hidden="true">${anDibujo(pat, ej.mat, mezclar(pat.A, pat.B, .55), J0)}</svg>`;
}
/* en movimiento: ida en 1,1 s, pausa, vuelta en 1,3 s (bajar más despacio), pausa */
function animarEj(el, ej) {
  if (!el) return;
  const pat = patDe(ej), J0 = pat.fr ? null : anArticular(pat.A, pat), dur = 3200;
  el.innerHTML = `<svg class="an grande" viewBox="0 0 100 100" role="img" aria-label="Animación de ${esc(ej.n)}"><g></g></svg>`;
  const g = el.querySelector('g'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now();
  const paso = now => {
    if (!g.isConnected) return;
    const u = ((now - t0) % dur) / dur, k = quieto ? .55 : u < .08 ? 0 : u < .42 ? facil((u - .08) / .34) : u < .55 ? 1 : u < .94 ? 1 - facil((u - .55) / .39) : 0;
    g.innerHTML = anDibujo(pat, ej.mat, mezclar(pat.A, pat.B, k), J0);
    if (!quieto) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
