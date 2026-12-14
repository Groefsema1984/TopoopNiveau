// Tweelingtest (vaste regel Sander 12-12): dezelfde plek komt hooguit één keer per oefenronde, toets of instaptoets,
// ook niet in een andere vorm (aanwijzen, typen, meerkeuze). Ontdubbelen op inhoud: de plek die gevraagd wordt.
// Start de app in een echte browser en maakt voor elke set en elke spelvorm een paar rondes. Gebruik: node tests/tweeling.test.js
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const assert = require('assert');
const POORT = 8797, root = path.join(__dirname, '..');
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(POORT), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  const b = await chromium.launch();
  try {
    const p = await b.newPage();
    await p.route('**/*', r => /^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(r.request().url()) ? r.continue() : r.abort());
    await p.addInitScript(() => { window.GEZIN_URL = ''; localStorage.setItem('topoopniveau-v1', JSON.stringify({ v: 1, naam: 'T' })); });
    await p.goto('http://127.0.0.1:' + POORT + '/index.html'); await p.waitForTimeout(800);
    for (const g of ['nl', 'eu', 'wereld']) { await p.evaluate(g => go('gebied', g), g); await p.waitForTimeout(1500); }
    const r = await p.evaluate(() => {
      const uit = { rondes: 0, tweelingen: 0, voorbeelden: [] };
      const tel = (naam, qs) => { uit.rondes++; const d = qs.length - new Set(qs).size; if (d) { uit.tweelingen += d; if (uit.voorbeelden.length < 5) uit.voorbeelden.push(naam); } };
      for (const g of Object.values(DATA)) for (const l of g.lagen) for (const s of l.sets) {
        S.w = {};
        for (const m of ['oef', 'aan', 'ben', 'schr', 'zet']) for (let k = 0; k < 2; k++) { startSpel(g, s, m); tel(s.id + ' ' + m, R.qs); }
        s.items.slice(0, Math.ceil(s.items.length / 2)).forEach(id => { S.w[id] = { g: 2, f: 0, r: 2, k: Date.now(), due: Date.now() - 1, t: Date.now() }; });
        startSpel(g, s, 'oef'); tel(s.id + ' oef gemengd', R.qs);
        if (s.waarom) { startSpel(g, s, 'waarom'); tel(s.id + ' waarom', R.qs); }
        startToets(g, s); tel(s.id + ' toets', R.qs);
      }
      for (const g of Object.values(DATA)) { startInstap(g); tel(g.id + ' instaptoets', R.qs); }
      return uit;
    });
    // vaste regel: nooit meer dan 2 meerkeuze (Benoemen) achter elkaar in Slim oefenen en de instaptoets
    const mc = await p.evaluate(() => {
      let max = 0, rondes = 0, waar = '';
      const loop = (naam) => { rondes++; let rij = 0; for (let i = 0; i < R.qs.length; i++) { R.i = i; volgende(); const isMc = !R.kop && !R.hulp && R.vorm === 'ben'; rij = isMc ? rij + 1 : 0; if (rij > max) { max = rij; waar = naam; } } };
      for (const g of Object.values(DATA)) for (const l of g.lagen) for (const s of l.sets) {
        S.w = {}; for (let k = 0; k < 3; k++) { startSpel(g, s, 'oef'); loop(s.id + ' nieuw'); }
        s.items.forEach((id, j) => { S.w[id] = { g: 1, f: j % 2 ? 2 : 0, r: 0, k: Date.now(), due: Date.now() - 1, t: Date.now() }; });
        startSpel(g, s, 'oef'); loop(s.id + ' bezig');
      }
      for (const g of Object.values(DATA)) { startInstap(g); loop(g.id + ' instaptoets'); }
      go('home'); return { max, rondes, waar };
    });
    console.log('meerkeuzetest: ' + mc.rondes + ' rondes, langste reeks meerkeuze ' + mc.max + (mc.max > 2 ? ' (' + mc.waar + ')' : ''));
    assert.ok(mc.max <= 2, 'meer dan 2 meerkeuzevragen achter elkaar');
    console.log('tweelingtest: ' + r.rondes + ' rondes, ' + r.tweelingen + ' tweelingen' + (r.voorbeelden.length ? ' (' + r.voorbeelden.join(', ') + ')' : ''));
    assert.equal(r.tweelingen, 0, 'dezelfde plek twee keer in één ronde');
  } finally { await b.close(); srv.kill(); }
})().catch(e => { console.error(e.message); process.exit(1); });
