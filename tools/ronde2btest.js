// Tweede kwaliteitscontrole (1-1-2027b), overige punten: lijst van school plakken met Utrecht en Groningen, werkblad van
// Nederland en de buren (één hoofdstad), de race (een tik op een andere plaats is fout) en goede namen die fout telden.
// Gebruik: POORT=8790 node tools/ronde2btest.js (met de app op http://127.0.0.1:POORT/)
const { chromium } = require('playwright');
const POORT = process.env.POORT || 8790; let fouten = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fouten++; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); const fout = []; p.on('pageerror', e => fout.push(String(e)));
  await p.goto(`http://127.0.0.1:${POORT}/`, { waitUntil: 'load' }); await p.waitForTimeout(1200);
  const r = await p.evaluate(async () => {
    const uit = {}; S.naam = S.naam || 'Test'; S.groep = 8; const nl = DATA.nl;
    // 1) plaklijst zonder lopend spel (R is leeg): geen fout, alle plekken gevonden, bij Groningen de twijfel
    R = null; let h; try { h = herkenLijst('Friesland, Groningen, Drenthe, Haarlem, Utrecht', nl); } catch (e) { h = { fout: String(e) }; }
    uit.plak = h.fout || (h.ids.length + ' | ' + h.twijfel.join(' / '));
    // 2) werkblad Nederland en de buren: alleen Amsterdam heet Hoofdstad
    const set = nl.sets['nl-0a']; werkblad(nl, set, true); await new Promise(k => setTimeout(k, 200));
    const rij = [...document.querySelectorAll('li')].map(li => li.textContent);
    uit.wb = rij.filter(t => /Hoofdstad/.test(t)).map(t => t.replace(/^\d+\./, '')); uit.wbDenHaag = rij.filter(t => /Den Haag/.test(t));
    // 3) race: een tik precies op een andere plaats telt fout, een tik vlak naast de gevraagde plaats telt goed
    const rs = nl.sets['nl-3a']; let andersGoed = 0, naastGoed = 0, n = 0;
    for (let k = 0; k < 8; k++) {
      startSpel(nl, rs, 'race'); await new Promise(z => setTimeout(z, 150));
      const id = R.qs[R.qs.length - 1], it = nl.items[id];
      const buur = rs.items.filter(j => j !== id && nl.items[j].v === 'punt').sort((a, c) => Math.hypot(nl.items[a].p[0] - it.p[0], nl.items[a].p[1] - it.p[1]) - Math.hypot(nl.items[c].p[0] - it.p[0], nl.items[c].p[1] - it.p[1]))[0];
      const g0 = R.goed; KAART.opTik(nl.items[buur].p.slice()); if (R.goed > g0) andersGoed++; n++;
      const id2 = R.qs[R.qs.length - 1], it2 = nl.items[id2]; const g1 = R.goed; KAART.opTik([it2.p[0] + KAART.u() * 4, it2.p[1]]); if (R.goed > g1) naastGoed++;
      if (R.klok) { clearInterval(R.klok); R.klok = null; }
    }
    uit.race = { n, andersGoed, naastGoed };
    // 4) namen: goed wat goed is, fout wat fout is
    const w = DATA.wereld, eu = DATA.eu;
    const K = (inv, g, id) => keur(inv, g.items[id], g);
    uit.namen = [['Brabant', nl, 'prov:noord-brabant', 'goed'], ['Zuid-Brabant', nl, 'prov:noord-brabant', 'fout'], ['Klei', nl, 'landschap:zeeklei', 'goed'], ['Veen', nl, 'landschap:laagveen', 'goed'],
      ['Zand', nl, 'landschap:zand', 'goed'], ['Rivieren', nl, 'landschap:rivieren', 'goed'], ['Heuvels', nl, 'landschap:heuvelland', 'goed'], ['Limburg', nl, 'landschap:heuvelland', 'fout'],
      ['Wadden', nl, 'eerste:waddeneilanden', 'goed'], ['Veene', nl, 'landschap:laagveen', 'fout'], ['Venl', nl, 'landschap:laagveen', 'fout'], ['Rivier', nl, 'landschap:rivieren', 'fout'],
      ['Wierden', nl, 'plaats:nl:woerden', 'fout'], ['Leusden', nl, 'plaats:nl:heusden', 'fout'], ['Utrceht', nl, 'prov:utrecht', 'bijna'], ['Waddenzee', nl, 'eerste:waddeneilanden', 'fout'], ['Caraïben', w, 'eiland:caraiben', 'goed'], ['Cariben', w, 'eiland:caraiben', 'goed'],
      ['West-Sahara', w, 'land:SAH', 'goed']].map(([inv, g, id, moet]) => [inv, id, moet, g.items[id] ? K(inv, g, id) : 'geen plek']);
    uit.brabantElders = Object.keys(eu.items).filter(i => (eu.items[i].heel || []).length).length;
    return uit;
  });
  ok(/^\d+ \|/.test(r.plak) && +r.plak.split(' ')[0] >= 5 && /Groningen/.test(r.plak), 'lijst plakken met Groningen en Utrecht zonder fout (' + r.plak + ')');
  ok(r.wb.length === 1 && /Amsterdam/.test(r.wb[0]), 'werkblad Nederland en de buren: één hoofdstad (' + r.wb.join(', ') + ')');
  ok(r.wbDenHaag.every(t => !/Hoofdstad/.test(t)), 'werkblad: Den Haag is geen hoofdstad');
  ok(r.race.andersGoed === 0, 'race: een tik op de dichtstbijzijnde andere plaats telt fout (' + r.race.andersGoed + ' van ' + r.race.n + ' goed)');
  ok(r.race.naastGoed === r.race.n, 'race: een tik vlak naast de gevraagde plaats telt goed (' + r.race.naastGoed + ' van ' + r.race.n + ')');
  for (const [inv, id, moet, is] of r.namen) ok(is === moet || (moet === 'fout' && is !== 'goed' && is !== 'bijna'), '"' + inv + '" bij ' + id + ': ' + is);
  ok(r.brabantElders === 0, 'Brabant telt alleen op de kaart van Nederland');
  ok(!fout.length, 'geen fouten in de pagina ' + fout.join(' '));
  await b.close(); console.log(fouten ? fouten + ' fout(en)' : 'Tweede controle, overige punten: goed'); process.exit(fouten ? 1 : 0);
})();
