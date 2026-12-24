// Mijn schoolomgeving: ?omgeving=<provincie> opent de set "landschap, wonen en werken" van die provincie (kerndoelen-advies
// 24-12, punt 6). De school kiest de provincie; de app bewaart en verstuurt die keuze niet. Gebruik: node tests/omgeving.test.js
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const assert = require('assert');
const POORT = 8794, root = path.join(__dirname, '..');
const PROV = ['groningen', 'friesland', 'drenthe', 'overijssel', 'flevoland', 'gelderland', 'utrecht', 'noord-holland', 'zuid-holland', 'zeeland', 'noord-brabant', 'limburg'];
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(POORT)], { cwd: root, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  const b = await chromium.launch(); const fouten = [], buiten = [];
  try {
    const nieuw = async (naam) => {
      const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
      await p.route('**/*', r => { const u = r.request().url(); if (/^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(u)) return r.continue(); buiten.push(u); return r.abort(); });
      p.on('pageerror', e => fouten.push(e.message));
      await p.addInitScript(n => { window.GEZIN_URL = ''; if (n) localStorage.setItem('topoopniveau-v1', JSON.stringify({ v: 1, naam: n })); }, naam);
      return p;
    };
    // alle 12 provincies: de link opent de juiste set, met 10 waaromvragen, en de link verdwijnt uit de adresbalk
    const p = await nieuw('T');
    for (const pr of PROV) {
      await p.goto('http://localhost:' + POORT + '/?omgeving=' + pr); await p.waitForTimeout(700);
      const st = await p.evaluate(() => ({ scherm: SCHERM, kop: document.querySelector('h1') && document.querySelector('h1').textContent, zoek: location.search }));
      assert.equal(st.scherm, 'set', pr + ': set geopend');
      assert.ok(/: landschap, wonen en werken$/.test(st.kop), pr + ': kop ' + st.kop);
      assert.equal(st.zoek, '', pr + ': provincie uit de adresbalk');
      const w = await p.evaluate(sl => { const s = DATA.nl.lagen.find(l => l.nr === 4).sets.find(x => x.id === 'nl-4-omgeving-' + sl); return s && { n: s.waarom.length, items: s.items.every(i => DATA.nl.items[i]) }; }, pr);
      assert.ok(w && w.n === 10 && w.items, pr + ': 10 waaromvragen met bestaande plekken');
    }
    // een waaromronde speelt zonder fouten
    await p.evaluate(() => { const g = DATA.nl, s = g.lagen.find(l => l.nr === 4).sets.find(x => x.id === 'nl-4-omgeving-zeeland'); startSpel(g, s, 'waarom'); });
    await p.waitForTimeout(300); assert.equal(await p.evaluate(() => R.qs.length), 10, 'waaromronde met 10 vragen');
    // de keuze staat nergens bewaard: ook niet na rondes, een toets en een melding, en niet in wat de gezinssync verstuurt
    const opslag = await p.evaluate(async () => {
      const g = DATA.nl, s = g.lagen.find(l => l.nr === 4).sets.find(x => x.id === 'nl-4-omgeving-zeeland');
      S.gezin = { id: 'test', code: 'test' };
      for (const m of ['waarom', 'oef', 'aan', 'puz']) { go('set', 'nl', s.id); startSpel(g, s, m); if (m !== 'puz') { R.i = R.qs.length; rondeEinde(); } }
      go('set', 'nl', s.id); startToets(g, s); R.ant = {}; toetsEinde();
      go('set', 'nl', s.id); bewaar(); await new Promise(r => setTimeout(r, 300));
      return JSON.stringify(Object.assign({}, localStorage)) + JSON.stringify(sessionStorage) + JSON.stringify(teVersturen());
    });
    for (const sp of ['nl-4-omgeving-', 'omgeving=', 'landschap, wonen en werken', 'Zeeland: '])
      assert.ok(opslag.indexOf(sp) < 0, 'provincie niet bewaard of verstuurd (' + sp + ')');
    assert.ok(opslag.indexOf('nl-4-omgeving') >= 0, 'voortgang staat wel onder de neutrale naam nl-4-omgeving');
    // onbekende provincie of geen naam: gewoon de normale start
    await p.goto('http://localhost:' + POORT + '/?omgeving=onzin'); await p.waitForTimeout(700);
    assert.equal(await p.evaluate(() => SCHERM), 'home', 'onbekende provincie: home');
    const q = await nieuw('');
    await q.goto('http://localhost:' + POORT + '/?omgeving=zeeland'); await q.waitForTimeout(700);
    assert.notEqual(await q.evaluate(() => SCHERM), 'set', 'zonder naam geen set');
    assert.deepEqual(fouten, [], 'geen fouten in de pagina');
    assert.ok(!buiten.some(u => /omgeving|zeeland|limburg/i.test(u)), 'provincie niet naar buiten');
    console.log('omgevingtest: 12 provincies, link, waaromronde, provincie niet bewaard: in orde');
  } finally { await b.close(); srv.kill(); }
})().catch(e => { console.error(e); process.exit(1); });
