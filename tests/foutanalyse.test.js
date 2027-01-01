// Foutenanalyse voor het ouderaccount (thread 13, 1-1-2027): bij een fout antwoord gaat er een event {t:'fout', domein, type, misc, zeker}
// mee, alleen met woorden uit vaste lijsten. Datamin-regel (19): nooit wat het kind typte, nooit welke plek het aanwees, geen 'gegeven'.
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const assert = require('assert');
const POORT = 8792, root = path.join(__dirname, '..');
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(POORT)], { cwd: root, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  const b = await chromium.launch(); const fouten = []; let n = 0; const ok = (c, t) => { assert.ok(c, t); n++; };
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
    await p.route('**/*', r => /^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(r.request().url()) ? r.continue() : r.abort());
    p.on('pageerror', e => fouten.push(e.message));
    await p.addInitScript(() => { window.GEZIN_URL = ''; });
    await p.goto('http://localhost:' + POORT + '/'); await p.waitForTimeout(500);
    await p.waitForSelector('[data-wgroep="6"]', { timeout: 20000 }); await p.click('[data-wgroep="6"]'); await p.waitForTimeout(400);
    const r = await p.evaluate(async () => {
      const ev = []; window.gezinEvent = e => ev.push(JSON.parse(JSON.stringify(e)));   // vangt wat naar de outbox zou gaan
      const set = id => DATA.nl.lagen.flatMap(l => l.sets).find(s => s.id === id), wacht = ms => new Promise(x => setTimeout(x, ms));
      const u = {};
      // 1. aanwijzen: Friesland aangetikt bij de vraag naar Groningen (buurprovincie)
      startSpel(DATA.nl, set('nl-1'), 'aan'); await wacht(200); R.id = 'prov:groningen'; R.poging = 0; R.mis = foutMisVanPlek('prov:friesland', 'prov:groningen', R.g); antwoord(false, 'x');
      u.aan = ev.filter(e => e.t === 'fout').pop();
      // 2. getypt fout, met een echte plaatsnaam in het vak: die mag nergens in het event staan
      R.id = 'prov:drenthe'; R.poging = 0; R.mis = 'Typte een andere naam'; R.zeker = true; antwoord(false, 'x'); u.typ = ev.filter(e => e.t === 'fout').pop();
      // 3. andere soort plek (een plaats bij een provincie), en in Europa
      u.soort = foutMisVanPlek('plaats:nl:assen', 'prov:drenthe', DATA.nl);
      const eu = Object.values(DATA.eu.items).find(x => x.c === 'land'); R.g = DATA.eu; R.id = eu.id; R.poging = 0; R.mis = 'Geen antwoord'; R.zeker = null; antwoord(false, 'x'); u.eu = ev.filter(e => e.t === 'fout').pop();
      // 4. oude of onbekende misc valt weg; na de eerste poging telt niets meer
      R.g = DATA.nl; R.id = 'prov:utrecht'; R.poging = 0; R.mis = 'Utrecht'; antwoord(false, 'x'); u.vreemd = ev.filter(e => e.t === 'fout').pop();
      const voor = ev.length; R.poging = 1; R.mis = 'Zette de plek ver van de goede plek'; antwoord(false, 'x'); u.tweede = ev.length === voor && !R.mis;
      u.alle = ev.filter(e => e.t === 'fout'); u.lijsten = { types: FOUT_TYPES, misc: FOUT_MISC };
      u.vakd = (opnDossierVak() || {}).d;
      return u;
    });
    ok(r.aan && r.aan.domein === 'N' && r.aan.type === 'Provincies' && r.aan.misc === 'Verwisseld met een plek in de buurt', 'aanwijzen: N, Provincies, buurplek (' + JSON.stringify(r.aan) + ')');
    ok(r.typ && r.typ.misc === 'Typte een andere naam' && r.typ.zeker === true, 'getypt fout met Zeker: misc en zeker');
    ok(r.soort === 'Andere soort plek gekozen', 'plaats bij een provincie: andere soort plek');
    ok(r.eu && r.eu.domein === 'E' && r.eu.type === 'Landen' && r.eu.misc === 'Geen antwoord' && !('zeker' in r.eu), 'Europa: E, Landen, geen zeker bij een tik');
    ok(r.vreemd && !('misc' in r.vreemd), 'misc buiten de vaste lijst gaat niet mee');
    ok(r.tweede, 'alleen de eerste poging telt');
    // datamin-regel: alleen deze sleutels, alleen waarden uit de vaste lijsten, geen plek-id's of namen
    const MAG = new Set(['t', 'domein', 'type', 'misc', 'zeker']);
    ok(r.alle.length >= 4 && r.alle.every(e => Object.keys(e).every(k => MAG.has(k))), 'fout-event heeft alleen t, domein, type, misc en zeker');
    ok(r.alle.every(e => ['N', 'E', 'W'].includes(e.domein) && (!e.type || r.lijsten.types.includes(e.type)) && (!e.misc || r.lijsten.misc.includes(e.misc))), 'alle waarden komen uit de vaste lijsten');
    ok(!/prov:|plaats:|Groningen|Friesland|Drenthe|Utrecht|Assen/.test(JSON.stringify(r.alle)), 'geen plek en geen plaatsnaam in de events');
    ok(Array.isArray(r.vakd) && r.vakd.length === 3, 'vak.d gaat mee: Nederland, Europa, Wereld');
    ok(fouten.length === 0, 'geen fouten in de pagina: ' + fouten.join('; '));
    console.log('foutanalyse: ' + n + ' controles geslaagd');
  } finally { await b.close(); srv.kill(); }
})().catch(e => { console.error('foutanalyse: ' + e.message); process.exit(1); });
