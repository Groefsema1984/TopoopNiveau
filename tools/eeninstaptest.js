// Eén instap: komt de groep uit de app (?groep=N, OPN_GROEP), dan vraagt de Topo-instaptoets die niet opnieuw.
// Gebruik: node tools/eeninstaptest.js [poort]   (start zelf een server als er geen poort is)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const poort = +process.argv[2] || 8797;
(async () => {
  const srv = process.argv[2] ? null : spawn('python3', ['-m', 'http.server', String(poort), '--bind', '127.0.0.1'], { stdio: 'ignore', cwd: __dirname + '/..' });
  if (srv) await new Promise(r => setTimeout(r, 900));
  const b = await chromium.launch(); let fout = 0;
  const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) fout++; };
  const kijk = async q => { const p = await b.newPage(); const e = []; p.on('pageerror', x => e.push(x.message));
    await p.goto(`http://127.0.0.1:${poort}/index.html${q}`); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => ({ groep: S.groep, keuze: !!document.querySelector('[data-groep]') }));
    r.fouten = e; await p.close(); return r; };
  for (const g of [3, 4, 6, 8, 10]) {
    const r = await kijk(`?schil=1&groep=${g}&test=1`);
    ok(!r.keuze && r.groep === Math.min(9, g) && !r.fouten.length, `instaptoets groep/klas ${g}: geen keuzescherm (groep ${r.groep}${r.fouten.length ? ', ' + r.fouten[0] : ''})`);
  }
  // groep 3 en 4: korte uitleg (hooguit 8 woorden per zin) met een voorleesknop; groep 3 alleen Mijn eerste kaart
  const woorden = t => Math.max(...t.split(/[.!?]+/).map(z => z.trim().split(/\s+/).filter(Boolean).length));
  for (const g of [3, 4]) {
    const p = await b.newPage(); const e = []; p.on('pageerror', x => e.push(x.message));
    await p.goto(`http://127.0.0.1:${poort}/index.html?schil=1&groep=${g}&test=1`); await p.waitForTimeout(1500);
    const intro = await p.evaluate(() => { const k = document.querySelector('.instapjong'); return k ? { t: [...k.querySelectorAll('p,h1')].map(x => x.textContent).join('. '), lees: !!k.querySelector('#instapLees'), begin: !!k.querySelector('#instapBegin') } : null });
    ok(intro && intro.lees && intro.begin, `groep ${g}: korte uitleg met Begin en Lees voor`);
    ok(intro && woorden(intro.t) <= 8, `groep ${g}: uitleg hooguit 8 woorden per zin (${intro ? woorden(intro.t) : '-'})`);
    await p.click('#instapBegin'); await p.waitForTimeout(600);
    const lagen = await p.evaluate(() => [...new Set(R.qs.map(id => R.laagVan[id]))]);
    if (g === 3) ok(lagen.length === 1 && lagen[0] === 0 && (await p.evaluate(() => R.qs.length)) === 6, `groep 3: alleen vragen uit Mijn eerste kaart (lagen ${lagen.join(',')})`);
    else ok(lagen.every(l => l <= 1), `groep 4: alleen Mijn eerste kaart en Provincies (lagen ${lagen.join(',')})`);
    // uitslag: alles fout beantwoorden en kijken naar de zinnen
    const uit = await p.evaluate(async () => { R.res = R.qs.map((_, i) => i % 2 === 0); R.gegeven = {}; R.i = R.qs.length; instapEinde(); await new Promise(r => setTimeout(r, 50));
      const k = document.querySelector('#pv .instapjong'); return k ? [...k.querySelectorAll(':scope > h2, :scope > p, .foutenlijst > p')].map(x => x.textContent).join('. ') : null });
    ok(uit && woorden(uit) <= 8, `groep ${g}: uitslag hooguit 8 woorden per zin (${uit ? woorden(uit) : 'geen korte uitslag'})`);
    // het scherm daarna (gratis instaptoets klaar): ook kort, zonder niveaugetal, met Lees voor
    const na = await p.evaluate(async () => { opnTestDicht(); await new Promise(r => setTimeout(r, 50)); const el = document.getElementById('app') || document.body;
      return { t: [...el.querySelectorAll('h2,p')].filter(x => !/Voor ouders/.test(x.textContent)).map(x => x.textContent).join('. '), lees: !!document.getElementById('opnTestLees'), niveau: /niveau \d/i.test(el.textContent) } });
    ok(na.lees && !na.niveau && woorden(na.t) <= 8, `groep ${g}: scherm na de instaptoets kort, met Lees voor, zonder niveaugetal (${woorden(na.t)} woorden)`);
    ok(!e.length, `groep ${g}: geen scriptfouten${e.length ? ' (' + e[0] + ')' : ''}`);
    await p.close();
  }
  const r = await kijk('?schil=1&test=1');
  ok(r.keuze, 'zonder groep uit de app blijft het keuzescherm');
  await b.close(); if (srv) srv.kill();
  console.log(fout ? fout + ' fout(en)' : 'Eén instap en de instaptoets voor groep 3-4 werken'); process.exit(fout ? 1 : 0);
})();
