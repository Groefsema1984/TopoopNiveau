// Kopbalk zoals in alle vakken (Sander 25-12): Dashboard, Niveaus, Planning, Foutenbank, Oefentoets, Ouders, Account, rechts Docent.
// Test de drie nieuwe tabbladen en de instaptoets op een vaste plek. Mijn eigen omgeving komt nooit in Planning of Foutenbank.
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const assert = require('assert');
const POORT = 8789, root = path.join(__dirname, '..');
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(POORT)], { cwd: root, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  const b = await chromium.launch(); const fouten = [];
  try {
    for (const breed of [1280, 390]) {
      const p = await b.newPage({ viewport: { width: breed, height: 900 } });
      await p.route('**/*', r => /^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(r.request().url()) ? r.continue() : r.abort());
      p.on('pageerror', e => fouten.push(breed + ': ' + e.message));
      await p.addInitScript(() => { window.GEZIN_URL = ''; });
      await p.goto('http://localhost:' + POORT + '/'); await p.waitForTimeout(500);
      await p.click('[data-wgroep="6"]'); await p.waitForTimeout(400);
      assert.deepEqual(await p.$$eval('#appmenu button', l => l.map(x => x.textContent)), ['Dashboard', 'Niveaus', 'Planning', 'Foutenbank', 'Oefentoets', 'Ouders', 'Account', 'Docent'], 'zelfde balk als de andere vakken');
      assert.equal(await p.$eval('#appmenu .aan', e => getComputedStyle(e).backgroundColor), 'rgb(242, 140, 40)', 'actieve knop oranje');
      if (breed < 500) { assert.ok(await p.$eval('#appmenu', e => e.classList.contains('meer')), 'vervaging zolang er tabjes buiten beeld staan');
        await p.$eval('#appmenu', e => { e.scrollLeft = e.scrollWidth; e.dispatchEvent(new Event('scroll')); }); await p.waitForTimeout(100);
        assert.ok(!(await p.$eval('#appmenu', e => e.classList.contains('meer'))), 'helemaal rechts: geen vervaging'); }
      // instaptoets: bovenaan het dashboard, met een knop per kaart
      assert.equal(await p.evaluate(() => document.querySelector('#app .wrap').firstElementChild.className), 'kaart instapkaart', 'instaptoets bovenaan het dashboard');
      assert.equal(await p.$$eval('.instapkaart [data-instap]', l => l.length), 3);
      await p.click('[data-kop=niveaus]'); await p.waitForTimeout(200);
      assert.ok(/Doe de instaptoets/.test(await p.evaluate(() => document.querySelector('#app .wrap').firstElementChild.textContent)), 'instaptoets als eerste kaart onder Niveaus');
      await p.click('.instapkaart [data-instap=nl]'); await p.waitForTimeout(300);
      assert.equal(await p.evaluate(() => R && R.m), 'start', 'knop start de instaptoets');
      await p.evaluate(() => { S.start = { nl: { laag: 1, datum: vandaag() } }; bewaar(); go('home'); }); await p.waitForTimeout(200);
      assert.equal(await p.$$eval('.instapkaart [data-instap]', l => l.length), 2, 'gedane kaart staat er niet meer bij');
      await p.click('#instapOver'); await p.waitForTimeout(200);
      assert.equal(await p.$$eval('.instapkaart', l => l.length), 0, 'overgeslagen: weg van het dashboard');
      await p.click('[data-kop=niveaus]'); await p.waitForTimeout(200);
      assert.ok(/\(opnieuw\)/.test(await p.$eval('.instapkaart', e => e.textContent)), 'onder Niveaus blijft hij altijd staan');
      // Instaptoets opnieuw (Sander 28-12, gelijk in alle vakken): met een account één keer per maand per kaart, met de datum erbij
      await p.evaluate(() => { S.gezin = { test: 1 }; go('niveaus'); }); await p.waitForTimeout(200);
      assert.ok(!(await p.$('.instapkaart [data-instap=nl]')) && /één keer per maand/.test(await p.$eval('.instapkaart', e => e.textContent)) && /Nederland kan weer vanaf/.test(await p.$eval('.instapkaart', e => e.textContent)), 'met account: binnen een maand geen opnieuw-knop, wel de datum');
      const im = await p.evaluate(() => { const g = DATA.nl, nu = Date.now(), u = {}, st = S.start.nl;
        S.start.nl = { laag: 2, datum: '2026-01-01', tijd: nu - 5 * DAG }; u.vijf = instapMag(g).mag;
        S.start.nl.tijd = nu - 31 * DAG; u.maand = instapMag(g).mag;
        S.start.nl = { laag: 3, tijd: nu - DAG, omhoog: true }; u.omhoog = instapMag(g).mag;
        S.start.nl = { laag: 3, tijd: nu - DAG }; S.instapVrij = nu; u.ouder = instapMag(g).mag; S.instapVrij = nu - 2 * DAG; u.ouderOud = instapMag(g).mag; delete S.instapVrij;
        S.start.nl = { laag: 2, datum: '2020-01-01' }; u.oudeDatum = instapMag(g).mag;
        S.start.nl = { laag: 3, datum: '2026-12-27', tijd: nu - DAG }; go('gebied', 'nl'); u.geenKnop = !document.querySelector('#starttoets'); startInstap(g); u.nietGestart = SCHERM !== 'spel' || !R || R.m !== 'start';
        const gz = S.gezin; delete S.gezin; u.zonder = instapMag(g).mag; S.gezin = gz;
        S.start.nl = st; return u; });
      assert.deepEqual(im, { vijf: false, maand: true, omhoog: true, ouder: true, ouderOud: false, oudeDatum: true, geenKnop: true, nietGestart: true, zonder: true }, 'regel instaptoets opnieuw: ' + JSON.stringify(im));
      // toestemming van de ouder komt via de server binnen (sync2-antwoord, staat.instapVrij); het nieuwste tijdstip wint, ook als het apparaat nieuwer is
      const iv = await p.evaluate(() => { const st = S.start.nl, nu = Date.now(); S.start.nl = { laag: 3, datum: '2026-12-27', tijd: nu - DAG }; S.upd = nu; S.instapVrij = nu - 9 * DAG;
        gezinNeemOver(Object.assign(JSON.parse(JSON.stringify(S)), { upd: nu - 5000, instapVrij: nu - 1000 })); const r = [S.instapVrij === nu - 1000, instapMag(DATA.nl).mag]; delete S.instapVrij; S.start.nl = st; return r; });
      assert.deepEqual(iv, [true, true], 'instapVrij van de server telt');
      // met een account zakt de laag nooit door de instaptoets; ging hij omhoog, dan mag het meteen weer
      const zk = await p.evaluate(() => { const g = DATA.nl, st = S.start.nl; S.start.nl = { laag: 4, tijd: 1 }; startInstap(g); R.res = R.qs.map(() => false); R.i = R.qs.length; instapEinde(); const a = S.start.nl.laag;
        S.start.nl = { laag: 1, tijd: 1 }; startInstap(g); R.res = R.qs.map(() => true); R.i = R.qs.length; instapEinde(); const b = [S.start.nl.laag > 1, S.start.nl.omhoog, instapMag(g).mag]; S.start.nl = st; return { a, b }; });
      assert.ok(zk.a === 4 && zk.b[0] && zk.b[1] === true && zk.b[2] === true, 'met account niet zakken, omhoog = meteen weer: ' + JSON.stringify(zk));
      await p.evaluate(() => { delete S.gezin; go('niveaus'); }); await p.waitForTimeout(200);
      // lege tabbladen
      await p.click('[data-kop=foutenbank]'); await p.waitForTimeout(200);
      assert.ok(/foutenbank is leeg/.test(await p.$eval('#app', e => e.textContent)));
      await p.click('[data-kop=planning]'); await p.waitForTimeout(200);
      assert.ok(/Nog niets gepland/.test(await p.$eval('#app', e => e.textContent)));
      // voortgang: 4 fout, 3 klaar om te herhalen, 1 geparkeerd; en Mijn eigen omgeving met fouten (alleen op het apparaat)
      await p.evaluate(() => { const ids = DATA.nl.sets['nl-1'].items, nu = Date.now();
        ids.slice(0, 4).forEach(i => S.w[i] = { g: 1, f: 2, r: 0, t: nu }); ids.slice(4, 7).forEach(i => S.w[i] = { g: 3, f: 0, r: 2, k: nu - 9e8, h: 1, due: nu - 1000, t: nu });
        S.w[ids[7]] = { g: 3, f: 0, r: 2, k: nu - 9e8, h: 1, due: nu + 86400000, t: nu }; S.park = { [ids[8]]: nu + 2 * 86400000 };
        localStorage.setItem('topo-eigen-voortgang', JSON.stringify({ 'plaats:nl:heiloo': { g: 0, f: 3, r: 0, t: nu }, 'plaats:nl:limmen': { g: 2, f: 0, r: 2, k: nu - 9e8, due: nu - 1000 } }));
        S.toetsen.push({ set: 'nl-1', naam: 'De 12 provincies', datum: vandaag(), goed: 9, van: 12, cijfer: 7.5 }); bewaar(); });
      await p.click('[data-kop=foutenbank]'); await p.waitForTimeout(200);
      const fb = await p.$eval('#app', e => e.textContent);
      assert.ok(/Oefen deze 4/.test(fb) && /Even geparkeerd/.test(fb), 'foutenbank: fout en geparkeerd');
      assert.ok(!/Heiloo|Limmen/.test(fb), 'eigen omgeving niet in de foutenbank');
      await p.click('[data-fb=nl]'); await p.waitForTimeout(300);
      assert.equal(await p.evaluate(() => R.set.items.length), 4, 'foutenbankronde met de foute plekken');
      assert.ok(await p.evaluate(() => R.set.items.every(i => !geparkeerd(i))), 'geparkeerde plek zit niet in de ronde');
      await p.evaluate(() => go('planning')); await p.waitForTimeout(200);
      const pl = await p.$eval('#app', e => e.textContent);
      assert.ok(/3 vandaag/.test(pl) && /1 morgen/.test(pl), 'planning telt vandaag en morgen');
      assert.ok(!/Heiloo|Limmen/.test(pl), 'eigen omgeving niet in de planning');
      await p.click('[data-plan=nl]'); await p.waitForTimeout(300);
      assert.equal(await p.evaluate(() => R.set.items.length), 3, 'herhaalronde met wat vandaag klaarstaat');
      await p.evaluate(() => go('oefentoets')); await p.waitForTimeout(200);
      assert.ok(/7,5/.test(await p.$eval('[data-ts=nl-1]', e => e.textContent)), 'laatste cijfer bij de toets');
      assert.ok(await p.evaluate(() => [...document.querySelectorAll('[data-ts]')].every(x => !DATA[x.dataset.tg].sets[x.dataset.ts].waarom)), 'geen waaromonderdelen in de oefentoets');
      await p.click('[data-ts=nl-1]'); await p.waitForTimeout(300);
      assert.equal(await p.evaluate(() => R && R.m), 'toets', 'toets start');
      await p.close();
    }
    assert.deepEqual(fouten, []);
    console.log('tabbladen: balk, instaptoets, planning, foutenbank en oefentoets in orde');
  } finally { await b.close(); srv.kill(); }
})().catch(e => { console.error(e); process.exit(1); });
