// Gratis instaptoets in de app zonder account (kwaliteitscontrole 1-1-2027):
// 1) "← Stoppen" gaat naar Alle vakken en start de toets niet opnieuw (iPhone heeft geen terugknop);
// 1b) daarna opnieuw openen of herladen start de toets weer; een menuknop geeft een stopvraag; ?koppelen=1 opent het koppelscherm;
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
  ok(!/vg=/.test(p.url()), 'gestopte toets stuurt geen voortgang mee');
  ok(!fout.length, 'geen fouten in de pagina ' + fout.join(' '));
  // controle 1-1-2027b: na stoppen, herladen of terugkomen moet de toets gewoon weer starten (niet meteen terug naar Alle vakken)
  await p.goto(`http://127.0.0.1:${POORT}/?schil=1&test=1&groep=8`, { waitUntil: 'load' });
  let weer = true; try { await p.waitForSelector('#stop', { timeout: 8000 }); } catch (e) { weer = false; }
  ok(weer && /127\.0\.0\.1/.test(p.url()), 'na stoppen opnieuw openen: de toets start weer (' + p.url() + ')');
  await p.reload({ waitUntil: 'load' }); weer = true; try { await p.waitForSelector('#stop', { timeout: 8000 }); } catch (e) { weer = false; }
  ok(weer && /127\.0\.0\.1/.test(p.url()), 'na herladen: de toets start weer');
  // een menuknop tijdens de toets: eerst de vraag of je wilt stoppen, "Nee" gaat verder met de toets
  await p.evaluate(() => go('home')); let vraag = true; try { await p.waitForSelector('#opnStopNee', { timeout: 4000 }); } catch (e) { vraag = false; }
  ok(vraag, 'menuknop tijdens de toets: stopvraag');
  if (vraag) { await p.click('#opnStopNee'); weer = true; try { await p.waitForSelector('#stop', { timeout: 6000 }); } catch (e) { weer = false; } ok(weer, '"Nee, ga verder": terug in de toets'); }
  // koppelen vanuit de app (?koppelen=1) lukt ook op een toestel dat de instaptoets al deed
  const app = await (await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: 'Mozilla/5.0 (iPhone) OpNiveauApp/1.0' })).newPage();
  await app.route('https://op-niveau.nl/**', r => r.fulfill({ body: '<html><body>alle vakken</body></html>', contentType: 'text/html' }));
  await app.goto(`http://127.0.0.1:${POORT}/?test=1&groep=8`, { waitUntil: 'load' }); await app.waitForSelector('#stop', { timeout: 15000 }); await app.click('#stop'); await app.waitForTimeout(1200);
  await app.goto(`http://127.0.0.1:${POORT}/?koppelen=1`, { waitUntil: 'load' }); await app.waitForTimeout(2000);
  const sch = await app.evaluate(() => SCHERM).catch(() => '?');
  ok(sch === 'gezinKoppel' && /127\.0\.0\.1/.test(app.url()), 'app: koppelen=1 na een gestopte toets opent het koppelscherm (' + sch + ')');
  ok(!fout.length, 'geen fouten in de pagina na herladen ' + fout.join(' '));
  // niveau bij alles goed: de uitslag rekenen zoals de app dat doet
  const p2 = await (await b.newContext()).newPage(); await p2.goto(`http://127.0.0.1:${POORT}/?schil=1&test=1&groep=8`, { waitUntil: 'load' }); await p2.waitForSelector('#stop', { timeout: 15000 });
  const n = await p2.evaluate(() => { const g = DATA.nl; S.groep = 8; S.start = { nl: { laag: g.lagen[g.lagen.length - 1].nr, alles: true } }; const a = OPN_VAK.test.uitslag().n;
    S.start.nl.alles = false; const z = OPN_VAK.test.uitslag().n; S.groep = 9; S.start.nl.alles = true; return [a, z, OPN_VAK.test.uitslag().n]; });
  ok(n[0] === 6, 'groep 8 alles goed: niveau 6 (' + n[0] + ')');
  ok(n[1] <= 5, 'niet alles goed: zoals vroeger (' + n[1] + ')');
  ok(n[2] === 7, 'klas 1 alles goed: niveau 7 (' + n[2] + ')');
  await b.close(); console.log(fouten ? fouten + ' fout(en)' : 'Instaptoets stoppen en niveau: goed'); process.exit(fouten ? 1 : 0);
})();
