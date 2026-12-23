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
    // een ronde Slim oefenen met goede antwoorden
    await p.click('[data-spel=oef]'); await p.waitForTimeout(300);
    for (let k = 0; k < 40; k++) {
      for (let w = 0; w < 50 && await p.evaluate(() => !!(R && R.hulp && typeof KAART.opTik !== 'function')); w++) await p.waitForTimeout(100);
      const klaar = await p.evaluate(() => !(R && R.qs && R.i < R.qs.length)); if (klaar) break;
      await p.evaluate(() => { const id = R.id, it = R.g.items[id];
        if (R.kop || R.vorm === 'schr') { const i = document.querySelector('#inv'); if (i) { i.value = R.kop && /^hv/.test(R.kop) ? R.g.items[it.hv].n : R.kop && /^vh/.test(R.kop) ? it.n : it.n; document.querySelector('#ok').click(); return; } }
        if (R.vorm === 'ben') { const o = [...document.querySelectorAll('.optie')].find(x => x.dataset.o === id); if (o) { o.click(); return; } }
        if (typeof KAART.opTik === 'function') KAART.opTik(R.kop && /^hv/.test(R.kop) ? it.hv : id); });
      await p.waitForTimeout(150);
      const v = await p.$('#verder'); if (v) await v.click().catch(() => {}); await p.waitForTimeout(150);
    }
    // de plaats gaat niet mee met de sync naar de ouderomgeving
    // (de voortgang per plek telt wel mee, net als bij elke andere set: die plekken oefent elk kind)
    const sync = await p.evaluate(() => { const o = teVersturen(); return { tekst: JSON.stringify(o), los: Object.entries(o).filter(([k, v]) => typeof v === 'string' && /alkmaar/i.test(v)).map(x => x[0]) }; });
    assert(!sync.tekst.includes('topo-eigen-plek') && !/Alkmaar/.test(sync.tekst.replace(/"[^"]*":/g, '')), 'plaatsnaam niet in de sync-staat');
    assert.deepEqual(sync.los, [], 'geen los veld met de plaats in de sync-staat');
    await p.evaluate(() => go('home')); await p.waitForTimeout(300);
    assert(await p.$('#eigenstart'), 'na kiezen: knop Oefenen'); await p.click('#eigenanders'); await p.waitForTimeout(300);
    assert.equal(await p.evaluate(() => localStorage.getItem('topo-eigen-plek')), null, 'andere plaats kiezen wist de oude');
    assert.deepEqual(fouten, [], 'geen JavaScript-fouten');
    console.log('eigen omgeving: ' + st.items.length + ' plekken rond Alkmaar, plaats alleen op het apparaat');
  } catch (e) { console.error(e.message); process.exitCode = 1; } finally { await b.close(); srv.kill(); }
})();
