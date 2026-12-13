/* lanza todas las pruebas: las de la app en un navegador simulado y las de la base de datos en un Postgres de prueba.
   Una prueba falla si se cuelga, si termina con error o si la app lanza algún error en la consola. */
const {execFile} = require('child_process'), path = require('path'), fs = require('fs');
const servidor = require('./servidor.js');
const correr = (cmd, args) => new Promise(ok => execFile(cmd, args, {timeout: 240000, cwd: __dirname}, (e, out, err) => ok({e, out: String(out), err: String(err)})));
(async () => {
  const s = await servidor();
  const ui = fs.readdirSync(path.join(__dirname, 'ui')).filter(f => /^t\d+\.js$/.test(f)).sort();
  const sql = fs.readdirSync(path.join(__dirname, 'sql')).filter(f => f.endsWith('.mjs')).sort();
  let mal = 0;
  for (const f of ui) {
    const r = await correr('node', [path.join('ui', f)]), ultima = r.out.trim().split('\n').filter(l => l.startsWith('[')).pop() || '';
    const bien = !r.e && /^\[\s*\]$/.test(ultima.replace(/lienzo ok /, ''));
    console.log(`${bien ? 'OK ' : 'MAL'}  app  ${f}`); if (!bien) { mal++; console.log(r.out.slice(-1500), r.err.slice(-1500)); }
  }
  for (const f of sql) {
    const r = await correr('node', [path.join('sql', f)]);
    console.log(`${r.e ? 'MAL' : 'OK '}  sql  ${f}`); if (r.e) { mal++; console.log(r.out.slice(-1500), r.err.slice(-1500)); }
  }
  s.close();
  console.log(mal ? `\n${mal} pruebas fallan` : '\nTodo en orden');
  process.exit(mal ? 1 : 0);
})();
