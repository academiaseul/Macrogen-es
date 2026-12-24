/* Macrogen GeneWord · motor del juego (sin DOM, sin dependencias).
   Lo usan app.js en el navegador y las pruebas de _private/geneword/tests con Node. */

export const ROWS = 6;
export const EPOCH = '2026-12-21';           // reto diario n.º 1 (inicio de la beta; se puede reiniciar antes del lanzamiento público)
export const LANGS = ['es', 'en', 'pt', 'ko'];
// Coreano: se adivina el término científico en inglés; la interfaz y las fichas están en coreano.
export const WORDS = { es: 'es', en: 'en', pt: 'pt', ko: 'en' };   // lista de intentos que usa cada idioma
export const LETTERS = { es: 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ', en: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', pt: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ko: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' };
export const KEYBOARD = {
  es: ['QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM'],
  en: ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'],
  pt: ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'],
  ko: ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']
};

/* Normalización: mayúsculas y sin diacríticos. En español la Ñ es una letra propia;
   en portugués Ç cuenta como C. La palabra se muestra con su grafía correcta al terminar. */
export function normalize(word, lang) {
  let out = '';
  for (const ch of String(word).trim().toUpperCase()) {
    if (lang === 'es' && ch === 'Ñ') { out += 'Ñ'; continue; }
    out += ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  return out;
}
export function isLetter(ch, lang) { return ch.length === 1 && LETTERS[lang].includes(ch); }

/* Evaluación en dos pasadas: primero las posiciones exactas, después las letras
   presentes, descontando cada letra de la respuesta una sola vez. */
export function evaluate(guess, answer) {
  const g = [...guess], a = [...answer], res = Array(g.length).fill('absent'), left = {};
  for (let i = 0; i < a.length; i++) { if (g[i] === a[i]) res[i] = 'correct'; else left[a[i]] = (left[a[i]] || 0) + 1; }
  for (let i = 0; i < g.length; i++) { if (res[i] !== 'correct' && left[g[i]] > 0) { res[i] = 'present'; left[g[i]]--; } }
  return res;
}

const RANK = { absent: 1, present: 2, correct: 3 };
export function keyStates(guesses, answer) {
  const k = {};
  for (const g of guesses) evaluate(g, answer).forEach((s, i) => { const c = [...g][i]; if (!k[c] || RANK[s] > RANK[k[c]]) k[c] = s; });
  return k;
}

/* Reto diario: cambia a medianoche de la hora local del jugador. El número de reto es
   el número de días naturales desde EPOCH, así que la misma fecha da el mismo reto. */
export function localISO(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
export function dayNumber(dateOrIso, epoch = EPOCH) {
  const iso = typeof dateOrIso === 'string' ? dateOrIso : localISO(dateOrIso);
  const u = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((u(iso) - u(epoch)) / 86400000) + 1;
}
export function msToNextDay(now) { const n = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1); return n - now; }
export function dailyId(order, day) { const n = order.length; return order[(((day - 1) % n) + n) % n]; }

/* Práctica: una palabra al azar que no esté entre las recientes y que cumpla los filtros. */
export function pickPractice(entries, { recent = [], category = '', difficulty = 0, exclude = [], rnd = Math.random } = {}) {
  let pool = entries.filter(e => (!category || e.category === category) && (!difficulty || e.difficulty === difficulty) && !exclude.includes(e.id));
  if (!pool.length) pool = entries.filter(e => !exclude.includes(e.id));
  if (!pool.length) pool = entries;
  const fresh = pool.filter(e => !recent.includes(e.id));
  const from = fresh.length ? fresh : pool;
  return from[Math.floor(rnd() * from.length)];
}
export function pushRecent(recent, id, total) { const max = Math.max(1, Math.floor(total * 0.6)); const r = recent.filter(x => x !== id); r.push(id); return r.slice(-max); }

/* Partida */
export function newGame({ mode, lang, id, norm, day = null }) { return { mode, lang, id, len: [...norm].length, day, guesses: [], current: '', status: 'playing', hint: false }; }
export function typeLetter(game, ch) { if (game.status !== 'playing' || [...game.current].length >= game.len || !isLetter(ch, game.lang)) return game; return { ...game, current: game.current + ch }; }
export function backspace(game) { if (game.status !== 'playing' || !game.current) return game; return { ...game, current: [...game.current].slice(0, -1).join('') }; }
/* Devuelve { game, error }. Un intento no válido no consume fila. */
export function submit(game, answer, isValid) {
  if (game.status !== 'playing') return { game, error: 'over' };
  if ([...game.current].length < game.len) return { game, error: 'short' };
  if (!isValid(game.current)) return { game, error: 'unknown' };
  const guesses = [...game.guesses, game.current];
  const status = game.current === answer ? 'won' : guesses.length >= ROWS ? 'lost' : 'playing';
  return { game: { ...game, guesses, current: '', status }, error: null };
}

/* Estadísticas personales (anónimas, en este navegador). La racha sólo cuenta el reto diario. */
export function emptyStats() { return { played: 0, won: 0, dist: [0, 0, 0, 0, 0, 0], streak: 0, best: 0, lastWinDay: null, lastDay: null, hints: 0, cats: {} }; }
export function recordResult(stats, game, category) {
  const s = { ...emptyStats(), ...stats, dist: Array.isArray(stats.dist) && stats.dist.length === ROWS ? [...stats.dist] : emptyStats().dist, cats: { ...(stats.cats || {}) } };
  const won = game.status === 'won';
  s.played++; if (game.hint) s.hints++;
  if (category) s.cats[category] = (s.cats[category] || 0) + 1;
  if (won) { s.won++; s.dist[game.guesses.length - 1]++; }
  if (game.mode === 'daily') {
    // el reto de hoy puede jugarse en varios idiomas: la racha cuenta el día una sola vez
    if (won) { if (s.lastWinDay !== game.day) s.streak = s.lastWinDay === game.day - 1 ? s.streak + 1 : 1; s.lastWinDay = game.day; s.best = Math.max(s.best, s.streak); }
    else if (s.lastWinDay !== game.day) s.streak = 0;
    s.lastDay = game.day;
  }
  return s;
}
/* Racha que se muestra hoy: se pierde si ayer no se ganó. */
export function liveStreak(stats, today) { return stats.lastWinDay != null && today - stats.lastWinDay <= 1 ? stats.streak : 0; }
export function winRate(stats) { return stats.played ? Math.round(stats.won / stats.played * 100) : 0; }
export function avgAttempts(stats) { const n = stats.dist.reduce((a, b) => a + b, 0); return n ? stats.dist.reduce((a, b, i) => a + b * (i + 1), 0) / n : 0; }

/* Resultado para compartir: nunca incluye letras ni la respuesta. */
const SQ = { correct: '🟩', present: '🟨', absent: '⬜' }, SQ_HC = { correct: '🟧', present: '🟦', absent: '⬜' };
export function shareText(game, answer, { title, categoryLabel, tagline, url, highContrast = false }) {
  const sq = highContrast ? SQ_HC : SQ;
  const score = (game.status === 'won' ? game.guesses.length : 'X') + '/' + ROWS;
  const head = '🧬 ' + title + (game.mode === 'daily' ? ' #' + game.day : '');
  const grid = game.guesses.map(g => evaluate(g, answer).map(s => sq[s]).join('')).join('\n');
  return [head, score + (categoryLabel ? ' · ' + categoryLabel : ''), '', grid, '', tagline, url].join('\n');
}
