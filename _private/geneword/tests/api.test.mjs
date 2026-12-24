// Pruebas del ranking semanal (api/geneword.js) con un Redis simulado en memoria.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import * as E from '../../../assets/geneword/engine.js';
import { fakeRedis } from '../fake-redis.mjs';
const api = createRequire(import.meta.url)('../../../api/geneword.js')._test;

const HOUR = 36e5, NOW = Date.UTC(2026, 11, 24, 15), DAYN = 4;   // jueves 24-12-2026 = reto n.º 4
const pid = n => ('player' + n).padEnd(20, '0');
function setup() { const f = fakeRedis(); globalThis.fetch = f.fetch; return f; }
const post = (f, body, now = NOW, headers = {}) => api.handle({ method: 'POST', headers, body }, now, f && f.conf);
const get = (f, query = {}, now = NOW) => api.handle({ method: 'GET', headers: {}, query }, now, f && f.conf);
const win = (lang, day, tries = 1) => [...Array(tries - 1).fill('AAAAA'), api.answerFor(lang, day)];
const play = (f, n, name, tries, o = {}) => post(f, { pid: pid(n), name, lang: o.lang || 'es', day: o.day || DAYN, guesses: tries ? win(o.lang || 'es', o.day || DAYN, tries) : Array(6).fill('AAAAA'), hint: !!o.hint }, o.now || NOW);

test('la época y el reto del día coinciden con el motor del juego', () => {
  assert.equal(api.EPOCH, E.EPOCH);
  assert.equal(api.serverDay(NOW), E.dayNumber('2026-12-24'));
  assert.equal(api.serverDay(NOW), DAYN);
});
test('semana de lunes a domingo', () => {
  assert.deepEqual(api.weekOf(1), { id: '2026-12-21', from: '2026-12-21', to: '2026-12-27' });
  assert.equal(api.weekOf(7).id, '2026-12-21'); assert.equal(api.weekOf(8).id, '2026-12-28');
});
test('puntos: terminar da 1, acertar suma según intentos, la pista resta 1', () => {
  const A = 'IONES', x = 'AAAAA';
  assert.equal(api.score([A], A, false).points, 7);
  assert.equal(api.score([x, x, A], A, false).points, 5);
  assert.equal(api.score([x, x, x, x, x, A], A, false).points, 2);
  assert.equal(api.score([x, x, x, x, x, A], A, true).points, 1);
  assert.equal(api.score([x, x, x, x, x, x], A, false).points, 1);
  assert.equal(api.score([x, x, x, x, x, x], A, true).points, 1);
  assert.equal(api.score([x, x], A, false), null, 'sin terminar');
  assert.equal(api.score([A, x], A, false), null, 'intentos tras acertar');
});
test('alias: se limpian y se rechazan los no válidos', () => {
  assert.equal(api.cleanName('  Ana   María '), 'Ana María');
  assert.equal(api.cleanName('한지민'), '한지민');
  assert.equal(api.cleanName("O'Brien"), 'OBrien');
  assert.equal(api.cleanName('A' + String.fromCharCode(0x202E) + 'na'), 'Ana', 'sin controles de dirección');
  assert.equal(api.cleanName('a' + String.fromCharCode(0x200B)), null, 'los caracteres invisibles no cuentan');
  assert.equal(api.cleanName('Zo' + String.fromCharCode(0x301).repeat(4) + 'e'), null, 'sin marcas apiladas');
  for (const bad of ['a', '', 'x'.repeat(21), 'mail@x.com', 'http://x.co', '....', 42, null]) assert.equal(api.cleanName(bad), null, String(bad));
  assert.ok(!/[<>&"']/.test(api.cleanName('<b>Jay</b>')));
});
test('anotar un resultado, sólo uno por día, y leer el ranking', async () => {
  const f = setup();
  let [code, out] = await play(f, 1, 'Ana', 2);
  assert.equal(code, 200); assert.deepEqual([out.counted, out.points, out.total], [true, 6, 6]);
  [code, out] = await play(f, 1, 'Ana B', 1, { lang: 'en' });
  assert.deepEqual([code, out.counted, out.points, out.total], [200, false, 0, 6], 'el segundo del día no suma');
  await play(f, 2, '한지민', 1, { lang: 'ko', hint: true, now: NOW + HOUR });
  [code, out] = await play(f, 3, 'Rui', 0, { lang: 'pt' });
  assert.deepEqual(out.me, { rank: 3, points: 1 });
  const [c2, pub, cache] = await get(f, { day: String(DAYN) });
  assert.equal(c2, 200); assert.match(cache, /s-maxage/);
  assert.deepEqual(pub.top.map(r => [r.rank, r.name, r.points, r.games]), [[1, 'Ana B', 6, 1], [2, '한지민', 6, 1], [3, 'Rui', 1, 1]], 'en el empate va delante quien llegó antes');
  assert.equal(pub.top[0].tag, api.tagOf(pid(1)));
  assert.ok(!JSON.stringify(pub).includes('player'), 'el identificador del navegador no se publica');
  assert.equal(pub.week.id, '2026-12-21'); assert.deepEqual(pub.previous.top, []);
  const [c3, me, cache3] = await get(f, { day: String(DAYN), pid: pid(3) });
  assert.deepEqual([c3, me.me, cache3], [200, { rank: 3, points: 1 }, undefined]);
  assert.equal((await get(f, { pid: pid(77) }))[1].me, null);
});
test('los puntos se suman durante la semana y el podio pasa a la semana siguiente', async () => {
  const f = setup();
  await play(f, 1, 'Ana', 1, { day: 4 });                                  // 7
  await play(f, 1, 'Ana', 3, { day: 5, now: NOW + 24 * HOUR });           // +5
  await play(f, 2, 'Rui', 1, { day: 5, now: NOW + 24 * HOUR });           // 7
  let [, out] = await get(f, {}, NOW + 24 * HOUR);
  assert.deepEqual(out.top.map(r => [r.name, r.points, r.games]), [['Ana', 12, 2], ['Rui', 7, 1]]);
  [, out] = await get(f, {}, NOW + 5 * 24 * HOUR);                        // martes de la semana siguiente
  assert.equal(out.week.id, '2026-12-28'); assert.deepEqual(out.top, []);
  assert.deepEqual(out.previous.top.map(r => [r.rank, r.name, r.points]), [[1, 'Ana', 12], [2, 'Rui', 7]]);
});
test('si el guardado se corta a medias, el siguiente envío repara los puntos', async () => {
  const f = setup();
  f.failAfter(2);   // 1 = puntos del día, 2 = total de la semana (falla)
  await assert.rejects(play(f, 1, 'Ana', 1));
  assert.deepEqual((await get(f))[1].top, [], 'no quedó en el ranking');
  const [code, out] = await play(f, 1, 'Ana', 1);
  assert.deepEqual([code, out.counted, out.total, out.top.map(r => [r.name, r.points, r.games])], [200, false, 7, [['Ana', 7, 1]]]);
});
test('cambiar el alias y salir del ranking', async () => {
  const f = setup();
  await play(f, 1, 'Ana', 1); await play(f, 2, 'Rui', 2);
  let [code, out] = await post(f, { action: 'name', pid: pid(1), name: 'Anita', day: DAYN });
  assert.deepEqual([code, out.renamed, out.top[0].name], [200, true, 'Anita']);
  [code, out] = await post(f, { action: 'name', pid: pid(9), name: 'Nadie', day: DAYN });
  assert.deepEqual([code, out.renamed, out.top.length], [200, false, 2], 'quien no tiene puntos no aparece');
  assert.equal((await post(f, { action: 'name', pid: pid(1), name: 'x', day: DAYN }))[1].error, 'name');
  [code, out] = await post(f, { action: 'leave', pid: pid(1), day: DAYN });
  assert.deepEqual([code, out.left, out.top.map(r => r.name)], [200, true, ['Rui']]);
  assert.ok(!f.keys().some(k => k.includes(pid(1))), 'no queda nada del jugador');
  assert.equal((await get(f, { pid: pid(1) }))[1].me, null);
});
test('peticiones no válidas', async () => {
  const f = setup(), ok = { pid: pid(1), name: 'Ana', lang: 'es', day: DAYN, guesses: win('es', DAYN), hint: false };
  const bad = async (patch, err) => { const [code, out] = await post(f, { ...ok, ...patch }); assert.equal(code, 400, err); assert.equal(out.error, err); };
  await bad({ name: 'x' }, 'name'); await bad({ pid: 'short' }, 'pid'); await bad({ lang: 'fr' }, 'lang'); await bad({ lang: '__proto__' }, 'lang'); await bad({ action: 'drop' }, 'action');
  await bad({ day: DAYN + 5 }, 'day'); await bad({ day: DAYN - 3 }, 'day'); await bad({ guesses: [] }, 'guesses'); await bad({ guesses: ['abcde'] }, 'guesses');
  await bad({ guesses: Array(7).fill('AAAAA') }, 'guesses'); await bad({ guesses: ['AAAAA'] }, 'unfinished');
  assert.equal((await api.handle({ method: 'PUT' }, NOW, f.conf))[0], 405);
  assert.equal((await api.handle({ method: 'POST', get body() { throw new Error('Invalid JSON'); } }, NOW, f.conf))[0], 400, 'JSON roto');
  assert.equal((await get(f, { pid: '<x>' }))[0], 400);
  assert.equal((await post(null, ok))[0], 503, 'sin base de datos configurada');
  assert.equal((await get(null))[0], 503);
  assert.deepEqual((await get(f))[1].top, [], 'nada de lo anterior dejó datos');
});
test('freno de envíos por conexión', async () => {
  const f = setup(), h = { 'x-forwarded-for': '203.0.113.7, 10.0.0.1' }; let last;
  for (let i = 0; i < 61; i++) last = await post(f, { pid: pid(100 + i), name: 'Ana', lang: 'es', day: DAYN, guesses: win('es', DAYN), hint: false }, NOW, h);
  assert.equal(last[0], 429);
  assert.equal((await post(f, { pid: pid(999), name: 'Ana', lang: 'es', day: DAYN, guesses: win('es', DAYN), hint: false }, NOW, { 'x-forwarded-for': '203.0.113.8' }))[0], 200);
  assert.ok(!f.keys().some(k => k.includes('203.0.113')), 'la IP no se guarda');
});
