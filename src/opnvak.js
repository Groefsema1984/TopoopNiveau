// ===== Op Niveau-app: dit vak op het startscherm · © 2026 Op Niveau =====
// Voortgang die mee teruggaat naar het startscherm (alleen getallen) en hoe Slimme Start begint. Zie opnapp.js.
// d = procent gekend per kaart (Nederland, Europa, Wereld).
// Niveau op de schaal 1 t/m 12 van Op Niveau: elk onderdeel hoort bij een groep (GROEP_RICHTLIJN), groep 3 = niveau 1,
// groep 8 = niveau 6, brugklas = niveau 7. Het niveau is het laagste niveau met onderdelen die nog niet voor 80% gekend zijn;
// p = hoeveel van dat niveau al gekend is.
const OPN_VAK = {
  id: 'topo', naam: 'Topo',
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
    return { n, p, d, h: this.dueSets().reduce((a, x) => a + x.due.length, 0) };
  },
  // sets met plekken die vandaag terug moeten komen (slim herhalen 2d/1w/2w/1m/2m), meeste eerst
  dueSets() {
    const uit = [];
    for (const G of GEBIEDEN) { const g = DATA[G.id]; if (!g || S.dicht[G.id]) continue;
      for (const l of g.lagen) for (const s of l.sets) { if (setDicht(g, s)) continue; const due = s.items.filter(isDue); if (due.length) uit.push({ g, s, due }); } }
    return uit.sort((a, b) => b.due.length - a.due.length);
  },
  // Slimme Start deel 1 (herhalen): de set met de meeste plekken om te herhalen, alleen die plekken; anders gewoon slim oefenen
  herhaal() { const x = this.dueSets()[0]; if (x) startSpel(x.g, Object.assign({}, x.s, { items: x.due }), 'oef'); else this.slim(); },
  slim() {
    for (const G of GEBIEDEN) { const g = DATA[G.id]; if (!g || S.dicht[G.id]) continue; const s = aanbevolen(g); if (s) { startSpel(g, s, 'oef'); return; } }
  },
  // Gratis instaptoets in de app (zie opnapp.js): een anonieme toestand op dit apparaat ('Gast'), de instaptoets van Nederland,
  // daarna dicht. Uitslag: het niveau (1 t/m 12) van de laag waar het kind kan beginnen.
  test: {
    wat: 'instaptoets', uitslagScherm: 'spel',
    heeftAccount() { return !!(S.gezin || (typeof gsMaster === 'function' && gsMaster())); },
    isTest() { return !!S.opnTest; },
    start() { S = Object.assign(nieuweToestand(), { naam: 'Gast', opnTest: true }); bewaar(); startInstap(DATA.nl); },
    klaar() { return !!(S.opnTest && S.start && S.start.nl); },
    mag(scherm) { return scherm === 'spel'; },
    uitslag() {
      const g = DATA.nl, laag = g.lagen.find(l => l.nr === S.start.nl.laag) || g.lagen[0];
      const ns = laag.sets.map(x => OPN_VAK.niveauVan(x.id)).filter(Boolean), n = ns.length ? Math.min(...ns) : 1;
      return { n, delen: [['Nederland, begin bij', laag.naam]] };
    }
  }
};

// Leerlingdossier: dezelfde getallen gaan bij het opslaan mee naar de server (alleen getallen, geen naam), zodat het
// startscherm, het ouderportaal en de leerkracht alle vakken samen kunnen laten zien. od = aantal oefendagen (5 min of meer).
function opnDossierVak() {
  try {
    const v = OPN_VAK.voortgang(); if (!v || !v.n) return null;
    const dag = (typeof S !== 'undefined' && S && S.dag) || {};
    return { n: v.n, p: Math.round(v.p || 0), d: (v.d || []).map(x => Math.round(x || 0)), h: v.h || 0, od: Object.values(dag).filter(s => s >= 300).length };
  } catch (e) { return null; }
}
