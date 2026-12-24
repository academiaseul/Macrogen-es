// Pruebas de los datos generados: node --test _private/geneword/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../../../assets/geneword/engine.js';
import { T, CATS, SERVICES, catLabel, serviceFor, resourceFor } from '../../../assets/geneword/strings.js';

const root = new URL('../../../', import.meta.url);
const load = lang => ({ a: JSON.parse(fs.readFileSync(new URL(`assets/geneword/data/answers-${lang}.json`, root), 'utf8')), g: new Set(fs.readFileSync(new URL(`assets/geneword/data/guesses-${E.WORDS[lang]}.txt`, root), 'utf8').split(/\r?\n/).filter(Boolean)) });

for (const lang of E.LANGS) {
  const { a, g } = load(lang);
  test(`${lang}: respuestas válidas, únicas y admitidas como intento`, () => {
    assert.ok(a.entries.length >= 80, 'al menos 80 respuestas');
    const seen = new Set();
    for (const e of a.entries) {
      assert.equal(E.normalize(e.a, lang), e.n, e.a);
      assert.equal([...e.n].length, 5, e.a);
      assert.ok([...e.n].every(c => E.LETTERS[lang].includes(c)), e.a);
      assert.ok(!seen.has(e.n), 'repetida ' + e.n); seen.add(e.n);
      assert.ok(g.has(e.n), 'no admitida como intento: ' + e.n);
      assert.ok(CATS[e.c], 'categoría ' + e.c);
      assert.ok([1, 2, 3].includes(e.d));
      for (const k of ['def', 'ctx', 'hint', 'rel']) assert.ok(e[k] && e[k].trim(), e.a + ' sin ' + k);
      assert.ok(!E.normalize(e.hint, lang).split(/[^A-ZÑ]+/).includes(e.n), 'la pista revela ' + e.a);
      assert.ok(e.svc === '' || SERVICES[e.svc], 'servicio ' + e.svc);
    }
  });
  test(`${lang}: el orden diario recorre todas las respuestas una vez`, () => {
    assert.equal(a.daily.length, a.entries.length);
    assert.deepEqual([...a.daily].sort(), a.entries.map(e => e.id).sort());
  });
  test(`${lang}: palabras admitidas normalizadas y de cinco letras`, () => {
    assert.ok(g.size > 3000);
    for (const w of g) assert.ok([...w].length === 5 && [...w].every(c => E.LETTERS[lang].includes(c)), w);
  });
  test(`${lang}: los enlaces de cada término apuntan a páginas que existen`, () => {
    for (const e of a.entries) for (const o of [serviceFor(e, lang), resourceFor(e, lang)]) if (o) { assert.ok(fs.existsSync(new URL(o.path + '.html', root)), o.path); assert.ok(o.label); }
  });
}
test('los tres idiomas tienen las mismas claves de interfaz', () => {
  const k = l => Object.keys(T[l]).sort().join();
  assert.equal(k('es'), k('en')); assert.equal(k('es'), k('pt'));
  for (const l of E.LANGS) assert.equal(T[l].won.length, E.ROWS);
});
test('coreano: mismas palabras y mismo orden que el inglés, con fichas en coreano', () => {
  const en = load('en').a, ko = load('ko').a;
  assert.deepEqual(ko.daily, en.daily.map(id => 'ko-' + id.slice(3)));
  assert.deepEqual(ko.entries.map(e => e.n), en.entries.map(e => e.n));
  for (const e of ko.entries) { assert.ok(/[\uAC00-\uD7A3]/.test(e.def) && /[\uAC00-\uD7A3]/.test(e.hint), e.a + ' sin texto coreano'); assert.ok(!e.hint.toUpperCase().includes(e.n), 'la pista revela ' + e.a); }
});
test('categorías, servicios y lecturas tienen etiqueta en los cuatro idiomas', () => {
  for (const l of E.LANGS) { for (const c of Object.keys(CATS)) assert.ok(catLabel(c, l)); for (const s of Object.keys(SERVICES)) { assert.ok(serviceFor({ svc: s }, l).label, s + ' ' + l); assert.ok(resourceFor({ svc: s, c: '' }, l).label); } }
});
test('la página usa sólo claves de texto que existen', () => {
  const html = fs.readFileSync(new URL('recursos/geneword.html', root), 'utf8');
  for (const m of html.matchAll(/data-gw(?:-aria|-title)?="([^"]+)"/g)) assert.ok(typeof T.es[m[1]] === 'string', m[1]);
});
test('los primeros 60 retos diarios no coinciden entre idiomas', () => {
  const own = ['es', 'en', 'pt'], d = Object.fromEntries(own.map(l => [l, load(l).a.daily]));
  for (let i = 0; i < 60; i++) assert.equal(new Set(own.map(l => d[l][i].slice(3))).size, 3, 'día ' + (i + 1));
});
