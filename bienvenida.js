/* GymClub · primeros pasos y gente que te puede interesar. */
/* a quién seguir: los de tu gimnasio y tus clubs, a quien siguen los tuyos y quien entrena estos días */
function aQuienSeguir(n = 8) {
  const a = state.amigos, yo = cuenta?.uid, sigo = new Set(sigoA()), gym = idGym(miGym());
  const clubs = new Set((a.miembros || []).filter(m => m.usuario === yo).map(m => m.club));
  return (a.gente || []).filter(g => g.id !== yo && !sigo.has(g.id) && !oculto(g.id)).map(g => {
    let p = 0, por = '';
    if (gym && idGym(g.gimnasio) === gym) { p += 3; por = `Entrena en ${nombreGym(gym)}`; }
    if ((a.miembros || []).some(m => m.usuario === g.id && clubs.has(m.club))) { p += 2; por ||= 'De tu club'; }
    const comun = a.seg.filter(s => s.seguido === g.id && sigo.has(s.seguidor)).length;
    if (comun) { p += Math.min(3, comun); por ||= comun === 1 ? `Le sigue ${nombreDe(a.seg.find(s => s.seguido === g.id && sigo.has(s.seguidor)).seguidor)}` : `Le siguen ${comun} de los tuyos`; }
    if (numeros(g.id).activo) { p += 1; por ||= 'Entrena esta semana'; }
    if (g.avatar) p += .5;
    return {g, p, por: por || 'En GymClub'};
  }).sort((x, y) => y.p - x.p).slice(0, n);
}
function tiraSugeridos(titulo = 'Te pueden interesar') {
  const l = aQuienSeguir(10); if (!l.length) return '';
  return `<div class="sug"><div class="sec-h" style="margin-top:6px"><h2>${titulo}</h2></div><div class="sug-l">${l.map(({g, por}) => `<div class="sug-c"><button data-accion="perfil" data-u="${esc(g.id)}">${avatar(g.nombre, g.id)}<b>${esc(g.nombre)}</b><small>${esc(por)}</small></button>${botonSeguir(g.id)}</div>`).join('')}</div></div>`;
}
/* primeros pasos: gimnasio, gente y primer entreno */
const tocaBienvenida = () => cuenta?.nombre && !ls.get('fr_onb', 0) && state.amigos.gente && !sigoA().length && !state.sesiones.some(conSets);
function capaBienvenida(c) {
  const pasos = `<div class="onb-p">${[0, 1, 2].map(i => `<i class="${i <= c.paso ? 'on' : ''}"></i>`).join('')}</div>`;
  if (c.paso === 0) {
    const mio = idGym(miGym()), q = norm(c.busca || ''), l = GYMS.filter(g => !q || norm(`${g.n} ${g.d} ${g.c}`).includes(q));
    return `<div class="onb">${pasos}<h1>¿Dónde entrenas?</h1><p>Verás lo que mueve tu gente y entrarás en el ranking y el reto de tu gimnasio.</p>
      <form class="search" data-form="nada">${ICON_SEARCH}<input id="in-onb-gym" placeholder="Buscar gimnasio" autocomplete="off" value="${esc(c.busca || '')}" aria-label="Buscar gimnasio"></form>
      <div class="rows onb-l">${l.map(g => `<button class="gym-op" data-accion="onb-gym" data-g="${g.id}" aria-pressed="${mio === g.id}">${logoGym(g)}<span><b>${esc(g.n)}</b><small>${esc(lugarGym(g))}</small></span></button>`).join('')}</div>
      <button class="bien-l" data-accion="onb-sig">Ahora no</button></div>`;
  }
  if (c.paso === 1) {
    /* la lista se fija al entrar en el paso: al seguir a alguien no desaparece, cambia a «Siguiendo» */
    c.lista ||= aQuienSeguir(12).map(x => x.g.id);
    const todos = aQuienSeguir(500).concat((state.amigos.gente || []).map(g => ({g, por: 'En GymClub'}))), l = c.lista.map(id => todos.find(x => x.g.id === id)).filter(Boolean);
    return `<div class="onb">${pasos}<h1>Sigue a tu gente</h1><p>Sus entrenos te saldrán en el inicio. Puedes dejar de seguir cuando quieras.</p>
      ${l.length ? `<div class="rows onb-l">${l.map(({g, por}) => `<div class="persona"><span class="quien">${avatar(g.nombre, g.id)}<span class="mid"><b>${esc(g.nombre)}</b><small>${esc(por)}</small></span></span>${botonSeguir(g.id)}</div>`).join('')}</div>
      <button class="ghost" style="width:100%;margin-top:12px" data-accion="onb-todos">Seguir a todos</button>` : '<div class="empty">Aún no hay nadie más. Invita a tus amigos desde Ajustes.</div>'}
      <button class="apuntar" style="width:100%;margin-top:10px" data-accion="onb-sig">Seguir</button></div>`;
  }
  return `<div class="onb onb-fin">${pasos}<h1>Tu primer entreno</h1><p>Elige qué vas a entrenar, apunta cada serie y al acabar súbelo a tu story. Así de fácil.</p>
    <button class="apuntar" style="width:100%" data-accion="onb-entrenar">Empezar ahora</button><button class="bien-l" data-accion="onb-fin">Más tarde</button></div>`;
}
