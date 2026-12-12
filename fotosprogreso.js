/* GymClub · fotos de progreso: van a la carpeta de cada uno y el servidor solo se las firma a su dueño. */
const fotosProgreso = () => [...(ajustes().progreso || [])].sort((a, b) => a.fecha < b.fecha ? 1 : -1);
const pesoEn = f => { const ms = ajustes().medidas.filter(m => m.peso); let mejor = null; for (const m of ms) if (!mejor || Math.abs(parseISO(m.fecha) - parseISO(f)) < Math.abs(parseISO(mejor.fecha) - parseISO(f))) mejor = m; return mejor && Math.abs(parseISO(mejor.fecha) - parseISO(f)) <= 14 * 864e5 ? mejor.peso : null; };
function seccionFotosProgreso() {
  if (!cuenta?.refresh || !nubeLista()) return '';
  const l = fotosProgreso(), sel = state.compara || [], porFecha = [...sel].sort((x, y) => (l.find(f => f.ruta === x)?.fecha || '') < (l.find(f => f.ruta === y)?.fecha || '') ? -1 : 1);
  return `<div class="card"><div class="card-h"><h2>Fotos de progreso</h2>${l.length >= 2 ? `<span class="r">${sel.length === 2 ? '' : `Elige ${2 - sel.length} para comparar`}</span>` : ''}</div>
    <div class="fp">${`<label class="fp-mas">${ICON_CAMARA}<span>Añadir</span><input id="in-progreso" class="fileinp" type="file" accept="image/*"></label>`}${l.map(x => { const p = pesoEn(x.fecha), i = sel.indexOf(x.ruta); return `<button class="fp-f${i >= 0 ? ' on' : ''}" data-accion="fp-elegir" data-r="${esc(x.ruta)}" aria-pressed="${i >= 0}" aria-label="Foto del ${fechaCorta(x.fecha)}"><img src="${urlMedio(x.ruta)}" alt=""><small class="num">${fechaCorta(x.fecha)}${p ? ` · ${fmt(p)} kg` : ''}</small>${i >= 0 && sel.length === 2 ? `<b>${porFecha.indexOf(x.ruta) ? 'Después' : 'Antes'}</b>` : ''}</button>`; }).join('')}</div>
    ${sel.length === 2 ? `<div class="row2" style="margin-top:12px"><button class="ghost" data-accion="fp-limpiar">Quitar selección</button><button class="apuntar" data-accion="fp-comparar">Comparar</button></div>` : ''}
    ${sel.length === 1 ? `<button class="chip danger${state.fpSeguro ? ' sure' : ''}" style="display:block;margin:10px auto 0" data-accion="fp-borrar">${state.fpSeguro ? '¿Seguro? Toca otra vez' : 'Borrar esta foto'}</button>` : ''}
    <p class="note" style="margin:${l.length ? '12px' : '0'} 0 0">Solo las ves tú. Mismo sitio, misma luz y misma ropa: así se nota de verdad.</p></div>`;
}
async function subirFotoProgreso(file) {
  if (!file) return;
  state.capa = {tipo: 'espera', texto: 'Guardando tu foto'}; pintarCapa();
  try {
    const b = await prepararFoto(file), ruta = `${cuenta.uid}/p${Date.now().toString(36)}.jpg`;
    const r = await fetch(`${NUBE.url}/storage/v1/object/media/${ruta}`, {method: 'POST', headers: {apikey: NUBE.key, Authorization: 'Bearer ' + await token(), 'Content-Type': 'image/jpeg'}, body: b});
    if (!r.ok) throw new Error(r.status);
    guardarAjustes({progreso: [...(ajustes().progreso || []), {fecha: hoy, ruta}]});
    toast('Foto guardada', 'Solo la ves tú');
  } catch { toast('No se ha guardado', 'Revisa la conexión o el espacio de fotos'); }
  state.capa = null; pintarCapa(); render(true);
}
async function borrarFotoProgreso(ruta) {
  try { await borrarArchivos([ruta]); } catch {}
  guardarAjustes({progreso: (ajustes().progreso || []).filter(x => x.ruta !== ruta)});
  state.compara = []; state.fpSeguro = false; render(true); toast('Foto borrada', '');
}
function capaComparar() {
  const [a, b] = state.compara.map(r => fotosProgreso().find(x => x.ruta === r)).sort((x, y) => x.fecha < y.fecha ? -1 : 1);
  const pa = pesoEn(a.fecha), pb = pesoEn(b.fecha), dias = Math.round((parseISO(b.fecha) - parseISO(a.fecha)) / 864e5);
  return `<div class="ver cmp"><button class="st-x" data-accion="cerrar-capa" aria-label="Cerrar">${ICON_X}</button>
    <div class="cmp-v" id="cmp-v" style="--x:50%"><img src="${urlMedio(a.ruta)}" alt="Antes"><img class="cmp-d" src="${urlMedio(b.ruta)}" alt="Después"><i class="cmp-l"></i><span class="cmp-e iz">Antes</span><span class="cmp-e de">Después</span></div>
    <input id="cmp-r" type="range" min="0" max="100" value="50" aria-label="Deslizar entre antes y después">
    <p><b>${dias} ${dias === 1 ? 'día' : 'días'}</b> entre una y otra${pa && pb ? ` · ${pb - pa > 0 ? '+' : ''}${fmt(Math.round((pb - pa) * 10) / 10)} kg` : ''}</p></div>`;
}
