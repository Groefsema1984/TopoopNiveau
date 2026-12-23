// Mijn eigen omgeving: kies een plaats, oefen de plekken in de buurt. Anoniem door ontwerp: de plaats staat alleen in
// localStorage 'topo-eigen-plek' en nooit in de staat die met de ouderomgeving synchroniseert (teVersturen). Gebruik: node tests/eigen.test.js
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const assert = require('assert');
const POORT = 8795, root = path.join(__dirname, '..');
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
    await p.click('[data-wgroep="6"]'); await p.waitForTimeout(500);
    assert(await p.$('#eigenkies'), 'keuzelijst Mijn eigen omgeving op het beginscherm');
    await p.selectOption('#eigenkies', 'plaats:nl:alkmaar'); await p.waitForTimeout(500);
    const st = await p.evaluate(() => ({ scherm: SCHERM, kop: document.querySelector('h1').textContent, items: eigenRonde().set.items, lokaal: localStorage.getItem('topo-eigen-plek') }));
    assert.equal(st.scherm, 'set'); assert.equal(st.kop, 'Mijn eigen omgeving'); assert.equal(st.lokaal, 'plaats:nl:alkmaar');
    for (const id of ['plaats:nl:alkmaar', 'prov:noord-holland', 'plaats:nl:heerhugowaard']) assert(st.items.includes(id), 'in de set: ' + id);
    assert(st.items.length >= 10 && st.items.length <= 14, 'aantal plekken ' + st.items.length);
    // doe alsof de app gekoppeld is, zodat antwoorden normaal in de outbox naar de ouderomgeving zouden gaan
    const wVoor = await p.evaluate(() => { S.gezin = { id: 'test', code: 'test' }; localStorage.removeItem(GEZIN_SLEUTEL_OUTBOX); return Object.keys(S.w).length; });
    // een ronde Slim oefenen met goede antwoorden
    await p.click('[data-spel=oef]'); await p.waitForTimeout(300);
    let meldknop = false;
    for (let k = 0; k < 40; k++) {
      for (let w = 0; w < 50 && await p.evaluate(() => !!(R && R.hulp && typeof KAART.opTik !== 'function')); w++) await p.waitForTimeout(100);
      const klaar = await p.evaluate(() => !(R && R.qs && R.i < R.qs.length)); if (klaar) break;
      if (await p.$('#meldOpen')) meldknop = true;
      await p.evaluate(() => { const id = R.id, it = R.g.items[id];
        if (R.kop || R.vorm === 'schr') { const i = document.querySelector('#inv'); if (i) { i.value = R.kop && /^hv/.test(R.kop) ? R.g.items[it.hv].n : R.kop && /^vh/.test(R.kop) ? it.n : it.n; document.querySelector('#ok').click(); return; } }
        if (R.vorm === 'ben') { const o = [...document.querySelectorAll('.optie')].find(x => x.dataset.o === id); if (o) { o.click(); return; } }
        if (typeof KAART.opTik === 'function') KAART.opTik(R.kop && /^hv/.test(R.kop) ? it.hv : id); });
      await p.waitForTimeout(150);
      const v = await p.$('#verder'); if (v) await v.click().catch(() => {}); await p.waitForTimeout(150);
    }
    // noodrem in een eigen ronde: twee keer fout op dezelfde plek mag geen plek-id in de foutenbank (S.park) zetten
    await p.evaluate(() => { const r = eigenRonde(); startSpel(r.g, r.set, 'oef'); const id = R.qs[0]; R.ft = {}; const d = document.createElement('div'); noodrem(id, d); noodrem(id, d); });
    // de afsluitende toets in een eigen ronde: alles goed ingevuld, geen toets-events naar de outbox
    await p.evaluate(() => { const r = eigenRonde(); startToets(r.g, r.set); for (const id of R.qs) R.ant[id] = R.g.items[id].n; toetsEinde(); });
    await p.waitForTimeout(300);
    // de plaats en de buurplaatsen gaan niet mee met de sync, de outbox of de foutenbank (zoek diep en hoofdletterongevoelig)
    const lek = await p.evaluate(ids => {
      const namen = ids.map(i => DATA.nl.items[i].n.toLowerCase()).concat(ids.map(i => i.toLowerCase()), ['topo-eigen-plek']);
      const zoek = (o, pad, uit) => { if (o == null) return; if (typeof o === 'string') { const l = o.toLowerCase(); for (const n of namen) if (l.includes(n)) uit.push(pad + ': ' + n); return; }
        if (typeof o === 'object') for (const [k, v] of Object.entries(o)) { const kl = k.toLowerCase(); for (const n of namen) if (kl === n || kl.includes(n)) uit.push(pad + '.' + k); zoek(v, pad + '.' + k, uit); } };
      const uit = []; const st = teVersturen(); delete st.naam;
      zoek(st, 'staat', uit); zoek(outbox(), 'outbox', uit);
      return { uit, park: Object.keys(S.park || {}).length, outbox: outbox().length, eigenW: Object.keys(JSON.parse(localStorage.getItem('topo-eigen-voortgang') || '{}')).length };
    }, st.items.filter(i => i !== 'prov:noord-holland'));
    assert.deepEqual(lek.uit, [], 'geen plaats of buurplaats in sync, outbox of foutenbank');
    assert.equal(lek.park, 0, 'de noodrem zet in een eigen ronde niets in de foutenbank');
    assert.equal(lek.outbox, 0, 'geen antwoord-events in de outbox tijdens een eigen ronde');
    assert(lek.eigenW > 0, 'de voortgang staat in de eigen sleutel op het apparaat');
    assert.equal(await p.evaluate(() => Object.keys(S.w).length), wVoor, 'S.w blijft onveranderd');
    assert(!meldknop, 'geen meldknop in een eigen ronde');
    await p.evaluate(() => { delete S.gezin; });
    await p.evaluate(() => go('home')); await p.waitForTimeout(300);
    assert(await p.$('#eigenstart'), 'na kiezen: knop Oefenen');
    const pct = await p.evaluate(() => +((document.body.textContent.match(/plekken rond [^·]+· (\d+)% gekend/) || [])[1]));
    assert(pct > 0, 'het beginscherm toont de eigen voortgang (' + pct + '% gekend)'); await p.click('#eigenanders'); await p.waitForTimeout(300);
    assert.equal(await p.evaluate(() => localStorage.getItem('topo-eigen-plek')), null, 'andere plaats kiezen wist de oude');
    assert.deepEqual(fouten, [], 'geen JavaScript-fouten');
    console.log('eigen omgeving: ' + st.items.length + ' plekken rond Alkmaar; plaats en voortgang alleen op het apparaat, geen events, geen meldknop');
  } catch (e) { console.error(e.message); process.exitCode = 1; } finally { await b.close(); srv.kill(); }
})();
