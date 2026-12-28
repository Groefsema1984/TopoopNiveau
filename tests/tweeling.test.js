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
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });   // telefoonformaat: daar liggen plekken het dichtst op elkaar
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
      for (const g of Object.values(DATA)) for (let k = 0; k < 100; k++) { S.groep = 3 + (k % 6); startInstap(g, k % 3 ? undefined : 1 + (k % 9)); tel(g.id + ' instaptoets', R.qs); }   // instaptoets en niveaus vaak naspelen (Sander 28-12)
      for (const g of Object.values(DATA)) for (const l of g.lagen) for (const s of l.sets) for (let k = 0; k < 4; k++) { startToets(g, s); tel(s.id + ' toets ' + k, R.qs); }
      { const g = DATA.nl, s = g.lagen[0].sets[0], dub = Object.assign({}, s, { id: 'dub', items: s.items.concat(s.items) });   // lijst met dubbele plekken (klas, ouder)
        startToets(g, dub); tel('dubbele lijst toets', R.qs); startSpel(g, dub, 'oef'); tel('dubbele lijst oef', R.qs); startSpel(g, dub, 'ben'); tel('dubbele lijst ben', R.qs); }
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
    // kleine gebieden (Luxemburg op de kaart van heel Europa) mogen niet 'opgeslokt' worden door een groot buurgebied:
    // een tik tot 6 pixels naast het midden van het kleine gebied telt als goed, ook als die tik net in het grote buurland valt
    const tik = await p.evaluate(() => {
      let n = 0; const mis = [];
      for (const g of Object.values(DATA)) { go('gebied', g.id); for (const l of g.lagen) for (const s of l.sets) {
        startSpel(g, s, 'aan'); const u = KAART.u();
        for (const id of s.items) { const it = g.items[id]; if (it.v !== 'poly' || !it.lp || afstand(it, it.lp[0], it.lp[1]) > 0 || Math.sqrt(oppervlak(it)) / u >= 12) continue; n++;
          for (let a = 0; a < 8; a++) { const q = [it.lp[0] + 6 * u * Math.cos(a * Math.PI / 4), it.lp[1] + 6 * u * Math.sin(a * Math.PI / 4)]; const rr = KAART.raak(q, s.items, id);
            const b = rr && g.items[rr]; if (rr !== id && b && b.v === 'poly' && afstand(b, q[0], q[1]) === 0 && oppervlak(b) > oppervlak(it)) { mis.push(s.id + ' ' + id + '->' + rr); break; } } } } }
      go('home'); return { n, mis };
    });
    console.log('tiktest kleine gebieden: ' + tik.n + ' keer getest, ' + tik.mis.length + ' opgeslokt door een groot buurgebied' + (tik.mis.length ? ' (' + tik.mis.slice(0, 8).join(', ') + ')' : ''));
    assert.equal(tik.mis.length, 0, 'klein gebied niet te raken');
    // bij de start van elke set staat elke plek in beeld en ligt er geen plek onder de zoomknoppen (ronde 8)
    const beeld = await p.evaluate(() => {
      const mis = [];
      for (const g of Object.values(DATA)) { go('gebied', g.id); for (const l of g.lagen) for (const s of l.sets) {
        startSpel(g, s, 'aan'); const svg = KAART.svg.getBoundingClientRect(), m = KAART.svg.getScreenCTM();
        const knop = [...document.querySelectorAll('#spkaart .zoom button')].map(b => b.getBoundingClientRect()).filter(x => x.width);
        for (const id of s.items) { const it = g.items[id]; if (it.v === 'lijn') continue; const q = it.v === 'punt' ? it.p : it.lp; if (!q) continue; const x = m.a * q[0] + m.e, y = m.d * q[1] + m.f;
          if (x < svg.left + 4 || x > svg.right - 4 || y < svg.top + 4 || y > svg.bottom - 4) mis.push(s.id + ' buiten beeld: ' + it.n);
          else if (knop.some(k => x > k.left - 6 && x < k.right + 6 && y > k.top - 6 && y < k.bottom + 6)) mis.push(s.id + ' onder knop: ' + it.n); } } }
      go('home'); return mis;
    });
    console.log('beeldtest: ' + beeld.length + ' plekken buiten beeld of onder een knop' + (beeld.length ? ' (' + beeld.slice(0, 8).join(', ') + ')' : ''));
    assert.equal(beeld.length, 0, 'plek buiten beeld of onder een knop');
    // Herhaling van vandaag (ronde 8): alleen plekken die aan de beurt zijn, hoogstens 12, elke plek één keer, en weg als alles herhaald is
    const herh = await p.evaluate(() => {
      const nu = Date.now(), oud = S.w; S.w = {}; const ids = idsVanGebied(DATA.nl).slice(0, 20);
      ids.forEach((id, i) => { S.w[id] = { g: 3, f: 0, r: 3, b: true, k: nu - 864e6, h: 1, due: nu - (i + 1) * 36e5, t: nu - 432e6 }; });
      const h = herhaalRonde(); startSpel(h.g, h.set, 'oef'); const uit = { n: R.qs.length, uniek: new Set(R.qs).size, alleDue: R.qs.every(id => ids.indexOf(id) >= 0) };
      ids.forEach(id => noteer(id, true)); uit.weg = !herhaalRonde(); S.w = oud; go('home'); return uit;
    });
    console.log('herhaaltest: ' + JSON.stringify(herh));
    assert.ok(herh.n > 0 && herh.n <= 12 && herh.n === herh.uniek && herh.alleDue && herh.weg, 'Herhaling van vandaag klopt niet');
    // elke plek is aan te wijzen: tik op de plek zelf (zo nodig zoomt de kaart eerst in bij dichte plekken, dan nog een keer tikken)
    const aanwijs = await p.evaluate(() => {
      let n = 0; const mis = [];
      for (const g of Object.values(DATA)) { go('gebied', g.id); for (const l of g.lagen) for (const s of l.sets) for (const id of s.items) {
        const it = g.items[id]; if (it.v === 'lijn') continue; const q = it.v === 'punt' ? it.p : it.lp; if (!q || (it.v === 'poly' && afstand(it, q[0], q[1]) > 0)) continue;
        startSpel(g, s, 'aan'); R.qs = [id]; R.i = 0; volgende(); n++;
        KAART.opTik(q.slice()); if (!R.klaar) KAART.opTik(q.slice());
        if (!document.querySelector('#pv .melding.goed')) mis.push(s.id + ' ' + id); } }
      go('home'); return { n, mis };
    });
    console.log('aanwijstest: ' + aanwijs.n + ' plekken aangetikt, ' + aanwijs.mis.length + ' niet goed' + (aanwijs.mis.length ? ' (' + aanwijs.mis.slice(0, 8).join(', ') + ')' : ''));
    assert.equal(aanwijs.mis.length, 0, 'plek niet aan te wijzen');
    console.log('tweelingtest: ' + r.rondes + ' rondes, ' + r.tweelingen + ' tweelingen' + (r.voorbeelden.length ? ' (' + r.voorbeelden.join(', ') + ')' : ''));
    assert.equal(r.tweelingen, 0, 'dezelfde plek twee keer in één ronde');
  } finally { await b.close(); srv.kill(); }
})().catch(e => { console.error(e.message); process.exit(1); });
