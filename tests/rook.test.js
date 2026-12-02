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
      p.on('pageerror', e => fouten.push(breed + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error') fouten.push(breed + ': ' + m.text()); });
      // zonder koppeling: voorpagina, oefenen zit dicht
      await p.goto('http://localhost:' + POORT + '/'); await p.waitForSelector('.vp');
      assert.equal(await p.evaluate(() => document.body.dataset.scherm), 'voorpagina');
      assert.equal(await p.$$eval('.vpschermen img', l => l.length), 6); assert(await p.$('.vpfilm video'));
      assert(await p.evaluate(() => [...document.querySelectorAll('a.knop')].some(a => a.href.includes('account.html?aanmelden=1'))));
      await p.evaluate(() => go('home')); assert.equal(await p.evaluate(() => document.body.dataset.scherm), 'voorpagina', 'oefenen dicht zonder koppeling');
      await p.click('#vpInloggen'); await p.waitForSelector('#gzCode'); await p.click('#gzTerug'); await p.waitForSelector('.vp');
      await p.evaluate(() => scrollTo(0, 99999)); await p.waitForTimeout(300);
      assert(await p.$$eval('.vpschermen img', l => l.every(i => i.complete && i.naturalWidth > 0)), 'schermafbeeldingen laden');
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'geen horizontaal scrollen op de voorpagina');
      // verder zonder ouderomgeving (alles op het apparaat)
      await p.addInitScript(() => { window.GEZIN_URL = ''; });
      await p.goto('http://localhost:' + POORT + '/'); await p.waitForTimeout(500);
      await p.fill('#nm', 'Test'); await p.click('#ok'); await p.waitForTimeout(500);
      for (const [g, set] of [['nl', 'nl-1'], ['eu', 'eu-1-buren'], ['wereld', 'w-1-delen'], ['wereld', 'w-5-staten']]) {
        await p.click('#logo'); await p.waitForTimeout(200);
        await p.click('[data-g=' + g + ']'); await p.waitForTimeout(400);
        for (const c of await p.$$('[data-cat]')) { await c.click(); await p.waitForTimeout(50); }
        await p.click('[data-set=' + set + ']'); await p.waitForTimeout(300);
        await p.click('[data-spel=oef]'); await p.waitForTimeout(300);
        let vragen = 0;
        for (let k = 0; k < 40; k++) {
          const st = await p.evaluate(() => R && R.qs && R.i < R.qs.length ? { vorm: R.vorm, n: R.g.items[R.id].n } : null);
          if (!st) break; vragen++;
          if (st.vorm === 'ben') await p.evaluate(n => [...document.querySelectorAll('[data-o]')].find(x => x.textContent.trim() === n).click(), st.n);
          else if (st.vorm === 'aan') await p.evaluate(() => { const it = R.g.items[R.id]; KAART.opTik(it.v === 'punt' ? it.p : it.lp); });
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
