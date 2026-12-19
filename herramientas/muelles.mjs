// Curvas de muelle para estilo.css y fluidez.js, calculadas con Motion (npm i; node herramientas/muelles.mjs).
// spring(duración que se percibe, rebote): la app lleva solo el resultado, no la librería.
import {spring} from 'motion';
for (const [n, d, b] of [['hoja', .34, 0], ['muelle', .22, .18], ['rebote', .32, .4]]) {
  const [, ms, curva] = String(spring(d, b)).match(/^(\d+)ms (.*)$/);
  console.log(`--${n}:${curva}; --${n}-t:${ms}ms;`);
}
