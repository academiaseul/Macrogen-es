/* Macrogen GeneWord · interfaz. La lógica del juego está en engine.js (sin DOM, con pruebas).
   Todo se guarda en este navegador (localStorage, prefijo gw1_); no hay registro ni servidor. */
import * as E from './engine.js';
import { T, CATS, catLabel, serviceFor, resourceFor } from './strings.js';

const V = '20261224a', PAGE_URL = 'https://macrogen-es.com/recursos/geneword';
const $ = id => document.getElementById(id);
const root = $('gw');
const el = (tag, props = {}, kids = []) => { const n = document.createElement(tag); for (const k in props) { if (k === 'text') n.textContent = props[k]; else if (k === 'class') n.className = props[k]; else n.setAttribute(k, props[k]); } [].concat(kids).forEach(c => c && n.append(c)); return n; };
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k, d) { try { const v = JSON.parse(localStorage.getItem('gw1_' + k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('gw1_' + k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem('gw1_' + k); } catch (e) {} } };

/* Analítica: eventos anónimos, sólo con consentimiento. Nunca se envían intentos ni la palabra. */
function track(name, params = {}) {
  try { if (localStorage.getItem('mc_consent') !== 'granted' || typeof window.gtag !== 'function') return; window.gtag('event', name, { game_mode: S.mode, game_lang: S.lang, ...params }); } catch (e) {}
}

const toLang = l => E.LANGS.includes(l) ? l : null;
function initialLang() { try { const u = toLang(new URLSearchParams(location.search).get('lang')); if (u) return u; const s = toLang(localStorage.getItem('mc_lang')); if (s) return s; } catch (e) {} return 'es'; }

const prefs = store.get('prefs', {}) || {};
/* El idioma del juego lo elige el jugador (se pregunta la primera vez); hasta entonces sigue al del sitio. */
const S = { picked: !!toLang(prefs.lang), lang: toLang(prefs.lang) || initialLang(), mode: prefs.mode === 'practice' ? 'practice' : 'daily', hc: !!prefs.hc, cat: prefs.cat || '', diff: prefs.diff || 0, data: {}, game: null, entry: null, busy: false, loadToken: 0, timer: 0, toastTimer: 0 };
const t = k => T[S.lang][k];
const fmt = (k, o) => t(k).replace(/\{(\w+)\}/g, (_, x) => o[x]);
const savePrefs = () => store.set('prefs', { mode: S.mode, hc: S.hc, cat: S.cat, diff: S.diff, ...(S.picked ? { lang: S.lang } : {}) });
const today = () => E.dayNumber(new Date());

/* ---------- datos ---------- */
function loadData(lang) {
  if (S.data[lang]) return S.data[lang];
  const get = (f, as) => fetch(new URL('./data/' + f + '?v=' + V, import.meta.url)).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r[as](); });
  const d = { ready: null, entries: null, byId: null, daily: null, words: null };
  d.ready = get('answers-' + lang + '.json', 'json').then(j => {
    d.entries = j.entries.map(e => ({ ...e, category: e.c, difficulty: e.d })); d.daily = j.daily; d.byId = new Map(d.entries.map(e => [e.id, e]));
  });
  d.words = fetchWords(lang);
  return S.data[lang] = d;
}

/* ---------- partida ---------- */
const saveKey = () => S.mode + '_' + S.lang;
const saveGame = () => store.set(saveKey(), { id: S.game.id, day: S.game.day, guesses: S.game.guesses, status: S.game.status, hint: S.game.hint, counted: !!S.game.counted });
function restore(entry, saved, day) {
  const g = E.newGame({ mode: S.mode, lang: S.lang, id: entry.id, norm: entry.n, day });
  if (!saved || saved.id !== entry.id || !Array.isArray(saved.guesses)) return g;
  const guesses = saved.guesses.filter(x => typeof x === 'string' && [...x].length === g.len).slice(0, E.ROWS);
  const status = guesses.includes(entry.n) ? 'won' : guesses.length >= E.ROWS ? 'lost' : 'playing';
  return { ...g, guesses, status, hint: !!saved.hint, counted: !!saved.counted && status !== 'playing' };
}
async function start({ fresh = false, first = false } = {}) {
  const token = ++S.loadToken, d = loadData(S.lang);
  S.busy = true; clearInterval(S.timer); toast(''); $('gw-end').hidden = true;
  if (!d.entries) $('gw-meta').textContent = t('loading');
  try { await d.ready; } catch (e) { if (token === S.loadToken) { $('gw-meta').textContent = t('loadErr'); S.data[S.lang] = null; } return; }
  if (token !== S.loadToken) return;
  const saved = fresh ? null : store.get(saveKey(), null);
  let entry, day = null;
  if (S.mode === 'daily') { day = today(); entry = d.byId.get(E.dailyId(d.daily, day)); S.game = restore(entry, saved && saved.day === day ? saved : null, day); }
  else {
    const dailyNow = E.dailyId(d.daily, today()), keep = saved && saved.id !== dailyNow && (saved.status === 'playing' || first) && d.byId.get(saved.id);
    entry = keep;
    if (!entry) { const r0 = store.get('recent_' + S.lang, []), recent = Array.isArray(r0) ? r0.filter(x => typeof x === 'string') : []; entry = E.pickPractice(d.entries, { recent, category: S.cat, difficulty: S.diff, exclude: [dailyNow] }); store.set('recent_' + S.lang, E.pushRecent(recent, entry.id, d.entries.length)); }
    S.game = restore(entry, keep ? saved : null, null);
  }
  S.entry = entry; S.busy = false; saveGame(); $('gw-end').hidden = true;
  buildFilters(); renderAll();
  if (S.game.status !== 'playing') { record(); showEnd(false); }
}

/* Anota el resultado una sola vez, en cuanto termina la partida (antes de la animación, por si se cierra la página) */
function readStats() { const s = store.get('stats', null), ok = s && typeof s === 'object' && !Array.isArray(s); const o = { ...E.emptyStats(), ...(ok ? s : {}) }; if (!Array.isArray(o.dist) || o.dist.length !== E.ROWS) o.dist = E.emptyStats().dist; if (!o.cats || typeof o.cats !== 'object') o.cats = {}; return o; }
function record() {
  const g = S.game; if (g.counted || g.status === 'playing') return;
  store.set('stats', E.recordResult(readStats(), g, S.entry.c)); g.counted = true; saveGame();
  const p = { category: S.entry.c, difficulty: S.entry.d, attempts: g.guesses.length, hint_used: g.hint, result: g.status };
  track('geneword_game_completed', p); if (g.status === 'won') track('geneword_game_won', p);
}

async function onEnter() {
  if (S.busy || !S.game || S.game.status !== 'playing') return;
  if (S.mode === 'daily' && !S.game.guesses.length && S.game.day !== today()) return start();   // la pestaña quedó abierta de un día para otro
  if ([...S.game.current].length < S.game.len) return reject('eShort');
  const token = S.loadToken, lang = S.lang; let words; S.busy = true;
  try { words = await loadData(lang).words; } catch (e) { if (S.data[lang]) S.data[lang].words = fetchWords(lang); if (token === S.loadToken) { S.busy = false; toast(t('loadErr'), true); } return; }
  if (token !== S.loadToken) return;   // se cambió de modo o de idioma mientras cargaba
  const r = E.submit(S.game, S.entry.n, w => words.has(w));
  if (r.error) { S.busy = false; return reject(r.error === 'unknown' ? 'eUnknown' : 'eShort'); }
  S.game = { ...r.game, counted: false }; saveGame(); toast('');
  if (S.game.guesses.length === 1) track('geneword_game_started', { category: S.entry.c, difficulty: S.entry.d });
  record();
  const i = S.game.guesses.length - 1, res = E.evaluate(S.game.guesses[i], S.entry.n);
  renderBoard(i);
  say(fmt('rowSaid', { n: i + 1, r: [...S.game.guesses[i]].map((ch, k) => ch + ' ' + t(res[k])).join(', ') }));
  const done = () => { if (token !== S.loadToken) return; S.busy = false; renderKeys(); renderHint(); if (S.game.status !== 'playing') showEnd(true); };
  if (reduced()) done(); else setTimeout(done, 180 * (S.game.len - 1) + 480);
}
function fetchWords(lang) { const p = fetch(new URL('./data/guesses-' + E.WORDS[lang] + '.txt?v=' + V, import.meta.url)).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(x => new Set(x.split(/\r?\n/).filter(Boolean))); p.catch(() => {}); return p; }
function reject(key) {
  toast(t(key), true);
  const row = $('gw-board').children[S.game.guesses.length];
  if (row && !reduced()) { row.classList.remove('gw-shake'); void row.offsetWidth; row.classList.add('gw-shake'); }
}
function onLetter(ch) {
  if (S.busy || !S.game || S.game.status !== 'playing') return;
  const g = E.typeLetter(S.game, ch); if (g === S.game) return;
  S.game = g; renderBoard(-1, [...g.current].length - 1); say(ch); keepInView();
}
/* En pantallas bajas, al empezar a escribir se sube el juego para que tablero y teclado quepan a la vez */
function keepInView() { if ($('gw-kb').getBoundingClientRect().bottom > innerHeight + 4) $('juego').scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' }); }
function onBack() { if (S.busy || !S.game) return; const g = E.backspace(S.game); if (g !== S.game) { S.game = g; renderBoard(); say(t('del') + ': ' + ([...g.current].join(' ') || t('empty'))); } }

/* ---------- pintado ---------- */
function applyLang() {
  document.querySelectorAll('.gw, .gw-hero').forEach(n => n.setAttribute('lang', S.lang));
  document.querySelectorAll('[data-gw]').forEach(n => { const v = t(n.getAttribute('data-gw')); if (typeof v === 'string') n.textContent = v; });
  document.querySelectorAll('[data-gw-aria]').forEach(n => n.setAttribute('aria-label', t(n.getAttribute('data-gw-aria'))));
  document.querySelectorAll('[data-gw-title]').forEach(n => n.setAttribute('title', t(n.getAttribute('data-gw-title'))));
  $('gw-b-lang').textContent = S.lang.toUpperCase();
  document.querySelectorAll('#gw-langs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === S.lang)));
}
function renderAll() {
  root.classList.toggle('gw-hc', S.hc); $('gw-b-hc').setAttribute('aria-pressed', String(S.hc));
  document.querySelectorAll('#gw-modes button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === S.mode)));
  $('gw-filters').hidden = S.mode !== 'practice'; root.classList.toggle('gw-practice', S.mode === 'practice');
  renderMeta(); renderBoard(); renderKeys(); renderHint();
}
function renderMeta() {
  const m = $('gw-meta'); m.textContent = ''; if (!S.game) return;
  m.append(el('b', { text: S.mode === 'daily' ? fmt('challenge', { n: S.game.day }) : t('practiceTag') }), el('span', { text: catLabel(S.entry.c, S.lang) }), el('span', { text: t('d' + S.entry.d) }));
}
function renderBoard(revealRow = -1, popCol = -1) {
  const b = $('gw-board'), g = S.game; if (!g) return;
  if (b.children.length !== E.ROWS) { b.textContent = ''; for (let r = 0; r < E.ROWS; r++) { const row = el('div', { class: 'gw-row', role: 'img' }); for (let c = 0; c < g.len; c++) row.append(el('span', { class: 'gw-tile', 'aria-hidden': 'true', style: '--i:' + c })); b.append(row); } }
  [...b.children].forEach((row, r) => {
    const done = r < g.guesses.length, letters = done ? [...g.guesses[r]] : r === g.guesses.length && g.status === 'playing' ? [...g.current] : [];
    const res = done ? E.evaluate(g.guesses[r], S.entry.n) : null;
    row.classList.toggle('gw-reveal', r === revealRow && !reduced()); if (r !== g.guesses.length) row.classList.remove('gw-shake');
    [...row.children].forEach((tile, c) => { tile.textContent = letters[c] || ''; tile.dataset.s = done ? res[c] : letters[c] ? 'typed' : ''; tile.classList.toggle('gw-pop', !done && c === popCol && r === g.guesses.length && !reduced()); });
    row.setAttribute('aria-label', fmt('row', { n: r + 1 }) + ': ' + (letters.length ? letters.map((ch, c) => done ? ch + ' ' + t(res[c]) : ch).join(', ') : t('empty')));
  });
}
function renderKeys() {
  const kb = $('gw-kb'), g = S.game; if (!g) return;
  if (kb.dataset.lang !== S.lang) {
    kb.textContent = ''; kb.dataset.lang = S.lang;
    E.KEYBOARD[S.lang].forEach((letters, i, all) => {
      const row = el('div', { class: 'gw-kb-row' });
      if (i === all.length - 1) row.append(el('button', { type: 'button', class: 'gw-key gw-wide', 'data-k': 'enter', text: t('enter') }));
      [...letters].forEach(ch => row.append(el('button', { type: 'button', class: 'gw-key', 'data-k': ch, text: ch })));
      if (i === all.length - 1) { const d = el('button', { type: 'button', class: 'gw-key gw-wide', 'data-k': 'back', 'aria-label': t('del') }); d.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h10a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 18H9l-5.5-6z"/><path d="M12 9.5l5 5M17 9.5l-5 5"/></svg>'; row.append(d); }
      kb.append(row);
    });
  }
  const st = E.keyStates(g.guesses, S.entry.n);
  kb.querySelectorAll('.gw-key').forEach(k => { const ch = k.dataset.k; if (ch.length !== 1) return; const s = st[ch] || ''; k.dataset.s = s; k.setAttribute('aria-label', s ? ch + ', ' + t(s) : ch); });
}
function renderHint() {
  const g = S.game, btn = $('gw-b-hint'), p = $('gw-hint-text'); if (!g) return;
  btn.hidden = g.hint || g.status !== 'playing'; p.hidden = !g.hint;
  if (g.hint) { p.textContent = ''; p.append(el('b', { text: t('hintLabel') }), S.entry.hint); }
}
function toast(msg, auto) { clearTimeout(S.toastTimer); const n = $('gw-toast'); n.textContent = ''; if (msg) n.append(el('span', { text: msg })); if (msg && auto) S.toastTimer = setTimeout(() => { n.textContent = ''; }, 2200); }
function say(msg) { const n = $('gw-live'); n.textContent = ''; requestAnimationFrame(() => { n.textContent = msg; }); }

function showEnd(fresh) {
  const g = S.game, e = S.entry, box = $('gw-end'), won = g.status === 'won';
  box.textContent = ''; box.classList.toggle('gw-lost', !won);
  const fact = (k, v) => el('div', {}, [el('dt', { text: t(k) }), el('dd', { text: v })]);
  const link = (kind, o, ev) => { const a = el('a', { href: '../' + o.path, 'data-ev': ev, 'data-key': o.path }); a.append(el('span', {}, [el('small', { text: t(kind) }), o.label])); return a; };
  const svc = serviceFor(e, S.lang), res = resourceFor(e, S.lang), note = g.hint ? ' (' + t('hintUsed') + ')' : '';
  box.append(
    el('p', { class: 'gw-end-k', text: won ? t('won')[g.guesses.length - 1] + ' ' + fmt('wonSub', { n: g.guesses.length }) + note + '.' : t('lost') + note + '. ' + t('lostSub') }),
    el('h2', { class: 'gw-word', text: e.a }),
    el('p', { class: 'gw-chip', text: catLabel(e.c, S.lang) + ' · ' + t('d' + e.d) }),
    el('p', { class: 'gw-def', text: e.def }),
    el('dl', { class: 'gw-facts' }, [fact('context', e.ctx), fact('related', e.rel)]),
    el('div', { class: 'gw-links' }, [el('h3', { text: t('explore') }), svc && link('service', svc, 'geneword_service_clicked'), link('resource', res, 'geneword_resource_clicked')])
  );
  const actions = el('div', { class: 'gw-end-actions' }, [el('button', { type: 'button', class: 'btn btn-primary btn-sm', id: 'gw-b-share', text: t('share') }), el('button', { type: 'button', class: 'btn btn-ghost btn-sm', id: 'gw-b-again', text: t(S.mode === 'daily' ? 'toPractice' : 'again') })]);
  if (S.mode === 'daily') {
    const clock = el('b'), tick = () => { if (today() !== g.day) { clearInterval(S.timer); return start(); } const s = Math.floor(E.msToNextDay(new Date()) / 1000), p = n => String(n).padStart(2, '0'); clock.textContent = p(Math.floor(s / 3600)) + ':' + p(Math.floor(s / 60) % 60) + ':' + p(s % 60); };
    actions.append(el('span', { class: 'gw-next' }, [t('next') + ' ', clock])); clearInterval(S.timer); tick(); S.timer = setInterval(tick, 1000);
  }
  box.append(actions); box.hidden = false; renderHint();
  if (fresh) { say((won ? t('won')[g.guesses.length - 1] : t('lost') + '. ' + t('lostSub')) + ' ' + e.a + '. ' + e.def); box.focus({ preventScroll: true }); box.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); }
}

async function share() {
  const text = E.shareText(S.game, S.entry.n, { title: t('shareTitle'), categoryLabel: catLabel(S.entry.c, S.lang), tagline: t('tagline'), url: PAGE_URL, highContrast: S.hc });
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
    const ta = el('textarea', { readonly: '', style: 'position:fixed;opacity:0;top:0;left:0' }); ta.value = text; document.body.append(ta); ta.select(); try { ok = document.execCommand('copy'); } catch (e2) {} ta.remove();
  }
  const btn = $('gw-b-share'); btn.textContent = t(ok ? 'copied' : 'copyFail'); say(btn.textContent); setTimeout(() => { btn.textContent = t('share'); }, 2400); if (ok) track('geneword_result_shared', { result: S.game.status });
  // sin permiso de portapapeles: se muestra el texto para copiarlo a mano
  let box = $('gw-share-text');
  if (!ok && !box) { box = el('textarea', { id: 'gw-share-text', class: 'gw-share-text', readonly: '', rows: '9', 'aria-label': t('share') }); $('gw-end').append(box); }
  if (!ok) { box.value = text; box.focus(); box.select(); }
}

/* ---------- estadísticas ---------- */
function renderStats() {
  const s = readStats(), body = $('gw-stats-body'); body.textContent = '';
  const num = (k, v) => el('div', {}, [el('dt', { text: t(k) }), el('dd', { text: String(v) })]);
  const avg = E.avgAttempts(s);
  body.append(el('dl', { class: 'gw-nums' }, [num('sPlayed', s.played), num('sWin', E.winRate(s)), num('sStreak', E.liveStreak(s, today())), num('sBest', s.best), num('sAvg', avg ? avg.toLocaleString(S.lang, { maximumFractionDigits: 1 }) : '–'), num('sHints', s.hints)]));
  if (!s.played) body.append(el('p', { text: t('sNone') }));
  else {
    const max = Math.max(1, ...s.dist), now = S.game && S.game.status === 'won' ? S.game.guesses.length - 1 : -1;
    body.append(el('h3', { text: t('sDist') }), el('ol', { class: 'gw-dist' }, s.dist.map((n, i) => { const bar = el('span', { text: String(n), style: 'width:' + Math.max(8, Math.round(n / max * 100)) + '%' }); return el('li', { class: i === now ? 'gw-now' : '' }, [String(i + 1), bar]); })));
    const cats = Object.keys(s.cats || {}).filter(c => CATS[c]).sort((a, b) => s.cats[b] - s.cats[a]);
    if (cats.length) body.append(el('h3', { text: t('sCats') }), el('p', { text: cats.map(c => catLabel(c, S.lang) + ' (' + s.cats[c] + ')').join(' · ') }));
  }
  body.append(el('p', { text: t('sNote') }));
  if (s.played) { const r = el('button', { type: 'button', class: 'gw-reset', text: t('reset') }); let armed = false; r.addEventListener('click', () => { if (!armed) { armed = true; r.textContent = t('resetSure'); return; } store.del('stats'); renderStats(); say(t('resetDone')); }); body.append(r); }
}
function buildFilters() {
  const d = S.data[S.lang]; if (!d || !d.entries) return;
  const cat = $('gw-f-cat'), diff = $('gw-f-diff'), have = new Set(d.entries.map(e => e.c));
  if (S.cat && !have.has(S.cat)) S.cat = '';
  cat.textContent = ''; cat.append(el('option', { value: '', text: t('anyCat') }));
  Object.keys(CATS).filter(c => have.has(c)).sort((a, b) => catLabel(a, S.lang).localeCompare(catLabel(b, S.lang), S.lang)).forEach(c => cat.append(el('option', { value: c, text: catLabel(c, S.lang) })));
  diff.textContent = ''; diff.append(el('option', { value: '0', text: t('anyDiff') })); [1, 2, 3].forEach(n => diff.append(el('option', { value: String(n), text: t('d' + n) })));
  cat.value = S.cat; diff.value = String(S.diff);
}

/* ---------- eventos ---------- */
function setLang(l) { const same = l === S.lang; S.picked = true; S.lang = l; savePrefs(); if (!same) { applyLang(); start(); } }
function setMode(m) { if (m === S.mode) return; S.mode = m; savePrefs(); start(); }
$('gw-modes').addEventListener('click', e => { const b = e.target.closest('button[data-mode]'); if (b) setMode(b.dataset.mode); });
$('gw-kb').addEventListener('click', e => { const k = e.target.closest('.gw-key'); if (!k) return; const v = k.dataset.k; if (v === 'enter') onEnter(); else if (v === 'back') onBack(); else onLetter(v); });
$('gw-b-hint').addEventListener('click', () => { if (!S.game || S.game.status !== 'playing' || S.game.hint) return; S.game = { ...S.game, hint: true }; saveGame(); renderHint(); say(t('hintLabel') + ': ' + S.entry.hint); track('geneword_hint_used', { category: S.entry.c, attempt: S.game.guesses.length + 1 }); });
$('gw-b-hc').addEventListener('click', () => { S.hc = !S.hc; savePrefs(); root.classList.toggle('gw-hc', S.hc); $('gw-b-hc').setAttribute('aria-pressed', String(S.hc)); });
/* Con ratón o dedo, el foco no se queda en el control: así Intro envía la palabra en vez de repetir el último botón.
   Con teclado (e.detail === 0) el foco se respeta. */
const byPointer = e => e.detail > 0;
const drop = () => { const a = document.activeElement; if (a && a !== document.body && root.contains(a)) a.blur(); };
root.addEventListener('click', e => { if (byPointer(e) && e.target.closest('#gw-kb button, #gw-modes button, #gw-b-hint')) drop(); });
const open = (id, e) => { const d = $(id); d.dataset.ptr = byPointer(e) ? '1' : ''; if (!d.open) d.showModal(); };
$('gw-b-help').addEventListener('click', e => open('gw-d-help', e));
$('gw-b-lang').addEventListener('click', e => open('gw-d-lang', e));
$('gw-langs').addEventListener('click', e => { const b = e.target.closest('button[data-lang]'); if (!b || !toLang(b.dataset.lang)) return; setLang(b.dataset.lang); $('gw-d-lang').close(); });
$('gw-d-lang').addEventListener('close', () => { if (!S.picked) { S.picked = true; savePrefs(); } });   // cerrar sin elegir = quedarse con el idioma actual
$('gw-b-stats').addEventListener('click', e => { renderStats(); open('gw-d-stats', e); });
document.querySelectorAll('.gw-dialog').forEach(d => { d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }); d.addEventListener('close', () => { if (d.dataset.ptr) setTimeout(drop, 0); }); });
let selPtr = false;
['gw-f-cat', 'gw-f-diff'].forEach(id => { $(id).addEventListener('pointerdown', () => { selPtr = true; }); $(id).addEventListener('keydown', () => { selPtr = false; }); });
$('gw-f-cat').addEventListener('change', e => { S.cat = e.target.value; savePrefs(); if (selPtr) e.target.blur(); start({ fresh: true }); });
$('gw-f-diff').addEventListener('change', e => { S.diff = Number(e.target.value) || 0; savePrefs(); if (selPtr) e.target.blur(); start({ fresh: true }); });
$('gw-end').addEventListener('click', e => {
  if (e.target.closest('#gw-b-share')) return share();
  if (e.target.closest('#gw-b-again')) { if (S.mode === 'daily') { S.mode = 'practice'; savePrefs(); start(); } else start({ fresh: true }); $('juego').scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' }); }
});
root.addEventListener('click', e => { const a = e.target.closest('a[data-ev]'); if (a) track(a.dataset.ev, { link: a.dataset.key || a.getAttribute('href') }); });
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
  const tg = e.target, tag = tg && tg.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tg && tg.isContentEditable)) return;
  if (e.key === 'Enter') { if (tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY') return; e.preventDefault(); return onEnter(); }
  if (e.key === 'Backspace') { e.preventDefault(); return onBack(); }
  let ch = e.key.length === 1 ? E.normalize(e.key, S.lang) : '';
  // con un teclado coreano (u otro no latino) la tecla llega como otro carácter: se usa su posición física
  if (!E.isLetter(ch, S.lang) && /^Key[A-Z]$/.test(e.code || '')) ch = e.code.slice(3);
  if (E.isLetter(ch, S.lang)) onLetter(ch);
});
document.addEventListener('i18n:applied', e => { const l = toLang(e.detail && e.detail.lang); if (!S.picked && l && l !== S.lang) { S.lang = l; applyLang(); start(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.mode === 'daily' && S.game && S.game.day !== today() && (S.game.status !== 'playing' || !S.game.guesses.length)) start(); });

applyLang(); start({ first: true }); track('geneword_page_view');
if (!S.picked) { const d = $('gw-d-lang'); d.dataset.ptr = '1'; try { d.showModal(); } catch (e) {} }
