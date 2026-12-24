/* Macrogen GeneWord · interfaz. La lógica del juego está en engine.js (sin DOM, con pruebas).
   Todo se guarda en este navegador (localStorage, prefijo gw1_); no hay registro ni servidor. */
import * as E from './engine.js';
import { T, CATS, catLabel, serviceFor, resourceFor } from './strings.js';

const V = '20261224b', PAGE_URL = 'https://macrogen-es.com/recursos/geneword';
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
const saveGame = () => store.set(saveKey(), { id: S.game.id, day: S.game.day, guesses: S.game.guesses, status: S.game.status, hint: S.game.hint, counted: !!S.game.counted, sent: !!S.game.sent });
function restore(entry, saved, day) {
  const g = E.newGame({ mode: S.mode, lang: S.lang, id: entry.id, norm: entry.n, day });
  if (!saved || saved.id !== entry.id || !Array.isArray(saved.guesses)) return g;
  const guesses = saved.guesses.filter(x => typeof x === 'string' && [...x].length === g.len).slice(0, E.ROWS);
  const status = guesses.includes(entry.n) ? 'won' : guesses.length >= E.ROWS ? 'lost' : 'playing';
  return { ...g, guesses, status, hint: !!saved.hint, counted: !!saved.counted && status !== 'playing', sent: !!saved.sent && status !== 'playing' };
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
  S.game = { ...r.game, counted: false, sent: false }; saveGame(); toast(''); R.msg = ''; R.err = false;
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
  renderRank();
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
  if (S.mode === 'daily') { if (g.sent) { R.msg = ''; R.err = false; } box.append(el('div', { class: 'gw-join-box', id: 'gw-join' })); }
  box.append(actions); box.hidden = false; renderHint();
  if (S.mode === 'daily') { paintJoin(); sendScore(); }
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

/* ---------- ranking semanal (api/geneword.js) ----------
   Sólo el reto diario. Se envía un alias y un identificador aleatorio de este navegador; nunca correo ni datos personales. */
const API = '/api/geneword';
const getPlayer = () => { const p = store.get('player', null); return p && typeof p.pid === 'string' && /^[a-z0-9]{16,40}$/.test(p.pid) && typeof p.name === 'string' ? p : null; };
const newPid = () => { const a = new Uint8Array(12); crypto.getRandomValues(a); return [...a].map(x => x.toString(36).padStart(2, '0')).join(''); };
/* Misma limpieza que el servidor: se quitan los caracteres no admitidos en lugar de rechazar el alias */
const goodName = raw => { const s = String(raw).normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}<>&"'`\\]/gu, '').replace(/\s+/g, ' ').trim(), n = [...s].length; return n >= 2 && n <= 20 && /[\p{L}\p{N}]/u.test(s) && !/\p{M}{3,}/u.test(s) && !/https?:|www\.|@/i.test(s) ? s : null; };
const pts = n => fmt(Number(n) === 1 ? 'pt1' : 'ptN', { n });
const R = { data: null, off: false, me: null, tag: '', msg: '', err: false, busy: false, edit: false, seq: 0 };
/* Etiqueta pública del jugador (igual que tagOf en el servidor): sirve para marcar «tú» sin publicar el identificador */
async function syncTag() {
  const p = getPlayer(); R.tag = '';
  if (!p || !window.crypto || !crypto.subtle) return;
  try { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('gw|' + p.pid)); R.tag = [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 12); } catch (e) {}
}
function take(out) { if (out && out.top && out.week) { R.data = { week: out.week, top: out.top, previous: out.previous }; R.off = false; } if (out && 'me' in out) R.me = out.me; }
async function loadRank() {
  const seq = ++R.seq, p = getPlayer();
  try {
    const r = await fetch(API + '?day=' + today()); if (!r.ok) throw new Error(r.status);
    const out = await r.json(); await syncTag(); let me = null;
    if (p && !out.top.some(x => x.tag === R.tag)) { const m = await fetch(API + '?day=' + today() + '&pid=' + p.pid, { cache: 'no-store' }); if (m.ok) me = (await m.json()).me; }
    if (seq !== R.seq) return;   // entretanto llegó una respuesta más reciente
    take(out); R.me = me;
  } catch (e) { if (seq !== R.seq) return; R.off = true; }
  renderRank();
}
async function post(body) { const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); let out = null; try { out = await r.json(); } catch (e) {} return { ok: r.ok, status: r.status, out: out || {} }; }
const shortDate = isoDay => new Date(isoDay + 'T12:00:00').toLocaleDateString(S.lang === 'pt' ? 'pt-PT' : S.lang, { day: 'numeric', month: 'short' });
function rankTable(rows) {
  const tb = el('tbody');
  rows.forEach(r => { const you = !!R.tag && r.tag === R.tag, name = el('td', { class: 'gw-rank-n' }, [el('bdi', { text: r.name })]); if (you) name.append(' ', el('span', { class: 'gw-rank-you', text: t('rankYou') })); tb.append(el('tr', you ? { class: 'gw-rank-me' } : {}, [el('td', { text: String(r.rank) }), name, el('td', { text: String(r.games) }), el('td', { text: String(r.points) })])); });
  return el('table', { class: 'gw-rank-table' }, [el('thead', {}, [el('tr', {}, [el('th', { scope: 'col', text: t('rankPos') }), el('th', { scope: 'col', text: t('rankName') }), el('th', { scope: 'col', text: t('rankGames') }), el('th', { scope: 'col', text: t('rankPts') })])]), tb]);
}
function nameForm(id) {
  const p = getPlayer(), input = el('input', { type: 'text', id, maxlength: '20', autocomplete: 'nickname', autocapitalize: 'words', spellcheck: 'false', placeholder: t('namePh'), 'aria-describedby': id + '-err ' + id + '-note' });
  if (p) input.value = p.name;
  const err = el('p', { class: 'gw-join-err', id: id + '-err', role: 'alert' });
  const f = el('form', { class: 'gw-join', novalidate: '' }, [el('label', { for: id, text: t('nameLabel') }), el('div', { class: 'gw-join-row' }, [input, el('button', { type: 'submit', class: 'btn btn-primary btn-sm', text: t('nameSave') })]), err, el('p', { class: 'gw-join-note', id: id + '-note', text: t('nameNote') })]);
  input.addEventListener('input', () => { err.textContent = ''; input.removeAttribute('aria-invalid'); });
  f.addEventListener('submit', async e => {
    e.preventDefault(); const name = goodName(input.value);
    if (!name) { err.textContent = ''; input.setAttribute('aria-invalid', 'true'); requestAnimationFrame(() => { err.textContent = t('nameBad'); }); input.focus(); return; }
    const old = getPlayer(), p = { pid: old ? old.pid : newPid(), name }; store.set('player', p); R.edit = false;
    if (!old) track('geneword_ranking_joined');
    await syncTag();
    const g = S.game, d = store.get('daily_' + S.lang, null);
    if (g && g.mode === 'daily' && g.status !== 'playing' && !g.sent) sendScore();
    else if (d && d.status !== 'playing' && d.day === today() && !d.sent && !(g && g.mode === 'daily')) sendResult(d, 'daily_' + S.lang, S.lang, false);   // reto de hoy terminado, con la práctica en pantalla
    else if (old && old.name !== name) { ++R.seq; try { const r = await post({ action: 'name', pid: p.pid, name, day: today() }); if (r.ok) { ++R.seq; take(r.out); } } catch (e2) {} }
    renderRank(true); paintJoin();
  });
  return f;
}
async function leaveRank() {
  const p = getPlayer(); if (!p || !window.confirm(t('leaveAsk'))) return;
  try { const r = await post({ action: 'leave', pid: p.pid, day: today() }); if (!r.ok) throw new Error(r.status); ++R.seq; take(r.out); }
  catch (e) { say(t('leaveErr')); toast(t('leaveErr')); return; }
  store.del('player'); R.tag = ''; R.me = null; R.msg = ''; R.err = false; R.edit = false;
  renderRank(true); paintJoin(); say(t('left')); toast(t('left'));
}
/* force: reconstruir también el formulario aunque se esté escribiendo en él */
function renderRank(force) {
  const box = $('gw-rank-body'); if (!box) return;
  const cur = $('gw-name-rank'), keep = !force && cur && document.activeElement === cur ? cur.closest('form') : null;
  box.textContent = '';
  const d = R.data, p = getPlayer();
  if (R.off || !d) box.append(el('p', { class: 'gw-rank-sub', text: R.off ? t('rankOff') : t('loading') }));
  else {
    box.append(el('p', { class: 'gw-rank-sub', text: fmt('rankSub', { a: shortDate(d.week.from), b: shortDate(d.week.to) }) }));
    if (d.top.length) box.append(rankTable(d.top)); else box.append(el('p', { text: t('rankEmpty') }));
    if (p && R.me && !d.top.some(r => r.tag === R.tag)) box.append(el('p', { class: 'gw-rank-mine', text: fmt('rankMe', { r: R.me.rank, p: pts(R.me.points) }) }));
    if (d.previous && d.previous.top.length) box.append(el('h3', { text: t('rankPrev') }), el('ol', { class: 'gw-podium' }, d.previous.top.map(r => el('li', {}, [el('b', {}, [el('bdi', { text: r.name })]), ' · ' + pts(r.points)]))));
    box.append(el('p', { class: 'gw-rank-how', text: t('rankHow') }));
  }
  if (keep) { box.append(keep); cur.focus(); }
  else if (p && !R.edit) {
    const b = el('button', { type: 'button', class: 'gw-reset', text: t('nameChange') }), x = el('button', { type: 'button', class: 'gw-reset', text: t('leave') });
    b.addEventListener('click', () => { R.edit = true; renderRank(true); const i = $('gw-name-rank'); if (i) i.focus(); });
    x.addEventListener('click', leaveRank);
    box.append(el('p', { class: 'gw-rank-as' }, [fmt('playingAs', { n: p.name }) + ' · ', b, ' · ', x]));
  } else if (!R.off && d) box.append(nameForm('gw-name-rank'));
}
/* Marca como enviado el resultado guardado en `key`, sólo si sigue siendo la misma partida */
function markSent(g, key) { g.sent = true; const d = store.get(key, null); if (d && d.id === g.id && d.day === g.day) store.set(key, { ...d, sent: true }); }
/* Envía un reto diario terminado. La clave y el idioma se fijan antes de esperar: el jugador puede cambiar de idioma entretanto. */
async function sendResult(g, key, lang, onscreen) {
  const p = getPlayer(); if (!p || R.busy) return;
  R.busy = true; let msg = '', err = false;
  if (onscreen) { R.msg = t('sending'); R.err = false; paintJoin(); }
  try {
    const r = await post({ pid: p.pid, name: p.name, lang, day: g.day, guesses: g.guesses, hint: !!g.hint });
    if (r.ok) { markSent(g, key); ++R.seq; take(r.out); msg = r.out.counted ? fmt('sent', { n: pts(r.out.points), t: pts(r.out.total) }) : fmt('sentDup', { t: pts(r.out.total) }); }
    else if (r.status === 400) { markSent(g, key); msg = t('sendErr'); }   // el servidor no lo admite: no tiene sentido reintentar
    else throw new Error(r.status);
  } catch (e) { msg = t('sendErr'); err = true; }
  R.busy = false;
  if (onscreen && S.game === g) { R.msg = msg; R.err = err; paintJoin(); say(msg); }
  if (!err) renderRank();
}
function sendScore() { const g = S.game; if (g && g.mode === 'daily' && g.status !== 'playing' && !g.sent) sendResult(g, 'daily_' + g.lang, g.lang, true); }
function paintJoin() {
  const box = $('gw-join'); if (!box) return; box.textContent = '';
  if (!getPlayer()) { box.append(nameForm('gw-name-end')); return; }
  const kids = [R.msg ? R.msg + ' ' : ''];
  if (R.err) { const b = el('button', { type: 'button', class: 'gw-reset', text: t('retry') }); b.addEventListener('click', sendScore); kids.push(b, ' · '); }
  kids.push(el('a', { href: '#ranking', text: t('rankSee') }));
  box.append(el('p', { class: 'gw-join-msg' }, kids));
}
window.addEventListener('online', sendScore);
document.addEventListener('visibilitychange', () => { if (!document.hidden) sendScore(); });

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
loadRank();
if (!S.picked) { const d = $('gw-d-lang'); d.dataset.ptr = '1'; try { d.showModal(); } catch (e) {} }
