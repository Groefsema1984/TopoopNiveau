// Test de oefenmotor: beheersing, herhalen, adaptief kiezen en het nakijken van getypte namen.
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const code = fs.readFileSync(path.join(__dirname, '..', 'src', 'motor.js'), 'utf8') +
  '\n;globalThis.T = { get S() { return S; }, stap, noteer, toetsGoed, isDue, pctGekend, pctGevuld, kiesRonde, keur, norm, vorm, DAG };';
const opslag = {};
const ctx = { BOUW: 'test', gezinEvent() { }, gezinVuil() { }, sync() { }, console, Math, Date, JSON, Object, Set, String, Array, Promise, setTimeout: () => 0,
  localStorage: { getItem: k => opslag[k] || null, setItem: (k, v) => { opslag[k] = v; } },
  document: { createElement: () => ({}), body: { appendChild() { } }, querySelector: () => null }, window: {} };
vm.createContext(ctx); vm.runInContext(code, ctx);
const T = ctx.T; let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

// beheersing
ok(T.stap('a') === 0, 'nieuw');
T.noteer('a', true); ok(T.stap('a') === 1, 'één keer goed is bezig');
T.noteer('a', true); ok(T.stap('a') === 2, 'twee keer achter elkaar goed is gekend');
T.noteer('a', true); ok(T.stap('a') === 2, 'meteen nog eens goed maakt het nog niet beheerst');
T.S.w.a.due = Date.now() - 1; ok(T.isDue('a'), 'na de wachttijd moet hij herhaald worden');
T.noteer('a', true); ok(T.stap('a') === 3, 'goed bij herhalen is beheerst');
T.noteer('a', false); ok(T.stap('a') === 1, 'fout zet terug naar bezig');
T.toetsGoed('b'); ok(T.stap('b') === 3, 'goed in de toets is beheerst');
ok(T.pctGekend(['a', 'b', 'c', 'd']) === 25, 'percentage gekend');
ok(T.pctGevuld(['b']) === 100, 'kaart gevuld');

// adaptief: nooit meer dan 4 nieuwe plekken tegelijk, nooit twee keer dezelfde achter elkaar
const ids = Array.from({ length: 30 }, (_, i) => 'p' + i);
for (let k = 0; k < 50; k++) {
  const r = T.kiesRonde(ids, 12);
  ok(new Set(r).size <= 4, 'hooguit 4 nieuwe plekken in een eerste ronde');
  ok(r.every((x, i) => i === 0 || r[i - 1] !== x), 'niet twee keer dezelfde achter elkaar');
}
ok(T.vorm('p0') === 'ben', 'een nieuwe plek begint met kiezen uit vier namen');

// nakijken van getypte namen
const it = { n: "'s-Hertogenbosch", alt: ['Den Bosch'] };
ok(T.keur('den bosch', it) === 'goed', 'andere naam telt goed');
ok(T.keur('s hertogenbosch', it) === 'goed', 'leestekens maken niet uit');
ok(T.keur('Kyiv', { n: 'Kyiv' }) === 'goed', 'y en ij');
ok(T.keur('Grooningen', { n: 'Groningen' }) === 'bijna', 'kleine tikfout is bijna');
ok(T.keur('Zwolle', { n: 'Groningen' }) === 'fout', 'andere plaats is fout');
ok(T.keur('Mönchen', { n: 'München' }) !== 'goed', 'geen valse goedkeuring');
ok(T.keur('Ierland', { n: 'Ierland (eiland)' }) === 'goed', 'deel tussen haakjes mag weg');
ok(T.keur('Ierland (eiland)', { n: 'Ierland (eiland)' }) === 'goed', 'met haakjes mag ook');
const gb = { items: { a: { n: 'Gambia' }, b: { n: 'Zambia' } } };
ok(T.keur('Zambia', gb.items.a, gb) === 'fout', 'de naam van een andere plek is geen tikfout');
ok(T.keur('Gammbia', gb.items.a, gb) === 'bijna', 'een echte tikfout blijft bijna');

// echte data: andere schrijfwijzen die goed moeten zijn
const DATA = {}; const c2 = { TOPO_DATA: d => { DATA[d.id] = d; } }; vm.createContext(c2);
for (const g of ['nl', 'eu', 'wereld']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data', g + '.js'), 'utf8'), c2);
const zoek = (g, naam) => Object.values(DATA[g].items).find(x => x.n === naam);
for (const [g, naam, typ] of [['nl', "'s-Hertogenbosch", 'Den Bosch'], ['nl', 'Biesbosch', 'Biesbos'], ['wereld', 'China', 'china'], ['eu', 'Kyiv', 'Kiev'],
  ['eu', 'Belarus', 'Wit-Rusland'], ['wereld', 'Groenland (eiland)', 'Groenland'], ['eu', 'Weichsel', 'Wisla'], ['wereld', 'Verenigde Staten', 'VS'], ['wereld', 'Sucre', 'La Paz']]) {
  const x = zoek(g, naam); ok(x, 'plek bestaat: ' + naam); ok(T.keur(typ, x, DATA[g]) === 'goed', typ + ' is goed voor ' + naam);
}
console.log(n + ' controles geslaagd');
