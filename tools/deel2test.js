// Controle 1-1-2027, deel 2: toets verder na herladen, vraag vóór Stoppen, race nakijken, noodrem over rondes, geen "0% gekend" na een eerste goede ronde.
// Gebruik: POORT=8793 node tools/deel2test.js
const { chromium } = require('playwright');
const POORT = process.env.POORT || 8793, URL = `http://127.0.0.1:${POORT}/`; let fouten = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fouten++; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); const fout = []; p.on('pageerror', e => fout.push(String(e)));
  await p.goto(URL, { waitUntil: 'load' }); await p.waitForTimeout(800);
  await p.evaluate(() => { S.naam = 'Test'; S.groep = 6; bewaar(); });
  // 1. toets: twee antwoorden, dan Stoppen: eerst een vraag
  await p.evaluate(() => startToets(DATA.nl, DATA.nl.sets['nl-1']));
  await p.click('#go');
  for (const t of ['Utrecht', 'Zeeland']) { await p.fill('#inv', t); await p.click('#ok'); }
  await p.click('#stop'); ok(await p.isVisible('#stopvraag'), 'Stoppen in de toets vraagt eerst of je wilt stoppen');
  await p.click('#stopnee'); ok(!(await p.$('#stopvraag')) && await p.isVisible('#inv'), 'Nee: je gaat door met de toets');
  // 2. herladen: verder waar je was
  await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(800);
  await p.evaluate(() => startToets(DATA.nl, DATA.nl.sets['nl-1']));
  ok(await p.isVisible('#verder'), 'na herladen: knop "Ga verder waar je was"');
  await p.click('#verder'); const st = await p.evaluate(() => ({ i: R.i, a: Object.values(R.ant) }));
  ok(st.i === 2 && st.a.includes('Utrecht') && st.a.includes('Zeeland'), 'verder bij nummer 3, met de twee antwoorden van eerst');
  const opslag = await p.evaluate(() => localStorage.getItem('topo-toets-bezig') || '');
  ok(!/naam|Test/.test(opslag.replace(/"ant":\{[^}]*\}/, '')), 'de bewaarde toets bevat geen naam');
  // 3. race: een tik 15 pixels naast de plek telt goed
  const race = await p.evaluate(async () => { const g = DATA.nl, set = g.sets['nl-2']; startSpel(g, set, 'race'); await new Promise(k => setTimeout(k, 200));
    const it = g.items[R.id], q = it.p, u = KAART.u(); KAART.opTik([q[0] + 15 * u, q[1]]); const een = R.goed;
    const it2 = g.items[R.id], q2 = it2.p; KAART.opTik([q2[0] + 60 * u, q2[1] + 60 * u]); return { een, twee: R.goed, gemist: (R.gemist || []).length }; });
  ok(race.een === 1, 'race: tik 15 pixels naast de plek telt als goed');
  ok(race.twee === 1 && race.gemist === 1, 'race: een tik ver weg telt niet en komt in de lijst met gemiste plekken');
  // 4. noodrem: twee keer achter elkaar fout, ook in twee verschillende rondes
  const rem = await p.evaluate(() => { const g = DATA.nl, set = g.sets['nl-1']; startSpel(g, set, 'oef'); const id = set.items[0];
    delete S.w[id]; S.park = {}; noteer(id, false); R.ft = {};   // ronde 1: één keer fout
    startSpel(g, set, 'oef'); noteer(id, false); const m = document.createElement('div'); noodrem(id, m);   // ronde 2: weer fout
    return { rem: !!m.querySelector('.noodrem'), park: geparkeerd(id), fr: S.w[id].fr }; });
  ok(rem.rem && rem.park && rem.fr === 0, 'noodrem gaat af bij twee keer achter elkaar fout over twee rondes, en parkeert de plek');
  // 5. na een eerste ronde met alles goed: geen "Je kent nu 0%"
  const zin = await p.evaluate(() => { const set = DATA.nl.sets['nl-1']; set.items.forEach(id => { delete S.w[id]; noteer(id, true); }); return kentZin(set); });
  ok(!/ 0%/.test(zin) && /bezig/.test(zin), 'na één keer goed: "' + zin.trim() + '"');
  // 6. waaromvragen: geen toetskaart
  await p.evaluate(() => go('set', 'nl', 'nl-1-waarom')); await p.waitForTimeout(300);
  ok(!(await p.$('#toetsknop')), 'bij waaromvragen staat geen toets');
  ok(!fout.length, 'geen fouten ' + fout.join(' '));
  await b.close(); console.log(fouten ? fouten + ' fout(en)' : 'Deel 2: goed'); process.exit(fouten ? 1 : 0);
})();
