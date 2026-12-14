// Voorleestest (kwaliteitsronde 14-12, stap 3): met Voorlezen aan wordt elke vraag en elke uitleg precies één keer voorgelezen,
// altijd via de Aoede-stem (aoedeLees, nooit speechSynthesis), en nooit twee keer dezelfde zin achter elkaar.
// Speelt Slim oefenen, Schrijven, Zet de plek en Waarom ligt het daar? / Kaart lezen. Gebruik: node tests/voorlees.test.js
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path');
const POORT = 8796, root = path.join(__dirname, '..');
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(POORT), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  const b = await chromium.launch(); const fouten = []; let vragen = 0, zinnen = 0; const alle = [];
  const lijst = new Set(require(path.join(root, 'stem-zinnen.json')).zinnen.map(x => x.z));   // tools/stem-zinnen.js: wat vooraf ingelezen kan worden
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
    await p.route('**/*', r => /^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(r.request().url()) ? r.continue() : r.abort());
    await p.addInitScript(() => {
      window.GEZIN_URL = '';
      window.__gelezen = []; window.__synth = 0;
      try { const s = window.speechSynthesis; if (s) s.speak = () => { window.__synth++; }; } catch (e) {}
    });
    await p.goto('http://127.0.0.1:' + POORT + '/'); await p.waitForTimeout(500);
    await p.click('[data-wgroep="6"]'); await p.waitForTimeout(400);
    await p.evaluate(() => { S.voorlees = true; window.aoedeLees = (delen) => { window.__gelezen.push(delen.map(d => d.t).join(' ')); }; });
    const nieuw = async () => { const l = await p.evaluate(() => window.__gelezen.splice(0)); alle.push(...l); return l; };
    const open = async (g, set, spel) => {
      await p.click('#logo'); await p.waitForTimeout(150); await p.click('[data-g=' + g + ']'); await p.waitForTimeout(250);
      await p.click('[data-set=' + set + ']'); await p.waitForTimeout(250); await nieuw();
      await p.click('[data-spel=' + spel + ']'); await p.waitForTimeout(400);
    };
    const tel = (wat, l) => { zinnen += l.length; if (l.length !== 1) fouten.push(wat + ': ' + l.length + ' keer voorgelezen ' + JSON.stringify(l)); else if (!l[0].trim()) fouten.push(wat + ': lege zin'); };
    const ronde = async (naam, max) => {
      for (let k = 0; k < max; k++) {
        for (let w = 0; w < 50 && await p.evaluate(() => !!(R && R.hulp && typeof KAART.opTik !== 'function')); w++) await p.waitForTimeout(100);
        await p.waitForTimeout(60);
        const st = await p.evaluate(() => R && R.qs && R.i < R.qs.length ? { vorm: R.vorm, n: R.g.items[R.id].n, kop: R.kop || '' } : null);
        if (!st) break; vragen++;
        tel(naam + ' vraag ' + st.vorm + st.kop + ' ' + st.n, await nieuw());
        if (st.vorm === 'ben') await p.evaluate(n => { const o = [...document.querySelectorAll('[data-o]')]; (o.find(x => x.textContent.trim() === n) || o[0]).click(); }, st.n);
        else if (st.vorm === 'aan' || st.vorm === 'zet' || st.vorm === 'waarom') await p.evaluate(() => { const it = R.g.items[R.id], q = it.v === 'punt' ? it.p : it.lp; KAART.opTik(q.slice()); if (!R.klaar) KAART.opTik(q.slice()); });
        else if (!await p.$('#inv')) { fouten.push(naam + ': onbekende vorm ' + st.vorm); break; }
        else { const d = await p.evaluate(() => { const it = R.kop && R.kop !== 'hv-aan' ? R.g.items[R.kop === 'vh-schr' ? R.g.items[R.id].hv : R.kop === 'hv-schr' ? R.id : R.g.items[R.id].in] : R.g.items[R.id]; return it.n; }); await p.fill('#inv', d); await p.click('#ok'); }
        await p.waitForTimeout(80);
        if (st.vorm === 'waarom') {   // waarom: na het aanwijzen volgt de waaromvraag
          for (let w = 0; w < 40 && !await p.$('[data-w]'); w++) await p.waitForTimeout(100);
          const a = await nieuw(); if (a.length !== 2) fouten.push(naam + ': aanwijzen + waaromvraag ' + a.length + ' keer voorgelezen ' + JSON.stringify(a));
          await p.evaluate(() => document.querySelector('[data-w]').click()); await p.waitForTimeout(80);
          tel(naam + ' waarom-uitleg', await nieuw());
        } else tel(naam + ' antwoord ' + st.n, await nieuw());
        await p.evaluate(() => { const k = [...document.querySelectorAll('#pv .knop')].pop(); if (k && !k.hidden) k.click(); }); await p.waitForTimeout(60);
      }
      for (let k = 0; k < 5 && await p.$('#fv'); k++) { await p.click('#fv'); await p.waitForTimeout(100); }
    };
    for (const [g, set, spel] of [['nl', 'nl-1', 'oef'], ['nl', 'nl-2', 'schr'], ['nl', 'nl-2', 'zet'], ['eu', 'eu-1-buren', 'ben'], ['nl', 'nl-3h', 'waarom'], ['nl', 'nl-3k', 'waarom'], ['wereld', 'w-4-waarom', 'waarom']]) {
      await open(g, set, spel); await ronde(set + '/' + spel, 12);
    }
    if (await p.evaluate(() => window.__synth)) fouten.push('speechSynthesis gebruikt');
    // elke voorgelezen zin staat in stem-zinnen.json (zelfde splitsing als aoedeZinnen), anders kan hij niet vooraf ingelezen worden
    const ontbreekt = [...new Set(alle.flatMap(t => String(t).replace(/([.!?])\s+/g, '$1\n').split('\n').map(z => z.trim()).filter(z => z && z.length <= 300 && /[A-Za-zÀ-ÿ0-9]/.test(z))))].filter(z => !lijst.has(z));
    if (ontbreekt.length) fouten.push('niet in stem-zinnen.json: ' + JSON.stringify(ontbreekt.slice(0, 10)));
  } catch (e) { fouten.push(String(e)); }
  await b.close(); srv.kill();
  console.log('voorleestest: ' + vragen + ' vragen, ' + zinnen + ' keer voorgelezen, ' + fouten.length + ' fouten');
  if (fouten.length) { console.log(fouten.slice(0, 30).join('\n')); process.exit(1); }
})();
