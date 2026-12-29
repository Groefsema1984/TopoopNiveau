// Filmtest: uitlegfilmpjes (films.js). Met een nagebootste op-niveau.nl: filmpje als beeld op het setscherm, kaartje na 2 fouten in
// dezelfde set (1x per dag), niet in de toets, kaart op het beginscherm; zonder films nergens een filmknop.
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const assert = require('assert');
const POORT = 8796, root = path.join(__dirname, '..');
const FILMS = [{ id: 'to5-provincies', vak: 'topo', groep: 5, titel: 'De twaalf provincies', vragen: ['Welke provincie is gemaakt uit water?|Flevoland|Friesland|Zeeland|23|Flevoland is nieuw land.', 'Kapot|Ja|Ja|3|x'] }, { id: 're3-tellen', vak: 'rekenen', groep: 3, titel: 'Tellen' }];
const KOP = { topo: { 'to5-provincies': ['nl-1'] } };
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(POORT), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  const b = await chromium.launch(); let n = 0; const ok = (c, t) => { assert.ok(c, t); n++; };
  try {
    const pagina = async (met) => { const p = await b.newPage(); const fouten = []; p.on('pageerror', e => fouten.push(e.message));
      await p.route('**/*', r => { const u = r.request().url();
        if (/^https:\/\/media\.op-niveau\.nl\/uitleg\/films\/films\.json/.test(u)) return met ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(FILMS), headers: { 'access-control-allow-origin': '*' } }) : r.fulfill({ status: 404, body: '' });
        if (/^https:\/\/media\.op-niveau\.nl\/uitleg\/films\/koppeling\.json/.test(u)) return met ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(KOP), headers: { 'access-control-allow-origin': '*' } }) : r.fulfill({ status: 404, body: '' });
        return /^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(u) ? r.continue() : r.abort(); });
      await p.addInitScript(() => { window.GEZIN_URL = ''; localStorage.setItem('topoopniveau-v1', JSON.stringify({ v: 1, naam: 'Jij', groep: 6 })); });
      await p.goto('http://127.0.0.1:' + POORT + '/index.html'); await p.waitForTimeout(1200); p.fouten = fouten; return p; };
    let p = await pagina(true);
    ok(await p.evaluate(() => !!FILMS && FILMS.lijst.length === 1), 'alleen de Topo-film geladen');
    ok(await p.$('#filmKaart video[data-uitleg="to5-provincies"][poster]'), 'filmkaart op het beginscherm, filmpje als beeld');
    await p.evaluate(() => go('set', 'nl', 'nl-1')); await p.waitForTimeout(300);
    ok(await p.$('.filmbeeld video[data-uitleg="to5-provincies"]'), 'filmpje als beeld op het setscherm nl-1');
    await p.evaluate(() => go('set', 'nl', 'nl-2')); await p.waitForTimeout(300);
    ok(!(await p.$('.paneel [data-uitleg]')), 'geen filmpje bij een set zonder film');
    const fout = () => p.evaluate(() => { R.poging = 0; antwoord(false, 'test'); return !!document.querySelector('#pv .filmkaart'); });
    await p.evaluate(() => startSpel(DATA.nl, DATA.nl.lagen.flatMap(l => l.sets).find(s => s.id === 'nl-1'), 'aan'));
    ok(!(await fout()), 'na 1 fout nog geen kaartje'); ok(await fout(), 'na 2 fouten een kaartje');
    ok(await p.$('#pv .filmkaart video[data-uitleg] track[kind=captions]'), 'filmpje met ondertitels meteen in het kaartje');
    ok(!(await p.$('#pv .filmkaart button')), 'geen knop en geen venster nodig');
    await p.evaluate(() => document.querySelector('#pv .filmkaart video').dispatchEvent(new Event('play')));
    ok(await p.evaluate(() => (JSON.parse(localStorage.getItem('opn-films-topo') || '{}').b || {})['to5-provincies'] === 1), 'bekeken lokaal na afspelen');
    await p.evaluate(() => startSpel(DATA.nl, DATA.nl.lagen.flatMap(l => l.sets).find(s => s.id === 'nl-1'), 'oef'));
    await fout(); ok(!(await fout()), 'hoogstens 1x per dag per set');
    await p.evaluate(() => { localStorage.removeItem('opn-films-topo'); startToets(DATA.nl, DATA.nl.lagen.flatMap(l => l.sets).find(s => s.id === 'nl-1')); R.setFout = 5; });
    ok(await p.evaluate(() => filmNaFout() === ''), 'nooit in de toets');
    // kijkvraag na het uitkijken (Sander 29-12, "Ja, alle drie")
    ok(await p.evaluate(() => kvVragen(FILMS.perId['to5-provincies']).length === 1), 'kapotte kijkvraag (goed = fout) wordt overgeslagen');
    await p.evaluate(() => { localStorage.removeItem('opn-films-topo'); go('set', 'nl', 'nl-1'); }); await p.waitForTimeout(300);
    const kv = await p.evaluate(() => { const v = document.querySelector('.filmbeeld video[data-uitleg]'); v.dispatchEvent(new Event('ended')); v.dispatchEvent(new Event('ended'));
      const blok = v.parentNode.querySelectorAll('.kijkvraag'), k = blok[0]; const u = { n: blok.length, opties: k ? k.querySelectorAll('.kvoptie').length : 0, vraag: k ? k.querySelector('.kvvraag').textContent : '' };
      [...k.querySelectorAll('.kvoptie')].find(x => !/Flevoland/.test(x.textContent)).click();
      let gespeeld = 0; v.play = () => { gespeeld++; return Promise.resolve(); };
      u.terug = (k.querySelector('.kvterug') || {}).textContent || ''; u.goedZichtbaar = !!k.querySelector('.kvgoed'); u.dicht = [...k.querySelectorAll('.kvoptie')].every(x => x.disabled);
      u.uitleg = /nieuw land/.test(k.querySelector('.kvfb').textContent); k.querySelector('.kvterug').click(); u.tijd = v.currentTime; u.gespeeld = gespeeld; return u; });
    ok(kv.n === 1 && kv.opties === 3 && /gemaakt uit water/.test(kv.vraag), 'na het uitkijken één kijkvraag met 3 keuzes');
    ok(kv.terug === 'Kijk terug vanaf 0:23' && kv.goedZichtbaar && kv.dicht && kv.uitleg, 'fout: goede antwoord, uitleg en "Kijk terug vanaf 0:23"');
    ok(kv.gespeeld === 1, 'terugkijken speelt het filmpje weer af');
    // herhaling: bij de eerste fout het filmpje achter een hulpknop, 1x per dag; niet in een gewone ronde
    const herh = await p.evaluate(() => { localStorage.removeItem('opn-films-topo'); const nl1 = DATA.nl.lagen.flatMap(l => l.sets).find(s => s.id === 'nl-1');
      startSpel(DATA.nl, { id: 'herhaal-nl', naam: 'Herhaling van vandaag', vrij: true, items: nl1.items.slice(0, 3), vb: nl1.vb, uitleg: 'Test' }, 'oef'); R.id = nl1.items[0];
      const h1 = filmNaFout(), h2 = filmNaFout(); R.id = 'bestaat-niet'; localStorage.removeItem('opn-films-topo'); const h3 = filmNaFout(); return [h1, h2, h3]; });
    ok(/<details class="filmkaart filmhulp">/.test(herh[0]) && /Hulp: bekijk het filmpje/.test(herh[0]) && /data-uitleg="to5-provincies"/.test(herh[0]), 'herhaling: eerste fout geeft het filmpje als hulpknop');
    ok(herh[1] === '' && herh[2] === '', 'herhaling: hoogstens 1x per dag, en alleen bij een plek uit een onderdeel met filmpje');
    ok(p.fouten.length === 0, 'geen fouten in de pagina: ' + p.fouten.join('; ')); await p.close();
    p = await pagina(false);
    ok(await p.evaluate(() => FILMS === false), 'zonder films: niets geladen');
    await p.evaluate(() => go('set', 'nl', 'nl-1')); await p.waitForTimeout(300);
    ok(!(await p.$('[data-uitleg]')), 'zonder films: geen filmpje'); await p.close();
    console.log('filmtest: ' + n + ' controles geslaagd');
  } finally { await b.close(); srv.kill(); }
})().catch(e => { console.error('filmtest: ' + e.message); process.exit(1); });
