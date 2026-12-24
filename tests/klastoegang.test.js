// Klastoegang: met een klascode met toegang oefent een kind zonder account alleen de overhoring van school.
// Nep-server via KLAS_URL. Anoniem: op het apparaat staat alleen de code en de einddatum. Gebruik: node tests/klastoegang.test.js
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const assert = require('assert');
const POORT = 8794, root = path.join(__dirname, '..'), KL = 'http://localhost:' + POORT + '/nep-klaslijst';
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(POORT)], { cwd: root, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  const b = await chromium.launch(); const fouten = [];
  let open = true, toegang = true; const verzoeken = [];
  const morgen = new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10);
  try {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.route('**/*', async r => {
      const u = r.request().url();
      if (u === KL) { const d = JSON.parse(r.request().postData() || '{}'); verzoeken.push(d);
        if (d.actie === 'lijst_ophalen' && open && d.code === 'ABC234') return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, lijst: { code: 'ABC234', naam: 'Topo blok 3', datum: morgen, gebied: 'nl', items: ['prov:groningen', 'prov:friesland', 'prov:drenthe', 'plaats:nl:assen'], verloopt: new Date(Date.parse(morgen) + 864e5 + 3600e3).toISOString(), toegang } }) });
        return r.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ ok: false, fout: 'Deze klascode klopt niet of is verlopen.' }) }); }
      return /^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(u) ? r.continue() : r.abort();
    });
    await ctx.addInitScript(u => { window.GEZIN_URL = 'https://nep.test'; window.KLAS_URL = u; }, KL);
    const p = await ctx.newPage(); p.on('pageerror', e => fouten.push(e.message));
    const naar = async (url) => { await p.goto(url); await p.waitForFunction(() => DATA.nl && SCHERM !== 'home' || DATA.nl, null, { timeout: 15000 }); await p.waitForTimeout(600); };
    await naar('http://localhost:' + POORT + '/');
    assert.equal(await p.evaluate(() => SCHERM), 'voorpagina', 'zonder account: voorpagina');
    // gewone klascode zonder toegang opent Topo niet
    toegang = false;
    await p.evaluate(() => go('gezinKoppel')); await p.fill('#gzCode', 'abc234'); await p.click('#gzStart'); await p.waitForTimeout(500);
    assert(/opent Topo niet/.test(await p.textContent('#gzMelding')), 'klascode zonder toegang: duidelijke melding');
    assert.equal(await p.evaluate(() => localStorage.getItem('topo-klastoegang')), null);
    // klascode met toegang
    toegang = true;
    await p.fill('#gzCode', 'abc-234'); await p.click('#gzStart'); await p.waitForTimeout(600);
    assert.equal(await p.evaluate(() => SCHERM), 'welkom', 'eerst de groep kiezen');
    await p.click('[data-wgroep="6"]'); await p.waitForTimeout(500);
    let st = await p.evaluate(() => ({ s: SCHERM, ov: document.querySelectorAll('[data-ov]').length, kaarten: document.querySelectorAll('[data-g]').length, tekst: document.querySelector('#app').textContent, lokaal: JSON.parse(localStorage.getItem('topo-klastoegang')) }));
    assert.equal(st.s, 'home'); assert.equal(st.ov, 1, 'alleen de overhoring'); assert.equal(st.kaarten, 0, 'geen andere kaarten');
    assert(/Topo blok 3/.test(st.tekst) && /dagen tot/.test(st.tekst), 'overhoring met aftellen');
    assert.deepEqual(Object.keys(st.lokaal).sort(), ['code', 'tot'], 'op het apparaat alleen code en einddatum');
    assert.equal(await p.evaluate(() => document.querySelectorAll('#appmenu [data-kop]').length), 0, 'geen menu in klasmodus');
    assert(!(await p.evaluate(() => [...document.querySelectorAll('a')].some(a => a.offsetParent && /prijzen/.test(a.getAttribute('href') || '')))), 'geen prijzen-link in klasmodus');
    assert(/(maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag) \d+ \w+/.test(st.tekst), 'einddatum voluit');
    // de rest van Topo blijft dicht
    for (const [s, a, bb] of [['gebied', 'nl'], ['ouder'], ['niveaus'], ['account'], ['set', 'nl', 'nl-1'], ['voorpagina']]) {
      await p.evaluate(([s, a, bb]) => go(s, a, bb), [s, a, bb]); assert.equal(await p.evaluate(() => SCHERM), 'home', s + ' is dicht');
    }
    // de overhoring: alle oefenvormen en de toets
    await p.evaluate(() => go('set', 'ov', 'k-ABC234')); await p.waitForTimeout(400);
    st = await p.evaluate(() => ({ s: SCHERM, spel: document.querySelectorAll('[data-spel]').length, toets: !!document.querySelector('#toetsknop') }));
    assert.equal(st.s, 'set'); assert(st.spel >= 3, 'alle oefenvormen open (' + st.spel + ')'); assert(st.toets, 'toets open');
    await p.click('[data-spel]'); await p.waitForTimeout(400);
    assert(await p.evaluate(() => !!(R && R.qs && R.qs.length)), 'oefenen start');
    // herladen: blijft open; server zet de code dicht: toegang weg
    await naar('http://localhost:' + POORT + '/');
    assert.equal(await p.evaluate(() => SCHERM), 'home', 'na herladen nog open');
    open = false;
    await naar('http://localhost:' + POORT + '/'); await p.waitForTimeout(500);
    st = await p.evaluate(() => ({ s: SCHERM, lokaal: localStorage.getItem('topo-klastoegang') }));
    assert.equal(st.lokaal, null, 'dichtgezet op de server: toegang weg'); assert.equal(st.s, 'klasKlaar', 'eindscherm voor het kind');
    assert(/Goed geoefend/.test(await p.textContent('#app')), 'eindscherm: goed geoefend');
    assert(!(await p.evaluate(() => [...document.querySelectorAll('a')].some(a => a.offsetParent && /prijzen|aanmelden|account\.html/.test(a.getAttribute('href') || '')))), 'eindscherm: geen prijzen of aanmelden');
    // verlopen op het apparaat (ook zonder internet)
    open = true;
    await p.evaluate(() => localStorage.setItem('topo-klastoegang', JSON.stringify({ code: 'ABC234', tot: new Date(Date.now() - 1000).toISOString() })));
    await naar('http://localhost:' + POORT + '/');
    assert.equal(await p.evaluate(() => SCHERM), 'klasKlaar', 'na de toetsdag dicht, met eindscherm');
    assert(/De toets is geweest/.test(await p.textContent('#app')), 'eindscherm: de toets is geweest');
    await p.evaluate(() => localStorage.setItem('topo-klastoegang-klaar', JSON.stringify({ w: 'geweest', t: Date.now() - 15 * 864e5 })));
    await naar('http://localhost:' + POORT + '/');
    assert.equal(await p.evaluate(() => SCHERM), 'voorpagina', 'na twee weken weer de gewone voorpagina');
    // link met klascode
    await naar('http://localhost:' + POORT + '/?klas=ABC234'); await p.waitForTimeout(600);
    assert(await p.evaluate(() => klasToegang()), 'link ?klas= opent de toegang');
    assert(!/klas=/.test(await p.evaluate(() => location.search)), 'code uit de adresbalk');
    // docentscherm: klastoegang alleen met de master-code
    await p.evaluate(() => go('docent')); await p.waitForTimeout(300);
    assert(!(await p.$('#kltoegang')) && !(await p.$('#kldicht')), 'zonder master-code geen klastoegang');
    await p.evaluate(() => { localStorage.setItem('gs-master', 'nep'); go('docent'); }); await p.waitForTimeout(300);
    assert(await p.$('#kltoegang') && await p.$('#kldicht'), 'met master-code: klastoegang en dichtzetten');
    await p.fill('#kldicht', 'abc234'); await p.click('#kldichtknop'); await p.waitForTimeout(400);
    const dicht = verzoeken.find(v => v.actie === 'lijst_sluiten');
    assert(dicht && dicht.code === 'ABC234' && dicht.master === 'nep', 'dichtzetten stuurt code en master-code');
    // Op Niveau-app uit de winkel: eerst de gratis instaptoets, dan via "Ik heb een koppelcode" de klascode
    const tc = await b.newContext({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 OpNiveauApp', viewport: { width: 390, height: 844 } });
    await tc.route('**/*', async r => { const u = r.request().url();
      if (u === KL) { const d = JSON.parse(r.request().postData() || '{}'); verzoeken.push(d); return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, lijst: { code: 'ABC234', naam: 'Topo blok 3', datum: morgen, gebied: 'nl', items: ['prov:groningen', 'prov:friesland'], verloopt: new Date(Date.parse(morgen) + 864e5).toISOString(), toegang: true } }) }); }
      return /^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(u) ? r.continue() : r.fulfill({ status: 200, contentType: 'text/html', body: '<title>x</title>' }); });
    await tc.addInitScript(u => { window.GEZIN_URL = 'https://nep.test'; window.KLAS_URL = u; }, KL);
    const q = await tc.newPage(); q.on('pageerror', e => fouten.push(e.message));
    await q.goto('http://localhost:' + POORT + '/?test=1'); await q.waitForTimeout(2000);
    if (await q.$('[data-groep]')) { await q.click('[data-groep="6"]'); await q.waitForTimeout(500); }
    await q.evaluate(() => { R.res = R.qs.map((x, i) => i < 4); instapEinde(); }); await q.waitForTimeout(300);
    await q.evaluate(() => go('home')); await q.waitForTimeout(300);
    await q.click('#opnTestKoppel'); await q.waitForTimeout(300);
    await q.fill('#gzCode', 'ABC234'); await q.click('#gzStart'); await q.waitForTimeout(600);
    if (await q.evaluate(() => SCHERM) === 'welkom') { await q.click('[data-wgroep="6"]'); await q.waitForTimeout(500); }
    st = await q.evaluate(() => ({ s: SCHERM, ov: document.querySelectorAll('[data-ov]').length, test: !!S.opnTest }));
    assert.equal(st.s, 'home', 'app: na de klascode het startscherm'); assert.equal(st.ov, 1, 'app: alleen de overhoring'); assert(!st.test);
    await q.goto('http://localhost:' + POORT + '/?test=1'); await q.waitForTimeout(1500);
    assert.equal(await q.evaluate(() => SCHERM), 'home', 'app: tegel Topo opent daarna de overhoring');
    await tc.close();
    // privacy: verzoeken bevatten alleen actie, code (en master-code bij de leerkracht)
    for (const v of verzoeken) assert(Object.keys(v).every(k => ['actie', 'code', 'master'].includes(k)), 'verzoek zonder extra gegevens: ' + Object.keys(v));
    assert.deepEqual(fouten, [], 'geen fouten op de pagina');
    console.log('klastoegang: alles goed (' + verzoeken.length + ' verzoeken)');
  } catch (e) { console.error('klastoegang: FOUT', e.message); process.exitCode = 1; }
  finally { await b.close(); srv.kill(); }
})();
