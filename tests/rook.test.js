// Rooktest in een echte browser: start de app, speel per gebied een hele ronde Slim oefenen met alleen goede antwoorden,
// open de toets en de ouderhoek. Faalt bij elke JavaScript-fout. Gebruik: node tests/rook.test.js
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const assert = require('assert');
const POORT = 8799, root = path.join(__dirname, '..');
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(POORT)], { cwd: root, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  const b = await chromium.launch(); const fouten = [];
  try {
    for (const breed of [1280, 390]) {
      const p = await b.newPage({ viewport: { width: breed, height: 900 } });
      await p.route('**/*', r => /^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(r.request().url()) ? r.continue() : r.abort());   // alleen de app zelf: geen stem of server van buiten (CORS vanaf localhost)
      p.on('pageerror', e => fouten.push(breed + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource: net::ERR_/.test(m.text())) fouten.push(breed + ': ' + m.text()); });   // geen netwerk (stem, server) is geen fout in de app
      // zonder koppeling: voorpagina, oefenen zit dicht
      await p.goto('http://localhost:' + POORT + '/'); await p.waitForSelector('.vp');
      assert.equal(await p.evaluate(() => document.body.dataset.scherm), 'voorpagina');
      assert.equal(await p.$$eval('.vpschermen img', l => l.length), 6); assert(await p.$('.vpfilm video'));
      assert(await p.evaluate(() => [...document.querySelectorAll('a.knop')].some(a => a.href.includes('account.html?aanmelden=1'))));
      await p.evaluate(() => go('home')); assert.equal(await p.evaluate(() => document.body.dataset.scherm), 'voorpagina', 'oefenen dicht zonder koppeling');
      await p.click('#vpKoppel'); await p.waitForSelector('#gzCode'); await p.click('#gzTerug'); await p.waitForSelector('.vp');
      await p.evaluate(() => scrollTo(0, 99999)); await p.waitForTimeout(300);
      for (const im of await p.$$('.vpschermen img')) { await im.scrollIntoViewIfNeeded(); await p.waitForTimeout(150); }   // lazy: elk plaatje even in beeld
      await p.waitForFunction(() => [...document.querySelectorAll('.vpschermen img')].every(i => i.complete && i.naturalWidth > 0), null, { timeout: 8000 }).catch(() => {});   // lazy laden
      assert(await p.$$eval('.vpschermen img', l => l.every(i => i.complete && i.naturalWidth > 0)), 'schermafbeeldingen laden');
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'geen horizontaal scrollen op de voorpagina');
      // verder zonder ouderomgeving (alles op het apparaat)
      await p.addInitScript(() => { window.GEZIN_URL = ''; });
      await p.goto('http://localhost:' + POORT + '/'); await p.waitForTimeout(500);
      await p.click('[data-wgroep="6"]'); await p.waitForTimeout(500);
      for (const [g, set] of [['nl', 'nl-1'], ['eu', 'eu-1-buren'], ['wereld', 'w-1-delen'], ['wereld', 'w-5-staten']]) {
        await p.click('#logo'); await p.waitForTimeout(200);
        await p.click('[data-g=' + g + ']'); await p.waitForTimeout(400);
        for (const c of await p.$$('[data-cat]')) { await c.click(); await p.waitForTimeout(50); }
        await p.click('[data-set=' + set + ']'); await p.waitForTimeout(300);
        await p.click('[data-spel=oef]'); await p.waitForTimeout(300);
        let vragen = 0;
        for (let k = 0; k < 40; k++) {
          for (let w = 0; w < 50 && await p.evaluate(() => !!(R && R.hulp && typeof KAART.opTik !== 'function')); w++) await p.waitForTimeout(100);   // aanwijzen met hulp: eerst 2 s kijken
          const st = await p.evaluate(() => R && R.qs && R.i < R.qs.length ? { vorm: R.vorm, n: R.g.items[R.id].n } : null);
          if (!st) break; vragen++;
          if (st.vorm === 'ben') await p.evaluate(n => [...document.querySelectorAll('[data-o]')].find(x => x.textContent.trim() === n).click(), st.n);
          else if (st.vorm === 'aan' || st.vorm === 'zet') await p.evaluate(() => { const it = R.g.items[R.id], q = it.v === 'punt' ? it.p : it.lp; KAART.opTik(q.slice()); if (!R.klaar) KAART.opTik(q.slice()); });   // dichte plekken: eerst inzoomen, dan nog een keer tikken
          else { await p.fill('#inv', st.n); await p.click('#ok'); }
          await p.waitForTimeout(30);
          const goed = await p.evaluate(() => R.res[R.res.length - 1]);
          if (!goed) fouten.push('fout gerekend: ' + await p.evaluate(() => R.g.items[R.id].n + ' (' + R.vorm + ')'));
          await p.evaluate(() => [...document.querySelectorAll('#pv .knop')].pop().click()); await p.waitForTimeout(30);
        }
        assert.ok(vragen >= 6, g + ': te weinig vragen (' + vragen + ')');
        await p.waitForTimeout(300);
        for (let k = 0; k < 5 && await p.$('#fv'); k++) { await p.click('#fv'); await p.waitForTimeout(100); } // sterrenfeest wegklikken
        await p.screenshot({ path: path.join(process.env.TOPO_SCHERM || '/tmp', 'rook-' + breed + '-' + set + '.png') });
      }
      // starttoets: per laag drie benoemvragen; alles goed = beginnen bij de laatste laag; groep-richtlijn bij elk onderdeel
      await p.click('#logo'); await p.click('[data-g=nl]'); await p.waitForTimeout(300);
      assert.ok(await p.evaluate(() => /meestal in groep 4-5/.test(document.querySelector('[data-set=nl-1]').textContent)), 'groep-richtlijn bij de provincies');
      await p.click('#starttoets'); await p.waitForTimeout(300);
      const lagenNL = await p.evaluate(() => DATA.nl.lagen.length);
      assert.equal(await p.evaluate(() => R.qs.length), 3 * lagenNL, 'starttoets Nederland: 3 vragen per laag');
      // elke derde vraag is aanwijzen op de kaart (nooit drie keer meerkeuze); na elk antwoord gaat de toets vanzelf door
      for (let k = 0; k < 3 * lagenNL && await p.evaluate(() => R.m === 'start' && R.i < R.qs.length); k++) {
        await p.evaluate(() => { const b = document.querySelector('[data-o="' + CSS.escape(R.id) + '"]'); if (b) b.click(); else { const it = R.g.items[R.id], q = it.v === 'punt' ? it.p : it.lp; KAART.opTik(q.slice()); if (!R.klaar) KAART.opTik(q.slice()); } });
        await p.waitForTimeout(350);
      }
      assert.equal(await p.evaluate(() => S.start.nl.laag), await p.evaluate(() => DATA.nl.lagen[DATA.nl.lagen.length - 1].nr), 'alles goed: beginnen bij de laatste laag');
      assert.ok(await p.evaluate(() => /Begin bij/.test(document.querySelector('#pv').textContent)));
      await p.evaluate(() => { S.start = {}; bewaar(); }); await p.click('#kies'); await p.waitForTimeout(200);
      // alles fout: Leer van je fouten toont bij aanwijsvragen de gestelde vraag en de plek waar het kind tikte (controle 16, 25-12)
      await p.click('#logo'); await p.click('[data-g=nl]'); await p.waitForTimeout(300); await p.click('#starttoets'); await p.waitForTimeout(300);
      for (let k = 0; k < 3 * lagenNL && await p.evaluate(() => R.m === 'start' && R.i < R.qs.length); k++) {
        await p.evaluate(k => { const b = [...document.querySelectorAll('[data-o]')].find(x => x.dataset.o !== R.id); if (b) return b.click();
          const ander = k % 2 ? null : R.set.items.find(x => { if (x === R.id || R.g.items[x].v === 'lijn') return false; const o = R.g.items[x], q = o.v === 'punt' ? o.p : o.lp; return KAART.raak(q.slice(), R.set.items, R.id) !== R.id; }), it = ander ? R.g.items[ander] : null;   // een plek waarvan de tik niet toch de gevraagde plek raakt (die ligt soms vlakbij)
          const q = it ? (it.v === 'punt' ? it.p : it.lp) : [-15, -15]; KAART.opTik(q.slice()); if (!R.klaar) KAART.opTik(q.slice()); }, k);
        await p.waitForTimeout(350);
      }
      // het eindscherm komt na een korte pauze; wacht erop in plaats van op een vaste tijd (soms te laat op CI, 27-12)
      await p.waitForFunction(() => document.querySelectorAll('details.fout-open').length >= 3, null, { timeout: 8000 }).catch(() => {});
      const fl = await p.$$eval('details.fout-open', l => l.map(d => d.textContent));
      assert.ok(fl.length >= 3, 'foutenlijst na alles fout');
      const aanw = fl.filter(t => /^\d+Wijs .+ aan\./.test(t));
      assert.ok(aanw.length >= 1, 'aanwijsvraag staat als "Wijs ... aan." in de lijst');
      assert.ok(aanw.every(t => /Je wees .+ aan\.|Je tikte niet op een plek\./.test(t) && !/Jouw antwoord: –/.test(t)), 'aanwijsvraag toont waar het kind tikte');
      assert.ok(fl.every(t => !/Jouw antwoord: –/.test(t)), 'nergens een leeg antwoord');
      await p.evaluate(() => { S.start = {}; bewaar(); }); await p.click('#kies'); await p.waitForTimeout(200);
      // "Klopt deze vraag niet?": alleen met koppeling; de melding gaat zonder persoonsgegevens naar de outbox
      assert.ok(!await p.$('#meldOpen'), 'meldknop zonder koppeling hoort er niet te zijn');
      await p.click('#logo'); await p.click('[data-g=nl]'); await p.click('[data-set=nl-1]'); await p.click('[data-spel=ben]'); await p.waitForTimeout(300);
      await p.evaluate(() => { S.gezin = { test: 1 }; localStorage.removeItem('topoopniveau-outbox'); });
      await p.evaluate(() => document.querySelector('[data-o]').click()); await p.waitForTimeout(100);
      await p.click('#meldOpen'); await p.click('input[value=taal]'); await p.click('#meldStuur'); await p.waitForTimeout(100);
      const meld = await p.evaluate(() => JSON.parse(localStorage.getItem('topoopniveau-outbox') || '[]').filter(e => e.t === 'melding'));
      assert.equal(meld.length, 1, 'melding in de outbox'); assert.equal(meld[0].reden, 'taal'); assert.match(meld[0].vc, /^vq:[0-9a-z]{1,13}$/);
      assert.ok(meld[0].juist && meld[0].sj.startsWith('nl/') && !('naam' in meld[0]), 'melding zonder naam van het kind');
      assert.ok(await p.evaluate(() => [...document.querySelectorAll('#pv .knop')].pop().textContent).then(t => /Volgende|Klaar/.test(t)), 'Volgende blijft de laatste knop');
      await p.evaluate(() => { delete S.gezin; bewaar(); });
      await p.click('#stop'); await p.waitForTimeout(200);
      const gekend = await p.evaluate(() => Object.keys(S.w).length);
      assert.ok(gekend > 10, 'voortgang wordt niet bijgehouden');
      await p.click('#logo'); await p.click('[data-g=eu]'); await p.click('[data-set=eu-1-buren]'); await p.click('#toetsknop'); await p.waitForTimeout(300);
      await p.screenshot({ path: path.join(process.env.TOPO_SCHERM || '/tmp', 'rook-' + breed + '-toets.png') });
      await p.click('#logo'); await p.waitForTimeout(200);
      await p.evaluate(() => [...document.querySelectorAll('.topnav button')].find(x => /Ouders/.test(x.textContent)).click()); await p.waitForTimeout(200);
      for (const k of '1234') await p.click('[data-p="' + k + '"]');
      await p.waitForTimeout(300); await p.screenshot({ path: path.join(process.env.TOPO_SCHERM || '/tmp', 'rook-' + breed + '-ouders.png'), fullPage: true });
      const breder = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      assert.ok(!breder, breed + ': pagina is breder dan het scherm');
      await p.close();
    }
  } finally { await b.close(); srv.kill(); }
  assert.deepStrictEqual(fouten, [], fouten.join('\n'));
  console.log('rooktest geslaagd');
})().catch(e => { console.error(e.message); process.exit(1); });
