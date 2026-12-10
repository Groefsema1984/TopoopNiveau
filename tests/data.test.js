// Controleert de kaartdata: elke plek in een set bestaat, heeft een vorm en een labelpunt,
// en binnen een set komt geen naam dubbel voor (anders zijn meerkeuzevragen niet eerlijk).
const fs = require('fs'), path = require('path'), assert = require('assert');
let fout = 0; const DATA = {};
global.TOPO_DATA = d => { DATA[d.id] = d; };
for (const g of ['nl', 'eu', 'wereld']) require(path.join(__dirname, '..', 'data', g + '.js'));
const CATS = ['deel', 'land', 'hoofdstad', 'plaats', 'water', 'zee', 'gebied', 'landschap'];
const naamPerId = {};
for (const [gid, g] of Object.entries(DATA)) {
  const setIds = new Set();
  for (const l of g.lagen) for (const s of l.sets) {
    const t = (c, m) => { if (!c) { fout++; console.log('FOUT', gid, s.id, m); } };
    t(!setIds.has(s.id), 'set-id dubbel'); setIds.add(s.id);
    t(s.items.length >= 3, 'te weinig plekken: ' + s.items.length);
    t(s.vb && s.vb.length === 4 && s.vb[2] > 0 && s.vb[3] > 0, 'geen kader');
    const namen = new Set();
    for (const id of s.items) {
      const it = g.items[id]; t(it, 'onbekende plek ' + id); if (!it) continue;
      t(!namen.has(it.n), 'naam dubbel in set: ' + it.n); namen.add(it.n);
    }
  }
  for (const [id, it] of Object.entries(g.items)) {
    const t = (c, m) => { if (!c) { fout++; console.log('FOUT', gid, id, m); } };
    t(CATS.includes(it.c), 'onbekende categorie ' + it.c);
    t(it.lp && it.lp.length === 2 && it.lp.every(Number.isFinite), 'geen labelpunt');
    if (it.v === 'punt') t(it.p && it.p.every(Number.isFinite), 'punt zonder plek');
    else t(it.g && it.g.length && it.g.every(r => r.length >= 4), 'lege vorm');
    // dezelfde plek in twee gebieden moet dezelfde naam hebben, anders klopt de gedeelde voortgang niet
    if (naamPerId[id] && naamPerId[id] !== it.n) t(false, 'andere naam in ander gebied: ' + naamPerId[id] + ' / ' + it.n);
    naamPerId[id] = it.n;
  }
  console.log(gid, Object.keys(g.items).length, 'plekken,', setIds.size, 'sets');
}
// geen gebieden die geen land zijn tussen de landen, en de schoolnamen
const W = DATA.wereld.items;
for (const a3 of ['GGY', 'JEY', 'IMN', 'ALD', 'HKG', 'MAC']) if (W['land:' + a3]) { fout++; console.log('FOUT geen land:', a3); }
const euSet = DATA.wereld.lagen[1].sets.find(s => s.id === 'w-2-europa').items, azSet = DATA.wereld.lagen[1].sets.find(s => s.id === 'w-2-azie').items;
for (const a3 of ['CYP', 'TUR']) if (!euSet.includes('land:' + a3) || !azSet.includes('land:' + a3)) { fout++; console.log('FOUT', a3, 'hoort in Europa en Azië'); }
if (W['land:CHN'].n !== 'China') { fout++; console.log('FOUT China heet', W['land:CHN'].n); }
// overlappende gebieden (ov) verwijzen naar bestaande plekken, en nooit tussen landen/provincies (enclaves zijn geen overlap)
for (const g of Object.values(DATA)) for (const [id, it] of Object.entries(g.items)) for (const o of it.ov || [])
  if (!g.items[o] || (it.c === 'land' && g.items[o].c === 'land')) { fout++; console.log('FOUT ov', id, o); }
assert.strictEqual(fout, 0, fout + ' fouten in de kaartdata');
console.log('kaartdata in orde');
