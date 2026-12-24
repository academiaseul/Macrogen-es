// Genera assets/geneword/data/ a partir de _private/geneword/sources/.
// source_name (glosario de referencia para la revisión) NO se publica: nadie ha comprobado aún cada término contra su fuente.
// Uso: node _private/geneword/build-data.mjs   (desde la raíz del repositorio)
import fs from 'node:fs';
import { normalize, LETTERS } from '../../assets/geneword/engine.js';

const SRC = new URL('./sources/', import.meta.url), OUT = new URL('../../assets/geneword/data/', import.meta.url);
const LANGS = ['es', 'en', 'pt'], LEN = 5;
const CATS = ['genetics', 'genomics', 'molecular-biology', 'dna-rna', 'cell-biology', 'microbiology', 'biotechnology', 'bioinformatics', 'proteomics', 'sequencing', 'lab-techniques', 'oligo-synthesis', 'evolution', 'diagnostics'];
const SVC = ['none', 'sanger', 'wps', 'wgs', 'wes', 'rnaseq', 'singlecell', 'metagenomics', 'epigenome', 'fragments', 'identification', 'cellline', 'microarrays', 'bioinformatics', 'oligos-dna', 'oligos-rna', 'peptides', 'genesynthesis', 'primer-designer', 'read-calculator'];
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const errors = [], built = {};

for (const lang of LANGS) {
  const vocab = JSON.parse(fs.readFileSync(new URL(`vocab-${lang}.json`, SRC), 'utf8'));
  const seen = new Set(), entries = [];
  for (const e of vocab) {
    const n = normalize(e.answer, lang), bad = m => errors.push(`${lang} ${e.answer}: ${m}`);
    if ([...n].length !== LEN || [...n].some(c => !LETTERS[lang].includes(c))) { bad('no tiene 5 letras válidas tras normalizar (' + n + ')'); continue; }
    if (e.norm !== n) bad('norm no coincide: ' + e.norm + ' / ' + n);
    if (seen.has(n)) { bad('repetida'); continue; } seen.add(n);
    if (!CATS.includes(e.category)) bad('categoría desconocida ' + e.category);
    if (!SVC.includes(e.service)) bad('servicio desconocido ' + e.service);
    if (![1, 2, 3].includes(e.difficulty)) bad('dificultad ' + e.difficulty);
    for (const k of ['definition', 'context', 'hint', 'related', 'source_name']) if (!e[k] || !String(e[k]).trim()) bad('falta ' + k);
    if (normalize(e.hint, lang).split(/[^A-ZÑ]+/).includes(n)) bad('la pista contiene la respuesta');
    entries.push({ id: `${lang}-${n.toLowerCase()}`, a: e.answer, n, c: e.category, d: e.difficulty, def: e.definition, ctx: e.context, hint: e.hint, rel: e.related.charAt(0).toUpperCase() + e.related.slice(1), svc: e.service === 'none' ? '' : e.service });
  }
  entries.sort((x, y) => x.id < y.id ? -1 : 1);
  // orden del reto diario: sólo se añade al final, para no cambiar retos ya publicados
  let daily = [];
  try { daily = JSON.parse(fs.readFileSync(new URL(`answers-${lang}.json`, OUT), 'utf8')).daily.filter(id => entries.some(e => e.id === id)); } catch (e) {}
  const fresh = entries.map(e => e.id).filter(id => !daily.includes(id));
  built[lang] = { entries, daily, fresh, isNew: daily.length === 0 };
  built[lang].daily = daily.concat(shuffle(fresh, rng(lang.charCodeAt(0) * 7919 + lang.charCodeAt(1) * 104729 + daily.length)));
  const guesses = new Set(fs.readFileSync(new URL(`guesses-${lang}.txt`, SRC), 'utf8').split(/\s+/).filter(Boolean).map(w => normalize(w, lang)).filter(w => [...w].length === LEN && [...w].every(c => LETTERS[lang].includes(c))));
  entries.forEach(e => guesses.add(e.n));
  built[lang].guesses = [...guesses].sort();
}
// En la primera generación, evita que dos idiomas tengan la misma palabra el mismo día
const norm = (lang, i) => built[lang].daily[i] && built[lang].daily[i].slice(3);
for (const lang of LANGS.slice(1)) { if (!built[lang].isNew) continue; const d = built[lang].daily;
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < d.length; i++) { const clash = LANGS.some(o => o !== lang && LANGS.indexOf(o) < LANGS.indexOf(lang) && norm(o, i) === d[i].slice(3)); if (clash) { const j = (i + 1) % d.length; [d[i], d[j]] = [d[j], d[i]]; } } }

// Coreano: mismas respuestas y mismo orden diario que el inglés; las fichas, en coreano (sources/vocab-ko.json).
// No tiene lista de intentos propia: usa la inglesa (engine.js → WORDS).
{
  const ko = JSON.parse(fs.readFileSync(new URL('vocab-ko.json', SRC), 'utf8')), byN = new Map(ko.map(e => [e.norm, e])), entries = [];
  for (const en of built.en.entries) {
    const k = byN.get(en.n), bad = m => errors.push(`ko ${en.a}: ${m}`);
    if (!k) { bad('falta la ficha en coreano'); continue; }
    for (const f of ['definition', 'context', 'hint', 'related']) if (!k[f] || !String(k[f]).trim()) bad('falta ' + f);
    if (String(k.hint).toUpperCase().includes(en.n)) bad('la pista contiene la respuesta');
    entries.push({ id: 'ko-' + en.n.toLowerCase(), a: en.a, n: en.n, c: en.c, d: en.d, def: k.definition, ctx: k.context, hint: k.hint, rel: k.related, svc: en.svc });
  }
  for (const e of ko) if (!built.en.entries.some(x => x.n === e.norm)) errors.push(`ko ${e.norm}: no existe en inglés`);
  built.ko = { entries, daily: built.en.daily.map(id => 'ko-' + id.slice(3)), fresh: [], guesses: null };
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
for (const lang of [...LANGS, 'ko']) { const b = built[lang];
  fs.writeFileSync(new URL(`answers-${lang}.json`, OUT), JSON.stringify({ v: 1, lang, len: LEN, entries: b.entries, daily: b.daily }) + '\n');
  if (b.guesses) fs.writeFileSync(new URL(`guesses-${lang}.txt`, OUT), b.guesses.join('\n') + '\n');
  console.log(lang, b.entries.length, 'respuestas ·', b.guesses ? b.guesses.length : 'lista inglesa de', 'palabras admitidas ·', b.fresh.length, 'nuevas en el orden diario');
}
