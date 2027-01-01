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
      for (const l of g.lagen) for (const s of l.sets) { if (setDicht(g, s)) continue; const n = this.niveauVan(s.id); if (n) (per[n] = per[n] || []).push(pctGekend(setIds(s))); } }
    const nivs = Object.keys(per).map(Number).sort((a, b) => a - b);
    let n = nivs.find(x => per[x].some(p => p < 80)) || nivs[nivs.length - 1] || 1;
    const p = per[n] ? per[n].reduce((a, b) => a + b, 0) / per[n].length : 0;
    return { n, p, d, h: this.dueSets().length };   // h telt kaartsets (zoals leerdoelen in de andere vakken), niet losse plekken: anders wint Topo altijd de Slimme Start (25-12)
  },
  // sets met plekken die vandaag terug moeten komen (slim herhalen 2d/1w/2w/1m/2m), meeste eerst
  dueSets() {
    const uit = [];
    for (const G of GEBIEDEN) { const g = DATA[G.id]; if (!g || S.dicht[G.id]) continue;
      for (const l of g.lagen) for (const s of l.sets) { if (setDicht(g, s)) continue; const due = s.waarom ? s.waarom.map(w => w.id).filter(id => isDue(vk(s, id))) : s.items.filter(isDue); if (due.length) uit.push({ g, s, due }); } }
    return uit.sort((a, b) => b.due.length - a.due.length);
  },
  // Slimme Start deel 1 (herhalen): de set met de meeste plekken om te herhalen, alleen die plekken; anders gewoon slim oefenen
  // Een waarom-, kaartlees- of themaset (set.waarom) start altijd met die vragen (vorm 'waarom'), nooit als gewone aanwijsronde:
  // anders kwamen de plekken van die set (de provincies) steeds terug en telde er niets mee, zodat de set nooit af kwam (Sander 1-1-2027).
  start(g, s, extra) { startSpel(g, Object.assign({}, s, { auto: 1 }, extra || {}), s.waarom ? 'waarom' : 'oef'); },
  herhaal() { const x = this.dueSets()[0]; if (x) this.start(x.g, x.s, x.s.waarom ? { alleen: x.due } : { items: x.due }); else this.slim(); },
  // Slimme Start: de ronde is klaar, maar het blok van 10 minuten loopt nog (opnapp.js opnSlimNaRonde): verder in hetzelfde
  // gebied met de aanbevolen set (nieuwe plekken), zodat het geen herhaling van dezelfde plekken wordt.
  // Koos het kind zelf een set (ook een lager niveau) of een spel, dan blijft het daarop tot het zelf iets anders kiest
  // (Sander 28-12). Een gekozen deel ervan (Planning, Foutenbank) gaat verder met de hele set.
  verder(r) { const g = r && r.g; startSpel.mcRij = (r && r.mcRij) || 0;
    if (g && r.set && !r.set.auto && !/^(herhaal|fouten)-/.test(r.set.id || '') && !S.dicht[g.id] && !setDicht(g, r.set)) {
      const heel = g.lagen.flatMap(l => l.sets).find(x => x.id === r.set.id) || r.set;
      startSpel(g, heel, ['oef', 'ont', 'aan', 'ben', 'schr', 'zet', 'waarom'].includes(r.m) ? r.m : 'oef'); return; }
    const s = g && !S.dicht[g.id] && aanbevolen(g); if (s) this.start(g, s); else this.slim(); },
  slim() {
    for (const G of GEBIEDEN) { const g = DATA[G.id]; if (!g || S.dicht[G.id]) continue; const s = aanbevolen(g); if (s) { this.start(g, s); return; } }
  },
  // Gratis instaptoets in de app (zie opnapp.js): een anonieme toestand op dit apparaat ('Gast'), de instaptoets van Nederland,
  // daarna dicht. Uitslag: het niveau (1 t/m 12) van de laag waar het kind kan beginnen.
  test: {
    wat: 'instaptoets', uitslagScherm: 'spel',
    heeftAccount() { return !!(S.gezin || (typeof gsMaster === 'function' && gsMaster()) || (typeof klasToegang === 'function' && klasToegang())); },   // klastoegang telt als toegang
    isTest() { return !!S.opnTest; },
    start() { S = Object.assign(nieuweToestand(), { naam: 'Gast', opnTest: true }); bewaar(); topoGroepKiezen(); },
    klaar() { return !!(S.opnTest && S.start && S.start.nl); },
    mag(scherm) { return scherm === 'spel'; },
    uitslag() {
      const g = DATA.nl, laag = g.lagen.find(l => l.nr === S.start.nl.laag) || g.lagen[0];
      const ns = laag.sets.map(x => OPN_VAK.niveauVan(x.id)).filter(Boolean), laagste = ns.length ? Math.min(...ns) : 1;
      // alles goed: minstens het niveau van de eigen groep (groep 5 = 3, klas 1 = 7), anders kwam niemand hoger dan 5 (controle 1-1-2027)
      const n = S.start.nl.alles ? Math.max(laagste, Math.min(7, (S.groep || 3) - 2)) : laagste;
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

// Instaptoets in de app: eerst de groep kiezen (zoals in de andere vakken). De toets vraagt dan geen lagen die pas
// in een hogere groep aan bod komen. Groep 3 krijgt alleen Mijn eerste kaart (laag 0), groep 4 ook Provincies;
// middelbare school = alles. Groep 3 en 4 zien eerst een korte uitleg die vanzelf wordt voorgelezen (grote ronde 22-12).
const TOPO_INTRO_JONG = ['We kijken wat je al kent.', 'Tik op het goede antwoord.', 'Weet je het niet zeker? Kies wat jij denkt.', 'Fout is niet erg.'];
function topoInstapStart(g) {
  const maxNiv = g <= 3 ? 1 : Math.max(2, g - 2);
  if (g > 4) { startInstap(DATA.nl, maxNiv); return; }
  SCHERM = 'spel'; document.body.dataset.scherm = 'spel';
  app().innerHTML = '<div class="wrap smal"><div class="kaart instapjong"><span class="eyebrow">Instaptoets</span><h1 style="font-size:26px;margin:6px 0 12px">Wat ken je al?</h1>' +
    TOPO_INTRO_JONG.map(z => '<p style="font-size:20px;margin:6px 0">' + esc(z) + '</p>').join('') +
    '<div class="rij" style="flex-wrap:wrap;gap:10px;margin-top:14px"><button class="knop" type="button" id="instapBegin">Begin</button><button class="knop zacht" type="button" id="instapLees">🔊 Lees voor</button></div></div></div>';
  const lees = () => { try { zegNu(TOPO_INTRO_JONG.join(' ')); } catch (e) { } };
  $('#instapLees').onclick = lees; $('#instapBegin').onclick = () => { try { if (typeof aoedeStop === 'function') aoedeStop(); } catch (e) { } startInstap(DATA.nl, maxNiv); };
  setTimeout(() => { if (document.querySelector('.instapjong')) lees(); }, 500);
}
function topoGroepKiezen() {
  SCHERM = 'spel'; document.body.dataset.scherm = 'spel'; try { profiel(); band(''); } catch (e) { }
  // Groep al gekozen in de app (OPN_GROEP 3-14, zie opnapp.js): die knop staat dan klaar
  const vk = globalThis.OPN_GROEP ? Math.min(9, OPN_GROEP) : 0;
  // Eén instap: de groep komt uit de app, dus niet opnieuw vragen
  if (vk >= 3) { S.groep = vk; bewaar(); topoInstapStart(vk); return; }
  const knop = (g, t) => '<button class="knop' + (g === vk ? '' : ' zacht') + '" type="button" data-groep="' + g + '">' + t + '</button>';
  app().innerHTML = '<div class="wrap smal"><div class="kaart"><span class="eyebrow">Instaptoets</span><h1 style="font-size:26px;margin:6px 0 12px">In welke groep zit je?</h1>' +
    '<p class="klein zacht">Dan krijg je alleen vragen die bij jouw groep passen.</p><div class="rij" style="flex-wrap:wrap;gap:10px;margin-top:12px">' +
    [3, 4, 5, 6, 7, 8].map(g => knop(g, 'Groep ' + g)).join('') + knop(9, 'Middelbare school') + '</div></div></div>';
  app().querySelectorAll('[data-groep]').forEach(b => b.onclick = () => {
    const g = +b.dataset.groep; S.groep = g; bewaar(); topoInstapStart(g);
  });
  const klaar = app().querySelector('[data-groep="' + vk + '"]'); if (klaar) klaar.focus();
}
