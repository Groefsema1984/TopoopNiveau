// Gratis instaptoets in de app zonder account (kwaliteitscontrole 1-1-2027):
// 1) "← Stoppen" gaat naar Alle vakken en start de toets niet opnieuw (iPhone heeft geen terugknop);
// 2) alles goed geeft minstens het niveau van de eigen groep (groep 8 = 6), niet hooguit 5.
// Gebruik: POORT=8795 node tools/instapstoptest.js (met de app op http://127.0.0.1:POORT/)
const { chromium } = require('playwright');
const POORT = process.env.POORT || 8795; let fouten = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fouten++; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const fout = [];
  p.on('pageerror', e => fout.push(String(e)));
  await p.route('https://op-niveau.nl/**', r => r.fulfill({ body: '<html><body>alle vakken</body></html>', contentType: 'text/html' }));
  await p.goto(`http://127.0.0.1:${POORT}/?schil=1&test=1&groep=8`, { waitUntil: 'load' });
  await p.waitForSelector('#stop', { timeout: 15000 });
  await p.click('#stop'); await p.waitForTimeout(1500);
  ok(/op-niveau\.nl\/app/.test(p.url()), 'Stoppen gaat naar Alle vakken (' + p.url() + ')');
  ok(!fout.length, 'geen fouten in de pagina ' + fout.join(' '));
  // niveau bij alles goed: de uitslag rekenen zoals de app dat doet
  const p2 = await (await b.newContext()).newPage(); await p2.goto(`http://127.0.0.1:${POORT}/?schil=1&test=1&groep=8`, { waitUntil: 'load' }); await p2.waitForSelector('#stop', { timeout: 15000 });
  const n = await p2.evaluate(() => { const g = DATA.nl; S.groep = 8; S.start = { nl: { laag: g.lagen[g.lagen.length - 1].nr, alles: true } }; const a = OPN_VAK.test.uitslag().n;
    S.start.nl.alles = false; const z = OPN_VAK.test.uitslag().n; S.groep = 9; S.start.nl.alles = true; return [a, z, OPN_VAK.test.uitslag().n]; });
  ok(n[0] === 6, 'groep 8 alles goed: niveau 6 (' + n[0] + ')');
  ok(n[1] <= 5, 'niet alles goed: zoals vroeger (' + n[1] + ')');
  ok(n[2] === 7, 'klas 1 alles goed: niveau 7 (' + n[2] + ')');
  await b.close(); console.log(fouten ? fouten + ' fout(en)' : 'Instaptoets stoppen en niveau: goed'); process.exit(fouten ? 1 : 0);
})();
