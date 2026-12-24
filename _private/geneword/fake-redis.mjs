// Redis simulado en memoria con los comandos que usa api/geneword.js (pruebas y servidor local).
export function fakeRedis() {
  const kv = new Map(), z = new Map(), h = new Map();
  const zs = k => z.get(k) || z.set(k, new Map()).get(k), hs = k => h.get(k) || h.set(k, new Map()).get(k);
  const sorted = k => [...zs(k)].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? 1 : -1));
  const run = ([cmd, k, ...a]) => {
    switch (cmd) {
      case 'INCR': { const v = (Number(kv.get(k)) || 0) + 1; kv.set(k, v); return v; }
      case 'TTL': return kv.has(k + '#ttl') ? 3600 : -1;
      case 'EXPIRE': kv.set(k + '#ttl', 1); return 1;
      case 'DEL': { kv.delete(k + '#ttl'); const had = h.delete(k) || z.delete(k) || kv.delete(k); return had ? 1 : 0; }
      case 'HSET': hs(k).set(String(a[0]), String(a[1])); return 1;
      case 'HSETNX': if (hs(k).has(String(a[0]))) return 0; hs(k).set(String(a[0]), String(a[1])); return 1;
      case 'HVALS': return [...hs(k).values()];
      case 'HMGET': return a.map(f => hs(k).get(String(f)) ?? null);
      case 'HDEL': return hs(k).delete(String(a[0])) ? 1 : 0;
      case 'ZADD': { const nx = a[0] === 'NX', [sc, m] = nx ? a.slice(1) : a; if (nx && zs(k).has(m)) return 0; zs(k).set(m, Number(sc)); return 1; }
      case 'ZREM': return zs(k).delete(a[0]) ? 1 : 0;
      case 'ZSCORE': return zs(k).has(a[0]) ? String(zs(k).get(a[0])) : null;
      case 'ZREVRANK': { const i = sorted(k).findIndex(x => x[0] === a[0]); return i < 0 ? null : i; }
      case 'ZREVRANGE': return sorted(k).slice(a[0], a[1] + 1).flatMap(([m, s]) => [m, String(s)]);
      default: throw new Error('comando no simulado ' + cmd);
    }
  };
  let failNext = 0;
  return {
    conf: { url: 'http://fake-redis', token: 'x' },
    failAfter(n) { failNext = n; },   // la n-ésima petición siguiente falla (para probar cortes a medias)
    async fetch(url, o) { if (failNext && --failNext === 0) return { ok: false, status: 503, json: async () => ({}) }; return { ok: true, json: async () => JSON.parse(o.body).map(c => ({ result: run(c) })) }; },
    zset: k => zs(k), keys: () => [...kv.keys(), ...z.keys(), ...h.keys()]
  };
}
