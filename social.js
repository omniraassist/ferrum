/* gymclub · pantallas de la red social: bienvenida, inicio, comunidad, progreso y perfil. */
const svg = (d, t = 22, w = 1.9, extra = '') => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
const ICON_X = svg('<path d="M6 6l12 12M18 6L6 18"/>'), ICON_OK = svg('<path d="M5 12.500l4.500 4.500L19 7.500"/>', 18, 2.2), ICON_CANDADO = svg('<rect x="5.500" y="11" width="13" height="9" rx="2"/><path d="M8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>', 14, 2);
const ICON_CAMARA = svg('<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.400"/>', 20), ICON_CAMPANA = svg('<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.500 2 6.500H4S6 15 6 10zM10 19.500a2.200 2.200 0 0 0 4 0"/>'), ICON_ATRAS = svg('<path d="M19 12H5M11 6l-6 6 6 6"/>');
const ICON_AJUSTES = svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'), ICON_MAS = svg('<path d="M12 5v14M5 12h14"/>', 20, 2.2), ICON_LIKE = svg('<path d="M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.200C20 15 12 20 12 20z"/>'), ICON_COM = svg('<path d="M20 11.500a7.500 7.500 0 0 1-11 6.600L4.500 19.500l1.400-4.200A7.500 7.500 0 1 1 20 11.500z"/>'), ICON_ENVIAR = svg('<path d="M14 5l6 5.500-6 5.500v-3.500C9 12.500 6 14 4 18c0-5.500 3.500-9.500 10-9.800z"/>');
/* logo: la tecla Brasa con «gymclub» en blanco */
const marcaSvg = (alto = 26) => `<span class="logo" style="--t:${Math.max(34, Math.round(alto * 2.2))}px" role="img" aria-label="gymclub"><b>gym<br>club</b></span>`;
const barraVolver = (acc, titulo = '', dcha = '') => `<header class="bv"><button class="bv-b" data-accion="${acc}" aria-label="Volver">${ICON_ATRAS}</button><b>${esc(titulo)}</b><span>${dcha}</span></header>`;
const pestanas = (acc, lista, on) => `<div class="tabs" role="group">${lista.map(([k, n]) => `<button data-accion="${acc}" data-t="${k}" aria-pressed="${k === on}">${n}</button>`).join('')}</div>`;
function hace(t) {
  const m = Math.max(0, Math.round((Date.now() - Date.parse(t)) / 6e4));
  if (!isFinite(m)) return '';
  if (m < 60) return m < 1 ? 'ahora' : `hace ${m} min`;
  if (m < 1440) return `hace ${Math.round(m / 60)} h`;
  if (m < 10080) return `hace ${Math.round(m / 1440)} d`;
  return fechaCorta(iso(new Date(t)));
}
const avatar = (n, uid) => {
  const u = urlMedio(state.amigos.gente?.find(g => g.id === uid)?.avatar || ''), c = uid ? ` mc${marcoDe(nivelDe(uid))}${claseHist(uid)}` : '';
  /* sin foto: la inicial sobre uno de cuatro tonos de la marca, siempre el mismo para cada persona */
  const t = [...String(uid || n || '')].reduce((x, ch) => (x * 31 + ch.charCodeAt(0)) >>> 0, 7) % 4;
  return u ? `<span class="ava${c}" style="background-image:url(${u})"></span>` : `<span class="ava${c} ini${t}">${esc(String(n || '?')[0].toUpperCase())}</span>`;
};
/* esqueletos con la forma de lo que va a salir, no bloques grises */
const esqPost = () => '<div class="esq-post" aria-hidden="true"><div><i class="c"></i><span><i></i><i></i></span></div><i class="f"></i><span><i></i><i></i></span></div>';
const esqFilas = n => '<div class="esq-filas" aria-hidden="true">' + '<div><i class="c"></i><span><i></i><i></i></span><i class="v"></i></div>'.repeat(n) + '</div>';
const compacto = n => n >= 1000 ? `${fmt(Math.round(n / 100) / 10)}k` : fmt(n);

/* ---------- bienvenida ---------- */
function vistaBienvenida() {
  /* bienvenida: foto a sangre con piezas reales de la app encima y un titular grande; el logo, una sola vez */
  const pila = ['M', 'P', 'A', 'D'].map((l, i) => `<span class="ava" style="z-index:${4 - i}">${l}</span>`).join('');
  return `<section class="bien b2"><div class="b2-foto"><img src="fotos/muerto.jpg" alt="" fetchpriority="high">
      <span class="b2-marca">gymclub</span>
      <div class="b2-pr b2-p1"><i class="tag">PR</i><span><b class="num">100 kg</b><small>Sentadilla</small></span></div>
      <div class="b2-racha b2-p2"><span class="label">Racha</span><b class="num">12</b><small>semanas seguidas</small></div>
      <div class="b2-gente b2-p3"><span class="b2-pila">${pila}</span><small>Marta, Pol y 6 más entrenan hoy</small></div></div>
    <div class="b2-in"><h1>Entrena con<br><em>tu gente.</em></h1><p>Apunta tus series en dos toques, sube tus fotos y pícate con los de tu gimnasio.</p>
      <button class="apuntar" data-accion="acceso" data-m="crear">Empezar</button><button class="ghost" data-accion="acceso" data-m="entrar">Ya tengo cuenta</button>
      <div class="b2-pie"><button class="bien-l" data-vista="entreno">Probar sin cuenta</button><a class="bien-p" href="privacidad.html" target="_blank" rel="noopener">Privacidad</a></div></div></section>`;
}
function vistaAcceder() {
  const a = state.amigos;
  if (!a.googleVisto) comprobarGoogle();
  return barraVolver('salir-acceso') + (a.error ? `<div class="aviso">${esc(a.error)}</div>` : '') + vistaAcceso();
}

/* ---------- inicio y comunidad ---------- */
function subvista() {
  const a = state.amigos;
  return a.chat ? vistaChat(a.chat) : a.msj ? vistaBandeja() : a.reto ? vistaReto(a.reto) : a.panel ? vistaPanel(a.panel) : a.emblemas ? vistaEmblemas(a.emblemas) : a.post && !a.perfil ? vistaPost() : a.perfil ? vistaPerfil(a.perfil) : a.ejercicio ? vistaRanking(a.ejercicio) : a.verAvisos ? vistaAvisos() : a.club ? vistaClub(a.club) : a.gym ? vistaGym(a.gym) : '';
}
function vistaAmigos() {
  const a = state.amigos;
  if (!cuenta?.email && !cuenta?.nombre) return a.acceso ? vistaAcceder() : a.publico ? vistaPublica() : vistaBienvenida();
  if (!cuenta.nombre) return `<section class="alta">${marcaSvg(34)}<h1>Elige tu nombre</h1>${a.error ? `<div class="aviso">${esc(a.error)}</div>` : ''}<p>Tu nombre y tu mejor marca de cada ejercicio los verá cualquiera que use gymclub. Tus sesiones, solo las que publiques.</p>
    <form class="campos" data-form="alta"><input class="campo" id="in-nombre" name="nombre" maxlength="24" placeholder="Tu nombre" autocomplete="off" autocapitalize="words" enterkeyhint="go" aria-label="Tu nombre">${casillaPrivacidad()}<button class="apuntar" type="submit" ${a.cargando ? 'disabled' : ''}>${a.cargando ? 'Entrando…' : 'Entrar'}</button></form><button class="ghost" style="width:100%;margin-top:10px" data-accion="usar-otra-cuenta">Usar otra cuenta</button></section>`;
  return subvista() || (state.vista === 'explorar' ? vistaComunidad() : vistaFeed());
}
const avisoCuenta = () => cuenta.email ? '' : `<section class="next" style="margin:0 0 16px"><h2>Protege tu cuenta</h2><p>Pon un email y una contraseña. Conservas tu nombre y tus entrenos quedan a salvo si cambias de móvil.</p>${camposCuenta('proteger')}</section>`;
/* lo mejor de la semana: lo que más fuerza ha recibido en 7 días, primero lo de tu gimnasio */
function mejoresSemana() {
  const a = state.amigos;
  if (!a.mejores) {
    a.mejores = [];
    const desde = new Date(Date.now() - 7 * 864e5).toISOString();
    pedir(`publicaciones?${colsPost()}&creado=gte.${desde}&order=creado.desc&limit=80`).then(r => {
      const gym = idGym(miGym()), vale = r.filter(p => !p.privada && p.usuario !== cuenta.uid && !oculto(p.usuario));
      a.mejores = vale.sort((x, y) => ((idGym(y.datos?.gym) === gym) - (idGym(x.datos?.gym) === gym)) * 5 + (y.fuerzas?.length || 0) - (x.fuerzas?.length || 0)).slice(0, 6);
      a.postVer = [...(a.postVer || []), ...a.mejores]; render();
    }).catch(() => {});
  }
  return a.mejores.length ? `<div class="sec-h"><h2>Lo mejor de la semana</h2><span class="r">${idGym(miGym()) ? 'tu gimnasio primero' : '7 días'}</span></div>${a.mejores.map(tarjetaPublicacion).join('')}` : '';
}
/* separadores entre tandas de «Para ti»: al acabar lo de la gente que sigues, «Ya estás al día» y sugerencias */
/* «Hoy», «Ayer», «Martes», «12 dic»: etiqueta del día antes del primer entreno de cada día */
function etiquetaDia(f) {
  if (f === hoy) return 'Hoy';
  if (f === sumarDias(hoy, -1)) return 'Ayer';
  const d = parseISO(f), dias = Math.round((parseISO(hoy) - d) / 864e5);
  if (dias < 7) { const t = d.toLocaleDateString('es-ES', {weekday: 'long'}); return t[0].toUpperCase() + t.slice(1); }
  return fechaCorta(f);
}
const diaPost = p => p.creado ? iso(new Date(p.creado)) : p.fecha;
function feedConTandas(feed) {
  let h = '', antes = '', dia = '';
  feed.forEach((p, i) => {
    if (p._fase && p._fase !== antes) { dia = '';
      if (p._fase === 'sug') h += `<div class="al-dia"><span class="al-ok">${ICON_OK}</span><b>${i ? 'Ya estás al día' : 'Nada nuevo de la gente que sigues'}</b><small>${i ? 'Has visto los entrenos de esta semana de la gente que sigues.' : 'Sigue a más gente y sus entrenos saldrán aquí primero.'}</small></div><div class="sec-h"><h2>Sugerencias para ti</h2><span class="r">Gente que aún no sigues</span></div>`;
      if (p._fase === 'antes') h += `<div class="sec-h"><h2>Antes, de la gente que sigues</h2></div>`;
      antes = p._fase;
    }
    const d = diaPost(p);
    if (d && d !== dia) { h += `<div class="dia-f"><span>${esc(etiquetaDia(d))}</span></div>`; dia = d; }
    h += tarjetaPublicacion(p);
  });
  return h;
}
/* novedades antes del feed (aviso del gimnasio, invitaciones, tu mes, tu año, la figura) en una tira de tarjetas
   pequeñas que se desliza: ocupan una línea en vez de media pantalla y el primer entreno se ve sin hacer scroll */
function novedadesInicio() {
  const a = state.amigos, l = [], x = `<button class="nv-x" data-accion="%A%" %D% aria-label="Cerrar">${ICON_X}</button>`;
  const gid = idGym(miGym()), vistos = ls.get('fr_avisos_gym', []);
  for (const v of avisosDeGym(gid).filter(v => !vistos.includes(v.id)).slice(0, 3))
    l.push(`<div class="nv"><small>${esc(nombreGym(v.gym))} · ${esc(hace(v.creado))}</small><b class="nv-larga">${esc(v.texto)}</b>${x.replace('%A%', 'cerrar-aviso-gym').replace('%D%', `data-id="${esc(v.id)}"`)}</div>`);
  for (const v of (a.invClub || []).filter(v => v.para === cuenta.uid && a.clubes?.some(c => c.id === v.club)))
    l.push(`<div class="nv"><small>Te invita ${esc(nombreDe(v.de))}</small><b>${esc(a.clubes.find(c => c.id === v.club).nombre)}</b><span class="nv-b"><button class="mini oscuro" data-accion="inv-si" data-id="${esc(v.id)}">Unirme</button><button class="mini" data-accion="inv-no" data-id="${esc(v.id)}">Ahora no</button></span></div>`);
  if (tarjetaMes()) { const fin = sumarDias(hoy.slice(0, 8) + '01', -1), clave = fin.slice(0, 7), mes = MESES[+fin.slice(5, 7) - 1];
    l.push(`<button class="nv" data-accion="mes-story" data-m="${clave}"><small>Tu ${mes}</small><b>Crea la story de tu mes</b>${x.replace('%A%', 'mes-no').replace('%D%', `data-m="${clave}"`).replace('<button', '<span role="button"').replace('</button>', '</span>')}</button>`); }
  if (avisoAnio()) l.push(`<button class="nv" data-accion="ver-anio"><small>Tu ${anioResumen()}</small><b>Tu año en el gimnasio, resumido</b></button>`);
  if (tarjetaCuerpo()) l.push(`<div class="nv"><small>Tus entrenos</small><b>¿Qué figura usamos en tu progreso?</b><span class="nv-b"><button class="mini" data-accion="cuerpo" data-s="h">Hombre</button><button class="mini" data-accion="cuerpo" data-s="m">Mujer</button></span>${x.replace('%A%', 'cuerpo').replace('%D%', 'data-s=""')}</div>`);
  return l.length ? `<div class="nv-l">${l.join('')}</div>` : '';
}
function vistaFeed() {
  const a = state.amigos, n = avisosNuevos() + (state.amigos.solic?.length || 0);
  /* cabecera de marca, estilo Strava: dos botones a cada lado y «gymclub» en el centro con la letra del logo */
  let h = `<header class="cab-ini"><span class="cab-l"><button class="ib" data-accion="hist-nueva" aria-label="Subir una historia">${ICON_CAM_B}</button><button class="ib" data-accion="pestana-explorar" aria-label="Buscar">${ICON_SEARCH}</button></span><h1 class="marca-ini">gymclub</h1><span class="cab-r"><button class="ib msj-b" data-accion="msj-bandeja" aria-label="Mensajes${MS.sinLeer ? `, ${MS.sinLeer} sin leer` : ''}">${ICON_MSJ}${MS.sinLeer ? `<i class="num">${MS.sinLeer > 9 ? '9+' : MS.sinLeer}</i>` : ''}</button><button class="ib${n ? ' dot' : ''}" data-accion="ver-avisos" aria-label="Avisos${n ? `, ${n} nuevos` : ''}">${ICON_CAMPANA}</button></span></header>`;
  h += `${pestanas('feed-tab', [['', 'Para ti'], ['sigo', 'Siguiendo'], ['gym', 'Mi gimnasio']], a.filtro)}`;
  if (a.error) h += `<div class="aviso">${esc(a.error)}</div>`;
  /* las historias, lo primero, como en cualquier red social; los avisos, después y en pequeño */
  h += tiraHoy() + avisoCuenta() + novedadesInicio();
  if (a.filtro === 'gym' && gymPor(miGym())) h += retoGym(gymPor(miGym()).id);
  if (!a.filtro && a.gente && sigoA().length < 3) h += tiraSugeridos('Sigue a tu gente');
  if (a.filtro === 'gym' && !miGym()) return h + `<div class="empty"><b>¿Dónde entrenas?</b>Elige tu gimnasio y verás aquí lo que levanta tu gente.<button class="apuntar" data-accion="elegir-gym" data-para="mio">Elegir gimnasio</button></div>`;
  const feed = a.feed?.filter(p => !p.privada);
  if (feed?.length) return h + feedConTandas(feed) + (a.finFeed ? '<p class="fin-feed">Ya lo has visto todo</p>' : '<div id="mas-feed" class="empty esq" style="height:120px"></div>');
  if (a.feed && a.filtro === 'sigo') return h + `<div class="vacio-sigo"><b>Aquí verás a tu gente</b><span>Sigue a gente de tu gimnasio y sus entrenos aparecerán en esta pestaña.</span></div>` + tiraSugeridos('Empieza por aquí') + mejoresSemana();
  if (a.feed) return h + `<div class="empty"><b>${a.filtro === 'gym' ? 'Nadie ha publicado aquí todavía' : 'Aún no hay publicaciones'}</b>${a.filtro === 'sigo' ? 'Sigue a alguien en Comunidad y verás aquí sus entrenos.' : 'Termina un entreno y publícalo.'}<button class="apuntar" ${a.filtro === 'sigo' ? 'data-accion="pestana-explorar"' : 'data-accion="compartir-app"'}>${a.filtro === 'sigo' ? 'Buscar gente' : 'Invitar amigos'}</button></div>`;
  return h + (a.cargando ? esqPost() + esqPost() : '');
}
const COM_TABS = [['ranking', 'Kilos'], ['puntos', 'Puntos'], ['marcas', 'Marcas'], ['retos', 'Retos'], ['duelos', 'Duelos'], ['gente', 'Personas'], ['gimnasios', 'Gimnasios'], ['clubs', 'Clubs'], ['rutinas', 'Rutinas']];
const COM_GRUPOS = [['rk', 'Ranking', ['ranking', 'puntos', 'marcas']], ['retos', 'Retos', ['retos', 'duelos']], ['gente', 'Gente', ['gente', 'gimnasios', 'clubs', 'rutinas']]];
function vistaComunidad() {
  const a = state.amigos, lista = COM_TABS.filter(([k]) => (k !== 'duelos' || a.desafiosOk) && (!['clubs', 'rutinas'].includes(k) || a.clubsOk)), t = lista.some(x => x[0] === a.pestana) ? a.pestana : 'ranking';
  /* tres pestañas arriba y, debajo, las secciones de cada una */
  const grupo = COM_GRUPOS.find(g => g[2].includes(t)) || COM_GRUPOS[0], subs = lista.filter(([k]) => grupo[2].includes(k));
  const arriba = COM_GRUPOS.map(g => [g[2].find(k => lista.some(x => x[0] === k)), g[1], g[0]]).filter(g => g[0]);
  let h = `<header class="cab"><h1 class="tit">Comunidad</h1><button class="ib" data-accion="pestana-explorar" aria-label="Buscar personas">${ICON_SEARCH}</button></header>
    <div class="tabs" role="group">${arriba.map(([k, n, g]) => `<button data-accion="pestana-amigos" data-t="${k}" aria-pressed="${g === grupo[0]}">${n}</button>`).join('')}</div>
    ${subs.length > 1 ? `<div class="subtabs" role="group">${subs.map(([k, n]) => `<button data-accion="pestana-amigos" data-t="${k}" aria-pressed="${k === t}">${n}</button>`).join('')}</div>` : ''}`;
  if (a.error) h += `<div class="aviso">${esc(a.error)}</div>`;
  if (!a.gente) return h + (a.cargando ? esqFilas(6) : '');
  const busca = (id, ph, v) => `<form class="search" data-form="nada" style="margin-bottom:12px">${ICON_SEARCH}<input id="${id}" placeholder="${ph}" autocomplete="off" value="${esc(v || '')}" aria-label="${ph}"></form>`;
  if (t === 'ranking') return h + vistaClasif();
  if (t === 'puntos') return h + tarjetaRival() + vistaPuntos();
  if (t === 'retos') return h + vistaRetos();
  if (t === 'duelos') return h + tarjetasPareja() + vistaDuelos();
  if (t === 'gimnasios') return h + busca('in-busca-gyms', 'Buscar gimnasio', a.buscaGym) + `<div id="gyms-list">${listaGyms()}</div>`;
  if (t === 'clubs') return h + listaClubes();
  if (t === 'rutinas') return h + listaRutinas();
  if (t === 'marcas') return h + (a.marcas ? busca('in-busca-rk', 'Buscar ejercicio', a.busca) + `<div id="rk-list">${listaClasificacion()}</div>` : '');
  return h + tiraSugeridos() + busca('in-busca-gente', 'Buscar persona', a.buscaGente) + `<div id="gente-list">${listaGente()}</div><button class="ghost" style="width:100%;margin-top:14px" data-accion="compartir-app">Invitar amigos</button>`;
}
/* kilos de esta semana */
function vistaClasif() {
  const a = state.amigos, sem = lunesDe(hoy), f = a.rkFiltro || '', sigo = new Set([cuenta.uid, ...sigoA()]), gym = gymPor(miGym())?.id;
  const conAnio = a.statsOk && [...a.stats.values()].some(x => 'vol_anio' in x), per = a.rkPeriodo === 'anio' && !conAnio ? 'sem' : a.rkPeriodo || 'sem';
  const vol = g => { const n = numeros(g.id); return per === 'mes' ? n.mes : per === 'anio' ? n.anio || 0 : n.vol; };
  const filas = a.gente.filter(g => f === 'sigo' ? sigo.has(g.id) : f === 'gym' ? g.id === cuenta.uid || (gym && gymPor(g.gimnasio)?.id === gym) : true).map(g => ({g, v: vol(g)})).filter(x => x.v > 0 || x.g.id === cuenta.uid).sort((x, y) => y.v - x.v);
  const filasV = filas.filter(x => x.v > 0);
  const yo = filas.findIndex(x => x.g.id === cuenta.uid), mio = filas[yo], delante = filas[yo - 1];
  return `<div class="chips3">${[['', 'Global'], ['sigo', 'Amigos'], ['gym', 'Gimnasio']].map(([k, n]) => `<button data-accion="rk-filtro" data-t="${k}" aria-pressed="${f === k}">${n}</button>`).join('')}</div><div class="rk-per"><span>Kilos levantados</span><span class="rk-seg" role="group">${[['sem', 'Semana'], ['mes', 'Mes'], ...(conAnio ? [['anio', 'Año']] : [])].map(([k, n]) => `<button data-accion="rk-periodo" data-p="${k}" aria-pressed="${per === k}">${n}</button>`).join('')}</span></div>
    <div class="rows">${filasV.slice(0, 50).map((x, i) => `<button class="rk ava-rk${x.g.id === cuenta.uid ? ' yo' : ''}" data-accion="perfil" data-u="${esc(x.g.id)}"><span class="p num">${x.v ? i + 1 : '–'}</span>${avatar(x.g.nombre, x.g.id)}<span class="mid"><b>${esc(x.g.nombre)}</b></span><span class="v num">${fmt(x.v)}<small>kg</small></span></button>`).join('')}</div>
    ${mio ? (mio.v ? `<section class="pos"><span><small>Tu posición</small><b class="num">#${yo + 1}</b></span><span><b class="num">${fmt(mio.v)} kg</b><small>${delante ? `A ${fmt(delante.v - mio.v)} kg de ${esc(delante.g.nombre)}` : 'Vas primero'}</small></span></section>` : (per === 'sem' ? posSinEntrenar(filas.filter(x => x.v > 0)) : `<section class="pos sin"><span><small>${per === 'mes' ? 'Este mes' : 'Este año'}</small><b>Aún sin kilos</b></span><span><small>Tu primer entreno te mete en la tabla</small></span></section>`)) : ''}`;
}
/* sin entrenos esta semana: en vez de «0 kg» y el último puesto, dónde entrarías con un entreno normal tuyo */
function posSinEntrenar(otros) {
  const desde = sumarDias(hoy, -56), st = state.sesiones.filter(s => conSets(s) && !s.importada && s.fecha >= desde).map(statsSesion);
  const media = st.length ? Math.round(st.reduce((a, x) => a + x.vol, 0) / st.length) : 0;
  const puesto = media ? otros.filter(x => x.v > media).length + 1 : 0;
  return `<section class="pos sin"><span><small>Esta semana</small><b>Aún no has entrenado</b></span><span>${puesto ? `<small>Con un entreno</small><b class="num">te pondrías ${puesto}.º</b>` : '<small>Tu primer entreno te mete en la tabla</small>'}</span></section>`;
}

/* ---------- publicación ---------- */
/* portada de un entreno sin foto: un póster negro con resplandor Brasa — el entreno en grande,
   los kilos, los ejercicios con su mejor serie y, al pie, ejercicios, series y la diferencia con el anterior */
function portada(d, p) {
  const ejs = (d.ejercicios || []).filter(Boolean), mins = +d.mins || 0, dif = isFinite(d.dif) && d.dif !== null ? +d.dif : null;
  const series = +d.series || ejs.reduce((a, e) => a + (Array.isArray(e.sets) ? e.sets.length : 0), 0);
  const dia = typeof diaPost === 'function' && diaPost(p) ? etiquetaDia(diaPost(p)) : '';
  return `<div class="poster"><span class="ps-k">${esc([dia, mins ? minutos(mins) : ''].filter(Boolean).join(' · '))}</span>
    <b class="ps-t">${esc(p.titulo || 'Entreno')}</b>${+d.vol ? `<p class="ps-v"><b class="num">${fmt(Math.round(+d.vol))} kg</b> movidos</p>` : ''}
    ${ejs.length ? `<ol class="ps-l">${ejs.slice(0, 5).map(e => { const x = mejorSet(e); return `<li><span>${esc(e.nombre)}${e.record ? '<i>Récord</i>' : ''}</span><b class="num">${+x[0] ? `${fmt(+x[0])} × ${fmt(+x[1])}` : `${fmt(+x[1])} reps`}</b></li>`; }).join('')}</ol>${ejs.length > 5 ? `<small class="ps-mas">y ${ejs.length - 5} más</small>` : ''}` : ''}
    <span class="ps-pie"><span>${ejs.length} ${ejs.length === 1 ? 'ejercicio' : 'ejercicios'}${series ? ` · ${series} series` : ''}</span>${dif !== null ? `<span><b class="num">${dif > 0 ? '+' : dif < 0 ? '−' : ''}${fmt(Math.abs(dif))} %</b> vs. anterior</span>` : ''}</span></div>`;
}
function tarjetaPublicacion(p) {
  const d = p.datos || {}, nombre = p.perfiles?.nombre || 'Alguien', yo = cuenta.uid;
  const ejs = Array.isArray(d.ejercicios) ? d.ejercicios.filter(Boolean) : [];
  const mins = +d.mins || 0, recs = +d.records || 0, abierta = state.amigos.abiertos.has(p.id), r = recordDe({ejercicios: ejs});
  const fz = p.fuerzas || [], cms = p.comentarios || [], mia = fz.some(x => x.usuario === yo), propia = p.usuario === yo, id = esc(p.id);
  const medios = (p.medios || []).filter(m => urlMedio(m.ruta) && !ls.get('fr_denunciados', []).includes(m.id)), m0 = medios[0];
  const chip = (e, x, k) => {
    const t = `${fmt(+x[0] || 0)}×${fmt(+x[1] || 0)}`, m = medios.find(y => y.ejercicio === e.nombre && y.serie === k + 1);
    if (m) return `<button class="set-chip con num" data-accion="ver-medio" data-m="${esc(m.id)}">▶ ${t}</button>`;
    return propia ? `<button class="set-chip vacia num" data-accion="elegir-medio" data-id="${id}" data-e="${esc(e.nombre)}" data-k="${k + 1}" data-t="${esc(`${fmt(+x[0] || 0)} kg × ${fmt(+x[1] || 0)}`)}" aria-label="Añadir vídeo a la serie ${k + 1}">${t}</button>` : `<span class="set-chip num">${t}</span>`;
  };
  const dif = isFinite(d.dif) && d.dif !== null ? +d.dif : null;
  const tercera = dif !== null ? `<span><b>${dif > 0 ? '+' : ''}${fmt(dif)} %</b><small>vs. anterior</small></span>` : `<span><b>${fmt(+d.series || 0)}</b><small>Series</small></span>`;
  const cab = `<div class="post-h"><button class="quien" data-accion="perfil" data-u="${esc(p.usuario)}">${avatar(nombre, p.usuario)}<span class="mid"><b>${esc(nombre)}${(l => l.length ? `<i> ${conLista(l, yo)}</i>` : '')(conQuien(p))}</b><small>${[p.privada ? 'Solo tú' : '', hace(p.creado || p.fecha), nombreGym(d.gym)].filter(Boolean).map(esc).join(' · ')}</small></span></button>${(dots => p._fase === 'sug' && !sigoA().includes(p.usuario) && p.usuario !== cuenta.uid ? `<span class="post-hd">${botonSeguir(p.usuario).replace('class="seguir', 'class="seguir sug-s')}${dots}</span>` : dots)(`<button class="ib" data-accion="post-menu" data-id="${id}" aria-label="Más opciones">${ICON_DOTS}</button>`)}</div>`;
  const cifrasP = `<span class="post-n num"><span><b>${fmt(+d.vol || 0)}</b><small>Volumen (kg)</small></span><span><b>${mins ? minutos(mins) : ejs.length}</b><small>${mins ? 'Duración' : 'Ejercicios'}</small></span>${tercera}</span>`;
  /* con fotos, la foto va a sangre y el resto se apoya encima */
  const encima = m0 && medios.every(m => m.tipo !== 'video'), n = medios.length;
  const tira = m0 ? `<div class="tira" tabindex="0" role="group" aria-label="${n > 1 ? `${n} fotos, desliza para verlas` : 'Foto del entreno'}">${medios.map(m => `<div class="foto" id="m-${esc(m.id)}">${m.tipo === 'video' ? `<video class="vig" src="${urlMedio(m.ruta)}" muted loop playsinline preload="metadata"></video>${vigUI()}` : `<img src="${urlMedio(m.ruta)}" alt="Foto de ${esc(p.titulo)}" loading="lazy">`}${m.ejercicio ? `<small class="foto-ej">${esc(m.ejercicio)}${m.serie ? `, serie ${+m.serie}` : ''}</small>` : ''}</div>`).join('')}</div>${n > 1 ? `<span class="cuenta-f num">1/${n}</span>` : ''}` : '';
  return `<article class="post${abierta ? ' open' : ''}${encima ? ' sobre' : ''}" data-id="${id}">
    <div class="post-c">${cab}<div class="post-m${m0 ? ' sangre' : ''}">${m0 ? tira : portada(d, p)}</div>${encima ? `<div class="post-enc"><b class="post-t">${esc(p.titulo)}</b>${cifrasP}</div>` : ''}</div>
    <button class="post-top${m0 ? '' : ' sin-foto'}" data-accion="post" data-id="${id}" aria-expanded="${abierta}">${encima || !m0 ? '' : `<span class="post-t">${esc(p.titulo)}</span>`}${d.texto ? `<span class="post-x">${esc(d.texto)}</span>` : ''}${encima || !m0 ? '' : cifrasP}
      ${recs ? `<span class="post-rec">${ICON_COPA}<span>${r ? `Récord en ${esc(r.nombre)}, <b class="num">${fmt(+r.s[0])} kg × ${fmt(+r.s[1])}</b>${recs > 1 ? ` y ${recs - 1} más` : ''}` : `${recs} récords`}</span></span>` : ''}</button>
    <div class="post-acts"><span class="pa-g"><button class="pa${mia ? ' on' : ''}" data-accion="fuerza" data-id="${id}" ${propia ? 'disabled' : ''} aria-pressed="${mia}" aria-label="Dar fuerza">${ICON_LIKE}</button>${fz.length ? `<button class="pa-n num" data-accion="ver-fuerzas" data-id="${id}" aria-label="Ver quién ha dado fuerza">${fz.length}</button>` : ''}</span>
      <button class="pa" data-accion="ver-coms" data-id="${id}" aria-label="Comentarios">${ICON_COM}<span class="num">${cms.length || ''}</span></button>
      ${p.privada ? '' : `<button class="pa" data-accion="msj-enviar" data-id="${id}" aria-label="Enviar por mensaje">${ICON_MSJ}</button>`}
      ${propia ? '' : `<button class="pa pa-reto" data-accion="msj-retar" data-u="${esc(p.usuario)}" data-id="${id}" aria-label="Retar a ${esc(p.perfiles?.nombre || 'esta persona')}">${ICON_RETO}</button>`}
      ${propia ? `<button class="pa" data-accion="post-story" data-id="${id}" aria-label="Crear story">${ICON_ENVIAR}</button>` : ''}
      <button class="pa fin" data-accion="post" data-id="${id}">Ver entreno</button>${(g => `<button class="pa guarda${g ? ' on' : ''}" data-accion="guardar-post" data-id="${id}" aria-pressed="${g}" aria-label="${g ? 'Quitar de guardados' : 'Guardar'}">${ICON_GUARDA}</button>`)((ajustes().guardados || []).includes(p.id))}</div>
    <div class="post-body"><div class="post-in">
      ${d.programa?.id ? `<button class="post-pg" data-accion="pg-ver" data-id="${esc(d.programa.id)}"><span>Programa</span><b>${esc(String(d.programa.t || ''))}</b>${+d.programa.s ? `<small class="num">semana ${+d.programa.s}</small>` : ''}${ICON_RIGHT}</button>` : ''}
      <div class="post-list">${ejs.map(e => `<div class="post-ex"><span><span class="nm">${esc(e.nombre)}</span><span class="set-chips">${(Array.isArray(e.sets) ? e.sets : []).filter(Array.isArray).map((x, k) => chip(e, x, k)).join('')}</span></span>${e.record ? '<span class="tag">Récord</span>' : ''}</div>`).join('')}</div>
      ${m0 && d.musculos && typeof d.musculos === 'object' ? mapaMuscular(d.musculos, (x => x !== 'n' ? x : ['h', 'm'].includes(d.cuerpo) ? d.cuerpo : 'n')(sexoDe(p.usuario))) : ''}
      ${propia ? `<p class="note">Toca una serie para añadirle un vídeo de hasta ${VIDEO_MAX} segundos. Que no salga otra gente sin su permiso.</p>` : ''}
      ${comentariosHtml(cms, id, propia, p.usuario)}
      ${(r => r ? `<div class="cm-resp"><span>Respondiendo a <b>${esc(r.nombre)}</b></span><button class="ib" data-accion="no-responder" aria-label="No responder">${ICON_X}</button></div>` : '')(state.resp?.post === p.id ? state.resp : null)}
      <form class="cm-form" data-form="comentar" data-id="${id}"><input name="texto" maxlength="300" placeholder="${state.resp?.post === p.id ? 'Escribe tu respuesta' : 'Escribe un comentario'}" autocomplete="off" aria-label="Comentario"><button type="submit">Enviar</button></form><div class="menciones" id="men-${id}"></div></div></div></article>`;
}
const ICON_MUNDO = svg('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 2.4 3 14.600 0 17M12 3.500c-3 2.400-3 14.600 0 17"/>', 20), ICON_LLAVE = svg('<rect x="5.5" y="11" width="13" height="9" rx="2"/><path d="M8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>', 20);
/* desplegable de quién ve el entreno; con borrar, también se elimina la publicación */
function desplegable(id, privada, {borrar = false, solo = false, cls = ''} = {}) {
  const op = (v, ic, t, sub, on, cl = '') => `<button type="button" class="${cl}" data-accion="vis" data-id="${esc(id)}" data-v="${v}">${ic}<span><b>${t}</b><small>${sub}</small></span>${on ? ICON_OK : ''}</button>`;
  return `<details class="vis ${cls}"><summary aria-label="Quién puede verla">${solo ? '' : `${privada ? ICON_LLAVE : ICON_MUNDO}<b>${privada ? 'Solo yo' : 'Público'}</b>`}${ICON_CHEV}</summary><div>
    ${op('todos', ICON_MUNDO, 'Público', 'Sale en el feed', !solo && !privada)}${op('yo', ICON_LLAVE, 'Solo yo', 'Se guarda en tu perfil y nadie más la ve', !solo && privada)}${borrar ? op('borrar', ICON_X, 'Eliminar publicación', 'Con sus fotos y comentarios. El entreno se queda en tu historial', false, 'rojo') : ''}</div></details>`;
}
const botonPublicar = s => state.enCola?.has(s.id) ? '<div class="en-cola"><i></i><span><b>Pendiente de publicar</b><small>Se subirá sola, con sus fotos, cuando vuelva la cobertura</small></span></div>' : s.publicada ? desplegable(s.id, !!s.privada, {borrar: true}) : `<div class="partido"><button class="apuntar" data-accion="publicar-hist" data-id="${esc(s.id)}">Publicar</button>${cuenta?.nombre ? desplegable(s.id, false, {solo: true, cls: 'negra'}) : ''}</div>`;
/* «con Laia», «contigo», «con Laia y contigo», «con Laia, Dani y 2 más» */
function conLista(l, yo) {
  const otros = l.filter(u => u !== yo), conmigo = l.includes(yo), n = otros.slice(0, 2).map(u => esc(nombreDe(u))), mas = otros.length - n.length;
  const t = n.length ? `con ${n.join(n.length === 2 && !mas && !conmigo ? ' y ' : ', ')}${mas > 0 ? ` y ${mas} más` : ''}` : '';
  return conmigo ? (t ? `${t} y contigo` : 'contigo') : t;
}
/* comentarios con respuestas debajo y @menciones que llevan al perfil */
const porArroba = t => (state.amigos.gente || []).find(g => g.arroba === String(t).toLowerCase());
const conMenciones = t => esc(t).replace(/@([A-Za-z0-9_]{3,20})/g, (m, a) => { const g = porArroba(a); return g ? `<button class="men" data-accion="perfil" data-u="${esc(g.id)}">@${esc(a)}</button>` : m; });
/* hoja de comentarios: primero los comentarios y el campo para escribir, sin el detalle del entreno */
/* quién ha dado fuerza a un entreno */
function capaFuerzas(c) {
  const p = postsDe(c.id)[0]; if (!p) return '';
  const fz = (p.fuerzas || []).filter(x => !oculto(x.usuario)), yo = cuenta.uid;
  return `<div class="hoja coms fz-h"><header class="coms-h"><span></span><div><b>Fuerza</b><small>${fz.length} ${fz.length === 1 ? 'persona' : 'personas'} · ${esc(p.titulo || 'Entreno')}</small></div><button class="ib" data-accion="cerrar-capa" aria-label="Cerrar">${ICON_X}</button></header>
    <div class="coms-l">${fz.map(x => { const g = state.amigos.gente?.find(y => y.id === x.usuario), n = x.usuario === yo ? cuenta.nombre : g?.nombre || nombreDe(x.usuario);
      return `<div class="fz-f"><button class="fz-q" data-accion="perfil" data-u="${esc(x.usuario)}">${avatar(n, x.usuario)}<span><b>${esc(n)}</b>${g?.arroba ? `<small>@${esc(g.arroba)}</small>` : ''}</span></button>${x.usuario !== yo ? botonSeguir(x.usuario) : ''}</div>`; }).join('') || '<div class="coms-v"><b>Aún nadie</b></div>'}</div></div>`;
}
function capaComentarios(c) {
  const p = postsDe(c.id)[0]; if (!p) return '';
  const cms = p.comentarios || [], propia = p.usuario === cuenta.uid, id = esc(p.id), r = state.resp?.post === p.id ? state.resp : null;
  const rapidos = ['🔥', '💪', '👏', '🏆', '🙌', '😮‍💨', '🦍', '💯'];
  return `<div class="hoja coms"><header class="coms-h"><span></span><div><b>Comentarios</b><small>${esc(p.perfiles?.nombre || 'Alguien')} · ${esc(p.titulo || 'Entreno')}</small></div><button class="ib" data-accion="cerrar-capa" aria-label="Cerrar">${ICON_X}</button></header>
    <div class="coms-l">${cms.length ? comentariosHtml(cms, id, propia, p.usuario) : `<div class="coms-v"><span>${ICON_COM}</span><b>Aún no hay comentarios</b><small>Empieza tú la conversación.</small></div>`}</div>
    <div class="coms-p">${r ? `<div class="cm-resp"><span>Respondiendo a <b>${esc(r.nombre)}</b></span><button class="ib" data-accion="no-responder" aria-label="No responder">${ICON_X}</button></div>` : ''}
      <div class="menciones"></div>
      <div class="coms-r">${rapidos.map(e => `<button type="button" data-accion="cm-emoji" data-e="${e}" aria-label="Añadir ${e}">${e}</button>`).join('')}</div>
      <form class="cm-form coms-f" data-form="comentar" data-id="${id}">${avatar(cuenta.nombre, cuenta.uid)}<input name="texto" maxlength="300" placeholder="${r ? `Responde a ${esc(r.nombre)}…` : `Añade un comentario…`}" autocomplete="off" aria-label="Comentario"><button type="submit">Publicar</button></form></div></div>`;
}
function abrirComentarios(id) {
  state.resp = null; state.capa = {tipo: 'coms', id}; pintarCapa();
  const l = $('.coms-l'); if (l) l.scrollTop = l.scrollHeight;
  if (!(postsDe(id)[0]?.comentarios || []).length) setTimeout(() => $('.coms .cm-form input')?.focus(), 350);
}
const repintarComs = () => { if (state.capa?.tipo === 'coms') { const v = $('.coms .cm-form input')?.value || ''; pintarCapa(); const i = $('.coms .cm-form input'); if (i) i.value = v; } };
function comentariosHtml(cms, id, propia, autor) {
  const yo = cuenta.uid, ids = new Set(cms.map(c => c.id)), raiz = cms.filter(c => !c.respuesta_a || !ids.has(c.respuesta_a));
  const resp = ls.get('fr_resp', 1), fcom = ls.get('fr_fcom', 1);
  const uno = (c, sub) => { const f = c.fuerzas_com || [], mia = f.some(x => x.usuario === yo), n = c.perfiles?.nombre || 'Alguien';
    return `<div class="cm${sub ? ' sub' : ''}"><button class="cm-av" data-accion="perfil" data-u="${esc(c.usuario)}" aria-label="Perfil de ${esc(n)}">${avatar(n, c.usuario)}</button>
      <div class="cm-c"><div class="cm-n"><button data-accion="perfil" data-u="${esc(c.usuario)}">${esc(n)}</button>${autor && c.usuario === autor ? '<span class="cm-a">Autor</span>' : ''}<span class="cm-t">${hace(c.creado).replace(/^hace /, '')}</span></div>
        <p class="cm-x">${conMenciones(c.texto)}</p>
        <div class="cm-p">${resp ? `<button data-accion="responder" data-id="${id}" data-c="${esc(sub ? c.respuesta_a : c.id)}" data-u="${esc(c.usuario)}" data-n="${esc(n)}">Responder</button>` : ''}${c.usuario === yo || propia ? `<button class="del" data-accion="borrar-comentario" data-id="${id}" data-c="${esc(c.id)}">Eliminar</button>` : ''}</div></div>
      ${fcom ? `<button class="cm-f${mia ? ' on' : ''}${mia && state.cmPop === c.id ? ' pop' : ''}" data-accion="fuerza-com" data-id="${id}" data-c="${esc(c.id)}" aria-pressed="${mia}" aria-label="${mia ? 'Quitar me gusta' : 'Me gusta'}">${ICON_LIKE}${f.length ? `<span class="num">${compacto(f.length)}</span>` : ''}</button>` : ''}</div>`; };
  return raiz.map(c => uno(c) + cms.filter(x => x.respuesta_a === c.id).map(x => uno(x, true)).join('')).join('');
}
/* al escribir @ salen sugerencias: primero la gente a la que sigues */
function sugerirMenciones(input) {
  const caja = input.form.parentElement?.querySelector('.menciones'); if (!caja) return;
  const m = /(^|\s)@([A-Za-z0-9_]{0,20})$/.exec(input.value.slice(0, input.selectionStart));
  if (!m) { caja.innerHTML = ''; return; }
  const q = m[2].toLowerCase(), sigo = new Set(sigoA());
  const l = (state.amigos.gente || []).filter(g => g.arroba && g.id !== cuenta.uid && !oculto(g.id) && (g.arroba.startsWith(q) || norm(g.nombre).startsWith(norm(q)))).sort((a, b) => sigo.has(b.id) - sigo.has(a.id)).slice(0, 5);
  caja.innerHTML = l.map(g => `<button type="button" data-accion="mencionar" data-a="${esc(g.arroba)}" data-f="${esc(input.form.dataset.id)}">${avatar(g.nombre, g.id)}<span><b>${esc(g.nombre)}</b><small>@${esc(g.arroba)}</small></span></button>`).join('');
}
function capaMenu(c) {
  const p = postsDe(c.id)[0], yo = cuenta.uid, propia = p?.usuario === yo, id = esc(c.id), m0 = p?.medios?.find(m => m.id === c.m) || p?.medios?.[0], ejs = p?.datos?.ejercicios?.length;
  const b = (acc, t, ex = '', cl = '') => `<button class="op ${cl}" data-accion="${acc}" data-id="${id}" ${ex}>${t}</button>`;
  return `<div class="hoja">${propia && state.sesiones.some(s => s.id === p.sesion) ? desplegable(p.sesion, !!p.privada, {borrar: true, cls: 'arriba'}) : ''}${propia ? b('fijar-post', p?.fijada ? 'Dejar de fijar en tu perfil' : 'Fijar en tu perfil') : ''}${propia ? b('post-story', 'Crear story de Instagram') + b('elegir-medio', 'Editar publicación') + (state.amigos.etiqOk ? b('con-abrir', 'Etiquetar compañeros') : '') : conQuien(p || {}).includes(yo) ? b('con-quitar', 'Quitar mi etiqueta') : ''}${p && !p.privada ? b('compartir-post', 'Compartir enlace') : ''}
    ${!propia && ejs && state.amigos.desafiosOk ? b('desafiar', 'Desafiar este entreno') : ''}${ejs ? b('replicar-post', 'Hacer este entreno') : ''}
    ${m0 && m0.usuario === yo ? b('borrar-medio', 'Borrar esta foto', `data-m="${esc(m0.id)}"`) : ''}
    ${m0 && !propia ? b('denunciar', 'Denunciar esta foto', `data-m="${esc(m0.id)}"`, 'rojo') : ''}<button class="op fin" data-accion="cerrar-capa">Cancelar</button></div>`;
}
/* publicar o editar: un carrusel de hasta 8 fotos o vídeos, que se ve tal cual va a quedar en el feed */
const PUB_MAX = 8;
/* lo que hay en el carrusel: primero las fotos ya subidas (al editar) y luego las nuevas */
const itemsPub = c => [...(c.exist || []).filter(m => !m.quitar).map(m => ({ex: m, url: urlMedio(m.ruta), video: m.tipo === 'video'})), ...(c.fotos || []).map(x => ({nuevo: x, url: x.url, video: x.f.type.startsWith('video')}))];
const libresPub = c => PUB_MAX - (c.exist || []).filter(m => !m.quitar).length;
function capaPublicar(c) {
  const it = itemsPub(c), n = it.length, sel = Math.min(c.sel || 0, Math.max(0, n - 1)), editar = !!c.post, nEx = (c.exist || []).filter(m => !m.quitar).length;
  const ses = state.sesiones.find(x => x.id === c.ses), pd = editar ? postsDe(c.post)[0] : null, st = ses ? statsSesion(ses) : {vol: +pd?.datos?.vol || 0, mins: +pd?.datos?.mins || 0, series: +pd?.datos?.series || 0};
  const elegir = (id, t, extra = '') => `<label class="${id === 'in-pub-cam' ? 'cp-b cam' : 'cp-b'}">${id === 'in-pub-cam' ? ICON_CAM_B : ICON_GALERIA}<span>${t}</span><input id="${id}" class="fileinp" type="file" accept="image/*,video/*" ${extra}></label>`;
  const resumen = `<div class="cp-res"><b class="post-t">${esc(ses?.titulo || pd?.titulo || 'Tu entreno')}</b><span class="post-n num"><span><b>${fmt(Math.round(st.vol || 0))}</b><small>Volumen (kg)</small></span><span><b>${st.mins ? minutos(st.mins) : '–'}</b><small>Duración</small></span><span><b>${fmt(st.series || 0)}</b><small>Series</small></span></span></div>`;
  const medio = (x, i, peq) => x.video ? `<video src="${x.url}${peq ? '#t=0.1' : ''}" muted playsinline ${peq ? 'preload="metadata"' : 'autoplay loop'}></video>${peq ? `<i class="cp-vi">${ICON_VIDEO}</i>` : ''}` : `<img src="${x.url}" alt="${peq ? '' : `Foto ${i + 1} de ${n}`}">`;
  const vista = n ? `<div class="cp-tira" id="cp-tira">${it.map((x, i) => `<div class="cp-s">${medio(x, i)}</div>`).join('')}</div>
      <span class="cp-asi">Así se verá</span>${n > 1 ? `<span class="cp-cuenta num" id="cp-cuenta">${sel + 1}/${n}</span>` : ''}${resumen}`
    : `<div class="cp-vacio"><span class="cp-marca">${marcaSvg(19)}</span><div class="cp-cta"><b>Tu entreno,<br>en foto.</b><span>Hasta ${PUB_MAX} fotos o vídeos. Se verán en carrusel, con tu resumen encima.</span>
      <div class="cp-bs">${elegir('in-pub', 'Galería', 'multiple')}${hayCam() ? `<button class="cp-b cam" data-accion="pub-cam">${ICON_CAM_B}<span>Cámara</span></button>` : elegir('in-pub-cam', 'Cámara', 'capture="environment"')}</div></div>${resumen}</div>`;
  const accSel = i => `${it[i]?.nuevo && it[i].video ? `<button class="mini" data-accion="pub-recortar" data-i="${i}">${it[i].nuevo.f._tramo ? `Recortado ${textoTramo(it[i].nuevo.f._tramo)}` : 'Recortar'}</button>` : ''}${!editar && i ? `<button class="mini" data-accion="pub-portada">Hacer portada</button>` : !editar && n > 1 ? '<span class="cp-port">Portada</span>' : ''}<button class="mini" data-accion="pub-quitar" data-i="${i}">Quitar</button>`;
  return `<div class="pub cp"><header class="bv"><button class="bv-t" data-accion="cerrar-capa">Cancelar</button><b>${editar ? 'Editar publicación' : 'Nueva publicación'}</b><button class="negro" data-accion="publicar-ya" ${c.enviando ? 'disabled' : ''}>${c.enviando ? 'Guardando…' : editar || c.privada ? 'Guardar' : 'Publicar'}</button></header>
    <div class="cp-v">${vista}</div>
    ${n > 1 ? `<div class="cp-pts" id="cp-pts" aria-hidden="true">${it.map((_, i) => `<i class="${i === sel ? 'on' : ''}"></i>`).join('')}</div>` : ''}
    ${n ? `<div class="cp-mini" role="list" aria-label="Fotos del carrusel">${it.map((x, i) => `<button class="cp-m${i === sel ? ' on' : ''}" data-accion="pub-sel" data-i="${i}" aria-label="${x.video ? 'Vídeo' : 'Foto'} ${i + 1}" aria-current="${i === sel}">${medio(x, i, true)}<span class="num">${i + 1}</span></button>`).join('')}
        ${n < PUB_MAX ? (hayCam() ? `<button class="cp-m cp-mas" data-accion="pub-cam" aria-label="Añadir más">${ICON_MAS}</button>` : `<label class="cp-m cp-mas" aria-label="Añadir más">${ICON_MAS}<input id="in-pub" class="fileinp" type="file" accept="image/*,video/*" multiple></label>`) : ''}</div>
      <div class="cp-acc"><span class="num">${n} de ${PUB_MAX}${editar && n > nEx ? ` · ${n - nEx} ${n - nEx === 1 ? 'nueva' : 'nuevas'}` : ''}</span><span>${accSel(sel)}</span></div>` : ''}
    <textarea class="pub-t" id="in-pub-t" maxlength="280" rows="3" placeholder="¿Cómo ha ido?" aria-label="Texto de la publicación">${esc(c.texto || '')}</textarea>${state.amigos.etiqOk ? chipsCon(c.con ||= new Set()) : ''}${editar ? '' : desplegable(c.ses, !!c.privada)}</div>`;
}
/* editar una publicación que ya existe: sus fotos, las nuevas y el texto, en el mismo panel */
function abrirEditar(post) {
  if (state.amigos.subiendo) { toast('Espera', 'Ya hay una subida en marcha'); return; }
  const p = postsDe(post)[0]; if (!p) return;
  const ya = (p.etiquetas || []).map(x => x.usuario);
  state.capa = {tipo: 'publicar', post, ses: p.sesion, texto: p.datos?.texto || '', fotos: [], exist: (p.medios || []).filter(m => m.usuario === cuenta.uid && urlMedio(m.ruta)).map(m => ({...m})), con: new Set(ya), conAntes: ya}; pintarCapa();
}
function quitarPub(i) {
  const c = state.capa, it = itemsPub(c)[i]; if (!it) return;
  c.texto = $('#in-pub-t')?.value ?? c.texto;
  if (it.ex) it.ex.quitar = true; else { URL.revokeObjectURL(it.nuevo.url); c.fotos.splice(c.fotos.indexOf(it.nuevo), 1); }
  c.sel = Math.max(0, Math.min(i, itemsPub(c).length - 1)); pintarPub();
}
async function guardarEdicionPost(c) {
  const p = postsDe(c.post)[0], texto = ($('#in-pub-t')?.value || '').trim(), fs = (c.fotos || []).map(x => x.f), fuera = (c.exist || []).filter(m => m.quitar);
  c.texto = texto; c.enviando = true; pintarCapa();
  try {
    if (p && texto !== (p.datos?.texto || '')) {
      const datos = {...p.datos, texto: texto || undefined};
      await pedir(`publicaciones?id=eq.${c.post}`, {method: 'PATCH', body: {datos}, prefer: 'return=minimal'});
      for (const x of postsDe(c.post)) x.datos = datos;
      const s = state.sesiones.find(x => x.id === p.sesion); if (s) { if (texto) s.texto = texto; else delete s.texto; guardarSesion(s); }
    }
    for (const m of fuera) await borrarMedio(c.post, m.id);
    /* con quién entrenaste: se puede añadir o quitar gente después de publicar */
    if (c.con && state.amigos.etiqOk) {
      const antes = c.conAntes || [], ahora = [...c.con];
      if (ahora.length !== antes.length || ahora.some(u => !antes.includes(u))) {
        await guardarCon(c.post, antes, c.con);
        for (const x of postsDe(c.post)) x.etiquetas = ahora.map(usuario => ({usuario}));
      }
    }
  } catch { c.enviando = false; pintarCapa(); toast('Sin conexión', 'No se ha guardado'); return; }
  state.capa = null; pintarCapa();
  if (fs.length) { await subirVarios(c.post, fs); c.fotos.forEach(x => URL.revokeObjectURL(x.url)); }
  else { toast('Publicación actualizada', p?.titulo || ''); render(true); }
}
/* repinta el carrusel sin perder la foto en la que estabas */
function pintarPub() {
  pintarCapa();
  const t = $('#cp-tira'), c = state.capa;
  if (t && c?.sel) t.scrollLeft = c.sel * t.clientWidth;
}
function selPub(i, suave) {
  const c = state.capa, t = $('#cp-tira'); if (!c || c.tipo !== 'publicar') return;
  c.sel = i;
  if (t && suave !== false) t.scrollTo({left: i * t.clientWidth, behavior: quieto.matches ? 'auto' : 'smooth'});
  document.querySelectorAll('.cp-m[data-i]').forEach(b => { const on = +b.dataset.i === i; b.classList.toggle('on', on); b.setAttribute('aria-current', on); });
  document.querySelectorAll('#cp-pts i').forEach((p, k) => p.classList.toggle('on', k === i));
  const n = itemsPub(c).length, cu = $('#cp-cuenta'); if (cu) cu.textContent = `${i + 1}/${n}`;
  const acc = $('.cp-acc > span:last-child'), editar = !!c.post;
  if (acc) acc.innerHTML = `${!editar && i ? `<button class="mini" data-accion="pub-portada">Hacer portada</button>` : !editar && n > 1 ? '<span class="cp-port">Portada</span>' : ''}<button class="mini" data-accion="pub-quitar" data-i="${i}">Quitar</button>`;
}
document.addEventListener('scroll', ev => {
  const t = ev.target; if (t.id !== 'cp-tira') return;
  const i = Math.round(t.scrollLeft / t.clientWidth);
  if (i !== state.capa?.sel) selPub(i, false);
}, true);
async function publicarYa() {
  const c = state.capa;
  if (c.post) { if (!c.enviando) guardarEdicionPost(c); return; }
  const ses = clone(state.sesiones.find(s => s.id === c.ses));
  if (c.enviando) return;
  c.texto = $('#in-pub-t').value.trim(); c.enviando = true; pintarCapa();
  if (c.texto) ses.texto = c.texto; else delete ses.texto;
  if (c.privada) ses.privada = true; else delete ses.privada;
  const ok = await publicar(ses, true);
  if (state.actual?.id === ses.id) state.actual = clone(state.sesiones.find(s => s.id === ses.id));
  if (!ok && falloRed) {
    /* sin cobertura: se guarda todo en el móvil y se publica solo al volver la conexión */
    try { await colaPoner({ses: ses.id, texto: c.texto || '', privada: !!c.privada, con: [...(c.con || [])], fotos: (c.fotos || []).map(x => x.f)}); } catch {}
    state.enCola = new Set([...(state.enCola || []), ses.id]); state.capa = null; pintarCapa(); (c.fotos || []).forEach(x => URL.revokeObjectURL(x.url));
    toast('Sin cobertura', 'Se publicará sola en cuanto vuelva'); render(true); return;
  }
  if (!ok) { c.enviando = false; pintarCapa(); return; }
  let id = '';
  const fs = (c.fotos || []).map(x => x.f);
  if (fs.length || c.con?.size) { try { id = await idPublicacion(ses.id); if (id && c.con?.size) await guardarCon(id, [], c.con); } catch {} }
  state.capa = null; pintarCapa(); (c.fotos || []).forEach(x => URL.revokeObjectURL(x.url));
  if (id && fs.length) await subirVarios(id, fs); else toast(fs.length ? 'Las fotos no se han subido' : c.privada ? 'Guardada en privado' : 'Publicada', ses.titulo);
  render(true);
}
const botonFotos = s => nubeLista() && cuenta?.nombre ? `<button class="fotos-s" data-accion="fotos-sesion" data-id="${esc(s.id)}">${ICON_CAMARA}<span><b>${s.publicada ? 'Añadir fotos de la sesión' : 'Sube fotos de la sesión'}</b><small>Serán lo primero que se vea en tu publicación</small></span></button>` : '';
function contarFotos(t) { const c = t.parentElement.querySelector('.cuenta-f'); if (c) { const s = `${Math.round(t.scrollLeft / t.clientWidth) + 1}/${t.children.length}`; if (c.textContent !== s) c.textContent = s; } }

/* ---------- entrenar ---------- */
const ICON_LLAMA = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21c3.9 0 6.5-2.6 6.5-6.3 0-4.4-3.6-6.6-4.6-10.7-2.3 1.7-3.4 3.7-3.5 6-1-.8-1.6-1.9-1.8-3.1C6.9 8.6 5.5 10.8 5.5 14.7 5.5 18.4 8.1 21 12 21z"/></svg>';
/* una sola vez: qué figura usar en tus entrenos */
function tarjetaCuerpo() {
  if (!cuenta?.nombre || !state.amigos.perfilOk || ls.get('fr_cuerpo', '') || ls.get('fr_cuerpo_no', 0) || state.amigos.gente?.find(g => g.id === cuenta.uid)?.cuerpo) return '';
  return `<section class="tc"><div class="tc-f">${figura({pecho: 2, gluteo: 2, cuadriceps: 1}, 'frente', '', 'h')}${figura({pecho: 2, gluteo: 2, cuadriceps: 1}, 'frente', '', 'm')}</div>
    <div class="tc-t"><span class="label">Tus entrenos</span><b>¿Qué figura usamos para ti?</b><small>Sale en tu progreso, con los músculos que más trabajas.</small>
      <div class="tc-b"><button class="mini" data-accion="cuerpo" data-s="h">Hombre</button><button class="mini" data-accion="cuerpo" data-s="m">Mujer</button><button class="tc-x" data-accion="cuerpo" data-s="" aria-label="Ahora no">${ICON_X}</button></div></div></section>`;
}
async function elegirCuerpo(sx) {
  if (!sx) { ls.set('fr_cuerpo_no', 1); render(true); return; }
  ls.set('fr_cuerpo', sx); const a = state.amigos;
  a.gente = (a.gente || []).map(g => g.id === cuenta.uid ? {...g, cuerpo: sx} : g); render(true);
  toast('Hecho', sx === 'm' ? 'Usaremos la figura de mujer' : 'Usaremos la figura de hombre');
  pedir(`perfiles?id=eq.${cuenta.uid}`, {method: 'PATCH', prefer: 'return=minimal', body: {cuerpo: sx}}).catch(() => {});
}
function hub(titulo) {
  const p = progresoNivel(), obj = objetivoSemana(), d = datosSemana(lunesDe(hoy)).dias, r = state.fecha === hoy && !sesionesDe(hoy).some(s => s.fin && conSets(s)) ? rutinaDeHoy() : null;
  return `<header class="cab"><h1 class="tit">Entrenar</h1><label class="datepill" for="in-fecha">${state.fecha === hoy ? 'Hoy' : fechaCorta(state.fecha)}<input id="in-fecha" type="date" value="${state.fecha}" max="${hoy}" aria-label="Fecha del entreno"></label></header>
    <section class="sem"><div class="sem-d">${DIAS.map((l, i) => { const f = sumarDias(lunesDe(hoy), i), on = sesionesDe(f).some(conSets); return `<span class="${on ? 'on' : ''}${f === hoy ? ' hoy' : ''}">${on ? ICON_OK : l}</span>`; }).join('')}</div>
      <div class="sem-n"><span class="num">${d} de ${obj} días esta semana</span>${(n => n ? `<span class="racha-p num">${ICON_LLAMA}${n} ${n === 1 ? 'semana' : 'semanas'} de racha</span>` : `<span class="num">Nivel ${p.n}, ${p.rango}</span>`)(rachaSemanas())}</div></section>
    ${r ? `<section class="toca"><span class="label">Hoy te toca</span><h2>${esc(r.nombre)}</h2><p>${esc(r.ejercicios.map(e => e.nombre).join(', '))}</p><button class="claro" data-accion="empezar-rutina" data-id="${esc(r.id)}">Empezar</button></section>` : ''}`;
}
/* ---------- entrenasteis juntos: gente que os seguís y estaba a la vez en tu gimnasio ---------- */
const JUNTOS = {};
async function cargarJuntos(id) {
  const j = JUNTOS[id];
  if (!nubeLista() || !cuenta?.nombre || (j && (j.cargando || j.l?.length || Date.now() - j.t < 20000))) return;
  JUNTOS[id] = {cargando: true, t: Date.now(), l: j?.l || null};
  try { JUNTOS[id].l = await pedir('rpc/juntos', {method: 'POST', body: {ses: id}}); } catch { JUNTOS[id].l = []; }
  JUNTOS[id].cargando = false; JUNTOS[id].t = Date.now(); if (JUNTOS[id].l.length) render();
}
function tarjetaJuntos(ses) {
  const j = JUNTOS[ses.id]; cargarJuntos(ses.id);
  if (!j?.l?.length) return '';
  const l = j.l, n = l.map(x => `<b>${esc(x.nombre)}</b>`), nombres = n.length === 1 ? n[0] : n.length === 2 ? `${n[0]} y ${n[1]}` : `${n[0]}, ${n[1]} y ${n.length - 2} más`;
  return `<section class="jt"><span class="b2-pila">${l.slice(0, 3).map(x => avatar(x.nombre, x.usuario)).join('')}</span><div class="jt-t"><span>Has entrenado con ${nombres}</span><small>Estabais a la vez en el gimnasio</small></div>
    <button class="mini" data-accion="juntos-etiq" data-id="${esc(ses.id)}">${ses.publicada ? 'Etiquetar' : 'Publicar juntos'}</button></section>`;
}
async function etiquetarJuntos(id) {
  const ses = state.sesiones.find(x => x.id === id), ids = (JUNTOS[id]?.l || []).map(x => x.usuario);
  if (!ses || !ids.length) return;
  if (!ses.publicada) { state.capa = {tipo: 'publicar', ses: id, texto: ses.texto || '', con: new Set(ids)}; pintarCapa(); return; }
  try {
    const post = await idPublicacion(id); if (!post) throw 0;
    const antes = (await pedir(`etiquetas?select=usuario&publicacion=eq.${post}`)).map(x => x.usuario);
    await guardarCon(post, antes, new Set([...antes, ...ids]));
    toast('Etiquetados', (JUNTOS[id].l.map(x => x.nombre)).join(', '));
  } catch { toast('No se ha podido', 'Revisa la conexión'); }
}
/* ---------- leyenda del gimnasio: quien más días ha entrenado ahí en 90 días ---------- */
const LEY = {};
async function cargarLeyenda(g) {
  if (!g || LEY[g] || !nubeLista() || !cuenta?.nombre) return;
  LEY[g] = {l: null};
  try { LEY[g].l = await pedir('rpc/leyenda_gym', {method: 'POST', body: {g}}); } catch { LEY[g].l = []; }
  render();
}
const leyendaDe = g => { if (!g) return null; if (!LEY[g]) { cargarLeyenda(g); return null; } return LEY[g].l?.[0] || null; };
const ICON_CORONA = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 8l4.5 3.5L12 5l4.5 6.5L21 8l-2 10H5z"/></svg>';
function seccionLeyenda(id) {
  const x = LEY[id]; if (!x) cargarLeyenda(id);
  const l = x?.l || [];
  if (!l.length) return x?.l ? `<div class="ley-v"><span class="label">Leyenda del gimnasio</span><b>Aún sin leyenda</b><small>Quien más días entrene aquí en 90 días se la lleva.</small></div>` : '';
  const [p, ...r] = l;
  return `<div class="sec-h"><h2>Leyenda del gimnasio</h2><span class="r">90 días</span></div>
    <button class="ley-1" data-accion="perfil" data-u="${esc(p.usuario)}">${avatar(p.nombre, p.usuario)}<span><span class="label">${ICON_CORONA} Leyenda</span><b>${esc(p.nombre)}</b><small class="num">${p.dias} días entrenando aquí</small></span><b class="num ley-n">${p.dias}</b></button>
    ${r.length ? `<div class="rows">${r.slice(0, 4).map((x, i) => `<button class="rk${x.usuario === cuenta.uid ? ' yo' : ''}" data-accion="perfil" data-u="${esc(x.usuario)}"><span class="p num">${i + 2}</span><span class="mid"><b>${esc(x.nombre)}</b></span><span class="v num">${x.dias}<small>días</small></span></button>`).join('')}</div>` : ''}`;
}
/* la mejor serie de un ejercicio en una sesión (sin calentamientos) */
const mejorDe = sets => { const v = sets.filter(x => !previa(x)), l = v.length ? v : sets; return l.reduce((a, x) => (+x.peso > +a.peso || (+x.peso === +a.peso && +x.reps > +a.reps)) ? x : a, l[0]); };
/* lo de hoy frente a la última vez que hiciste ese ejercicio */
function contraAnterior(e, ses) {
  const h = catalogo().get(e.clave)?.hist || [], k = h.findIndex(x => x.id === ses.id), ant = k > 0 ? h[k - 1] : null;
  if (!ant) return null;
  const a = mejorDe(ant.sets), b = mejorDe(e.sets), dk = (+b.peso || 0) - (+a.peso || 0), dr = (+b.reps || 0) - (+a.reps || 0);
  return {dk, dr, txt: dk ? `${dk > 0 ? '+' : '−'}${fmt(Math.abs(dk))} kg` : dr ? `${dr > 0 ? '+' : '−'}${Math.abs(dr)} rep${Math.abs(dr) === 1 ? '' : 's'}` : '=', sube: dk > 0 || (!dk && dr > 0)};
}
function resumenFin(ses) {
  const st = statsSesion(ses), pr = nRecords(ses), mini = miniStory(ses);
  const recs = ses.ejercicios.filter(e => e.sets.length && etiquetas(e, ses).includes('pr'));
  const gr = x => [...x.grupos].sort().join(), ant = state.sesiones.filter(x => x.id !== ses.id && x.fecha <= ses.fecha && conSets(x) && gr(x) === gr(ses) && (x.fecha < ses.fecha || (x.creada || 0) < (ses.creada || 0))).at(-1);
  const va = ant ? statsSesion(ant).vol : 0, dv = va && st.vol ? Math.round((st.vol - va) / va * 100) : null;
  let h = (recs.length ? `<section class="fin-pr"><span class="label">${ICON_LLAMA} ${recs.length === 1 ? 'Récord nuevo' : `${recs.length} récords nuevos`}</span>
      ${recs.slice(0, 3).map(e => { const b = mejorDe(e.sets); return `<b>${esc(e.nombre)} <span class="num">${fmt(+b.peso)} kg × ${fmt(+b.reps)}</span></b>`; }).join('')}<small>Hoy has superado tu mejor marca. Que se vea.</small></section>` : '')
    + (dv !== null ? `<p class="fin-c${dv > 0 ? ' sube' : ''}"><b class="num">${dv > 0 ? '+' : dv < 0 ? '−' : ''}${Math.abs(dv)} %</b> de volumen que la última vez que hiciste ${esc(ses.titulo || 'este entreno')} (${fechaCorta(ant.fecha)})</p>` : '')
    + tarjetaJuntos(ses) + `<section class="finh"><div class="post-n num"><span><b>${minutos(st.mins)}</b><small>Duración</small></span><span><b>${fmt(Math.round(st.vol))}</b><small>Volumen (kg)</small></span><span><b>${st.series}</b><small>Series</small></span><span><b>${pr}</b><small>Récords</small></span></div></section>
    ${botonFotos(ses)}<button class="mstory" data-accion="compartir-sesion" data-id="${esc(ses.id)}"><span class="ms-i">${mini ? `<img src="${mini}" alt="">` : ''}</span><span><b>Súbelo a tu story</b><small>${nubeLista() ? 'Cuatro diseños con tu entreno, listas para Instagram.' : 'Tu entreno, listo para Instagram.'}</small><i>Crear story</i></span></button>`;
  if (nubeLista()) h += botonPublicar(ses);
  h += `<input class="campo" id="in-nombre-ses" style="width:100%;margin-top:18px" maxlength="60" autocomplete="off" placeholder="Ponle nombre al entreno (opcional)" value="${esc(ses.nombre || '')}" aria-label="Nombre del entreno">`;
  if (nubeLista()) h += `<button class="gym-fila" data-accion="elegir-gym" data-para="sesion">${interiorGym(gymSesion(ses), 'Entrenado en')}</button>`;
  h += `<div class="fin3"><button class="ghost" data-accion="editar-series" data-id="${esc(ses.id)}">Editar series</button><button class="ghost" data-accion="reabrir">Reabrir</button><button class="ghost" data-accion="nueva-sesion">Nueva</button></div>`;
  const esf = esfuerzo(ses), hechos = ses.ejercicios.filter(e => e.sets.length);
  h += `<div class="sec-h"><h2>Músculos</h2><span class="r">Esfuerzo ${nivelEsfuerzo(esf)}</span></div>${mapaMuscular(musculos(ses))}`;
  if (hechos.length) h += `<div class="sec-h"><h2>Ejercicios</h2></div><div class="rows">${hechos.map(e => { const top = e.sets.reduce((a, x) => (x.peso > a.peso || (x.peso === a.peso && x.reps > a.reps)) ? x : a);
    const cmp = contraAnterior(e, ses); return `<button class="frow" data-accion="ver-ej" data-clave="${esc(e.clave)}"><span class="mid"><span class="tt">${esc(e.nombre)}</span><span class="meta num">${e.sets.map(x => `${fmt(x.peso)}×${fmt(x.reps)}`).join(' · ')}</span></span><span class="rt">${cmp ? `<i class="ej-d${cmp.sube ? ' sube' : ''}">${cmp.txt}</i>` : ''}${etiquetas(e, ses).includes('pr') ? '<span class="tag">Récord</span>' : ''}<b class="num">${fmt(top.peso)} kg × ${fmt(top.reps)}</b></span></button>`; }).join('')}</div>`;
  return h;
}

/* ---------- progreso ---------- */
const RANGOS_T = [['1m', '1M', 30], ['3m', '3M', 91], ['6m', '6M', 182], ['1a', '1A', 365]];
function vistaRecords() {
  if (state.detalle) return vistaDetalle(state.detalle);
  if (state.recTab === 'historial' && state.histSel) return vistaSesion(state.histSel);
  /* Historial ya no es pestaña: se abre desde Ajustes (con la copia de seguridad) o desde el calendario */
  if (state.recTab === 'historial') return barraVolver('hist-volver', 'Historial') + vistaHistorial();
  const t = state.recTab === 'nutricion' ? 'resumen' : state.recTab; /* nutrición, oculta por ahora */
  const h = `<header class="cab"><h1 class="tit">Progreso</h1></header>${pestanas('rec-tab', [['resumen', 'Resumen'], ['marcas', 'Récords'], ['objetivos', 'Objetivos']], t)}`;
  return h + (t === 'marcas' ? vistaMarcas() : t === 'objetivos' ? vistaObjetivos() : t === 'nutricion' ? vistaNutri() : t === 'historial' ? vistaHistorial() : vistaResumen());
}
function vistaResumen() {
  const ses = state.sesiones.filter(conSets);
  if (!ses.length) return `<div class="empty"><b>Aún no hay datos</b>Apunta tu primer entreno y aquí verás cómo progresas.</div>`;
  const [, , dias] = RANGOS_T.find(r => r[0] === state.periodo) || RANGOS_T[2], desde = sumarDias(hoy, 1 - dias), antes = sumarDias(desde, -dias);
  const tot = ss => { const st = ss.map(statsSesion); return {ses: ss.length, vol: st.reduce((a, x) => a + x.vol, 0), mins: st.reduce((a, x) => a + x.mins, 0), recs: ss.reduce((a, s) => a + nRecords(s), 0)}; };
  const act = ses.filter(s => s.fecha >= desde && s.fecha <= hoy), A = tot(act), B = tot(ses.filter(s => s.fecha >= antes && s.fecha < desde));
  const pct = (a, b) => b ? Math.round((a - b) / b * 100) : null;
  const dif = (a, b, cl = '') => { const p = pct(a, b); return p === null ? '' : `<em class="num ${p < 0 ? 'baja' : ''} ${cl}">${p >= 0 ? '+' : '−'}${Math.abs(p)} %</em>`; };
  const grupos = {}; for (const s of act) for (const [g, n] of Object.entries(musculos(s))) grupos[g] = (grupos[g] || 0) + n;
  const lg = Object.entries(grupos).sort((a, b) => b[1] - a[1]), sum = lg.reduce((a, x) => a + x[1], 0), mx = lg[0]?.[1] || 1;
  const presentes = GRUPOS.filter(g => [...catalogo().values()].some(c => c.grupo === g.id));
  return `<div class="rango" role="group" aria-label="Periodo">${RANGOS_T.map(([k, n]) => `<button data-accion="periodo" data-t="${k}" aria-pressed="${state.periodo === k}">${n}</button>`).join('')}</div>
    <section class="volu"><span class="label">Volumen total</span><div><b class="num">${A.vol >= 1e5 ? `${fmt(Math.round(A.vol / 1000))}<small>toneladas</small>` : `${fmt(Math.round(A.vol))}<small>kg</small>`}</b>${dif(A.vol, B.vol)}</div></section>
    ${graficaArea(act, desde, dias)}
    <div class="tres"><div><span class="label">Entrenos</span><b class="num">${A.ses}</b>${dif(A.ses, B.ses)}</div><div><span class="label">Tiempo</span><b class="num">${A.mins >= 60 ? `${Math.round(A.mins / 60)} h` : `${A.mins} min`}</b>${dif(A.mins, B.mins)}</div><div><span class="label">Récords</span><b class="num">${A.recs}</b>${dif(A.recs, B.recs)}</div></div>
    ${hitosProgreso(desde)}
    ${lg.length ? `<div class="sec-h"><h2>Grupos musculares</h2></div><div class="grupos">${mapaMuscular(grupos)}<div>${lg.slice(0, 8).map(([g, n]) => `<div class="gr"><span>${GRUPO[g]?.n || g}</span><span class="barra"><i style="width:${(n / mx * 100).toFixed(1)}%"></i></span><span class="num">${Math.round(n / sum * 100)} %</span></div>`).join('')}</div></div>` : ''}
    <button class="fila-l" data-accion="ver-resumen"><span><b>Tu semana en una story</b><small>O el mes entero, listo para Instagram</small></span>${ICON_RIGHT}</button><button class="fila-l" data-accion="ver-anio"><span><b>Tu ${anioResumen()}</b><small>El resumen de tu año</small></span>${ICON_RIGHT}</button>
    <div class="sec-h"><h2>Ejercicios</h2></div><form class="search" data-form="nada">${ICON_SEARCH}<input id="in-busca-prog" placeholder="Buscar ejercicio" autocomplete="off" value="${esc(state.buscaProg)}" aria-label="Buscar ejercicio"></form>
    ${presentes.length > 1 ? `<div class="filters"><button class="gchip sm" data-accion="filtro" data-g="" aria-pressed="${!state.filtroGrupo}">Todos</button>${presentes.map(g => `<button class="gchip sm" data-accion="filtro" data-g="${g.id}" aria-pressed="${state.filtroGrupo === g.id}">${g.n}</button>`).join('')}</div>` : '<div style="height:12px"></div>'}<div id="prog-list">${listaProgreso()}</div>`;
}
/* lo avanzado, en frases: «+15 kg en sentadilla desde junio» */
function hitosProgreso(desde) {
  const mes = f => parseISO(f).toLocaleDateString('es-ES', {month: 'long'}), l = [];
  for (const c of catalogo().values()) {
    const h = c.hist.filter(x => x.fecha >= desde && x.fecha <= hoy && x.sets?.length);
    if (h.length < 3) continue;
    const top = x => Math.max(...x.sets.map(s => +s.peso || 0)), reps = x => Math.max(...x.sets.map(s => +s.reps || 0));
    const a = h[0], z = h.at(-1), mx = Math.max(...h.slice(1).map(top));
    if (top(a) > 0 && mx > top(a)) l.push({v: (mx - top(a)) / top(a), t: `<b class="num">+${fmt(mx - top(a))} kg</b> en ${esc(c.nombre.toLowerCase())}`, d: `de ${fmt(top(a))} a ${fmt(mx)} kg desde ${mes(a.fecha)}`});
    else if (!top(a) && reps(z) > reps(a)) l.push({v: (reps(z) - reps(a)) / reps(a), t: `<b class="num">+${reps(z) - reps(a)} repeticiones</b> en ${esc(c.nombre.toLowerCase())}`, d: `de ${reps(a)} a ${reps(z)} desde ${mes(a.fecha)}`});
  }
  if (!l.length) return '';
  return `<div class="sec-h"><h2>Lo que has avanzado</h2></div><div class="hitos">${l.sort((x, y) => y.v - x.v).slice(0, 4).map(x => `<div class="hito"><span><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg></span><p>${x.t}<small>${x.d}</small></p></div>`).join('')}</div>`;
}
function graficaArea(ss, desde, dias) {
  const n = dias <= 31 ? 5 : dias <= 100 ? 13 : dias <= 200 ? 13 : 12, tramo = dias / n, v = Array(n).fill(0), t0 = parseISO(desde).getTime();
  for (const s of ss) v[Math.min(n - 1, Math.floor(Math.round((parseISO(s.fecha).getTime() - t0) / 864e5) / tramo))] += statsSesion(s).vol;
  const W = 340, H = 150, B = 24, mx = Math.max(...v, 1), X = i => 4 + i * (W - 12) / (n - 1), Y = y => 10 + (1 - y / mx) * (H - B - 18), pts = v.map((y, i) => [X(i), Y(y)]);
  let d = `M${pts[0][0]} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < n; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], m = (x0 + x1) / 2; d += `C${m.toFixed(1)} ${y0.toFixed(1)} ${m.toFixed(1)} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`; }
  const et = [0, .25, .5, .75, 1].map(f => { const q = parseISO(sumarDias(desde, Math.round(f * (dias - 1)))); return [4 + f * (W - 12), dias <= 100 ? fechaCorta(iso(q)) : q.toLocaleDateString('es-ES', {month: 'short'}).replace('.', ''), f]; });
  return `<svg class="area" viewBox="0 0 ${W} ${H}" role="img" aria-label="Volumen a lo largo del periodo"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
    <path d="${d}L${X(n - 1)} ${H - B}L${X(0)} ${H - B}Z" fill="url(#ga)"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="${pts[n - 1][0]}" cy="${pts[n - 1][1]}" r="4" fill="currentColor"/>
    ${et.map(([x, s, f]) => `<text x="${x}" y="${H - 5}" text-anchor="${f === 0 ? 'start' : f === 1 ? 'end' : 'middle'}">${s}</text>`).join('')}</svg>`;
}
function vistaObjetivos() {
  const obj = objetivoSemana(), racha = rachaSemanas();
  const reto = (n, v, meta, u, extra = '') => `<div class="reto"><div class="reto-h"><span>${n}</span><small class="num">${fmt(Math.round(Math.min(v, meta)))} / ${fmt(meta)} ${u}${extra}</small></div><div class="barra"><i style="width:${Math.min(100, v / meta * 100).toFixed(1)}%"></i></div></div>`;
  return `<div class="card"><div class="card-h"><h2>Días por semana</h2><span class="r num">${datosSemana(lunesDe(hoy)).dias} de ${obj}</span></div><div class="dias" role="group" aria-label="Días por semana">${[2, 3, 4, 5, 6].map(n => `<button data-accion="objetivo" data-n="${n}" aria-pressed="${n === obj}">${n}</button>`).join('')}</div></div>
    <div class="card"><div class="card-h"><h2>Misiones de la semana</h2></div>${misionesDe(lunesDe(hoy)).map(m => reto(m.n, m.v, m.meta, '')).join('')}<p class="note" style="margin:0">Cada misión suma para el emblema Misiones.</p></div>
    <div class="card"><div class="card-h"><h2>Retos del mes</h2><span class="r num">Racha de ${racha} ${racha === 1 ? 'semana' : 'semanas'}</span></div>${retosMes().map(r => reto(r.n, r.v, r.meta, r.u)).join('')}</div>
    <div class="card"><div class="card-h"><h2>Metas de fuerza</h2></div>${metasFuerza().map((m, i) => reto(esc(m.nombre), marcas(m.clave)?.max.peso || 0, m.kg, 'kg', ` <button class="del" data-accion="quitar-meta" data-i="${i}">Quitar</button>`)).join('')}
      <form class="crear" data-form="meta" style="margin:0"><input name="nombre" maxlength="60" placeholder="Ejercicio" autocomplete="off" aria-label="Ejercicio"><input name="kg" inputmode="decimal" placeholder="kg" autocomplete="off" aria-label="Peso objetivo en kg" style="flex:0 0 74px"><button type="submit">Añadir</button></form></div>${informeMes()}${medidasCard()}${seccionFotosProgreso()}`;
}

/* ---------- perfil ---------- */
function vistaYo() {
  const a = state.amigos;
  if (!cuenta?.nombre) return vistaAmigos();
  return subvista() || (a.editando ? vistaEditarPerfil() : a.ajustes ? vistaAjustes() : vistaPerfil(cuenta.uid, true));
}
const ICON_PROG = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="17" rx="2.5"/><path d="M8 2.5v3M16 2.5v3M4 10h16M8.5 14.5l2 2 4-4"/></svg>';
const ICON_VERIF = '<svg class="ig-v" width="16" height="16" viewBox="0 0 24 24" aria-label="Entrenador"><path fill="currentColor" d="M12 1.8l2.6 1.9 3.2-.2 1 3.1 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3.1-3.2-.2L12 22.2l-2.6-1.9-3.2.2-1-3.1-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3.1 3.2.2z"/><path d="M8 12.2l2.7 2.7L16.2 9.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_PIN = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
const ICON_REJ = '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>';
const ICON_LISTA = '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 8.5h10M7 12h10M7 15.5h6"/></svg>';
const ICON_COPA_T = '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 6h3a3 3 0 0 1-3 4M7 6H4a3 3 0 0 0 3 4"/></svg>';
const ICON_VARIAS = '<svg width="18" height="18" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M8 3h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M4 7v12a2 2 0 0 0 2 2h12" fill="none" stroke="#fff" stroke-width="2"/></svg>';
const ICON_VIDEO = '<svg width="18" height="18" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>';
const ICON_CAM_V = '<svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M7 9.5h2l1-1.5h4l1 1.5h2v7H7z"/><circle cx="12" cy="12.6" r="2.1"/></svg>';
const ICON_GALERIA = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.8"/><path d="M21 15.5l-5-5L5 21"/></svg>';
const ICON_CAM_B = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.3"/></svg>';
const ICON_CAL = '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><circle cx="8" cy="14" r="1" fill="currentColor"/><circle cx="12" cy="14" r="1" fill="currentColor"/><circle cx="16" cy="17.5" r="1" fill="currentColor"/></svg>';
/* calendario del perfil: los días que ha entrenado cada persona (de los demás llegan solo las fechas) */
const DIAS_U = {};
async function cargarDiasU(uid) {
  const d = DIAS_U[uid] ||= {set: null, cargando: false};
  if (d.cargando || d.set) return;
  d.cargando = true;
  try { const l = await pedir('rpc/dias_entreno', {method: 'POST', body: {u: uid, desde: sumarDias(hoy, -400)}}); d.set = new Set(l.map(x => String(x).slice(0, 10))); }
  catch (e) { d.set = new Set(); d.falta = /dias_entreno|PGRST202|42883/.test(`${e.code} ${e.message}`); }
  d.cargando = false; render();
}
/* tocar un día del calendario: tus sesiones (enteras) o lo que esa persona publicó ese día */
async function abrirDiaCal(uid, f) {
  const propio = uid === cuenta.uid, a = state.amigos;
  state.capa = {tipo: 'cal-dia', u: uid, f, propio, posts: null}; pintarCapa();
  if (propio) return;
  try { const r = await pedir(`publicaciones?${colsPost()}&usuario=eq.${uid}&fecha=eq.${f}&order=creado.asc`); a.postVer = r; if (state.capa?.tipo === 'cal-dia' && state.capa.f === f) { state.capa.posts = r; r.forEach(x => a.abiertos.add(x.id)); pintarCapa(); } }
  catch { if (state.capa?.tipo === 'cal-dia') { state.capa.posts = []; state.capa.error = true; pintarCapa(); } }
}
function capaCalDia(c) {
  const fecha = (t => t[0].toUpperCase() + t.slice(1))(parseISO(c.f).toLocaleDateString('es-ES', {weekday: 'long', day: 'numeric', month: 'long'}).replace(',', ''));
  const cab = `<div class="cd-h"><div><span class="label">${c.propio ? 'Tu entreno' : esc(nombreDe(c.u))}</span><b>${esc(fecha)}</b></div><button class="ib" data-accion="cerrar-capa" aria-label="Cerrar">${ICON_X}</button></div>`;
  let cuerpo;
  if (c.propio) {
    const ss = state.sesiones.filter(s => s.fecha === c.f && conSets(s));
    cuerpo = ss.map(s => { const st = statsSesion(s); return `<div class="cd-s"><b class="post-t">${esc(s.titulo || 'Entreno')}</b>
      <span class="post-n num"><span><b>${fmt(Math.round(st.vol))}</b><small>Volumen (kg)</small></span><span><b>${st.mins ? minutos(st.mins) : '–'}</b><small>Duración</small></span><span><b>${fmt(st.series)}</b><small>Series</small></span></span>
      <div class="cd-e">${s.ejercicios.filter(e => e.sets.length).map(e => `<span><b>${esc(e.nombre)}</b><small class="num">${e.sets.map(x => `${fmt(+x.peso || 0)}×${fmt(+x.reps || 0)}`).join(' · ')}</small></span>`).join('')}</div>
      <button class="ghost" style="width:100%" data-accion="cal-sesion" data-id="${esc(s.id)}">Abrir el entreno completo</button></div>`; }).join('') || '<p class="note">No hay ninguna sesión guardada ese día.</p>';
  } else if (!c.posts) cuerpo = '<div class="empty esq" style="height:260px"></div>';
  else cuerpo = c.posts.length ? c.posts.map(tarjetaPublicacion).join('') : `<div class="empty"><b>${c.error ? 'Sin conexión' : 'Entrenó, pero no lo publicó'}</b>${c.error ? 'Inténtalo otra vez.' : 'Sus entrenos son privados salvo los que comparte.'}</div>`;
  return `<div class="hoja cd">${cab}<div class="cd-l">${cuerpo}</div></div>`;
}
function calendarioPerfil(uid, propio, racha) {
  let dias;
  if (propio) dias = new Set(state.sesiones.filter(conSets).map(s => s.fecha));
  else { const d = DIAS_U[uid]; if (!d?.set) { cargarDiasU(uid); return '<div class="pcal"><div class="empty esq" style="height:330px"></div></div>'; } if (d.falta) return '<div class="empty"><b>Aún no está activado</b>Falta un paso en Supabase.</div>'; dias = d.set; }
  const actual = hoy.slice(0, 7), mes = state.calMes && state.calMes <= actual ? state.calMes : actual, [y, m] = mes.split('-').map(Number);
  const primero = new Date(y, m - 1, 1), hueco = (primero.getDay() + 6) % 7, n = new Date(y, m, 0).getDate();
  const f = d => `${mes}-${String(d).padStart(2, '0')}`, enMes = [...dias].filter(x => x.startsWith(mes)).length, enAnio = [...dias].filter(x => x.startsWith(String(y))).length;
  const minimo = sumarDias(hoy, -395).slice(0, 7), nombreMes = MESES[m - 1][0].toUpperCase() + MESES[m - 1].slice(1);
  const celdas = Array.from({length: hueco}, () => '<span></span>').join('') + Array.from({length: n}, (_, i) => { const x = f(i + 1); return dias.has(x) ? `<button class="pcal-d on${x === hoy ? ' hoy' : ''}" data-accion="cal-dia" data-f="${x}" data-u="${esc(uid)}" aria-label="Ver el entreno del ${i + 1}">${i + 1}</button>` : `<span class="pcal-d${x === hoy ? ' hoy' : ''}${x > hoy ? ' fut' : ''}">${i + 1}</span>`; }).join('');
  return `<div class="pcal">
    <div class="pcal-h"><button class="ib" data-accion="cal-mes" data-d="-1" aria-label="Mes anterior" ${mes <= minimo ? 'disabled' : ''}>${ICON_ATRAS}</button><b>${nombreMes} ${y}</b><button class="ib der" data-accion="cal-mes" data-d="1" aria-label="Mes siguiente" ${mes >= actual ? 'disabled' : ''}>${ICON_ATRAS}</button></div>
    <div class="pcal-s">${DIAS.map(d => `<span>${d}</span>`).join('')}</div>
    <div class="pcal-g">${celdas}</div>
    <div class="pg-k num pcal-k"><span><b>${enMes}</b><small>${enMes === 1 ? 'día' : 'días'} este mes</small></span><span><b>${enAnio}</b><small>en ${y}</small></span><span><b>${racha || 0}</b><small>${racha === 1 ? 'semana' : 'semanas'} seguidas</small></span></div>
  </div>`;
}
/* logros y medallas: viven en la pestaña del trofeo; se tocan para verlos todos */
function logrosPerfil(uid, propio, n) {
  const todos = emblemasDeUid(uid), ganados = todos.filter(x => x.grado).sort((x, y) => y.grado - x.grado), pn = propio ? progresoNivel() : null, u = esc(uid);
  return `<section class="lg"><div class="sec-h" style="margin-top:16px"><h2>Logros y medallas</h2><button class="mini" data-accion="ver-emblemas" data-u="${u}">Ver todos</button></div>
    <button class="lg-n" data-accion="ver-emblemas" data-u="${u}"><span class="lg-v num">${n}</span><span class="lg-t"><span class="label">Nivel</span><b>${esc(rangoDe(n))}</b>${pn ? `<span class="barra"><i style="width:${Math.max(4, pn.pct).toFixed(0)}%"></i></span><small class="num">${fmt(pn.falta)} XP para el nivel ${n + 1}</small>` : `<small>${ganados.length} de ${todos.length} medallas</small>`}</span>${ICON_RIGHT}</button>
    ${ganados.length ? `<div class="lg-g">${ganados.slice(0, 6).map(x => `<button data-accion="ver-emblemas" data-u="${u}">${hexEmblema(x.f, x.grado)}<b>${esc(x.f.n)}</b><small>Grado ${ROMANOS[x.grado]}</small></button>`).join('')}</div>
      ${ganados.length > 6 ? `<button class="ghost lg-mas" data-accion="ver-emblemas" data-u="${u}">Ver las ${todos.length} medallas</button>` : ''}` : `<p class="note">${propio ? 'Entrena y las irás ganando. Aquí no hay suerte: solo entrenos.' : 'Aún no ha ganado ninguna.'}</p>`}</section>`;
}
/* ---------- guardados y fijadas ---------- */
const ICON_GUARDA = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h12v17l-6-4.5-6 4.5z"/></svg>';
const ICON_PIN_F = '<svg width="16" height="16" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M14.5 2.5l7 7-2.5 1-4 4 .5 4.5-2 2-4-4-5 5-1-1 5-5-4-4 2-2 4.5.5 4-4z"/></svg>';
const ordenFijadas = l => [...l].sort((a, b) => (b.fijada ? Date.parse(b.fijada) : 0) - (a.fijada ? Date.parse(a.fijada) : 0));
function guardarPost(id) {
  const l = ajustes().guardados || [], ya = l.includes(id);
  guardarAjustes({guardados: ya ? l.filter(x => x !== id) : [id, ...l].slice(0, 300)});
  document.querySelectorAll(`[data-accion="guardar-post"][data-id="${CSS.escape(id)}"]`).forEach(b => { b.classList.toggle('on', !ya); b.setAttribute('aria-pressed', !ya); });
  state.amigos.guardadosPosts = null;
  toast(ya ? 'Quitado de guardados' : 'Guardado', ya ? '' : 'Lo tienes en tu perfil, en Guardados');
}
function vistaGuardados() {
  const a = state.amigos, ids = ajustes().guardados || [];
  if (!ids.length) return `<div class="empty ig-vacio">${ICON_GUARDA}<b>Nada guardado</b>Toca el marcador de un entreno para hacerlo luego o tenerlo a mano.</div>`;
  if (!a.guardadosPosts) {
    a.guardadosPosts = [];
    pedir(`publicaciones?${colsPost()}&id=in.(${ids.slice(0, 100).join(',')})`).then(r => { const orden = new Map(ids.map((x, i) => [x, i])); a.guardadosPosts = r.sort((x, y) => orden.get(x.id) - orden.get(y.id)); a.postVer = [...(a.postVer || []), ...r]; render(); }).catch(() => {});
    return '<div class="empty esq"></div>';
  }
  return a.guardadosPosts.map(tarjetaPublicacion).join('') || '<div class="empty">Estos entrenos ya no están disponibles.</div>';
}
async function fijarPost(id) {
  const p = postsDe(id)[0]; if (!p) return;
  const nueva = p.fijada ? null : new Date().toISOString();
  state.capa = null; pintarCapa();
  try {
    await pedir(`publicaciones?id=eq.${id}`, {method: 'PATCH', prefer: 'return=minimal', body: {fijada: nueva}});
    for (const x of postsDe(id)) x.fijada = nueva; render(true);
    toast(nueva ? 'Fijada en tu perfil' : 'Ya no está fijada', nueva ? 'Sale la primera en tu perfil' : '');
  } catch (e) { toast('No se ha podido', /3 publicaciones/.test(e.message) ? 'Como mucho 3 fijadas: quita una antes' : /fijada|PGRST204/.test(`${e.code} ${e.message}`) ? 'Falta un paso en Supabase' : 'Revisa la conexión'); }
}
async function fuerzaCom(post, com) {
  const ps = postsDe(post), c = ps[0]?.comentarios?.find(x => x.id === com); if (!c) return;
  const yo = cuenta.uid, ya = (c.fuerzas_com || []).some(x => x.usuario === yo);
  for (const p of ps) { const x = p.comentarios?.find(y => y.id === com); if (x) x.fuerzas_com = ya ? x.fuerzas_com.filter(f => f.usuario !== yo) : [...(x.fuerzas_com || []), {usuario: yo}]; }
  state.cmPop = ya ? null : com; render(); repintarComs(); state.cmPop = null;
  try { if (ya) await pedir(`fuerzas_com?comentario=eq.${com}&usuario=eq.${yo}`, {method: 'DELETE'}); else await pedir('fuerzas_com', {method: 'POST', prefer: 'return=minimal', body: {comentario: com, usuario: yo}}); }
  catch {
    for (const p of ps) { const x = p.comentarios?.find(y => y.id === com); if (x) x.fuerzas_com = ya ? [...(x.fuerzas_com || []), {usuario: yo}] : (x.fuerzas_com || []).filter(f => f.usuario !== yo); }
    render(); repintarComs(); toast('No se ha podido', 'Revisa la conexión e inténtalo otra vez');
  }
}
/* ---------- qué avisos te llegan ---------- */
const TIPOS_AVISO = [['fuerza', 'Fuerza', 'Cuando alguien da fuerza a tus entrenos o historias'], ['comentarios', 'Comentarios y menciones', 'Comentarios, respuestas, menciones y etiquetas'], ['seguidores', 'Seguidores', 'Gente nueva que te sigue o te pide seguirte'], ['duelos', 'Duelos y retos', 'Desafíos, retos, rivales y coronas'], ['gimnasio', 'Tu gimnasio', 'Avisos del staff de tu gimnasio'], ['rachas', 'Rachas', 'Rachas en pareja y quién va a entrenar contigo']];
async function abrirAvisosConf() {
  state.capa = {tipo: 'avisos-conf', no: null}; pintarCapa();
  try { state.capa.no = (await pedir(`perfiles?select=avisos_no&id=eq.${cuenta.uid}`))[0]?.avisos_no || []; } catch { state.capa.error = true; state.capa.no = []; }
  if (state.capa?.tipo === 'avisos-conf') pintarCapa();
}
function capaAvisosConf(c) {
  const cab = `<div class="cd-h"><div><span class="label">Notificaciones</span><b>Qué avisos te llegan</b></div><button class="ib" data-accion="cerrar-capa" aria-label="Cerrar">${ICON_X}</button></div>`;
  if (!c.no) return `<div class="hoja">${cab}<div class="empty esq" style="height:200px"></div></div>`;
  if (c.error) return `<div class="hoja">${cab}<p class="note">Aún no está activado: falta un paso en Supabase.</p></div>`;
  return `<div class="hoja">${cab}<div class="av-conf">${TIPOS_AVISO.map(([k, t, d]) => { const on = !c.no.includes(k); return `<button class="fila-l" role="switch" aria-checked="${on}" data-accion="aviso-tipo" data-k="${k}"><span><b>${t}</b><small>${d}</small></span><i class="interr${on ? ' on' : ''}"></i></button>`; }).join('')}</div>
    <p class="note">Los récords verificados, los avisos de cuenta y los recordatorios se gestionan aparte.</p></div>`;
}
async function cambiarAvisoTipo(k) {
  const c = state.capa; if (!c?.no) return;
  c.no = c.no.includes(k) ? c.no.filter(x => x !== k) : [...c.no, k]; pintarCapa();
  try { await pedir(`perfiles?id=eq.${cuenta.uid}`, {method: 'PATCH', prefer: 'return=minimal', body: {avisos_no: c.no}}); } catch { toast('No se ha guardado', 'Revisa la conexión'); }
}
/* al tocar una foto de la cuadrícula: sus publicaciones una debajo de otra, empezando por esa y con el entreno desplegado (como en Instagram) */
function vistaPubsPerfil(uid, posts, nombre) {
  const den = ls.get('fr_denunciados', []), ps = ordenFijadas(posts || []).filter(p => (p.medios || []).some(m => urlMedio(m.ruta) && !den.includes(m.id)));
  return `${barraVolver('pubs-volver', 'Publicaciones')}<p class="pubs-de">${esc(nombre)}</p>` + (ps.length ? ps.map(tarjetaPublicacion).join('') : esqPost());
}
function vistaPerfil(uid, propio) {
  propio = propio || uid === cuenta.uid;
  if (state.perfLista?.uid === uid) { const a = state.amigos; return vistaPubsPerfil(uid, propio && a.yoPosts ? a.yoPosts : a.perfil ? a.perfilPosts : a.yoPosts, propio ? cuenta.nombre : nombreDe(uid)); }
  const a = state.amigos, g = a.gente?.find(x => x.id === uid), nombre = propio ? cuenta.nombre : g?.nombre || 'Alguien', posts = propio && a.yoPosts ? a.yoPosts : a.perfil ? a.perfilPosts : a.yoPosts;
  const seg = k => { const c = a.cont?.get(uid); return !propio && c ? (k === 'seguido' ? c.seguidores : c.siguiendo) : a.seg.filter(x => x[k] === uid && x.aceptado !== false).length; }, n = nivelDe(uid), tit = tituloDe(uid), em = emblemasDeUid(uid).filter(x => x.grado).sort((x, y) => y.grado - x.grado).slice(0, 4), b = balance(uid);
  const nses = propio ? state.sesiones.filter(conSets).length : (+g?.resumen?.ses || (posts ? posts.length : "–")), dentro = !!a.perfil, tab = state.perfTab || ((posts || []).some(p => p.medios?.length) ? 'fotos' : 'act');
  const pareja = !propio && a.parejasOk ? a.parejas.find(x => otroDe(x) === uid) : null;
  const arroba = propio ? (g?.arroba || '') : g?.arroba || '', progs = (PG.lista || []).filter(x => x.autor === uid && x.publicado), entr = esEntrenadorUid(uid);
  const racha = propio ? rachaSemanas() : +g?.resumen?.racha || 0;
  /* «le siguen»: gente a la que sigues que también sigue a este perfil */
  const mutuos = propio ? [] : sigoA().filter(x => x !== uid && a.seg.some(s => s.seguidor === x && s.seguido === uid && s.aceptado !== false));
  const gymP = g?.gimnasio ? gymPor(g.gimnasio) : null;
  const cifra = (v, t, acc) => `<button class="ig-c" ${acc}><b class="num">${v}</b><small>${t}</small></button>`;
  const avHtml = histDe(uid).length ? `<button class="ig-avb" data-accion="hist-ver" data-u="${esc(uid)}" aria-label="Ver historia">${avatar(nombre, uid)}</button>` : propio && HI.ok ? `<button class="ig-avb" data-accion="hist-nueva" aria-label="Crear historia">${avatar(nombre, uid)}<i class="hc-mas">${ICON_MAS}</i></button>` : `<span class="ig-avb">${avatar(nombre, uid)}</span>`;
  /* cabecera de marca: banda Brasa con «gymclub», foto centrada encima y todo lo demás centrado debajo */
  const portada = (g?.portada || (propio && a.gente?.find(x => x.id === cuenta.uid)?.portada)) ? urlMedio(g?.portada || a.gente.find(x => x.id === cuenta.uid).portada) : '';
  let h = `<div class="pf3-banda${portada ? ' con-foto' : ''}"${portada ? ` style="--portada:url(${portada})"` : ''}><header class="bv pf-b ig-top pf3-bar">${dentro ? `<button class="bv-b" data-accion="volver-perfil" aria-label="Volver">${ICON_ATRAS}</button>` : '<span></span>'}<b></b><span>${propio ? (dentro ? '' : `<button class="ib" data-accion="abrir-ajustes" aria-label="Ajustes">${ICON_AJUSTES}</button>`) : `<button class="ib" data-accion="perfil-menu" data-u="${esc(uid)}" aria-label="Más opciones">${ICON_DOTS}</button>`}</span></header>${portada ? '' : '<span class="pf3-marca" aria-hidden="true">gymclub</span>'}${propio && !dentro ? `<button class="pf3-port" data-accion="portada" aria-label="Cambiar portada">${ICON_CAM_B}<span>Portada</span></button>` : ''}</div>
    <section class="ig-h pf3">
      <div class="pf3-av">${avHtml}</div>
      <h1 class="ig-nom">${esc(nombre)}</h1>
      <button class="pf3-cat" data-r="${marcoDe(n)}" data-accion="ver-emblemas" data-u="${esc(uid)}" aria-label="Ver nivel y emblemas"><i></i>${esc([entr ? 'Entrenador' : '', `${rangoDe(n)} · nivel ${n}`, tit && !tit.startsWith(rangoDe(n)) ? tit : ''].filter(Boolean).join(' · '))}${ICON_RIGHT}</button>
      ${(l => l && l.usuario === uid && l.dias >= 4 ? `<span class="ley">${ICON_CORONA} Leyenda de ${esc(gymP?.n || g.gimnasio)} · ${l.dias} días en 90</span>` : '')(g?.gimnasio ? leyendaDe(gymP?.id || g.gimnasio) : null)}
      ${g?.bio ? `<p class="ig-bio">${esc(g.bio)}</p>` : ''}
      ${g?.gimnasio ? (gymP ? `<button class="ig-gym" data-accion="ver-gym" data-g="${gymP.id}">${ICON_PIN}<span>${esc(gymP.n)}</span></button>` : `<span class="ig-gym">${ICON_PIN}<span>${esc(g.gimnasio)}</span></span>`) : ''}
      ${mutuos.length ? `<button class="ig-mut" data-accion="ver-seg" data-u="${esc(uid)}" data-t="seguidores"><span class="ig-pila">${mutuos.slice(0, 3).map(x => avatar(nombreDe(x), x)).join('')}</span><span>Le siguen <b>${esc(nombreDe(mutuos[0]))}</b>${mutuos.length > 1 ? `${mutuos.length > 2 ? ', ' : ' y '}<b>${esc(nombreDe(mutuos[1]))}</b>` : ''}${mutuos.length > 2 ? ` y ${mutuos.length - 2} más` : ''}</span></button>` : ''}
      <div class="ig-n pf3-n">${cifra(nses, nses === 1 ? 'entreno' : 'entrenos', `data-accion="perf-tab" data-t="act"`)}${cifra(a.gente ? compacto(seg('seguido')) : '–', seg('seguido') === 1 ? 'seguidor' : 'seguidores', `data-accion="ver-seg" data-u="${esc(uid)}" data-t="seguidores"`)}${cifra(a.gente ? compacto(seg('seguidor')) : '–', 'siguiendo', `data-accion="ver-seg" data-u="${esc(uid)}" data-t="siguiendo"`)}</div>
      <div class="ig-acc">${propio ? (a.perfilOk ? `<button class="suave" data-accion="editar-perfil">Editar perfil</button>` : '') + `<button class="suave pf3-p" data-accion="compartir-perfil" data-u="${esc(uid)}">Compartir perfil</button>`
        : `${botonSeguir(uid)}${a.parejasOk ? (pareja ? `<span class="suave">${pareja.estado === 'activa' ? `Racha juntos: ${rachaPareja(pareja).n}` : 'Racha pendiente'}</span>` : `<button class="suave" data-accion="invitar-pareja" data-u="${esc(uid)}">Hacer racha</button>`) : ''}${puedoEscribir(uid) ? `<button class="suave ig-sq" data-accion="msj-abrir" data-u="${esc(uid)}" aria-label="Enviar un mensaje">${ICON_MSJ}</button>` : `<button class="suave ig-sq" data-accion="compartir-perfil" data-u="${esc(uid)}" aria-label="Compartir perfil">${ICON_ENVIAR}</button>`}`}</div>
    </section>
    ${progs.length ? `<button class="pf-pg" data-accion="${progs.length === 1 ? 'pg-ver' : 'pg-de'}" data-id="${esc(progs[0].id)}" data-u="${esc(uid)}"><span><b>${progs.length === 1 ? esc(progs[0].titulo) : `${progs.length} programas`}</b><small>${progs.length === 1 ? `Programa de ${progs[0].semanas} semanas` : 'Planes para seguir día a día'}</small></span>${ICON_RIGHT}</button>` : ''}
    <div class="ig-tabs" role="group">${[['fotos', ICON_REJ, 'Fotos'], ['cal', ICON_CAL, 'Calendario'], ['act', ICON_LISTA, 'Actividad'], ['marcas', ICON_COPA_T, 'Marcas'], ...(propio ? [['guardados', ICON_GUARDA, 'Guardados']] : [])].map(([k, ic, t]) => `<button data-accion="perf-tab" data-t="${k}" aria-pressed="${tab === k}">${ic}<span>${t}</span></button>`).join('')}</div>`;
  const cerrado = !propio && g?.privada && !a.seg.some(x => x.seguidor === cuenta.uid && x.seguido === uid && x.aceptado !== false);
  if (cerrado) return h.replace(/<div class="ig-tabs"[\s\S]*$/, '') + `<div class="priv">${ICON_CANDADO_G}<b>Esta cuenta es privada</b><span>Síguela para ver sus entrenos, fotos y su calendario.</span></div>`;
  if (tab === 'guardados' && propio) return h + vistaGuardados();
  if (tab === 'cal') return h + calendarioPerfil(uid, propio, racha);
  if (tab === 'fotos') {
    const den = ls.get('fr_denunciados', []), ps = ordenFijadas(posts || []).map(p => [p, (p.medios || []).filter(m => urlMedio(m.ruta) && !den.includes(m.id))]).filter(x => x[1].length);
    return h + (ps.length ? `<div class="rej ig-rej">${ps.map(([p, ms]) => { const m = ms[0]; return `<button data-accion="ver-pubs" data-u="${esc(uid)}" data-id="${esc(p.id)}" data-m="${esc(m.id)}" aria-label="Ver ${m.tipo === 'video' ? 'vídeo' : 'foto'} de ${esc(p.titulo)}">${m.tipo === 'video' ? `<video src="${urlMedio(m.ruta)}#t=0.1" muted playsinline preload="metadata"></video>` : `<img src="${urlMedio(m.ruta)}" alt="" loading="lazy">`}${p.fijada ? `<i class="ig-pin">${ICON_PIN_F}</i>` : ''}${ms.length > 1 ? `<i class="ig-mi">${ICON_VARIAS}</i>` : m.tipo === 'video' ? `<i class="ig-mi">${ICON_VIDEO}</i>` : ''}${(d => `<span class="ig-res"><b>${esc(p.titulo)}</b><small class="num">${[+d.vol ? `${fmt(Math.round(+d.vol))} kg` : '', +d.mins ? minutos(+d.mins) : +d.series ? `${fmt(+d.series)} series` : ''].filter(Boolean).join(' · ')}</small></span>`)(p.datos || {})}</button>`; }).join('')}</div>`
      : posts ? `<div class="empty ig-vacio">${ICON_CAM_V}<b>${propio ? 'Comparte tu primera foto' : 'Sin fotos todavía'}</b>${propio ? 'Añádela al publicar tu próximo entreno.' : 'Cuando suba alguna, la verás aquí.'}</div>` : '<div class="rej ig-rej">' + '<span class="esq"></span>'.repeat(6) + '</div>');
  }
  if (tab === 'marcas') {
    const ms = (a.marcas || []).filter(r => r.usuario === uid), l = lideres();
    return h + logrosPerfil(uid, propio, n) + `<div class="sec-h"><h2>Marcas</h2></div><div class="tres"><div><span class="label">Racha</span><b class="num">${propio ? rachaSemanas() : +g?.resumen?.racha || 0} sem</b></div><div><span class="label">Coronas</span><b class="num">${l.coronas.filter(r => r.usuario === uid).length}</b></div><div><span class="label">Duelos</span><b class="num">${b.v}–${b.l}</b></div></div>` + (ms.length ? gruposMarcas(propio ? 'mio' : 'otro', ms.map(r => ({nombre: r.nombre, grupo: (fichaDe(r.nombre) || catalogo().get(r.clave))?.g || catalogo().get(r.clave)?.grupo || null, peso: +r.rm || 0, top: `${kgRm(r)} kg`,
      html: `<button class="prow rec" data-accion="ver-ranking" data-clave="${esc(r.clave)}"><span class="nm">${esc(r.nombre)}<span class="sub num">${fmt(r.peso)} kg × ${fmt(r.reps)}</span></span><span class="kg num">${kgRm(r)}<small>kg</small></span></button>`}))) : '<div class="empty">Aún no hay marcas.</div>') + seccionVerifPerfil(uid, propio);
  }
  return h + (posts?.length ? ordenFijadas(posts).map(tarjetaPublicacion).join('') : posts ? `<div class="empty"><b>Nada publicado</b>${propio ? 'Cuando publiques un entreno lo verás aquí.' : 'Aún no ha compartido entrenos.'}</div>` : esqPost());
}
function capaFoto(c) {
  const p = postsDe(c.id)[0], m = p?.medios?.find(x => x.id === c.m);
  if (!m) return '';
  return `<div class="ver"><button class="st-x" data-accion="cerrar-capa" aria-label="Cerrar">${ICON_X}</button>${m.tipo === 'video' ? `<video class="vig" src="${urlMedio(m.ruta)}" muted loop playsinline autoplay preload="auto"></video>${vigUI()}` : `<img src="${urlMedio(m.ruta)}" alt="Foto de ${esc(p.titulo)}">`}<p><b>${esc(p.titulo)}</b><br>${fechaCorta(String(p.fecha))}</p></div>`;
}
function vistaAjustes() {
  const a = state.amigos, mios = a.bloqueos.filter(b => b.bloqueador === cuenta.uid);
  const f = (acc, t, sub = '', ex = '') => `<button class="fila-l" data-accion="${acc}" ${ex}><span><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</span>${ICON_RIGHT}</button>`;
  return `${barraVolver('volver-ajustes', 'Ajustes')}<div class="lista-l">${misGymsStaff().map(g => f('ver-panel', `Panel de ${esc(nombreGym(g))}`, 'Socios, avisos y reto del mes', `data-g="${esc(g)}"`)).join('')}${f('editar-perfil', 'Editar perfil')}${f('ver-emblemas', 'Emblemas y obsequios', '', `data-u="${cuenta.uid}"`)}${f('ir-yo', 'Historial y copia de seguridad', '', 'data-t="hist"')}${f('ver-resumen', 'Tu semana en una story')}${f('compartir-perfil', 'Compartir mi perfil', '', `data-u="${cuenta.uid}"`)}${f('ver-anio', `Tu ${anioResumen()}`, 'El resumen de tu año')}${f('compartir-app', 'Invitar amigos')}<a class="fila-l" href="privacidad.html" target="_blank" rel="noopener"><span><b>Privacidad y normas</b><small>Qué datos guarda gymclub y cómo borrarlos</small></span>${ICON_RIGHT}</a>${''}
    ${!ls.get('fr_push', 0) && pushDisponible() ? f('activar-push', 'Activar avisos', 'Fuerza, comentarios y duelos') : ''}${f('avisos-conf', 'Qué avisos te llegan', 'Fuerza, comentarios, seguidores, duelos…')}${(on => `<button class="fila-l" data-accion="cuenta-privada" role="switch" aria-checked="${on}"><span><b>Cuenta privada</b><small>${on ? 'Solo te ve quien aceptas' : 'Cualquiera puede ver tus entrenos publicados'}</small></span><i class="interr${on ? ' on' : ''}"></i></button>`)(!!state.amigos.gente?.find(g => g.id === cuenta.uid)?.privada)}${(t => `<div class="fila-l tema-f"><span><b>Apariencia</b><small>${t === 'auto' ? 'Como el móvil' : t === 'oscuro' ? 'Modo oscuro' : 'Modo claro'}</small></span><span class="seg tema-s" role="group">${[['claro', 'Claro'], ['oscuro', 'Oscuro'], ['auto', 'Auto']].map(([k, n]) => `<button data-accion="tema" data-t="${k}" aria-pressed="${t === k}">${n}</button>`).join('')}</span></div>`)(ls.get('fr_tema', 'claro'))}${(on => `<button class="fila-l" data-accion="pantalla" role="switch" aria-checked="${on}"><span><b>Pantalla encendida al entrenar</b><small>El móvil no se bloquea entre series</small></span><i class="interr${on ? ' on' : ''}"></i></button>`)(!!ls.get('fr_pantalla', 1))}<button class="fila-l" data-accion="recordatorios" role="switch" aria-checked="${ajustes().recordatorios !== 'no'}"><span><b>Recordatorios</b><small>Tu rutina del día a las 9 y tu semana los lunes</small></span><i class="interr${ajustes().recordatorios !== 'no' ? ' on' : ''}"></i></button>${`<a class="fila-l" href="terminos.html" target="_blank" rel="noopener"><span><b>Términos de uso</b></span>${ICON_RIGHT}</a>` + f('salud-abrir', 'Datos de salud', consSalud() ? 'Permiso dado · peso, medidas y fotos de progreso' : 'Sin permiso · no se guardan')}${cuenta.email ? f('cambiar-clave', 'Cambiar contraseña', esc(cuenta.email)) : ''}
    ${cuenta.uid === ADMIN ? f('met-abrir', 'Métricas', 'Activos, retención y qué se usa') + f('abrir-moderacion', 'Moderación', 'Fotos y personas denunciadas') + f('pg-ent-abrir', 'Entrenadores', 'Quién puede publicar programas') + f('admin-abrir', 'Recuperar cuentas') + f('errores-abrir', 'Errores') + f('staff-abrir', 'Staff') : ''}</div>
    ${mios.length ? `<div class="sec-h"><h2>Bloqueados</h2></div><div class="rows">${mios.map(b => `<div class="persona"><span>Usuario bloqueado</span><button class="mini" data-accion="desbloquear" data-u="${esc(b.bloqueado)}">Desbloquear</button></div>`).join('')}</div>` : ''}
    <div class="salir" style="margin-top:22px">${cuenta.email ? `<button class="ghost" style="width:100%" data-accion="cerrar-cuenta">Cerrar sesión</button>` : ''}<button class="chip danger${a.salir ? ' sure' : ''}" data-accion="borrar-cuenta">${a.salir ? '¿Seguro? Se borra para siempre' : 'Borrar mi cuenta'}</button></div><div class="cuenta-txt">gymclub ${VERSION}</div>`;
}
/* seguidores y seguidos de un perfil, en una hoja como en Instagram */
/* ---------- cuenta privada ---------- */
const ICON_CANDADO_G = '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>';
async function cambiarPrivada() {
  const a = state.amigos, yo = a.gente?.find(g => g.id === cuenta.uid), on = !yo?.privada;
  if (yo) yo.privada = on; render();
  try { await pedir(`perfiles?id=eq.${cuenta.uid}`, {method: 'PATCH', prefer: 'return=minimal', body: {privada: on}}); toast(on ? 'Cuenta privada' : 'Cuenta pública', on ? 'Tendrás que aceptar a quien quiera seguirte' : 'Las solicitudes pendientes quedan aceptadas'); if (!on) a.seg.forEach(x => { if (x.seguido === cuenta.uid) x.aceptado = true; }); }
  catch { if (yo) yo.privada = !on; render(); toast('Aún no está activado', 'Falta un paso en Supabase'); }
}
function capaSolicitudes() {
  const l = state.amigos.solic || [];
  return `<div class="hoja seg-h"><div class="cd-h"><div><span class="label">Cuenta privada</span><b>Solicitudes</b></div><button class="ib" data-accion="cerrar-capa" aria-label="Cerrar">${ICON_X}</button></div>
    <div class="seg-l">${l.map(x => `<div class="persona"><button class="quien" data-accion="perfil" data-u="${esc(x.seguidor)}">${avatar(x.perfiles?.nombre || 'A', x.seguidor)}<span class="mid"><b>${esc(x.perfiles?.nombre || 'Alguien')}</b><small>${esc(hace(x.creado))}</small></span></button>
      <span class="sol-b"><button class="seguir" data-accion="solic" data-u="${esc(x.seguidor)}" data-r="1">Aceptar</button><button class="seguir ya" data-accion="solic" data-u="${esc(x.seguidor)}" data-r="0">Rechazar</button></span></div>`).join('') || '<p class="note" style="text-align:center;margin:24px 0">No tienes solicitudes pendientes.</p>'}</div></div>`;
}
async function responderSolicitud(u, si) {
  const a = state.amigos;
  a.solic = (a.solic || []).filter(x => x.seguidor !== u); pintarCapa(); render();
  try {
    if (si) { await pedir(`seguimientos?seguidor=eq.${u}&seguido=eq.${cuenta.uid}`, {method: 'PATCH', prefer: 'return=minimal', body: {aceptado: true}}); const f = a.seg.find(x => x.seguidor === u && x.seguido === cuenta.uid); if (f) f.aceptado = true; else a.seg.push({seguidor: u, seguido: cuenta.uid, aceptado: true}); }
    else { await pedir(`seguimientos?seguidor=eq.${u}&seguido=eq.${cuenta.uid}`, {method: 'DELETE'}); a.seg = a.seg.filter(x => !(x.seguidor === u && x.seguido === cuenta.uid)); }
    toast(si ? 'Aceptada' : 'Rechazada', nombreDe(u));
  } catch { toast('Sin conexión', 'Inténtalo otra vez'); cargarAvisos().then(render).catch(() => {}); }
}
function capaSeguidores(c) {
  const a = state.amigos, ok = a.seg.filter(x => x.aceptado !== false), l = c.t === 'seguidores' ? ok.filter(x => x.seguido === c.u).map(x => x.seguidor) : ok.filter(x => x.seguidor === c.u).map(x => x.seguido);
  const q = norm(c.q || ''), gente = [...new Set(l)].filter(u => !q || norm(nombreDe(u)).includes(q));
  const n = k => ok.filter(x => (k === 'seguidores' ? x.seguido : x.seguidor) === c.u).length;
  return `<div class="hoja seg-h"><div class="tabs seg-t" role="group">${['seguidores', 'siguiendo'].map(k => `<button data-accion="ver-seg" data-u="${esc(c.u)}" data-t="${k}" aria-pressed="${c.t === k}"><b class="num">${compacto(n(k))}</b> ${k === 'seguidores' && n(k) === 1 ? 'seguidor' : k}</button>`).join('')}</div>
    <form class="search" data-form="nada">${ICON_SEARCH}<input id="in-seg" placeholder="Buscar" autocomplete="off" value="${esc(c.q || '')}" aria-label="Buscar"></form>
    <div class="seg-l" id="seg-l">${gente.map(u => `<div class="persona"><button class="quien" data-accion="perfil" data-u="${esc(u)}">${avatar(nombreDe(u), u)}<span class="mid"><b>${esc(nombreDe(u))}</b><small>${esc((x => x?.arroba ? '@' + x.arroba : '')(a.gente?.find(g => g.id === u)))}</small></span></button>${botonSeguir(u)}</div>`).join('') || `<p class="note" style="text-align:center;margin:24px 0">${q ? 'Nadie con ese nombre.' : c.t === 'seguidores' ? 'Aún no le sigue nadie.' : 'Aún no sigue a nadie.'}</p>`}</div></div>`;
}

/* doble toque en la foto o la portada: da fuerza, con un corazón que late encima (como en Instagram) */
(() => {
  let ult = {t: 0, id: null};
  document.addEventListener('click', e => {
    const m = e.target.closest('.post-m'); if (!m || e.target.closest('video, button, [data-accion]')) return;
    const art = m.closest('.post'), id = art?.dataset.id; if (!id) return;
    const ahora = Date.now();
    if (ult.id === id && ahora - ult.t < 320) {
      ult = {t: 0, id: null};
      const p = postsDe(id)[0]; if (!p || p.usuario === cuenta?.uid || !cuenta?.nombre) return;
      if (!(p.fuerzas || []).some(x => x.usuario === cuenta.uid)) { darFuerza(id); ev('fuerza_doble'); }
      const r = m.getBoundingClientRect(), c = document.createElement('i');
      c.className = 'latido'; c.innerHTML = ICON_LIKE; c.style.left = `${e.clientX - r.left}px`; c.style.top = `${e.clientY - r.top}px`;
      const caja = $(`.post[data-id="${CSS.escape(id)}"] .post-m`) || m; caja.append(c); setTimeout(() => c.remove(), 900);
      navigator.vibrate?.(12);
    } else ult = {t: ahora, id};
  });
})();

/* Inicio: cada minuto mira si hay entrenos nuevos y, si los hay, sale una píldora arriba para verlos (sin recargar de golpe) */
(() => {
  let pill = null;
  const quitar = () => pill?.classList.remove('on');
  async function mirar() {
    const a = state.amigos;
    if (document.hidden || state.vista !== 'amigos' || state.capa || a.cargando || !a.feed?.length || !cuenta?.nombre || a.post || a.perfil) { if (state.vista !== 'amigos') quitar(); return; }
    const desde = a.feed[0].creado; if (!desde) return;
    try {
      const q = consultaFeed().replace(colsPost(), 'select=id,usuario,creado,perfiles(nombre)').replace(/limit=\d+/, 'limit=20') + `&creado=gt.${encodeURIComponent(desde)}`;
      const r = (await pedir(q)).filter(x => x.usuario !== cuenta.uid && !oculto(x.usuario) && !a.feed.some(p => p.id === x.id));
      if (!r.length || state.vista !== 'amigos') return quitar();
      if (!pill) { pill = document.createElement('button'); pill.className = 'nuevos-p'; pill.dataset.accion = 'ver-nuevos'; document.body.append(pill); }
      const quien = [...new Set(r.map(x => x.usuario))];
      pill.innerHTML = `<span class="av-pila${quien.length > 1 ? ' dos' : ''}">${quien.slice(0, 2).map(u => avatar(nombreDe(u), u)).join('')}</span><span>${r.length === 1 ? '1 entreno nuevo' : `${r.length} entrenos nuevos`}</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>`;
      pill.classList.add('on');
    } catch {}
  }
  setInterval(mirar, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(mirar, 1500); });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-accion="ver-nuevos"]')) { quitar(); scrollTo({top: 0, behavior: 'smooth'}); cargarAmigos(); }
    else if (e.target.closest('[data-vista]')) quitar();
  });
  window.mirarNuevos = mirar;
})();

/* ---------- buscador único: personas, ejercicios, gimnasios y programas desde la misma lupa ---------- */
function abrirBuscar() { state.capa = {tipo: 'buscar', q: ''}; pintarCapa(); setTimeout(() => $('#in-todo')?.focus(), 250); }
function resBuscar(texto) {
  const q = norm(texto || ''), a = state.amigos, sec = (t, l) => l.length ? `<div class="sec-h"><h2>${t}</h2></div><div class="rows">${l.join('')}</div>` : '';
  const flecha = ICON_RIGHT;
  if (!q) {
    const sug = (a.gente || []).filter(g => g.id !== cuenta?.uid && !oculto(g.id) && !sigoA().includes(g.id)).slice(0, 6);
    return sec('Gente que quizá conozcas', sug.map(g => `<button class="bus-f" data-accion="perfil" data-u="${esc(g.id)}">${avatar(g.nombre, g.id)}<span><b>${esc(g.nombre)}</b><small>${g.arroba ? '@' + esc(g.arroba) : ''}${g.gimnasio ? ` · ${esc(nombreGym(g.gimnasio))}` : ''}</small></span>${flecha}</button>`))
      + `<div class="sec-h"><h2>Explora</h2></div><div class="bus-ch">${[['ver-biblio', 'Biblioteca de ejercicios'], ['pg-lista', 'Programas'], ['pestana-amigos', 'Gimnasios', 'gimnasios'], ['pestana-amigos', 'Retos', 'retos']].map(([acc, n, t]) => `<button data-accion="${acc}"${t ? ` data-t="${t}"` : ''}>${n}</button>`).join('')}</div>`;
  }
  const tiene = s => norm(s).includes(q);
  const gente = (a.gente || []).filter(g => !oculto(g.id) && (tiene(g.nombre) || tiene(g.arroba || ''))).slice(0, 8)
    .map(g => `<button class="bus-f" data-accion="perfil" data-u="${esc(g.id)}">${avatar(g.nombre, g.id)}<span><b>${esc(g.nombre)}</b><small>${g.arroba ? '@' + esc(g.arroba) : ''}${g.gimnasio ? ` · ${esc(nombreGym(g.gimnasio))}` : ''}</small></span>${flecha}</button>`);
  const ejs = (typeof BIBLIO !== 'undefined' ? BIBLIO : []).filter(x => tiene(`${x.n} ${x.alias.join(' ')} ${GRUPO[x.g]?.n}`)).slice(0, 6)
    .map(x => `<button class="bus-f" data-accion="ver-ficha" data-n="${esc(x.n)}"><span class="bus-i">${figura({[x.g]: 1}, ladoDe(x.g), 'mini-f')}</span><span><b>${esc(x.n)}</b><small>${GRUPO[x.g]?.n} · ${esc(x.mat)}</small></span>${flecha}</button>`);
  const gyms = GYMS.filter(g => tiene(`${g.n} ${g.d} ${g.c}`)).slice(0, 5)
    .map(g => `<button class="bus-f" data-accion="ver-gym" data-g="${g.id}"><span class="bus-i">${logoGym(g)}</span><span><b>${esc(g.n)}</b><small>${esc(lugarGym(g))}</small></span>${flecha}</button>`);
  const pgs = (PG.lista || []).filter(p => p.publicado !== false && tiene(`${p.titulo} ${p.desc || ''}`)).slice(0, 5)
    .map(p => `<button class="bus-f" data-accion="pg-ver" data-id="${esc(p.id)}"><span class="bus-i bus-pg">${ICON_COPA}</span><span><b>${esc(p.titulo)}</b><small>${+p.semanas ? `${p.semanas} semanas` : 'Programa'}${p.nivel ? ` · ${esc(p.nivel)}` : ''}</small></span>${flecha}</button>`);
  const h = sec('Personas', gente) + sec('Ejercicios', ejs) + sec('Gimnasios', gyms) + sec('Programas', pgs);
  return h || `<div class="empty"><b>Sin resultados</b>Prueba con otro nombre, un ejercicio o tu gimnasio.</div>`;
}
function capaBuscar(c) {
  return `<div class="pub bus"><header class="bus-h"><form class="search" data-form="nada">${ICON_SEARCH}<input id="in-todo" value="${esc(c.q || '')}" placeholder="Buscar en gymclub" autocomplete="off" autocapitalize="off" enterkeyhint="search" aria-label="Buscar"></form><button class="bus-x" data-accion="cerrar-capa">Cancelar</button></header>
    <div id="todo-res">${resBuscar(c.q)}</div></div>`;
}
document.addEventListener('input', e => { if (e.target.id === 'in-todo' && state.capa?.tipo === 'buscar') { state.capa.q = e.target.value; $('#todo-res').innerHTML = resBuscar(e.target.value); } });
/* al tocar un resultado se cierra el buscador y se abre lo elegido */
document.addEventListener('click', e => {
  if (state.capa?.tipo !== 'buscar' || !e.target.closest('#todo-res [data-accion]')) return;
  state.capa = null; pintarCapa();
  if (state.vista !== 'explorar' && e.target.closest('[data-accion="pestana-amigos"]')) state.vista = 'explorar';
}, true);
