// Servidor local para probar GeneWord con el ranking: sirve el repositorio (URL limpias)
// y monta /api/geneword con un Redis simulado en memoria (se vacía al reiniciar).
// Uso: node _private/geneword/dev-server.mjs [puerto]   → http://localhost:8129/recursos/geneword
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { fakeRedis } from './fake-redis.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const api = createRequire(import.meta.url)('../../api/geneword.js')._test;
const port = Number(process.argv[2]) || 8129;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.mjs': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };

const fake = fakeRedis(), conf = fake.conf, realFetch = globalThis.fetch;
globalThis.fetch = (url, o) => String(url).startsWith(conf.url) ? fake.fetch(url, o) : realFetch(url, o);

http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/api/geneword') {
    let raw = ''; for await (const c of req) raw += c;
    let body = null; try { body = raw ? JSON.parse(raw) : null; } catch (e) {}
    const [code, out] = await api.handle({ method: req.method, headers: {}, query: Object.fromEntries(u.searchParams), body }, Date.now(), conf).catch(e => [500, { error: String(e.message) }]);
    res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify(out));
  }
  let p = path.normalize(path.join(root, decodeURIComponent(u.pathname)));
  if (!p.startsWith(root)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = fs.existsSync(p + '.html') && u.pathname !== '/' ? p + '.html' : path.join(p, 'index.html');
  else if (!fs.existsSync(p) && fs.existsSync(p + '.html')) p += '.html';
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(p).pipe(res);
}).listen(port, () => console.log('GeneWord dev en http://localhost:' + port + '/recursos/geneword'));
