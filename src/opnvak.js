// ===== Op Niveau-app: dit vak op het startscherm · © 2026 Op Niveau =====
// Voortgang die mee teruggaat naar het startscherm (alleen getallen) en hoe Slimme Start begint. Zie opnapp.js.
// d = procent gekend per kaart (Nederland, Europa, Wereld).
// Niveau op de schaal 1 t/m 12 van Op Niveau: elk onderdeel hoort bij een groep (GROEP_RICHTLIJN), groep 3 = niveau 1,
// groep 8 = niveau 6, brugklas = niveau 7. Het niveau is het laagste niveau met onderdelen die nog niet voor 80% gekend zijn;
// p = hoeveel van dat niveau al gekend is.
const OPN_VAK = {
  id: 'topo',
  niveauVan(sid) { const g = groepVan(sid); if (!g) return 0; if (/brugklas/.test(g)) return 7; const m = /groep (\d+)/.exec(g); return m ? Math.max(1, +m[1] - 2) : 0; },
  voortgang() {
    if (typeof S === 'undefined' || !S || !S.naam) return null;
    const d = GEBIEDEN.map(G => (DATA[G.id] && !S.dicht[G.id]) ? pctGekend(idsVanGebied(DATA[G.id])) : 0);
    const per = {};
    for (const G of GEBIEDEN) { const g = DATA[G.id]; if (!g || S.dicht[G.id]) continue;
      for (const l of g.lagen) for (const s of l.sets) { if (setDicht(g, s)) continue; const n = this.niveauVan(s.id); if (n) (per[n] = per[n] || []).push(pctGekend(s.items)); } }
    const nivs = Object.keys(per).map(Number).sort((a, b) => a - b);
    let n = nivs.find(x => per[x].some(p => p < 80)) || nivs[nivs.length - 1] || 1;
    const p = per[n] ? per[n].reduce((a, b) => a + b, 0) / per[n].length : 0;
    return { n, p, d };
  },
  slim() {
    for (const G of GEBIEDEN) { const g = DATA[G.id]; if (!g || S.dicht[G.id]) continue; const s = aanbevolen(g); if (s) { startSpel(g, s, 'oef'); return; } }
  }
};
