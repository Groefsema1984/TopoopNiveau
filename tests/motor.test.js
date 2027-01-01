// Test de oefenmotor: beheersing, herhalen, adaptief kiezen en het nakijken van getypte namen.
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const spel = fs.readFileSync(path.join(__dirname, '..', 'src', 'spel.js'), 'utf8');   // soortWoord(): het woord onder het typvak
const code = fs.readFileSync(path.join(__dirname, '..', 'src', 'motor.js'), 'utf8') + '\n;' + spel.slice(spel.indexOf('const SOORT_EILAND'), spel.indexOf('function soortNaam')) +
  '\n;globalThis.T = { get S() { return S; }, stap, noteer, toetsGoed, isDue, pctGekend, pctGevuld, kiesRonde, keur, zonderLw, norm, besteNaam, spelTip, jijTip, vorm, DAG, ovHerhaalBeurt, ovAfgerond };';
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

// adaptief: weinig nieuwe plekken tegelijk (een eerste ronde hooguit 6), en elke plek hooguit één keer per ronde (regel Sander 12-12)
const ids = Array.from({ length: 30 }, (_, i) => 'p' + i);
for (let k = 0; k < 50; k++) {
  const r = T.kiesRonde(ids, 12);
  ok(r.length <= 6 && r.length >= 1, 'hooguit 6 nieuwe plekken in een eerste ronde');
  ok(new Set(r).size === r.length, 'geen tweeling: elke plek één keer per ronde');
}
const gemengd = Array.from({ length: 20 }, (_, i) => 'm' + i);
gemengd.slice(0, 10).forEach(id => { T.noteer(id, true); T.noteer(id, true); });
for (let k = 0; k < 50; k++) { const r = T.kiesRonde(gemengd, 12); ok(new Set(r).size === r.length && r.length >= 6, 'gemengde ronde zonder tweelingen'); }
ok(T.vorm('p0') === 'ben', 'een nieuwe plek begint met kiezen uit vier namen');

// nakijken van getypte namen
const it = { n: "'s-Hertogenbosch", alt: ['Den Bosch'] };
ok(T.keur('den bosch', it) === 'goed', 'andere naam telt goed');
ok(T.keur('s hertogenbosch', it) === 'goed', 'leestekens maken niet uit');
ok(T.keur('Kyiv', { n: 'Kyiv' }) === 'goed', 'y en ij');
ok(T.keur('het eiland Ierland', { n: 'Ierland (eiland)' }) === 'goed', 'vorm van knop en stem telt goed');
ok(T.keur('Provincie Antwerpen', { n: 'Antwerpen (provincie)' }) === 'goed', 'soortwoord ervoor telt goed');
ok(T.keur('Luxemburg in België', { n: 'Luxemburg (België)' }) === 'goed', 'in België erachter telt goed');
ok(T.keur('eiland Ierland', { n: 'Ierland' }) === 'fout', 'soortwoord alleen weg als het bij de plek hoort');
ok(T.keur('een Noordzee', { n: 'Noordzee' }) === 'goed', 'lidwoord een ervoor mag');
ok(T.zonderLw('de Noordzeee', { n: 'Noordzee' }) === 'Noordzeee', 'spellingstip zonder lidwoord');
ok(!/^de/i.test(T.jijTip(T.zonderLw('de Noordzeee', { n: 'Noordzee' }), 'Noordzee').replace(/<[^>]+>/g, '')), 'lidwoord niet aangestreept in jijTip');
ok(T.besteNaam('de Noordzeee', { n: 'Noordzee' }) === 'Noordzee', 'besteNaam zonder lidwoord');
ok(T.keur('Grooningen', { n: 'Groningen' }) === 'bijna', 'kleine tikfout is bijna');
ok(T.keur('Zwolle', { n: 'Groningen' }) === 'fout', 'andere plaats is fout');
// checkronde 17-12: een lidwoord voor de naam mag
ok(T.keur('de Noordzee', { n: 'Noordzee' }) === 'goed', 'de Noordzee telt goed');
ok(T.keur('het IJsselmeer', { n: 'IJsselmeer' }) === 'goed', 'het IJsselmeer telt goed');
ok(T.keur('de Noordzeee', { n: 'Noordzee' }) === 'bijna', 'lidwoord met tikfout is bijna');
ok(T.keur('Den Haag', { n: 'Den Haag' }) === 'goed', 'Den Haag blijft goed');
ok(T.keur('de Waddenzee', { n: 'Noordzee' }) === 'fout', 'ander water met lidwoord blijft fout');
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
// spelfouten: plek herkend = goed gerekend ('bijna'), met spellingstip
for (const [g, naam, typ] of [['eu', 'Denemarken', 'denem-marken'], ['eu', 'Denemarken', 'Deenemarke'], ['eu', 'Nederland', 'Nederlant'], ['eu', 'Zwitserland', 'Switserlant'],
  ['eu', 'Oostenrijk', 'Oostenreik'], ['eu', 'Griekenland', 'Griekeland'], ['eu', 'Frankrijk', 'Frankreik'], ['eu', 'Tsjechië', 'Tjechie'], ['eu', 'Portugal', 'Portigal'],
  ['nl', 'Groningen', 'groningon'], ['nl', 'Friesland', 'vriesland'], ['eu', 'Hongarije', 'Hongarie'], ['eu', 'Noorwegen', 'Noorwege'], ['eu', 'Verenigd Koninkrijk', 'Verenigd koningkrijk'], ['eu', 'Luxemburg', 'Luxxemburg'], ['eu', 'Ierland', 'Ierlant']]) {
  const x = zoek(g, naam); ok(x, 'plek bestaat: ' + naam); ok(T.keur(typ, x, DATA[g]) === 'bijna', typ + ' telt goed (spelfout) voor ' + naam);
}
// niet te ruim: echt andere plekken of onzin blijven fout
for (const [g, naam, typ] of [['eu', 'Zweden', 'Noorwegen'], ['eu', 'Oostenrijk', 'Australie'], ['eu', 'Duitsland', 'Nederland'], ['eu', 'Ierland', 'IJsland'], ['eu', 'Letland', 'Litouwen'],
  ['eu', 'Slowakije', 'Slovenie'], ['eu', 'Slovenië', 'Slowakije'], ['eu', 'Denemarken', 'Den'], ['nl', 'Utrecht', 'Drenthe'], ['eu', 'Italië', 'Spanje']]) {
  const x = zoek(g, naam); ok(x, 'plek bestaat: ' + naam); ok(T.keur(typ, x, DATA[g]) === 'fout', typ + ' is fout voor ' + naam);
}
// in een gebied mag de naam van elke plek nooit als spelfout van een andere plek tellen
for (const g of ['nl', 'eu', 'wereld']) { const its = Object.values(DATA[g].items); let fout = 0;
  for (const a of its) for (const b of its) if (a !== b && a.n !== b.n && T.norm(a.n.replace(/\s*\(.*\)/, '')) !== T.norm(b.n.replace(/\s*\(.*\)/, '')) && T.keur(b.n, a, DATA[g]) !== 'fout' && [a.n].concat(a.alt || []).indexOf(b.n) < 0 && (b.alt || []).indexOf(a.n) < 0) { fout++; if (fout < 5) console.log('  let op:', g, b.n, '->', a.n); }
  ok(fout === 0, 'geen enkele plek telt als spelfout van een andere plek in ' + g); }
ok(T.besteNaam('Kief', zoek('eu', 'Kyiv')) === 'Kiev', 'tip gebruikt de schrijfwijze die het kind bedoelde');
ok(T.spelTip('denemmarken', 'Denemarken') === 'Denemarken', 'een letter te veel: niets te kleuren');
ok(T.jijTip('Verrenigd', 'Verenigd') === 'Ver<mark class="spelteveel">r</mark>enigd', 'de letter te veel wordt doorgestreept');
ok(T.spelTip('Nederlant', 'Nederland') === 'Nederlan<mark class="spelfout">d</mark>', 'de vergeten letter krijgt een kleur');

// overhoring van school: na de toetsdatum nog eens herhalen na 1 week en na 1 maand
{
  const o = { id: 'o1', datum: '2026-12-01', items: [] };
  ok(T.ovHerhaalBeurt(o, '2026-11-30') === null, 'voor de toets geen herhaalbeurt');
  ok(T.ovHerhaalBeurt(o, '2026-12-05') === null && !T.ovAfgerond(o, '2026-12-05'), 'vlak na de toets nog niets, kaart blijft');
  ok(T.ovHerhaalBeurt(o, '2026-12-08').k === 'w', 'na een week: herhalen');
  T.S.ovher = { 'o1:w': '2026-12-08' };
  ok(T.ovHerhaalBeurt(o, '2026-12-09') === null, 'weekbeurt gedaan: even niets');
  ok(T.ovHerhaalBeurt(o, '2026-12-31').k === 'm', 'na een maand: nog een keer');
  ok(T.ovHerhaalBeurt({ id: 'o2', datum: '2026-12-01' }, '2026-12-31').k === 'm', 'weekbeurt gemist: de maandbeurt komt toch');
  T.S.ovher['o1:m'] = '2026-12-31'; ok(T.ovAfgerond(o, '2027-01-01'), 'beide gedaan: overhoring afgerond');
  ok(T.ovAfgerond({ id: 'o3', datum: '2026-10-01' }, '2026-12-10'), 'na twee maanden vanzelf afgerond');
  ok(T.ovHerhaalBeurt({ id: 'o4', datum: '' }, '2026-12-10') === null && !T.ovAfgerond({ id: 'o4', datum: '' }), 'zonder datum blijft alles zoals het was');
}
// windrichting (Mijn eerste kaart): kort en afgekort telt goed, een andere richting niet (controle 16, 25-12)
{ const no = { n: 'noorden', lw: 'het', alt: ['het noorden'], kort: ['noord', 'N'] }, oo = { n: 'oosten', lw: 'het', alt: ['het oosten'], kort: ['oost', 'O'] }, g = { items: { 'eerste:noorden': no, 'eerste:oosten': oo } };
  for (const x of ['noorden', 'noord', 'N', 'n', 'het noorden']) ok(T.keur(x, no, g) === 'goed', 'windrichting ' + x + ' telt goed');
  for (const x of ['O', 'oost', 'Z', 'W']) ok(T.keur(x, no, g) !== 'goed', 'andere windrichting ' + x + ' telt niet goed');
  // de afkortingsregel zet de tikfoutregel niet uit: plaatsen als Soest en Weesp tellen niet mee als twijfel bij een windrichting
  const we = { id: 'eerste:westen', c: 'gebied', n: 'westen', lw: 'het', alt: ['het westen'], kort: ['west', 'W'] }, h = { items: { 'eerste:oosten': Object.assign({ id: 'eerste:oosten', c: 'gebied' }, oo), 'eerste:westen': we,
    'plaats:nl:soest': { id: 'plaats:nl:soest', c: 'plaats', n: 'Soest' }, 'plaats:nl:weesp': { id: 'plaats:nl:weesp', c: 'plaats', n: 'Weesp' } } };
  ok(T.keur('Sost', h.items['eerste:oosten'], h) === 'bijna', 'Sost is een tikfout voor oost');
  ok(T.keur('Wees', we, h) === 'bijna', 'Wees is een tikfout voor west');
  ok(T.keur('Sost', { id: 'plaats:nl:zeist', c: 'plaats', n: 'Zeist' }, h) === 'fout', 'bij een plaats telt Soest wel als twijfel');
  ok(T.keur('Sost', h.items['plaats:nl:soest'], h) === 'bijna', 'Sost bij Soest blijft bijna: oost telt niet als twijfel');
  ok(T.keur('Wees', h.items['plaats:nl:weesp'], h) === 'bijna', 'Wees bij Weesp blijft bijna: west telt niet als twijfel');
  ok(T.keur('Weesp', we, h) === 'fout', 'precies de naam van een andere plek is fout bij westen'); }
// het soortwoord onder het typvak mag erbij (nakijkronde 16, 27-12), maar alleen het woord dat bij deze plek hoort
{ const pu = { id: 'prov:utrecht', c: 'land', n: 'Utrecht' }, su = { id: 'plaats:nl:utrecht', c: 'plaats', n: 'Utrecht' };
  const g2 = { items: { 'prov:utrecht': pu, 'plaats:nl:utrecht': su } };
  ok(T.keur('provincie Utrecht', pu, g2) === 'goed' && T.keur('de provincie Utrecht', pu, g2) === 'goed', 'provincie Utrecht bij de provincie');
  ok(T.keur('stad Utrecht', pu, g2) === 'fout' && T.keur('provincie Utrecht', su, g2) === 'fout', 'het verkeerde soortwoord blijft fout');
  ok(T.keur('stad Utrecht', su, g2) === 'goed', 'stad Utrecht bij de stad');
  ok(T.keur('rivier de Rijn', { id: 'nl:rijn', c: 'water', n: 'Rijn' }) === 'goed', 'rivier de Rijn');
  ok(T.keur('Rijn rivier', { id: 'nl:rijn', c: 'water', n: 'Rijn' }) === 'goed', 'Rijn rivier');
  ok(T.keur('Saharawoestijn', { id: 'gebied:sahara', c: 'gebied', n: 'Sahara' }) === 'goed', 'Saharawoestijn');
  ok(T.keur('Alpengebergte', { id: 'berg:alpen', c: 'gebied', n: 'Alpen' }) === 'goed', 'Alpengebergte');
  ok(T.keur('eiland Texel', { id: 'nl:texel', c: 'gebied', n: 'Texel' }) === 'goed', 'eiland Texel');
  ok(T.keur('Luxemburg-Stad', { id: 'plaats:lu:luxemburg', c: 'hoofdstad', n: 'Luxemburg' }) === 'goed', 'Luxemburg-Stad bij de hoofdstad');
  ok(T.keur('Luxemburg-Stad', { id: 'land:LUX', c: 'land', n: 'Luxemburg' }) === 'fout', 'maar niet bij het land');
  ok(T.keur('Neder', { id: 'land:NLD', c: 'land', n: 'Nederland' }) === 'fout', 'land valt achteraan nooit weg');
  ok(T.keur('Belgisch Limburg', { id: 'regio:be:limburg-belgie', c: 'regio', n: 'Limburg (België)' }) === 'goed', 'Belgisch Limburg');
  ok(T.keur('Dat is de Maas', { id: 'nl:maas', c: 'water', n: 'Maas' }) === 'goed', 'Dat is de Maas');
  ok(T.keur('St. Maarten', { id: 'kon:sint-maarten', c: 'gebied', n: 'Sint Maarten' }) === 'goed', 'St. is Sint'); }
// lijkt op de naam, maar is een andere plek: fout, geen 'bijna' (keuring 16, 27-12)
{ const ny = { id: 'zee:noordelijke-ijszee', c: 'zee', n: 'Noordelijke IJszee', niet: ['Zuidelijke IJszee', 'Zuidelijke Oceaan'] };
  ok(T.keur('Zuidelijke IJszee', ny) === 'fout', 'Zuidelijke IJszee bij de Noordelijke is fout');
  ok(T.keur('Noordelijke Ijszee', ny) === 'goed' && T.keur('Noordelijke IJzee', ny) === 'bijna', 'de eigen naam blijft goed of bijna'); }
// "niet" + naam en twee plekken tegelijk zijn geen tikfout (panel 28-12)
{ const vk_ = { id: 'land:GBR', c: 'land', n: 'Verenigd Koninkrijk' }, dz = { id: 'plaats:nl:delfzijl', c: 'plaats', n: 'Delfzijl' };
  ok(T.keur('niet Verenigd Koninkrijk', vk_) === 'fout', 'niet + naam is fout');
  ok(T.keur('Delfzijl Leek', dz) === 'fout', 'twee plekken is fout');
  ok(T.keur('Verenigd Koninkrjk', vk_) === 'bijna' && T.keur('Noord Holland', { id: 'prov:noord-holland', c: 'land', n: 'Noord-Holland' }) === 'goed', 'een tikfout en een spatie i.p.v. streepje blijven goed');
  ok(T.keur('niet noorden', { id: 'eerste:noorden', c: 'gebied', n: 'noorden', alt: ['het noorden'], kort: ['noord', 'N'] }) === 'fout', 'niet noorden is fout');
  ok(T.keur('werelddeel Europa', { id: 'deel:europa', c: 'deel', n: 'Europa' }) === 'goed', 'werelddeel Europa'); }
// Zeker én fout: 3 keer achter elkaar goed voor gekend (zelfde als de andere vakken, Sander 28-12)
T.noteer('zf', false, true); ok(T.S.w.zf.zf === 1, 'zeker-fout onthouden');
T.noteer('zf', true); T.noteer('zf', true); ok(T.stap('zf') === 1, 'na 2 keer goed nog niet gekend');
T.noteer('zf', true); ok(T.stap('zf') === 2 && !T.S.w.zf.zf, 'na 3 keer goed gekend');
T.noteer('tw', false, false); ok(!T.S.w.tw.zf, 'twijfel-fout is geen zeker-fout');
// Nakijken, kwaliteitscontrole 1-1-2027
{ const it = (n, x) => Object.assign({ n, c: 'plaats' }, x || {}), g0 = { items: {} };
  ok(T.keur('Utrceht', it('Utrecht'), g0) === 'bijna', 'twee omgewisselde letters: een tikfout');
  ok(T.keur('Limbrug', it('Limburg'), g0) === 'bijna', 'Limbrug is bijna');
  ok(T.keur('Urk!', it('Urk'), g0) === 'goed', 'leesteken achter de naam is geen fout');
  ok(T.keur('"Utrecht"', it('Utrecht'), g0) === 'goed', 'aanhalingstekens zijn geen fout');
  ok(T.keur('Oostkapelle', it('Westkapelle'), g0) === 'fout', 'omgekeerde windrichting is een andere plek');
  ok(T.keur('Northampton', it('Southampton'), g0) === 'fout', 'Northampton is niet Southampton');
  ok(T.keur('Oost-Friesland', it('West-Friesland', { alt: ['Westfriesland'] }), g0) === 'fout', 'Oost-Friesland is niet West-Friesland');
  ok(T.keur('West-Friesland', it('West-Friesland'), g0) === 'goed', 'de naam zelf blijft goed'); }
// Privacy (Zakelijk, 1-1-2027): wat een kind zelf typt gaat nooit als tekst naar de voorleesstem.
// Topo laat alleen vaste zinnen en plaatsnamen uit de kaartdata voorlezen: geen zeg/zegNu met een invoerveld of een gegeven antwoord.
{ const fs = require('fs'), pad = require('path'), dir = pad.join(__dirname, '..', 'src');
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.js'))) { const src = fs.readFileSync(pad.join(dir, f), 'utf8');
    for (const m of src.matchAll(/\b(zeg|zegNu|aoedeLees)\(([^;]*)/g)) { n++; if (/\.value\b|gegeven|inp\b|invoer/.test(m[2])) throw new Error('voorlezen met getypte tekst in ' + f + ': ' + m[0].slice(0, 80)); } } }
console.log(n + ' controles geslaagd');
