// Feitencheck (kwaliteitsronde 14-12, stap 2): controleert de feiten die de app zelf kan narekenen.
// 1. Ligt een plaats echt in het gebied dat bij "in" staat (koppelvraag "In welke provincie ligt ...")?
// 2. Noemt de tip een provincie of land waar de plek niet in ligt ("Hoofdstad van X", "in X")?
// 3. Dezelfde naam twee keer in één set (dan is "Wijs X aan" niet eenduidig).
// Gebruik: node tools/feitencheck.js [--streng]
const fs = require('fs'), path = require('path');
const laad = f => { let d; new Function('TOPO_DATA', fs.readFileSync(path.join(__dirname, '..', 'data', f + '.js'), 'utf8'))(x => d = x); return d; };
const binnen = (x, y, ring) => { let c = false; for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) { const xi = ring[i], yi = ring[i + 1], xj = ring[j], yj = ring[j + 1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const inVlak = (p, it) => it.g.some(r => binnen(p[0], p[1], r));
const afst = (p, it) => { let m = 1e9; for (const r of it.g) for (let i = 0; i < r.length - 2; i += 2) { const ax = r[i], ay = r[i + 1], bx = r[i + 2], by = r[i + 3], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(p[0] - ax - t * dx, p[1] - ay - t * dy)); } return m; };
const fouten = [];
for (const f of ['nl', 'eu', 'wereld']) {
  const d = laad(f), I = d.items;
  // 1. punt in gebied (kleine marge voor kustplaatsen: plekken op de rand tellen als binnen)
  for (const [id, it] of Object.entries(I)) {
    if (!it.p || !it.in || !I[it.in] || I[it.in].v !== 'poly') continue;
    if (!inVlak(it.p, I[it.in]) && afst(it.p, I[it.in]) > 6) fouten.push(f + '\tligging\t' + id + '\t' + it.n + ' ligt niet in ' + I[it.in].n);
  }
  // 2. tip noemt een gebied ("Hoofdstad van X", "in X") waar het punt niet in of vlakbij ligt
  const vlakken = Object.entries(I).filter(([, it]) => it.v === 'poly' && /^(prov|land):/.test(Object.keys(I).find(k => I[k] === it) || ''));
  for (const [id, it] of Object.entries(I)) {
    if (!it.p || !it.tip) continue;
    for (const [vid, v] of vlakken) {
      const re = new RegExp('(Hoofdstad van|[Ii]n|[Ll]igt in) (het (noorden|zuiden|oosten|westen|midden) van )?' + v.n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b');
      if (re.test(it.tip) && !inVlak(it.p, v) && afst(it.p, v) > 6) fouten.push(f + '\ttip\t' + id + '\t' + it.n + ': tip noemt ' + v.n + ' maar ligt daar niet: ' + it.tip);
    }
  }
  // 3. dubbele namen in één set
  for (const l of d.lagen) for (const s of l.sets) {
    const gezien = {};
    for (const i of s.items) { const n = I[i] && I[i].n; if (!n) continue; if (gezien[n]) fouten.push(f + '\tdubbel\t' + s.id + '\t' + n + ' (' + gezien[n] + ', ' + i + ')'); gezien[n] = i; }
  }
}
console.log(fouten.join('\n'));
console.log('feitencheck: ' + fouten.length + ' meldingen');
if (process.argv.includes('--streng') && fouten.length) process.exit(1);
