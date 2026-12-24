/* Macrogen GeneWord · ranking semanal (función de servidor en Vercel, sin dependencias).
   GET  /api/geneword?day=N        → top 10 de la semana de ese día y podio de la anterior (respuesta pública, en caché 20 s)
   GET  /api/geneword?day=N&pid=…  → sólo el puesto de ese jugador (sin caché)
   POST /api/geneword              → { pid, name, lang, day, guesses[], hint } anota los puntos del reto diario
                                     { action:'name', pid, name, day }  cambia el alias
                                     { action:'leave', pid, day }       borra al jugador del ranking
   Datos: Upstash Redis (REST). Se guarda un alias, un identificador aleatorio del navegador y los puntos de la semana;
   nada de correos. Todo caduca a los 120 días. Límite de peticiones: un contador por hora ligado a un resumen (hash)
   de la IP, que caduca a la hora; la IP no se guarda.
   Es un ranking de reconocimiento: las respuestas viajan en la página, así que NO sirve para premios (ver README). */
const crypto = require('crypto');
const DATA = {
  es: require('../assets/geneword/data/answers-es.json'),
  en: require('../assets/geneword/data/answers-en.json'),
  pt: require('../assets/geneword/data/answers-pt.json'),
  ko: require('../assets/geneword/data/answers-ko.json')
};
const EPOCH = '2026-12-21';   // igual que engine.js (una prueba lo comprueba)
const ROWS = 6, DAY = 864e5, TTL = 120 * 86400;
const LETTERS = { es: /^[A-ZÑ]{5}$/, en: /^[A-Z]{5}$/, pt: /^[A-Z]{5}$/, ko: /^[A-Z]{5}$/ };
const PID = /^[a-z0-9]{16,40}$/;

const epochMs = () => Date.UTC(+EPOCH.slice(0, 4), +EPOCH.slice(5, 7) - 1, +EPOCH.slice(8, 10));
const dayToDate = day => new Date(epochMs() + (day - 1) * DAY);
const serverDay = now => Math.floor((now - epochMs()) / DAY) + 1;
const iso = d => d.toISOString().slice(0, 10);
/* Semana de lunes a domingo, identificada por la fecha de su lunes */
function weekOf(day) { const d = dayToDate(day), dow = (d.getUTCDay() + 6) % 7, mon = new Date(d.getTime() - dow * DAY); return { id: iso(mon), from: iso(mon), to: iso(new Date(mon.getTime() + 6 * DAY)) }; }
function answerFor(lang, day) { const d = DATA[lang], n = d.daily.length, id = d.daily[(((day - 1) % n) + n) % n]; return d.entries.find(e => e.id === id).n; }
/* Etiqueta pública del jugador: permite a la página marcar «tú» sin publicar el identificador */
const tagOf = pid => crypto.createHash('sha256').update('gw|' + pid).digest('hex').slice(0, 12);

/* Puntos: 1 por terminar el reto diario; si se acierta, +6 al primer intento … +1 al sexto; la pista resta 1 (mínimo 1). */
function score(guesses, answer, hint) {
  const won = guesses[guesses.length - 1] === answer;
  if (!won && guesses.length < ROWS) return null;            // partida sin terminar
  if (guesses.slice(0, -1).includes(answer)) return null;   // hay intentos después de acertar
  let pts = 1 + (won ? ROWS + 1 - guesses.length : 0);
  if (hint) pts = Math.max(1, pts - 1);
  return { won, attempts: guesses.length, points: pts };
}
function cleanName(raw) {
  if (typeof raw !== 'string') return null;
  const s = raw.normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}<>&"'`\\]/gu, '').replace(/\s+/g, ' ').trim();
  const n = [...s].length;
  if (n < 2 || n > 20 || !/[\p{L}\p{N}]/u.test(s) || /\p{M}{3,}/u.test(s) || /https?:|www\.|@/i.test(s)) return null;
  return s;
}

function redisConf() { const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL, token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN; return url && token ? { url: url.replace(/\/$/, ''), token } : null; }
async function redis(conf, commands) {
  const r = await fetch(conf.url + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + conf.token, 'Content-Type': 'application/json' }, body: JSON.stringify(commands) });
  if (!r.ok) throw new Error('redis ' + r.status);
  const out = await r.json();
  for (const x of out) if (x && x.error) throw new Error('redis ' + x.error);
  return out.map(x => x.result);
}
const K = { board: w => 'gw:w:' + w.id, games: w => 'gw:g:' + w.id, names: w => 'gw:n:' + w.id, days: (w, pid) => 'gw:s:' + w.id + ':' + pid };
async function board(conf, week, limit) {
  const [flat] = await redis(conf, [['ZREVRANGE', K.board(week), 0, limit - 1, 'WITHSCORES']]);
  const rows = []; for (let i = 0; i < (flat || []).length; i += 2) rows.push({ pid: flat[i], points: Math.floor(Number(flat[i + 1])) });
  if (!rows.length) return [];
  const [names, games] = await redis(conf, [['HMGET', K.names(week), ...rows.map(r => r.pid)], ['HMGET', K.games(week), ...rows.map(r => r.pid)]]);
  return rows.map((r, i) => ({ rank: i + 1, tag: tagOf(r.pid), name: names[i] || '—', points: r.points, games: Number(games[i]) || 0 }));
}
async function boards(conf, day) { const week = weekOf(day), prev = weekOf(day - 7); const [top, podium] = await Promise.all([board(conf, week, 10), board(conf, prev, 3)]); return { week, top, previous: { week: prev, top: podium } }; }
async function mine(conf, week, pid) { const [pts, rank] = await redis(conf, [['ZSCORE', K.board(week), pid], ['ZREVRANK', K.board(week), pid]]); return pts == null ? null : { rank: Number(rank) + 1, points: Math.floor(Number(pts)) }; }
/* Freno ligero por conexión (una oficina entera comparte IP, por eso el margen es amplio) */
async function limited(conf, req, kind, max) {
  const ip = String((req.headers && req.headers['x-forwarded-for']) || '').split(',')[0].trim();
  if (!ip) return false;
  const k = 'gw:rl:' + kind + ':' + crypto.createHash('sha256').update('gw|' + ip).digest('hex').slice(0, 24);
  const [n, ttl] = await redis(conf, [['INCR', k], ['TTL', k]]);
  if (Number(ttl) < 0) await redis(conf, [['EXPIRE', k, 3600]]);
  return Number(n) > max;
}

/* Devuelve [código, cuerpo, cabecera Cache-Control opcional] */
async function handle(req, now, conf) {
  const today = serverDay(now);
  const okDay = d => Number.isInteger(d) && Math.abs(d - today) <= 1;   // el día cambia a medianoche local: se admite ±1 respecto a UTC
  if (req.method === 'GET') {
    const q = req.query || {}, d = Number(q.day), day = okDay(d) ? d : today, week = weekOf(day);
    if (!conf) return [503, { error: 'not_configured', week }];
    if (typeof q.pid === 'string') {
      if (!PID.test(q.pid)) return [400, { error: 'pid' }];
      if (await limited(conf, req, 'g', 600)) return [429, { error: 'rate' }];
      return [200, { week, me: await mine(conf, week, q.pid) }];
    }
    return [200, await boards(conf, day), 'public, max-age=0, s-maxage=20, stale-while-revalidate=60'];
  }
  if (req.method !== 'POST') return [405, { error: 'method' }];
  let b; try { b = req.body; } catch (e) { return [400, { error: 'body' }]; }   // en Vercel, req.body lanza un error si el JSON no es válido
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (!b || typeof b !== 'object') return [400, { error: 'body' }];
  const action = b.action == null ? 'score' : b.action, pid = b.pid, day = Number(b.day);
  if (action !== 'score' && action !== 'name' && action !== 'leave') return [400, { error: 'action' }];
  if (typeof pid !== 'string' || !PID.test(pid)) return [400, { error: 'pid' }];
  if (!okDay(day)) return [400, { error: 'day' }];
  const week = weekOf(day), prev = weekOf(day - 7);

  if (action === 'leave') {
    if (!conf) return [503, { error: 'not_configured', week }];
    if (await limited(conf, req, 'p', 60)) return [429, { error: 'rate' }];
    await redis(conf, [week, prev].flatMap(w => [['ZREM', K.board(w), pid], ['HDEL', K.games(w), pid], ['HDEL', K.names(w), pid], ['DEL', K.days(w, pid)]]));
    return [200, { left: true, ...(await boards(conf, day)) }];
  }
  const name = cleanName(b.name);
  if (!name) return [400, { error: 'name' }];
  if (action === 'name') {
    if (!conf) return [503, { error: 'not_configured', week }];
    if (await limited(conf, req, 'p', 60)) return [429, { error: 'rate' }];
    const has = await redis(conf, [['ZSCORE', K.board(week), pid], ['ZSCORE', K.board(prev), pid]]);
    const cmds = [week, prev].filter((w, i) => has[i] != null).map(w => ['HSET', K.names(w), pid, name]);
    if (cmds.length) await redis(conf, cmds);
    return [200, { renamed: cmds.length > 0, name, ...(await boards(conf, day)), me: await mine(conf, week, pid) }];
  }
  const lang = b.lang;
  if (!Object.prototype.hasOwnProperty.call(DATA, lang)) return [400, { error: 'lang' }];
  const g = b.guesses;
  if (!Array.isArray(g) || g.length < 1 || g.length > ROWS || !g.every(x => typeof x === 'string' && LETTERS[lang].test(x))) return [400, { error: 'guesses' }];
  const s = score(g, answerFor(lang, day), !!b.hint);
  if (!s) return [400, { error: 'unfinished' }];
  if (!conf) return [503, { error: 'not_configured', week }];
  if (await limited(conf, req, 'p', 60)) return [429, { error: 'rate' }];
  /* Un resultado por jugador y día (cuenta el primero, en cualquier idioma). Los puntos de cada día se guardan aparte y
     el total se recalcula en cada envío: si una petición se corta a medias, el siguiente envío lo repara. */
  const dk = K.days(week, pid);
  const [first, vals] = await redis(conf, [['HSETNX', dk, String(day), s.points], ['HVALS', dk], ['EXPIRE', dk, TTL]]);
  const total = (vals || []).reduce((a, v) => a + Number(v), 0), games = (vals || []).length;
  /* Empates: va delante quien llegó antes a esos puntos (fracción decreciente a lo largo de la semana) */
  const frac = Math.min(0.9, Math.max(0, 1 - (now - Date.parse(week.from + 'T00:00:00Z') + DAY) / (9 * DAY))) * 0.9;
  await redis(conf, [first ? ['ZADD', K.board(week), total + frac, pid] : ['ZADD', K.board(week), 'NX', total + frac, pid], ['HSET', K.games(week), pid, games], ['HSET', K.names(week), pid, name],
    ['EXPIRE', K.board(week), TTL], ['EXPIRE', K.games(week), TTL], ['EXPIRE', K.names(week), TTL]]);
  return [200, { counted: !!first, points: first ? s.points : 0, total, ...(await boards(conf, day)), me: await mine(conf, week, pid) }];
}

module.exports = async (req, res) => {
  res.setHeader('X-Robots-Tag', 'noindex');
  try { const [code, body, cache] = await handle(req, Date.now(), redisConf()); res.setHeader('Cache-Control', cache || 'no-store'); res.status(code).json(body); }
  catch (e) { console.error('geneword', e && e.message); res.setHeader('Cache-Control', 'no-store'); res.status(500).json({ error: 'server' }); }
};
module.exports._test = { score, cleanName, weekOf, answerFor, serverDay, tagOf, handle, EPOCH };
