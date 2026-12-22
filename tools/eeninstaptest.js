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
  const r = await kijk('?schil=1&test=1');
  ok(r.keuze, 'zonder groep uit de app blijft het keuzescherm');
  await b.close(); if (srv) srv.kill();
  console.log(fout ? fout + ' fout(en)' : 'Eén instap werkt'); process.exit(fout ? 1 : 0);
})();
