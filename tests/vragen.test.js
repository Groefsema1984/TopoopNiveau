// Waarom-, kaartlees- en themavragen worden bewaard (panel 28-12): eigen stand per set en plek, het percentage van de set gaat over die vragen,
// wat terugkomt staat in Planning, wat fout ging in de Foutenbank. Ook "Niet goed." in plaats van "Bijna." bij een fout antwoord.
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const assert = require('assert');
const POORT = 8791, root = path.join(__dirname, '..');
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(POORT)], { cwd: root, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  const b = await chromium.launch(); const fouten = [];
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
    await p.route('**/*', r => /^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(r.request().url()) ? r.continue() : r.abort());
    p.on('pageerror', e => fouten.push(e.message));
    await p.addInitScript(() => { window.GEZIN_URL = ''; });
    await p.goto('http://localhost:' + POORT + '/'); await p.waitForTimeout(500);
    await p.waitForSelector('[data-wgroep="6"]', { timeout: 20000 }); await p.click('[data-wgroep="6"]'); await p.waitForTimeout(400);
    await p.evaluate(() => { S.start = { nl: { laag: 1, datum: vandaag() } }; bewaar(); go('set', 'nl', 'nl-1-waarom'); }); await p.waitForTimeout(400);
    const pr = await p.$eval('.pctrij', e => e.textContent); assert.ok(/^\s*0%/.test(pr) && /10 vragen/.test(pr), 'nieuwe set: 0% gekend van 10 vragen (' + pr + ')');
    await p.click('[data-spel=waarom]'); await p.waitForTimeout(300);
    const n = await p.evaluate(() => R.qs.length);
    // vraag 1 goed, vraag 2 fout; aanwijzen telt niet mee, alleen de waarom-vraag
    for (const goed of [true, false]) {
      const id = await p.evaluate(() => R.id);
      await p.evaluate(() => { const it = R.g.items[R.id]; KAART.opTik((it.v === 'punt' ? it.p : it.lp).slice()); });
      await p.waitForSelector('[data-w]', { timeout: 5000 });
      await p.evaluate(goed => { const w = R.set.waarom.find(x => x.id === R.id); const bt = [...document.querySelectorAll('[data-w]')].find(x => (x.textContent === w.a) === goed); bt.click(); }, goed);
      await p.waitForTimeout(150);
      const st = await p.evaluate(id => S.w[vk(R.set, id)], id);
      assert.ok(st && (goed ? st.g === 1 : st.f === 1), 'stand bewaard onder de eigen sleutel (' + (goed ? 'goed' : 'fout') + ')');
      if (!goed) assert.ok(/Niet helemaal/.test(await p.$eval('#pv .melding:last-of-type', e => e.textContent)));
      await p.click('#pv .knop'); await p.waitForTimeout(200);
    }
    // twee keer goed = gekend: percentage van de set stijgt en hij komt na 2 dagen terug in Planning
    const id1 = await p.evaluate(() => R.set.waarom.map(w => w.id).find(i => (S.w[vk(R.set, i)] || {}).g === 1));
    await p.evaluate(id => { noteer(vk(R.set, id), true); bewaar(); }, id1);
    const pct = await p.evaluate(() => pctGekend(setIds(R.set)));
    assert.equal(pct, Math.round(100 / n), 'het percentage van de set gaat over de vragen (' + pct + '%)');
    await p.evaluate(() => { go('set', 'nl', 'nl-1-waarom'); }); await p.waitForTimeout(300);
    await p.evaluate(id => { const k = vk(DATA.nl.sets['nl-1-waarom'], id); S.w[k].due = Date.now() - 1000; bewaar(); go('planning'); }, id1); await p.waitForTimeout(300);
    assert.equal(await p.$$eval('[data-vplan]', l => l.length), 1, 'Planning toont de vraag die terugkomt');
    await p.click('[data-vplan]'); await p.waitForTimeout(300);
    assert.deepEqual(await p.evaluate(() => [R.m, R.qs.length, R.qs[0]]), ['waarom', 1, id1], 'alleen de vraag die vandaag terugkomt');
    // Foutenbank: de foute vraag
    await p.evaluate(() => go('foutenbank')); await p.waitForTimeout(300);
    assert.equal(await p.$$eval('[data-vfb]', l => l.length), 1, 'Foutenbank toont de foute vraag');
    await p.click('[data-vfb]'); await p.waitForTimeout(300);
    assert.equal(await p.evaluate(() => R.qs.length), 1, 'alleen de foute vraag');
    // gewone fout: "Niet goed." en niet "Bijna."
    await p.evaluate(() => { go('set', 'nl', 'nl-1'); }); await p.waitForTimeout(300);
    await p.click('[data-spel=ben]'); await p.waitForTimeout(300);
    await p.evaluate(() => { const b = [...document.querySelectorAll('[data-o]')].find(x => x.dataset.o !== R.id); b.click(); }); await p.waitForTimeout(200);
    const m = await p.$eval('#pv .melding', e => e.textContent);
    assert.ok(/^Niet goed\./.test(m) && !/Bijna/.test(m), 'fout antwoord: Niet goed. (' + m.slice(0, 40) + ')');
    // Zeker/Twijfel bij een typvraag (Sander 28-12), met een eenmalige uitleg; zeker én fout geeft een eigen melding
    await p.evaluate(() => { go('set', 'nl', 'nl-1'); }); await p.waitForTimeout(300);
    await p.click('[data-spel=schr]'); await p.waitForTimeout(300);
    assert.equal(await p.$$eval('.zekerknop, .gokknop', l => l.map(x => x.textContent).join('|')), '! Zeker|? Twijfel', 'knoppen Zeker en Twijfel');
    assert.ok(await p.$('.twijfeluitleg'), 'uitleg onder de eerste typvraag');
    const zid = await p.evaluate(() => R.id);
    await p.fill('#inv', 'Amsterdam'); await p.click('.zekerknop'); await p.waitForTimeout(200);
    const zf = await p.evaluate(id => [S.w[id].zf, document.querySelector('#pv .melding').textContent], zid);
    assert.ok(zf[0] === 1 && /Je was zeker, maar het was fout/.test(zf[1]), 'zeker én fout: melding en extra herhaling');
    await p.evaluate(() => [...document.querySelectorAll('#pv > .knop')].pop().click()); await p.waitForTimeout(300);
    if (await p.$('#inv')) assert.ok(!(await p.$('.twijfeluitleg')), 'de uitleg staat er maar één keer');
    // in de toets blijft het één knop
    await p.evaluate(() => { R.m = 'toets'; vraagSchrijven(R.qs[R.i] || R.id); }); await p.waitForTimeout(100);
    assert.ok(!(await p.$('.gokknop')) && /Controleer/.test(await p.$eval('#ok', e => e.textContent)), 'toets: alleen Controleer');
    // Toetsbalk (Sander 28-12, kaart A): in toets en instaptoets blauwe streepjes "gemaakt", groen/rood pas bij de uitslag; oefenen houdt groen/rood
    const tb = await p.evaluate(() => { const uit = {}; for (const m of ['toets', 'start', 'oef']) { R.m = m; R.uitslag = false; R.qs = ['a', 'b', 'c', 'd']; R.i = 2; R.res = [true, false];
      vgBalk(); const ii = [...document.querySelectorAll('#vg i')]; uit[m] = { kl: ii.slice(0, 2).map(i => i.className).join(), t: document.querySelector('#vg').outerHTML, kleur: getComputedStyle(ii[0]).backgroundColor } }
      R.m = 'toets'; R.uitslag = true; vgBalk(); uit.uitslag = [...document.querySelectorAll('#vg i')].slice(0, 2).map(i => i.className).join(); return uit; });
    for (const m of ['toets', 'start']) { assert.equal(tb[m].kl, 'gem,gem', m + ': goed en fout zien er hetzelfde uit'); assert.ok(!/goed|fout|"ok"|"x"/.test(tb[m].t), m + ': geen goed/fout in de streepjes'); assert.equal(tb[m].kleur, 'rgb(24, 51, 127)', m + ': blauw van het logo'); }
    assert.equal(tb.oef.kl, 'ok,x', 'oefenen: groen en rood blijven'); assert.equal(tb.uitslag, 'ok,x', 'uitslag toets: groen en rood');
    // Slimme Start, extra minuten (Sander 28-12): zelf gekozen set en spel blijven; een automatische start gaat naar de aanbevolen set
    const sv = await p.evaluate(() => { const g = DATA.nl, laag = g.lagen[0].sets[0], hoog = g.lagen[g.lagen.length - 1].sets[0];
      OPN_VAK.verder({ g, set: hoog, m: 'schr' }); const a = [R.set.id, R.m];
      OPN_VAK.verder({ g, set: Object.assign({}, laag, { alleen: ['x'] }), m: 'oef' }); const b = [R.set.id, R.m, !!R.set.alleen];
      OPN_VAK.verder({ g, set: Object.assign({}, hoog, { auto: 1 }), m: 'oef' }); const c = R.set.id;
      return { a, b, c, hoog: hoog.id, laag: laag.id, aan: aanbevolen(g).id }; });
    assert.deepEqual(sv.a, [sv.hoog, 'schr'], 'zelf gekozen set en spel blijven na een ronde');
    assert.deepEqual(sv.b, [sv.laag, 'oef', false], 'een deel (Planning/Foutenbank) gaat verder met de hele set');
    assert.equal(sv.c, sv.aan, 'automatische Slimme Start: verder met de aanbevolen set');
    // Werelddelen en oceanen liggen onder de landen: een gevraagd land (Guyana) wordt nooit bedekt door het grove vlak van Zuid-Amerika (Sander 28-12)
    const lg = await p.evaluate(async () => { go('gebied', 'wereld'); await new Promise(r => setTimeout(r, 1500)); const g = DATA.wereld; startInstap(g);
      KAART.toon(['land:GUY', 'deel:zuid-amerika', 'oceaan:atlantische-oceaan', 'land:BRA'], context(g, R.set)); KAART.doel('land:GUY');
      const n = KAART.nodes, l = [...n['land:GUY'].parentNode.children]; return { zelfde: n['deel:zuid-amerika'].parentNode === n['land:GUY'].parentNode, deel: l.indexOf(n['deel:zuid-amerika']), oc: l.indexOf(n['oceaan:atlantische-oceaan']), guy: l.indexOf(n['land:GUY']), bra: l.indexOf(n['land:BRA']) }; });
    assert.ok(lg.zelfde && lg.deel < lg.guy && lg.oc < lg.guy && lg.deel < lg.bra, 'werelddeel en oceaan onder de landen: ' + JSON.stringify(lg));
    // Slimme Start met een waarom-set (Sander 1-1-2027): die start met de waarom-vragen, niet als aanwijsronde van de provincies
    const sw = await p.evaluate(() => { const g = DATA.nl, s = g.sets['nl-1-waarom'], nu = Date.now();
      OPN_VAK.start(g, s); const a = [R.m, R.qs.length, !!document.querySelector('#pv .vraag, #pv .opties')];
      S.w[vk(s, s.waarom[0].id)] = { g: 2, f: 0, r: 2, k: nu - 9e8, h: 1, due: nu - 1000 };   // één waarom-vraag aan de beurt
      const d = OPN_VAK.dueSets().find(x => x.s.id === 'nl-1-waarom'); OPN_VAK.herhaal(); const h = [R.set.id, R.m, R.qs.length];
      const echt = s.waarom.filter(w => isDue(vk(s, w.id))).length; delete S.w[vk(s, s.waarom[0].id)]; return { a, d: d && d.due.length, echt, h }; });
    assert.deepEqual(sw.a.slice(0, 2), ['waarom', 10], 'aanbevolen waarom-set start in de vorm waarom: ' + JSON.stringify(sw));
    assert.ok(sw.d >= 1 && sw.d === sw.echt, 'herhalen telt bij een waarom-set de waarom-vragen die terugkomen, niet de plekken');
    assert.ok(sw.h[0] !== 'nl-1-waarom' || (sw.h[1] === 'waarom' && sw.h[2] === sw.echt), 'herhalen van een waarom-set: alleen de vraag die terugkomt, als waarom-vraag');
    // 10 van de 12 provincies gekend (83%), twee nooit gevraagd: het onderdeel is nog niet af, Slimme Start blijft erbij (Sander 1-1-2027)
    const grijs = await p.evaluate(() => { const g = DATA.nl, s = g.sets['nl-1'], nu = Date.now(), oud = JSON.stringify({ w: S.w, start: S.start, park: S.park });
      S.start = { nl: { laag: 1, datum: vandaag() } }; S.park = {}; s.items.forEach(id => { delete S.w[id]; if (!/overijssel|noord-brabant/.test(id)) S.w[id] = { g: 3, f: 0, r: 2, k: nu - 1e9, h: 1, due: nu + 9e8 }; });
      const a = [pctGekend(s.items), aanbevolen(g).id]; s.items.filter(id => !/overijssel|noord-brabant/.test(id)).concat(['prov:overijssel', 'prov:noord-brabant']).forEach(id => S.w[id] = { g: 3, f: 0, r: 2, k: nu - 1e9, h: 1, due: nu + 9e8 });
      a.push(aanbevolen(g).id); const o = JSON.parse(oud); S.w = o.w; S.start = o.start; S.park = o.park; return a; });
    assert.deepEqual(grijs, [83, 'nl-1', 'nl-1-waarom'], 'grijze provincies: eerst nl-1 afmaken, daarna de waarom-vragen: ' + JSON.stringify(grijs));
    assert.deepEqual(fouten, [], 'geen JS-fouten');
    console.log('vragentest: ' + n + ' vragen, stand, percentage, Planning, Foutenbank, "Niet goed." en Zeker/Twijfel in orde');
  } finally { await b.close(); srv.kill(); }
})().catch(e => { console.error(e); process.exit(1); });
