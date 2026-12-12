/* GymClub · nutrición: proteína, calorías y agua del día. Privado y sin puntos: lo que se apunta a mano no se puede comprobar. */
/* raciones habituales: [nombre, ración, kcal, proteína g] */
const ALIMENTOS = [
  ['Pechuga de pollo', '150 g', 240, 46], ['Huevo', '1 unidad', 75, 6.5], ['Claras de huevo', '150 g', 78, 16], ['Atún al natural', '1 lata', 110, 25],
  ['Batido de proteína', '1 cacito', 120, 24], ['Yogur proteico', '1 unidad', 100, 15], ['Queso fresco batido', '250 g', 155, 20], ['Leche semidesnatada', '1 vaso', 115, 8],
  ['Ternera magra', '150 g', 255, 39], ['Salmón', '150 g', 310, 30], ['Merluza', '150 g', 130, 27], ['Pavo en lonchas', '100 g', 105, 21],
  ['Arroz cocido', '1 plato', 260, 5], ['Pasta cocida', '1 plato', 330, 12], ['Patata cocida', '200 g', 170, 4], ['Avena', '50 g', 190, 7],
  ['Pan', '2 rebanadas', 160, 6], ['Legumbres cocidas', '1 plato', 250, 16], ['Plátano', '1 unidad', 105, 1.3], ['Manzana', '1 unidad', 80, .4],
  ['Frutos secos', '30 g', 185, 6], ['Aceite de oliva', '1 cucharada', 90, 0], ['Aguacate', '1/2 unidad', 120, 1.5], ['Verduras', '1 plato', 60, 3],
];
const VASO = 250;
const nutri = () => ({metas: {}, dias: {}, mios: [], ...ajustes().nutri});
const dia = f => ({e: [], agua: 0, ...nutri().dias[f]});
const totales = d => d.e.reduce((a, x) => ({k: a.k + (+x[1] || 0), p: a.p + (+x[2] || 0)}), {k: 0, p: 0});
/* meta de proteína a partir del último peso apuntado (1,8 g por kilo), si no la ha puesto */
function metas() {
  const n = nutri().metas, peso = [...ajustes().medidas].reverse().find(m => m.peso)?.peso;
  return {p: n.p || (peso ? Math.round(peso * 1.8 / 5) * 5 : 140), k: n.k || (peso ? Math.round(peso * 32 / 50) * 50 : 2400), agua: n.agua || 8, auto: !n.p && !!peso};
}
/* guarda el día; los días de hace más de 90 se quedan solo con los totales */
function guardarDia(f, d) {
  const n = nutri(), dias = {...n.dias, [f]: d}, corte = sumarDias(hoy, -90);
  for (const [k, v] of Object.entries(dias)) if (k < corte && v.e?.length) { const t = totales(v); dias[k] = {e: [], agua: v.agua, k: t.k, p: t.p}; }
  guardarAjustes({nutri: {...n, dias}});
}
function anadirComida(nombre, kcal, prot, f = state.nutriDia) {
  const d = dia(f); d.e = [...d.e, [String(nombre).slice(0, 40), Math.round(kcal), Math.round(prot * 10) / 10, Date.now()]];
  guardarDia(f, d);
  const n = nutri(), mios = [[nombre, kcal, prot], ...n.mios.filter(x => x[0] !== nombre)].slice(0, 12);
  guardarAjustes({nutri: {...nutri(), mios}});
  render(true);
}
const barraN = (t, v, meta, u) => `<div class="nb"><div class="nb-h"><span>${t}</span><span class="num"><b>${fmt(Math.round(v))}</b> / ${fmt(meta)} ${u}</span></div><div class="barra"><i style="width:${Math.min(100, v / meta * 100).toFixed(1)}%"></i></div></div>`;
function tarjetaComida() {
  const d = dia(hoy), t = totales(d), m = metas();
  return `<button class="comida-t" data-accion="ver-nutri"><span class="label">Comida de hoy</span>${barraN('Proteína', t.p, m.p, 'g')}${barraN('Calorías', t.k, m.k, 'kcal')}<span class="ct-pie"><span>${d.agua} de ${m.agua} vasos de agua</span><i>Añadir ${ICON_MAS}</i></span></button>`;
}
function vistaNutri() {
  const f = state.nutriDia || hoy, d = dia(f), t = totales(d), m = metas(), n = nutri(), q = norm(state.nutriBusca || '');
  const rapidos = [...n.mios.map(x => ({n: x[0], k: x[1], p: x[2], mio: true})), ...ALIMENTOS.map(a => ({n: a[0], r: a[1], k: a[2], p: a[3]}))].filter((x, i, l) => l.findIndex(y => y.n === x.n) === i).filter(x => !q || norm(x.n).includes(q));
  const orden = state.nutriOrden || [], pos = x => { const i = orden.indexOf(x.n); return i < 0 ? 1e3 : i; };
  rapidos.sort((a, b) => pos(a) - pos(b)); rapidos.length = Math.min(rapidos.length, q ? 20 : 12);
  const semana = [...Array(7)].map((_, i) => { const k = sumarDias(f, i - 6), x = n.dias[k]; return {k, p: x ? (x.e?.length ? totales(x).p : x.p || 0) : 0}; }), mx = Math.max(m.p, ...semana.map(s => s.p));
  const racha = (() => { let c = 0; for (let i = 0; i < 365; i++) { const x = n.dias[sumarDias(hoy, -i)]; const p = x ? (x.e?.length ? totales(x).p : x.p || 0) : 0; if (p >= m.p) c++; else if (i) break; } return c; })();
  return `${barraVolver('volver-nutri', 'Nutrición')}
    <div class="dias-n">${[-2, -1, 0].map(i => { const k = sumarDias(hoy, i); return `<button data-accion="nutri-dia" data-f="${k}" aria-pressed="${k === f}">${i === 0 ? 'Hoy' : i === -1 ? 'Ayer' : fechaCorta(k)}</button>`; }).join('')}</div>
    <section class="volu nvol"><span class="label">Proteína</span><div><b class="num">${fmt(Math.round(t.p))}<small>/ ${m.p} g</small></b></div></section>
    <div class="barra gruesa"><i style="width:${Math.min(100, t.p / m.p * 100).toFixed(1)}%"></i></div>
    <div class="tres"><div><span class="label">Calorías</span><b class="num">${fmt(t.k)}</b><em class="baja">de ${fmt(m.k)}</em></div><div><span class="label">Comidas</span><b class="num">${d.e.length}</b></div><div><span class="label">Racha</span><b class="num">${racha} ${racha === 1 ? 'día' : 'días'}</b><em class="baja">con la proteína</em></div></div>
    <section class="agua"><span><b>Agua</b><small class="num">${d.agua} de ${m.agua} vasos · ${fmt(d.agua * VASO / 1000)} l</small></span><div><button class="ib" data-accion="agua" data-d="-1" aria-label="Un vaso menos" ${d.agua ? '' : 'disabled'}>−</button><span class="vasos">${[...Array(m.agua)].map((_, i) => `<i class="${i < d.agua ? 'on' : ''}"></i>`).join('')}</span><button class="ib" data-accion="agua" data-d="1" aria-label="Un vaso más">+</button></div></section>
    <div class="sec-h"><h2>Añadir</h2></div>
    <form class="search" data-form="nada">${ICON_SEARCH}<input id="in-nutri" placeholder="Buscar alimento" autocomplete="off" value="${esc(state.nutriBusca || '')}" aria-label="Buscar alimento"></form>
    <div class="rapidos" id="rapidos">${rapidos.map(x => `<button data-accion="comer" data-n="${esc(x.n)}" data-k="${x.k}" data-p="${x.p}"><b>${esc(x.n)}</b><small class="num">${x.r ? `${esc(x.r)} · ` : ''}${fmt(x.k)} kcal · ${fmt(x.p)} g</small></button>`).join('') || '<p class="note">No está en la lista: añádelo abajo.</p>'}</div>
    <details class="mas" ${state.nutriOtro ? 'open' : ''}><summary>Otro alimento</summary><form class="crear" data-form="comida" style="flex-wrap:wrap;margin:0"><input name="nombre" maxlength="40" placeholder="Qué has comido" autocomplete="off" style="flex:1 1 100%" value="${esc(state.nutriBusca || '')}" aria-label="Qué has comido"><input name="kcal" inputmode="numeric" placeholder="kcal" aria-label="Calorías" style="flex:1 1 70px"><input name="prot" inputmode="decimal" placeholder="Proteína g" aria-label="Proteína en gramos" style="flex:1 1 90px"><button type="submit">Añadir</button></form></details>
    <div class="sec-h"><h2>${f === hoy ? 'Hoy' : fechaLarga(f).replace(/ de \d{4}$/, '')}</h2><span class="r num">${fmt(t.k)} kcal</span></div>
    ${d.e.length ? `<div class="rows">${[...d.e].reverse().map((x, i) => `<div class="frow"><span class="mid"><span class="tt">${esc(x[0])}</span><span class="meta num">${new Date(x[3]).toLocaleTimeString('es-ES', {hour: '2-digit', minute: '2-digit'})} · ${fmt(x[1])} kcal</span></span><span class="rt"><b class="num">${fmt(x[2])} g</b><button class="del" data-accion="comida-quitar" data-i="${d.e.length - 1 - i}">Quitar</button></span></div>`).join('')}</div>` : '<div class="empty" style="padding:28px 12px"><b>Nada apuntado</b>Toca un alimento de arriba para añadirlo.</div>'}
    <div class="sec-h"><h2>Proteína, 7 días</h2></div>
    <div class="semana-n">${semana.map(s => `<span><i style="height:${Math.max(3, s.p / mx * 100).toFixed(0)}%" class="${s.p >= m.p ? 'ok' : ''}"></i><small>${DIAS[diaSemana(s.k)]}</small></span>`).join('')}<b style="bottom:${(m.p / mx * 100).toFixed(1)}%"></b></div>
    <div class="sec-h"><h2>Tus metas</h2></div>
    <form class="metas-n" data-form="metas-nutri"><label>Proteína<input name="p" inputmode="numeric" value="${m.p}" aria-label="Meta de proteína en gramos"><span>g</span></label><label>Calorías<input name="k" inputmode="numeric" value="${m.k}" aria-label="Meta de calorías"><span>kcal</span></label><label>Agua<input name="agua" inputmode="numeric" value="${m.agua}" aria-label="Meta de vasos de agua"><span>vasos</span></label><button class="ghost" type="submit">Guardar metas</button></form>
    <p class="note">${m.auto ? 'La proteína sale de tu último peso: 1,8 g por kilo. ' : ''}Es orientativo: si tienes una dieta pautada, pon sus números. Todo esto solo lo ves tú.</p>`;
}
