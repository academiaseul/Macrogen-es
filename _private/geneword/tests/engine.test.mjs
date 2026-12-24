import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../../assets/geneword/engine.js';

const ev = (g, a) => E.evaluate(g, a).map(s => s[0]).join('');

test('letras correctas, presentes y ausentes', () => {
  assert.equal(ev('GENES', 'GENES'), 'ccccc');
  assert.equal(ev('CODON', 'HELIX'), 'aaaaa');
  assert.equal(ev('CLONE', 'CODON'), 'cappa'); // C exacta, L no está, O y N están en otra posición, E no está
});
test('letras repetidas: dos pasadas', () => {
  assert.equal(ev('ALLEL', 'HELIX'), 'aacpa'); // sólo hay una L: la exacta gana y las otras dos quedan ausentes
  assert.equal(ev('EEEEE', 'GENES'), 'acaca');
  assert.equal(ev('SPEED', 'ERASE'), 'pappa');
  assert.equal(ev('LLAMA', 'ALELO'), 'pcpaa'); // dos L en la respuesta: una exacta y otra presente; sólo una A
  assert.deepEqual(E.evaluate('ABBEY', 'BABES'), ['present', 'present', 'correct', 'correct', 'absent']);
  assert.deepEqual(E.evaluate('BOOST', 'ROBOT'), ['present', 'correct', 'present', 'absent', 'correct']);
  assert.deepEqual(E.evaluate('ÑAÑAS', 'NIÑAS'), ['absent', 'absent', 'correct', 'correct', 'correct']);
});
test('teclado: se queda el mejor estado', () => {
  const k = E.keyStates(['SPEED', 'ERASE'], 'ERASE');
  assert.equal(k.E, 'correct'); assert.equal(k.P, 'absent'); assert.equal(k.S, 'correct'); assert.equal(k.D, 'absent');
});
test('normalización de acentos, Ñ y Ç', () => {
  assert.equal(E.normalize('codón', 'es'), 'CODON');
  assert.equal(E.normalize('niñas', 'es'), 'NIÑAS');
  assert.equal(E.normalize('pingüe', 'es'), 'PINGUE');
  assert.equal(E.normalize('codão', 'pt'), 'CODAO');
  assert.equal(E.normalize('ração', 'pt'), 'RACAO');
  assert.equal(E.normalize('ñ', 'pt'), 'N');
  assert.equal(E.isLetter('Ñ', 'es'), true); assert.equal(E.isLetter('Ñ', 'en'), false); assert.equal(E.isLetter('1', 'es'), false);
});
test('reto diario: mismo día, mismo reto; cambia a medianoche local', () => {
  const X = '2027-01-01'; // época fija para la prueba: la real (E.EPOCH) puede moverse antes del lanzamiento
  assert.equal(E.dayNumber(E.EPOCH), 1);
  assert.equal(E.dayNumber('2027-01-01', X), 1);
  assert.equal(E.dayNumber('2027-01-02', X), 2);
  assert.equal(E.dayNumber('2027-12-31', X), 365);
  assert.equal(E.dayNumber('2028-03-01', X), 426); // 2028 es bisiesto
  assert.equal(E.dayNumber(new Date(2027, 0, 5, 0, 0, 1), X), 5);
  assert.equal(E.dayNumber(new Date(2027, 0, 5, 23, 59, 59), X), 5);
  assert.equal(E.dayNumber(new Date(2027, 0, 6, 0, 0, 0), X), 6);
  assert.equal(E.dayNumber(new Date(2027, 2, 28, 12)), E.dayNumber(new Date(2027, 2, 27, 12)) + 1); // cambio de hora en Europa
  assert.equal(E.dayNumber(new Date(2027, 9, 31, 12)), E.dayNumber(new Date(2027, 9, 30, 12)) + 1);
  const order = ['a', 'b', 'c'];
  assert.equal(E.dailyId(order, 1), 'a'); assert.equal(E.dailyId(order, 3), 'c'); assert.equal(E.dailyId(order, 4), 'a'); assert.equal(E.dailyId(order, 0), 'c'); assert.equal(E.dailyId(order, -1), 'b');
  assert.equal(E.msToNextDay(new Date(2027, 0, 5, 23, 59, 0)), 60000);
});
test('partida: intentos no válidos no consumen fila; victoria y derrota', () => {
  const valid = w => ['GENES', 'CODON', 'CLONE', 'HELIX'].includes(w);
  let g = E.newGame({ mode: 'daily', lang: 'en', id: 'x', norm: 'HELIX', day: 3 });
  for (const c of 'GEN') g = E.typeLetter(g, c);
  let r = E.submit(g, 'HELIX', valid); assert.equal(r.error, 'short'); assert.equal(r.game.guesses.length, 0);
  for (const c of 'OM1') g = E.typeLetter(g, c);
  assert.equal(g.current, 'GENOM');
  g = E.typeLetter(g, 'E'); assert.equal(g.current, 'GENOM'); // no pasa de 5 letras
  r = E.submit(g, 'HELIX', valid); assert.equal(r.error, 'unknown'); assert.equal(r.game.guesses.length, 0); assert.equal(r.game.current, 'GENOM');
  g = E.backspace(E.backspace(g)); assert.equal(g.current, 'GEN');
  for (const c of 'ES') g = E.typeLetter(g, c);
  r = E.submit(g, 'HELIX', valid); assert.equal(r.error, null); g = r.game; assert.equal(g.guesses.length, 1); assert.equal(g.status, 'playing');
  for (const c of 'HELIX') g = E.typeLetter(g, c);
  g = E.submit(g, 'HELIX', valid).game; assert.equal(g.status, 'won'); assert.equal(g.guesses.length, 2);
  assert.equal(E.typeLetter(g, 'A').current, ''); assert.equal(E.submit(g, 'HELIX', valid).error, 'over');
  let l = E.newGame({ mode: 'practice', lang: 'en', id: 'x', norm: 'HELIX' });
  for (let i = 0; i < 6; i++) { for (const c of 'CODON') l = E.typeLetter(l, c); l = E.submit(l, 'HELIX', valid).game; }
  assert.equal(l.status, 'lost'); assert.equal(l.guesses.length, 6);
});
test('estadísticas y rachas', () => {
  const mk = (mode, day, n, status, hint = false) => ({ mode, day, status, hint, guesses: Array(n).fill('AAAAA') });
  let s = E.emptyStats();
  s = E.recordResult(s, mk('daily', 10, 3, 'won'), 'genetics');
  s = E.recordResult(s, mk('daily', 11, 5, 'won', true), 'genetics');
  assert.equal(s.streak, 2); assert.equal(s.best, 2); assert.equal(s.played, 2); assert.equal(s.hints, 1); assert.deepEqual(s.dist, [0, 0, 1, 0, 1, 0]); assert.equal(s.cats.genetics, 2);
  s = E.recordResult(s, mk('practice', null, 2, 'won'), 'proteomics');
  assert.equal(s.streak, 2, 'la práctica no toca la racha'); assert.equal(s.played, 3);
  s = E.recordResult(s, mk('daily', 13, 4, 'won'), 'dna-rna');
  assert.equal(s.streak, 1, 'un día saltado reinicia la racha'); assert.equal(s.best, 2);
  s = E.recordResult(s, mk('daily', 14, 6, 'lost'), 'dna-rna');
  assert.equal(s.streak, 0); assert.equal(s.best, 2); assert.equal(s.won, 4); assert.equal(s.played, 5);
  assert.equal(E.winRate(s), 80); assert.equal(E.avgAttempts(s), (3 + 5 + 2 + 4) / 4);
  let u = E.recordResult(E.emptyStats(), mk('daily', 30, 2, 'won'));
  u = E.recordResult(u, mk('daily', 31, 2, 'won')); u = E.recordResult(u, mk('daily', 31, 4, 'won'));
  assert.equal(u.streak, 2, 'el mismo día en otro idioma no suma racha');
  u = E.recordResult(u, mk('daily', 31, 6, 'lost')); assert.equal(u.streak, 2, 'perder en otro idioma tras ganar hoy no rompe la racha');
  const t = E.recordResult(E.emptyStats(), mk('daily', 20, 1, 'won'));
  assert.equal(E.liveStreak(t, 20), 1); assert.equal(E.liveStreak(t, 21), 1); assert.equal(E.liveStreak(t, 22), 0);
  assert.equal(E.winRate(E.emptyStats()), 0); assert.equal(E.avgAttempts(E.emptyStats()), 0);
});
test('compartir: sin letras ni respuesta', () => {
  const g = { mode: 'daily', day: 128, status: 'won', guesses: ['CLONE', 'CODON'] };
  const txt = E.shareText(g, 'CODON', { title: 'Macrogen GeneWord', categoryLabel: 'Molecular Biology', tagline: 'Decode the language of life.', url: 'https://www.macrogen-es.com/recursos/geneword' });
  assert.match(txt, /GeneWord #128/); assert.match(txt, /2\/6 · Molecular Biology/); assert.match(txt, /🟩🟩🟩🟩🟩/);
  assert.ok(!/CODON|CLONE/i.test(txt));
  const lost = E.shareText({ mode: 'practice', day: null, status: 'lost', guesses: Array(6).fill('CLONE') }, 'CODON', { title: 'T', tagline: 't', url: 'u', highContrast: true });
  assert.match(lost, /X\/6/); assert.ok(!lost.includes('#')); assert.ok(lost.includes('🟧'));
});
test('práctica: evita repetir y respeta filtros', () => {
  const es = [{ id: 'a', category: 'x', difficulty: 1 }, { id: 'b', category: 'x', difficulty: 2 }, { id: 'c', category: 'y', difficulty: 1 }];
  for (let i = 0; i < 30; i++) assert.equal(E.pickPractice(es, { recent: ['a', 'b'] }).id, 'c');
  for (let i = 0; i < 30; i++) assert.equal(E.pickPractice(es, { category: 'x', difficulty: 2 }).id, 'b');
  assert.ok(E.pickPractice(es, { category: 'zzz' }));
  for (let i = 0; i < 30; i++) assert.notEqual(E.pickPractice(es, { exclude: ['a'] }).id, 'a');
  assert.deepEqual(E.pushRecent(['a', 'b'], 'a', 5), ['b', 'a']);
  assert.equal(E.pushRecent(['a', 'b', 'c'], 'd', 5).length, 3);
});
