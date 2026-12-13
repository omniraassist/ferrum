/* servidor estático mínimo para las pruebas: sirve la app en http://localhost:8792 */
const http = require('http'), fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..'), tipos = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json'};
module.exports = () => new Promise(ok => {
  const s = http.createServer((q, r) => {
    let f = path.join(raiz, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (!f.startsWith(raiz)) { r.writeHead(403); return r.end(); }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': tipos[path.extname(f)] || 'application/octet-stream'}); r.end(d); });
  }).listen(+(process.env.PUERTO || 8792), () => ok(s));
});
