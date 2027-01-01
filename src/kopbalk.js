/* ===== Bovenbalk, cirkeldiagram en badges: zelfde opbouw als Rekenen en Taal op Niveau (4-12-2026) =====
   Menu (zelfde balk in alle vakken, Sander 25-12): Dashboard, Niveaus, Planning, Foutenbank, Oefentoets, Ouders, Account en rechts Docent. Rechtsboven de bijnaam en het aantal sterren.
   Geen persoonsgegevens: het kind is alleen een bijnaam (S.naam). */
const KOP = {
  vak: 'Nederland · Europa · Wereld',
  menu: [['home', 'Dashboard'], ['niveaus', 'Niveaus'], ['planning', 'Planning'], ['foutenbank', 'Foutenbank'], ['oefentoets', 'Oefentoets'], ['ouder', 'Ouders'], ['account', 'Account']],
  bij: { gebied: 'niveaus', set: 'niveaus' },   // onder welk menu-item een scherm valt
  zonder: ['voorpagina', 'welkom', 'gezinKoppel', 'gezinGesloten'],
};
const voornaam = () => String(S.naam || '').trim().split(/\s+/)[0] || '';
const avatarTeken = () => S.naam === 'Jij' ? '🌍' : esc((voornaam()[0] || '?').toUpperCase());   // geen naam (anoniem): een wereldbol
function kopBalk() {
  const m = $('#appmenu'), v = $('#kopvak'), p = $('#profiel');
  const binnen = !!S.naam && !KOP.zonder.includes(SCHERM) && !gezinDicht();
  if (v) v.textContent = binnen ? KOP.vak : '';
  if (m) {
    const aan = KOP.bij[SCHERM] || SCHERM;
    m.innerHTML = binnen && !(typeof klasModus === 'function' && klasModus()) ? KOP.menu.map(([k, t]) => '<button data-kop="' + k + '"' + (aan === k ? ' class="aan" aria-current="page"' : '') + '>' + t + '</button>').join('') +
      '<button data-kop="docent" class="rechtsaf' + (aan === 'docent' ? ' aan" aria-current="page' : '') + '">Docent</button>' : '';
    const aanKnop = m.querySelector('.aan'); if (aanKnop && m.scrollWidth > m.clientWidth) m.scrollLeft = Math.max(0, aanKnop.offsetLeft - 16);   // telefoon: het gekozen tabje in beeld
    const meer = () => m.classList.toggle('meer', m.scrollLeft + m.clientWidth < m.scrollWidth - 2); meer(); m.onscroll = meer;   // vervaging rechts tot je helemaal naar rechts bent
    m.querySelectorAll('[data-kop]').forEach(b => b.onclick = () => { if (b.dataset.kop !== 'ouder') OUDER_OPEN = false; if (R && R.klok) clearInterval(R.klok); R = null; go(b.dataset.kop); });
  }
  if (p && S.naam && !KOP.zonder.includes(SCHERM)) {
    const n = S.sterren || 0;
    p.innerHTML = '<button class="chip knopje" id="stemknop" aria-pressed="' + !!S.voorlees + '" title="Vragen laten voorlezen: aan of uit">' + (S.voorlees ? '🔊 Voorlezen aan' : '🔇 Voorlezen') + '</button>' +
      '<button class="profiel" id="profielknop" title="Jouw account"><span class="avatar">' + avatarTeken() + '</span><span>' + esc(voornaam()) + ' · ' + ster(1) + n + (n === 1 ? ' ster' : ' sterren') + '</span></button>';
    $('#stemknop').onclick = () => { S.voorlees = !S.voorlees; if (!S.voorlees) try { aoedeStop(); } catch (e) { } bewaar(); kopBalk(); toast(S.voorlees ? 'Voorlezen staat aan.' : 'Voorlezen staat uit.'); };
    $('#profielknop').onclick = () => go('account');
  }
}

// ---------- cirkeldiagram: hoeveel van de kaart is gevuld (zelfde vorm als in Rekenen en Taal) ----------
function boog(cx, cy, r, a0, a1) { // a in graden, 0 = boven, met de klok mee
  const p = a => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1); return 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1);
}
// ring in de kleuren van de kaart: beheerst, gekend, bezig; in het midden het percentage
function kaartDonut(ids, maat) {
  const t = telling(ids), n = t.n || 1, W = maat || 96, c = W / 2, sw = Math.round(W * 0.12), r = c - sw / 2 - 2, pct = pctGevuld(ids);
  let o = '<circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="none" stroke="var(--ring)" stroke-width="' + sw + '"/>', a = 0;
  for (const [k, kl] of [[3, 'var(--s3)'], [2, 'var(--s2)'], [1, 'var(--s1)']]) {
    const d = 360 * t[k] / n; if (d <= 0) continue;
    o += d >= 359.9 ? '<circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="none" stroke="' + kl + '" stroke-width="' + sw + '"/>' : '<path d="' + boog(c, c, r, a, a + d) + '" fill="none" stroke="' + kl + '" stroke-width="' + sw + '"/>';
    a += d;
  }
  return '<svg class="donut" width="' + W + '" height="' + W + '" viewBox="0 0 ' + W + ' ' + W + '" role="img" aria-label="' + pct + '% van de kaart gevuld">' + o +
    '<text x="' + c + '" y="' + (c + W * 0.075) + '" text-anchor="middle" class="donutgetal" style="font-size:' + Math.round(W * 0.21) + 'px">' + pct + '%</text></svg>';
}

// ---------- badges (zelfde tegels als in Rekenen en Taal); de sterren blijven de punten ----------
const setGekend = (g, sid) => { const d = DATA[g], s = d && d.sets[sid]; return !!s && pctGekend(setIds(s)) === 100; };
const BADGES = [
  { id: 'start', e: '🚀', naam: 'Gestart', uit: 'Je eerste ronde gespeeld', test: () => Object.keys(S.dag).length > 0 },
  { id: 'ster1', e: '⭐', naam: 'Eerste ster', uit: 'Je eerste ster verdiend', test: () => S.sterren >= 1 },
  { id: 'ster10', e: '🌟', naam: 'Tien sterren', uit: 'Tien sterren verdiend', test: () => S.sterren >= 10 },
  { id: 'missie5', e: '🔥', naam: 'Volhouder', uit: 'Vijf keer de dagmissie gehaald', test: () => Object.keys(S.missie).length >= 5 },
  { id: 'prov', e: '🗺️', naam: 'Provincies', uit: 'Alle provincies van Nederland gekend', test: () => setGekend('nl', 'nl-1') },
  { id: 'delen', e: '🌍', naam: 'Werelddelen', uit: 'Alle werelddelen en oceanen gekend', test: () => setGekend('wereld', 'w-1-delen') },
  { id: 'eu50', e: '🧭', naam: 'Europa-reiziger', uit: 'De kaart van Europa voor de helft gevuld', test: () => !!DATA.eu && pctGevuld(idsVanGebied(DATA.eu)) >= 50 },
  { id: 'stempel', e: '🎓', naam: 'Eerste stempel', uit: 'Een afsluitende toets gehaald', test: () => Object.keys(S.stempel).length >= 1 },
  { id: 'tien', e: '🏆', naam: 'Een tien', uit: 'Een 10 gehaald voor een toets', test: () => S.toetsen.some(t => t.cijfer >= 10) },
];
function badgesBijwerken() {
  if (!Array.isArray(S.badges)) S.badges = [];
  const nieuw = BADGES.filter(b => !S.badges.includes(b.id) && b.test());
  if (!nieuw.length) return;
  S.badges = S.badges.concat(nieuw.map(b => b.id)); bewaar();
  nieuw.forEach((b, i) => setTimeout(() => toast(b.e + ' Badge: ' + b.naam), 600 + i * 2600));
}
function badgesKaart() {
  const heb = Array.isArray(S.badges) ? S.badges : [];
  return '<div class="kaart"><h3 class="kaartkop">Badges</h3><div class="badges">' + BADGES.map(b => '<span class="' + (heb.includes(b.id) ? '' : 'nee') + '" title="' + esc(b.naam + ': ' + b.uit) + '" role="img" aria-label="' + esc(b.naam + (heb.includes(b.id) ? ', gehaald' : ', nog niet gehaald')) + '">' + b.e + '</span>').join('') + '</div>' +
    '<p class="klein zacht" style="margin:14px 0 0">' + ster(1).replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-2px"') + ' <b>' + S.sterren + '</b> ' + (S.sterren === 1 ? 'ster' : 'sterren') + '. Nog ' + (PER_STER - S.meter) + ' punten tot je volgende ster.</p></div>';
}

// ---------- Niveaus: per kaart de lagen, van grof naar fijn ----------
function schNiveaus() {
  band('Nederland · Europa · Wereld', 'Niveaus', 'Elke kaart heeft lagen, van grof naar fijn. Begin bij laag 1 en werk zo verder.');
  let h = '<div class="wrap">' + instapNiveauKaart() + '<div class="niveaugrid">';
  for (const G of GEBIEDEN) {
    const g = DATA[G.id]; if (!g || S.dicht[g.id]) continue; const ids = idsVanGebied(g), aan = aanbevolen(g);
    h += '<div class="kaart niveaukaart"><div class="nkkop">' + kaartDonut(ids, 84) + '<div><h2>' + G.naam + '</h2><p class="klein zacht" style="margin:2px 0 0">' + G.sub + '</p></div></div><div class="nklagen">';
    for (const l of g.lagen) {
      const sets = l.sets.filter(s => !setDicht(g, s)); if (!sets.length) continue;
      const li = [...new Set([].concat(...sets.map(setIds)))], pk = pctGekend(li), gr = groepVan(sets[0].id);
      h += '<button class="nklaag" data-g="' + g.id + '"><span class="nr' + (pk >= 80 ? ' af' : aan && aan.laag === l.nr ? ' nu' : '') + '">' + (pk >= 80 ? '✓' : l.nr) + '</span><span class="nktx"><b>' + esc(l.naam) + '</b><small>' + li.length + ' plekken · ' + pk + '% gekend' + (gr ? ' · meestal in ' + gr : '') + '</small>' + balk(li) + '</span></button>';
    }
    h += '</div></div>';
  }
  h += '</div><div class="legenda" style="margin-top:14px"><span><i style="background:var(--s0)"></i>nog niet geoefend</span><span><i style="background:var(--s1)"></i>bezig</span><span><i style="background:var(--s2)"></i>gekend</span><span><i style="background:var(--s3)"></i>beheerst</span></div></div>';
  app().innerHTML = h;
  document.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { piep('tik'); go('gebied', b.dataset.g); });
  instapKoppel();
}

// ---------- Account: bijnaam, stand en koppeling (geen persoonsgegevens) ----------
function schAccount() {
  band('Jouw account', (S.naam === 'Jij' ? 'Hallo!' : 'Hallo ' + esc(voornaam()) + '!'), 'Hier zie je hoe ver je bent en hoe je app bewaard wordt.');
  const alle = [].concat(...GEBIEDEN.filter(G => DATA[G.id]).map(G => idsVanGebied(DATA[G.id])));
  const t = telling(alle), min = Math.round(Object.values(S.tijd).reduce((a, b) => a + b, 0) / 60);
  let h = '<div class="wrap smal"><div class="kaart accountkaart"><div class="rij"><span class="avatar groot">' + avatarTeken() + '</span><div><h2>' + esc(S.naam) + '</h2>' +
    (S.gezin && S.gezin.klas ? '<p class="klein zacht" style="margin:2px 0 0">' + esc(S.gezin.klas) + '</p>' : '') + '</div></div>' +
    '<div class="acijfers"><div><b>' + S.sterren + '</b><small>sterren</small></div><div><b>' + (t[2] + t[3]) + '</b><small>plekken gekend</small></div><div><b>' + Object.keys(S.stempel).length + '</b><small>toetsen gehaald</small></div><div><b>' + min + '</b><small>minuten</small></div></div></div>';
  h += gezinOuderKaart().replace('<span class="eyebrow">Ouderaccount</span>', '<h3 class="kaartkop">Ouderaccount</h3>');
  if (!gezinAan() || !S.gezin) h += '<div class="kaart" style="margin-top:16px"><h3 class="kaartkop">Bewaard op dit apparaat</h3><p class="klein" style="margin:0">Je voortgang staat alleen op dit apparaat.</p></div>';
  h += steunKaartHtml();
  h += '<div class="kaart" style="margin-top:16px"><h3 class="kaartkop">Als app gebruiken</h3><p class="klein" style="margin:0 0 10px">Zet Topo op Niveau op je beginscherm. Dan open je hem net als een gewone app.</p><button class="knop klein zacht" id="naarInst">Zo werkt het</button></div></div>';
  app().innerHTML = h; gezinOuderKnoppen(); steunKaartKnoppen();
  $('#naarInst').onclick = () => go('installeren');
}

// ---------- Docent: nog geen schoolversie van Topo ----------
function schDocent() {
  band('Voor leerkrachten', 'Docent', 'Topo op Niveau op school.');
  app().innerHTML = '<div class="wrap" style="max-width:980px">' + klascodeMaken() + klasToegangDicht() + '<div class="kaart" style="margin-top:16px"><h3 class="kaartkop">Docentenomgeving</h3><p style="margin:0 0 12px">Een docentenomgeving met klassen en voortgang komt er later, net als bij Rekenen op Niveau. Met een klascode kunt u nu al de plekken van een overhoring met uw klas delen.</p><p class="klein zacht" style="margin:0 0 14px">Wilt u Topo op Niveau op school gebruiken of meedoen met een proef? Op op-niveau.nl leest u meer over Op Niveau voor scholen.</p><a class="knop klein" href="https://op-niveau.nl/scholen.html" target="_blank" rel="noopener">Op Niveau voor scholen</a></div>' + kerndoelenKaart() + '</div>';
  klascodeMakenKoppel(); klasToegangDichtKoppel();
}

// kerndoelen per set (ronde 4): uit src/kerndoelen-topo.js, zelfde koppeling als kerndoelen/koppeling.json
function kerndoelenKaart() {
  if (typeof KD_TOPO === 'undefined') return '';
  const rij = ([id, [kd, naam, groep]]) => '<tr><td>' + esc(naam) + '</td><td>' + esc(groep) + '</td><td>' + kd.map(c => '<abbr title="' + esc(KD_TOPO.kerndoelen[c]) + '">' + esc(c) + '</abbr>').join(', ') + '</td></tr>';
  return '<details class="kaart kerndoelen" style="margin-top:16px"><summary><h3 class="kaartkop" style="display:inline">Kerndoelen per onderdeel</h3></summary>' +
    '<p class="klein" style="margin:8px 0 10px">Elk onderdeel hoort bij de nieuwe kerndoelen mens en maatschappij. Groep 4 tot en met 8: kerndoel 26 (po). Brugklas: kerndoel 25 (onderbouw vo). ' +
    Object.entries(KD_TOPO.kerndoelen).map(([c, t]) => '<br><b>' + esc(c) + '</b> ' + esc(t)).join('') + '</p>' +
    '<div class="tabelrol"><table class="kdtabel"><thead><tr><th>Onderdeel</th><th>Groep</th><th>Kerndoel</th></tr></thead><tbody>' + Object.entries(KD_TOPO.sets).map(rij).join('') + '</tbody></table></div>' +
    '<p class="klein zacht" style="margin:10px 0 0">Bron: <a href="' + esc(KD_TOPO.bron) + '" target="_blank" rel="noopener">Kerndoelen en toelichting mens en maatschappij (SLO, 2025)</a>.</p></details>';
}
// jaartal in de voettekst volgt de datum (controle 1-1-2027)
if (typeof document !== 'undefined') { const jaar = () => document.querySelectorAll('.jaar').forEach(e => { e.textContent = new Date().getFullYear(); }); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', jaar); else jaar(); }
