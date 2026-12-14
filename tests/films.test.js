// Filmtest: uitlegfilmpjes (films.js). Met een nagebootste op-niveau.nl: knop op het setscherm, kaartje na 2 fouten in
// dezelfde set (1x per dag), niet in de toets, kaart op het beginscherm; zonder films nergens een filmknop.
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const assert = require('assert');
const POORT = 8796, root = path.join(__dirname, '..');
const FILMS = [{ id: 'to5-provincies', vak: 'topo', groep: 5, titel: 'De twaalf provincies' }, { id: 're3-tellen', vak: 'rekenen', groep: 3, titel: 'Tellen' }];
const KOP = { topo: { 'to5-provincies': ['nl-1'] } };
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(POORT), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  const b = await chromium.launch(); let n = 0; const ok = (c, t) => { assert.ok(c, t); n++; };
  try {
    const pagina = async (met) => { const p = await b.newPage(); const fouten = []; p.on('pageerror', e => fouten.push(e.message));
      await p.route('**/*', r => { const u = r.request().url();
        if (/^https:\/\/op-niveau\.nl\/uitleg\/films\/films\.json/.test(u)) return met ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(FILMS), headers: { 'access-control-allow-origin': '*' } }) : r.fulfill({ status: 404, body: '' });
        if (/^https:\/\/op-niveau\.nl\/uitleg\/films\/koppeling\.json/.test(u)) return met ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(KOP), headers: { 'access-control-allow-origin': '*' } }) : r.fulfill({ status: 404, body: '' });
        return /^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(u) ? r.continue() : r.abort(); });
      await p.addInitScript(() => { window.GEZIN_URL = ''; localStorage.setItem('topoopniveau-v1', JSON.stringify({ v: 1, naam: 'Jij', groep: 6 })); });
      await p.goto('http://127.0.0.1:' + POORT + '/index.html'); await p.waitForTimeout(1200); p.fouten = fouten; return p; };
    let p = await pagina(true);
    ok(await p.evaluate(() => !!FILMS && FILMS.lijst.length === 1), 'alleen de Topo-film geladen');
    ok(await p.$('#filmKaart [data-film="to5-provincies"]'), 'filmkaart op het beginscherm');
    await p.evaluate(() => go('set', 'nl', 'nl-1')); await p.waitForTimeout(300);
    ok(await p.$('[data-film="to5-provincies"]'), 'knop op het setscherm nl-1');
    await p.evaluate(() => go('set', 'nl', 'nl-2')); await p.waitForTimeout(300);
    ok(!(await p.$('.paneel [data-film]')), 'geen knop bij een set zonder film');
    const fout = () => p.evaluate(() => { R.poging = 0; antwoord(false, 'test'); return !!document.querySelector('#pv .filmkaart'); });
    await p.evaluate(() => startSpel(DATA.nl, DATA.nl.lagen.flatMap(l => l.sets).find(s => s.id === 'nl-1'), 'aan'));
    ok(!(await fout()), 'na 1 fout nog geen kaartje'); ok(await fout(), 'na 2 fouten een kaartje');
    await p.click('#pv .filmkaart [data-film]'); await p.waitForTimeout(200);
    ok(await p.$('#filmLaag video track[kind=captions]'), 'filmpje met ondertitels');
    await p.keyboard.press('Escape'); ok(!(await p.$('#filmLaag')), 'Escape sluit het filmpje');
    await p.evaluate(() => startSpel(DATA.nl, DATA.nl.lagen.flatMap(l => l.sets).find(s => s.id === 'nl-1'), 'oef'));
    await fout(); ok(!(await fout()), 'hoogstens 1x per dag per set');
    await p.evaluate(() => { localStorage.removeItem('opn-films-topo'); startToets(DATA.nl, DATA.nl.lagen.flatMap(l => l.sets).find(s => s.id === 'nl-1')); R.setFout = 5; });
    ok(await p.evaluate(() => filmNaFout() === ''), 'nooit in de toets');
    ok(p.fouten.length === 0, 'geen fouten in de pagina: ' + p.fouten.join('; ')); await p.close();
    p = await pagina(false);
    ok(await p.evaluate(() => FILMS === false), 'zonder films: niets geladen');
    await p.evaluate(() => go('set', 'nl', 'nl-1')); await p.waitForTimeout(300);
    ok(!(await p.$('[data-film]')), 'zonder films: geen filmknop'); await p.close();
    console.log('filmtest: ' + n + ' controles geslaagd');
  } finally { await b.close(); srv.kill(); }
})().catch(e => { console.error('filmtest: ' + e.message); process.exit(1); });
