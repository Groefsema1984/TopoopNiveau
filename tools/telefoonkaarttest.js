// Telefoon (390 x 844): zoomknoppen zichtbaar onder de kaart, na een klein land terug naar het beginbeeld, en bij Benoemen en Schrijven is de oranje plek minstens 24 pixels (controle 1-1-2027).
// Gebruik: POORT=8794 node tools/telefoonkaarttest.js
const { chromium } = require('playwright');
const POORT = process.env.POORT || 8794; let fouten = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fouten++; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const fout = []; p.on('pageerror', e => fout.push(String(e)));
  await p.goto(`http://127.0.0.1:${POORT}/`, { waitUntil: 'load' }); await p.waitForTimeout(800);
  const r = await p.evaluate(async () => {
    const uit = []; S.naam = S.naam || 'Test'; S.groep = 8;
    for (const [gid, sid, m] of [['wereld', 'w-2-europa', 'ben'], ['wereld', 'w-2-noord-en-midden-amerika', 'schr'], ['eu', 'eu-1-alle', 'ben'], ['nl', 'nl-3d', 'schr']]) {
      const g = DATA[gid], set = g.sets[sid]; if (!set) { uit.push({ sid, geen: true }); continue; }
      startSpel(g, set, m); await new Promise(k => setTimeout(k, 300));
      const zk = document.querySelector('.zoom.zoomonder'), zb = zk && zk.getBoundingClientRect();
      const onder = !!zk && !document.querySelector('.kaartvak .zoom') && zb.height >= 30 && getComputedStyle(zk).display !== 'none';   // ook echt zichtbaar (controle 1-1-2027b)
      let klein = 0, n = 0;
      for (const id of set.items) { const it = g.items[id]; if (it.v === 'punt' || !it.g) continue; n++;
        KAART.zoomOpKlein(id); const e = KAART.nodes[id]; const bb = e && e.getBoundingClientRect(); if (bb && Math.max(bb.width, bb.height) < 23.5) klein++; }
      uit.push({ sid, onder, n, klein });
    }
    // controle 1-1-2027b: na een ingezoomd klein land gaat de volgende vraag (aanwijzen, toets) terug naar het beginbeeld
    { const g = DATA.wereld, set = g.sets['w-2-europa']; startSpel(g, set, 'aan'); await new Promise(k => setTimeout(k, 300));
      const klein = set.items.find(id => { KAART.zoomOpKlein(id); return KAART._auto; }); const thuis = KAART.thuis.join(',');
      R.i = Math.min(1, R.qs.length - 1); volgende(); await new Promise(k => setTimeout(k, 100));
      uit.push({ terug: true, klein, gelijk: KAART.vb.join(',') === thuis }); }
    return uit;
  });
  for (const x of r) { if (x.terug) { ok(!!x.klein && x.gelijk, 'na ingezoomd klein land (' + x.klein + ') weer het beginbeeld bij de volgende vraag'); continue; } if (x.geen) { ok(false, x.sid + ' bestaat niet'); continue; } ok(x.onder, x.sid + ': zoomknoppen onder de kaart'); ok(x.klein === 0, x.sid + ': alle ' + x.n + ' vlakken minstens 24 pixels bij de vraag (' + x.klein + ' te klein)'); }
  ok(!fout.length, 'geen fouten ' + fout.join(' '));
  await b.close(); console.log(fouten ? fouten + ' fout(en)' : 'Telefoonkaart: goed'); process.exit(fouten ? 1 : 0);
})();
