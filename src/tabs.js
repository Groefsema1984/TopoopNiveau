/* ===== Planning, Foutenbank, Oefentoets en de instaptoets op een vaste plek (Sander 25-12: dezelfde balk in alle vakken) =====
   Planning   = plekken die vandaag, morgen en deze week terugkomen (gespreid herhalen), en een overhoring van school.
   Foutenbank = plekken die nog fout gingen, en plekken die de noodrem even heeft geparkeerd.
   Oefentoets = de afsluitende toets per onderdeel, met je laatste cijfer.
   Mijn eigen omgeving staat hier nooit in: die plaatsen en die voortgang blijven alleen op dit apparaat. */

// open plekken van een gebied: alleen onderdelen die de ouder niet heeft dichtgezet
function openIds(g) { const s = new Set(); for (const l of g.lagen) for (const st of l.sets) if (!setDicht(g, st)) for (const id of st.items) if (g.items[id]) s.add(id); return [...s]; }
const openGebieden = () => GEBIEDEN.map(G => ({ G, g: DATA[G.id] })).filter(x => x.g && !S.dicht[x.g.id]);
function datumNL(t) { return new Date(t).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' }); }
// een losse oefenronde van hooguit 12 plekken (zelfde opbouw als Herhaling van vandaag)
function losseRonde(g, id, naam, ids, uitleg) { const items = ids.slice(0, 12); return { id, naam, vrij: true, items, vb: kaderVan(items.map(i => g.items[i]), 0.15), uitleg }; }

// waarom-, kaartlees- en themavragen: eigen stand per set (panel 28-12); ze staan hier per onderdeel, met een knop die alleen die vragen oefent
function vragenSets(g) { const r = []; for (const l of g.lagen) for (const st of l.sets) if (st.waarom && !setDicht(g, st)) r.push(st); return r; }
function vraagLijst(g, wat) { return vragenSets(g).map(s => ({ s, ids: s.waarom.map(w => w.id).filter(id => g.items[id] && wat(vk(s, id))) })).filter(x => x.ids.length); }
const vraagPlan = g => vraagLijst(g, isDue), vraagFout = g => vraagLijst(g, k => (wLees(k) || {}).f > 0 && stap(k) <= 1);
function vraagKnoppen(g, lijst, attr) { return lijst.map(x => '<button class="knop zacht" data-' + attr + '="' + g.id + '|' + x.s.id + '">' + esc(x.s.naam) + ' (' + x.ids.length + (x.ids.length === 1 ? ' vraag' : ' vragen') + ')</button>').join(' '); }
function vraagKnopKoppel(attr, lijst) {
  document.querySelectorAll('[data-' + attr + ']').forEach(b => b.onclick = () => { const [gid, sid] = b.dataset[attr].split('|'), g = DATA[gid], x = lijst(g).find(y => y.s.id === sid); if (!x) return; piep('tik');
    startSpel(g, Object.assign({}, x.s, { alleen: x.ids }), 'waarom'); });
}

// ---------- Planning ----------
function planIds(g) {
  const nu = Date.now(), eind = d => { const x = new Date(nu); x.setHours(23, 59, 59, 999); return x.getTime() + d * DAG; };
  const ids = openIds(g).filter(i => !geparkeerd(i)), due = i => (S.w[i] || {}).k && (S.w[i] || {}).due;
  const vandaag_ = ids.filter(i => isDue(i)).sort((a, b) => S.w[a].due - S.w[b].due);
  const morgen = ids.filter(i => due(i) && S.w[i].due > nu && S.w[i].due <= eind(1));
  const week = ids.filter(i => due(i) && S.w[i].due > eind(1) && S.w[i].due <= eind(7));
  return { vandaag: vandaag_, morgen, week };
}
function schPlanning() {
  band('Nederland · Europa · Wereld', 'Planning', 'Wat je kent, komt na een tijdje terug. Zo onthoud je het. Hier zie je wat er vandaag klaarstaat.');
  const d = vandaag(); let h = '<div class="wrap" style="max-width:980px">';
  const ov = S.overhoringen.filter(o => !o.klaar && !o.weg && DATA[o.gebied] && !ovAfgerond(o, d));
  for (const o of ov) {
    const n = o.datum ? Math.round((new Date(o.datum + 'T12:00') - new Date(d + 'T12:00')) / DAG) : null;
    h += '<div class="kaart overhoring tabkaart"><div class="rij"><div><span class="eyebrow">Overhoring van school</span><h2 style="font-size:22px;margin-top:4px">' + esc(o.naam) + '</h2><p class="zacht klein" style="margin:4px 0 0">' +
      (n == null ? 'Geen datum.' : n > 1 ? 'Nog ' + n + ' dagen tot de toets.' : n === 1 ? 'Morgen is de toets.' : n === 0 ? 'Vandaag is de toets.' : 'De toets is geweest.') + ' ' + o.items.length + ' plekken · ' + pctGekend(o.items) + '% gekend</p></div><span class="sp"></span><button class="knop" data-ov="' + o.id + '">Oefenen</button></div></div>';
  }
  let iets = false;
  h += '<div class="niveaugrid">';
  for (const { G, g } of openGebieden()) {
    const p = planIds(g), vp = vraagPlan(g); if (p.vandaag.length || p.morgen.length || p.week.length || vp.length) iets = true;
    h += '<div class="kaart tabkaart"><h3 class="kaartkop">' + G.naam + '</h3><ul class="planlijst">' +
      '<li><b>' + p.vandaag.length + '</b> vandaag</li><li><b>' + p.morgen.length + '</b> morgen</li><li><b>' + p.week.length + '</b> later deze week</li></ul>' +
      (p.vandaag.length ? '<button class="knop" data-plan="' + g.id + '">Herhaal ' + Math.min(12, p.vandaag.length) + (Math.min(12, p.vandaag.length) === 1 ? ' plek' : ' plekken') + '</button>' : '<p class="klein zacht" style="margin:0">Vandaag staan hier geen plekken klaar.</p>') +
      (vp.length ? '<p class="klein" style="margin:12px 0 6px">Vragen die vandaag terugkomen:</p><div class="rij" style="flex-wrap:wrap;gap:8px">' + vraagKnoppen(g, vp, 'vplan') + '</div>' : '') + '</div>';
  }
  h += '</div>';
  if (!iets) h += '<p class="zacht" style="margin-top:14px">Nog niets gepland. Ken je een plek twee keer goed? Dan komt hij na een paar dagen vanzelf terug.</p>';
  const w = weekRonde(); if (w) h += '<div style="margin-top:18px">' + weekKaart() + '</div>';
  app().innerHTML = h + '</div>';
  document.querySelectorAll('[data-plan]').forEach(b => b.onclick = () => { const g = DATA[b.dataset.plan], p = planIds(g); piep('tik');
    startSpel(g, losseRonde(g, 'herhaal-' + g.id, 'Herhaling van vandaag', p.vandaag, 'Plekken die vandaag aan de beurt zijn, uit al je onderdelen door elkaar.'), 'oef'); });
  document.querySelectorAll('[data-ov]').forEach(b => b.onclick = () => { piep('tik'); go('set', 'ov', b.dataset.ov); });
  vraagKnopKoppel('vplan', vraagPlan);
  weekKoppel();
}

// ---------- Foutenbank ----------
function foutIds(g) {
  const ids = openIds(g);
  const fout = ids.filter(i => !geparkeerd(i) && (S.w[i] || {}).f > 0 && stap(i) <= 1).sort((a, b) => (S.w[b].t || 0) - (S.w[a].t || 0));   // nog niet gekend, laatst geoefend eerst
  const park = ids.filter(geparkeerd).sort((a, b) => S.park[a] - S.park[b]);
  return { fout, park };
}
function schFoutenbank() {
  band('Nederland · Europa · Wereld', 'Foutenbank', 'Plekken die nog fout gingen. Oefen ze nog een keer, dan kleuren ze groen.');
  let h = '<div class="wrap" style="max-width:980px">', iets = false;
  for (const { G, g } of openGebieden()) {
    const f = foutIds(g), vf = vraagFout(g); if (!f.fout.length && !f.park.length && !vf.length) continue; iets = true;
    h += '<div class="kaart tabkaart"><div class="rij"><h3 class="kaartkop" style="margin:0">' + G.naam + '</h3><span class="sp"></span>' +
      (f.fout.length ? '<button class="knop" data-fb="' + g.id + '">Oefen ' + (f.fout.length > 12 ? '12 van de ' + f.fout.length : f.fout.length === 1 ? 'deze plek' : 'deze ' + f.fout.length) + '</button>' : '') + '</div>' +
      (f.fout.length ? '<p class="fbnamen">' + f.fout.map(i => esc(metLw(g.items[i], true))).join(' · ') + '</p>' : '') +
      (f.park.length ? '<p class="klein zacht" style="margin:10px 0 0">Even geparkeerd, die komen vanzelf terug: ' + f.park.map(i => esc(metLw(g.items[i], true)) + ' (' + datumNL(S.park[i]) + ')').join(' · ') + '</p>' : '') +
      (vf.length ? '<p class="klein" style="margin:12px 0 6px">Vragen die nog fout gingen:</p><div class="rij" style="flex-wrap:wrap;gap:8px">' + vraagKnoppen(g, vf, 'vfb') + '</div>' : '') + '</div>';
  }
  if (!iets) h += '<div class="kaart"><p style="margin:0">Je foutenbank is leeg. Ging er iets fout, dan zie je het hier terug.</p></div>';
  app().innerHTML = h + '</div>';
  document.querySelectorAll('[data-fb]').forEach(b => b.onclick = () => { const g = DATA[b.dataset.fb]; piep('tik');
    startSpel(g, losseRonde(g, 'fouten-' + g.id, 'Uit je foutenbank', foutIds(g).fout, 'Plekken die nog fout gingen. Kijk goed waar ze liggen.'), 'oef'); });
  vraagKnopKoppel('vfb', vraagFout);
}

// ---------- Oefentoets ----------
function laatsteToets(sid) { for (let i = S.toetsen.length - 1; i >= 0; i--) if (S.toetsen[i].set === sid) return S.toetsen[i]; return null; }
function schOefentoets() {
  band('Nederland · Europa · Wereld', 'Oefentoets', 'Net als de echte overhoring: nummers op de kaart, jij typt de namen. Bij 80% goed krijg je een stempel.');
  let h = '<div class="wrap" style="max-width:980px">';
  for (const o of S.overhoringen.filter(o => !o.klaar && !o.weg && DATA[o.gebied])) h += '<div class="kaart overhoring tabkaart"><div class="rij"><div><span class="eyebrow">Overhoring van school</span><h2 style="font-size:22px;margin-top:4px">' + esc(o.naam) + '</h2></div><span class="sp"></span><button class="knop" data-ovt="' + o.id + '">Toets</button></div></div>';
  for (const { G, g } of openGebieden()) {
    // bovenaan wat je al oefent of al een keer toetste; de rest zit eronder ingeklapt (anders wordt het een lange lijst)
    const bezig = [], rest = [];
    for (const l of g.lagen) for (const s of l.sets) {
      if (setDicht(g, s) || s.waarom) continue;   // waarom- en kaartleesonderdelen hebben geen naamtoets
      const t = laatsteToets(bewaarId(s)), pk = pctGekend(s.items), gezien = s.items.some(i => stap(i) > 0);
      (t || gezien ? bezig : rest).push('<button class="toetsrij" data-tg="' + g.id + '" data-ts="' + s.id + '"><span><b>' + esc(s.naam) + '</b><small>Laag ' + l.nr + ' · ' + pk + '% gekend' + (pk >= 80 ? ' · klaar voor de toets' : '') + '</small></span>' +
        (S.stempel[bewaarId(s)] ? '<span class="stempel">GEHAALD</span>' : '') + (t ? '<span class="cijfer">' + String(t.cijfer).replace('.', ',') + '</span>' : '') + '</button>');
    }
    h += '<div class="kaart tabkaart"><h3 class="kaartkop">' + G.naam + '</h3>' + (bezig.length ? '<div class="toetslijst">' + bezig.join('') + '</div>' : '<p class="klein zacht" style="margin:0 0 8px">Je hebt hier nog niet geoefend. Oefen eerst, dan is de toets makkelijker.</p>') +
      (rest.length ? '<details class="toetsrest"><summary>' + (bezig.length ? 'Andere onderdelen' : 'Alle onderdelen') + ' (' + rest.length + ')</summary><div class="toetslijst">' + rest.join('') + '</div></details>' : '') + '</div>';
  }
  app().innerHTML = h + '</div>';
  document.querySelectorAll('[data-tg]').forEach(b => b.onclick = () => { piep('tik'); const g = DATA[b.dataset.tg]; startToets(g, g.sets[b.dataset.ts]); });
  document.querySelectorAll('[data-ovt]').forEach(b => b.onclick = () => { piep('tik'); const { g, set } = haalSet('ov', b.dataset.ovt); startToets(g, set); });
}

// ---------- Instaptoets: bovenaan het dashboard zolang hij niet gedaan of overgeslagen is, en altijd als eerste kaart onder Niveaus ----------
function instapOpen() { return openGebieden().filter(({ g }) => !(S.start && S.start[g.id])); }
function instapDashKaart() {
  const open = instapOpen(); if (!open.length || S.instapOver) return '';
  return '<div class="kaart instapkaart"><span class="eyebrow">Instaptoets · vind je niveau</span><h2 style="font-size:22px;margin:4px 0 6px">Wat ken je al?</h2><p style="margin:0 0 12px">Een paar korte vragen per kaart. Dan weet je waar je kunt beginnen.</p><div class="rij" style="flex-wrap:wrap;gap:10px">' +
    open.map(({ G, g }) => '<button class="knop" data-instap="' + g.id + '">' + G.naam + '</button>').join('') + '<button class="terug" id="instapOver">Sla over</button></div></div>';
}
// Instaptoets opnieuw (Sander 28-12, gelijk in alle vakken): met een account één keer per maand per kaart (instapMag in motor.js);
// kan het nog niet, dan staat erbij vanaf wanneer het weer kan.
function instapNiveauKaart() {
  const acc = !!S.gezin, gedaan = g => !!(S.start && S.start[g.id]), lijst = openGebieden(), knop = lijst.filter(({ g }) => instapMag(g).mag);
  const wacht = lijst.filter(({ g }) => !instapMag(g).mag), allesGedaan = !knop.length, ooit = lijst.some(({ g }) => gedaan(g));
  return '<div class="kaart instapkaart"><span class="eyebrow">Instaptoets</span><h2 style="font-size:22px;margin:4px 0 6px">' + (allesGedaan ? 'Instaptoets gedaan' : 'Doe de instaptoets' + (!acc && ooit ? ' (opnieuw)' : '')) + '</h2>' +
    (allesGedaan ? '' : '<p style="margin:0 0 12px">Een paar korte vragen per kaart. Weet je iets nog niet, dan stopt hij eerder.</p><div class="rij" style="flex-wrap:wrap;gap:10px">' +
      knop.map(({ G, g }) => '<button class="knop' + (gedaan(g) ? ' zacht' : '') + '" data-instap="' + g.id + '">' + G.naam + (gedaan(g) ? ' (gedaan)' : '') + '</button>').join('') + '</div>') +
    (wacht.length ? '<p class="klein zacht" style="margin:' + (allesGedaan ? '0' : '10px 0 0') + '">Je kunt de instaptoets één keer per maand opnieuw maken. ' + wacht.map(({ G, g }) => G.naam + ' kan weer vanaf ' + instapVanafTekst(instapMag(g)) + '.').join(' ') + ' Ging je de vorige keer omhoog, dan mag het meteen weer. Je ouder kan het ook eerder toestaan.</p>' : '') + '</div>';
}
function instapKoppel() {
  document.querySelectorAll('[data-instap]').forEach(b => b.onclick = () => { piep('tik'); startInstap(DATA[b.dataset.instap]); });
  const o = $('#instapOver'); if (o) o.onclick = () => { S.instapOver = true; bewaar(); go('home'); };
}
