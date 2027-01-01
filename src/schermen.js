/* ===== Schermen ===== */
let SCHERM = 'home', R = null, KAART = null;
function ster(vul) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l2.9 6.6 7.2.7-5.4 4.8 1.6 7.1L12 17.3 5.7 21l1.6-7.1L1.9 9.1l7.2-.7z" fill="' + (vul ? 'var(--goud)' : 'none') + '" stroke="' + (vul ? '#a8800f' : '#c8c4ba') + '" stroke-width="1.6" stroke-linejoin="round"/></svg>'; }
function go(s, a, b) { const s0 = s; s = gezinBlok(s, a, b); if (s !== s0 && s === 'home') a = b = undefined; SCHERM = s; EIGEN = s === 'set' && a === 'eigen'; try { aoedeStop(); } catch (e) { } if (R && R.klok) clearInterval(R.klok); window.scrollTo(0, 0); document.body.dataset.scherm = s; document.body.dataset.klas = (s === 'klasKlaar' || klasModus()) ? '1' : ''; profiel(); band(''); ({ voorpagina: schVoorpagina, welkom: schWelkom, home: schHome, gebied: schGebied, set: schSet, ouder: schOuder, niveaus: schNiveaus, planning: schPlanning, foutenbank: schFoutenbank, oefentoets: schOefentoets, account: schAccount, docent: schDocent, gezinKoppel: schGezinKoppel, gezinGesloten: schGezinGesloten, klasKlaar: schKlasKlaar, installeren: schInstalleren })[s](a, b); opnKnop(s); }
function profiel() {
  const p = $('#profiel'); if (!p) return;
  const m = $('#menu');
  if (m) m.innerHTML = SCHERM === 'voorpagina' ? '<a href="' + VP.basis + '#apps">De apps</a><a href="#zo-werkt-het" id="menuZo">Zo werkt het</a><a href="' + VP.basis + 'prijzen.html">Prijzen</a><a href="' + VP.basis + 'scholen.html">Voor scholen</a>' : '';
  const mz = $('#menuZo'); if (mz) mz.onclick = e => { e.preventDefault(); const d = $('#zo-werkt-het'); if (d) d.scrollIntoView({ behavior: 'smooth' }); };
  if (SCHERM === 'voorpagina' || SCHERM === 'gezinKoppel') { kopBalk(); p.innerHTML = SCHERM === 'voorpagina' ? '<a class="kopnavlink" href="' + VP.basis + 'account.html">Inloggen</a><a class="knop oranje kopaanmeld" href="' + VP.basis + 'account.html?aanmelden=1">Aanmelden</a>' : ''; const k = $('#kopInloggen'); if (k) k.onclick = e => { e.preventDefault(); go('gezinKoppel'); }; return; }
  p.innerHTML = ''; kopBalk();
}
const app = () => $('#app');
function band(eyb, titel, tekst, extra) { const b = $('#bandhero'); if (!b) return; b.innerHTML = titel ? '<div class="eyb">' + eyb + '</div><h1>' + titel + '</h1>' + (tekst ? '<p>' + tekst + '</p>' : '') + (extra || '') : ''; }

function schWelkom() {
  band('Groep 4 tot en met de brugklas', 'Topografie op een echte kaart', 'Nederland, Europa en de wereld. De kaart kleurt groen als je het kent.');
  // geen naam vragen (anoniem door ontwerp, zoals de andere vakken) en niet vanzelf voorlezen: alleen de groep kiezen
  const knop = (g, t) => '<button class="knop' + (g === S.groep ? '' : ' zacht') + '" type="button" data-wgroep="' + g + '">' + t + '</button>';
  app().innerHTML = '<div class="wrap"><div class="welkom kaart"><span class="eyebrow">Welkom</span><h1>Topo op Niveau</h1><p class="zacht">Leer Nederland, Europa en de wereld kennen. Je oefent op een echte kaart, en de kaart kleurt groen als je het kent. In welke groep zit je?</p>' +
    '<div class="rij" style="flex-wrap:wrap;gap:10px;justify-content:center;margin:8px 0 4px">' + [3, 4, 5, 6, 7, 8].map(g => knop(g, 'Groep ' + g)).join('') + knop(9, 'Middelbare school') + '</div>' +
    (gezinAan() && !S.gezin ? '<button class="terug" id="gzWelkom" style="margin-top:8px">Ik heb een koppelcode van mijn ouder</button>' : '') + '</div></div>';
  app().querySelectorAll('[data-wgroep]').forEach(b => b.onclick = () => { S.groep = +b.dataset.wgroep; S.naam = S.naam || 'Jij'; if (S.groep <= 4) S.voorlees = true;   // groep 3-4: voorlezen standaard aan (Sander 14-12), knop bovenin zet het uit
    bewaar(); go('home'); });
  const gzw = $('#gzWelkom'); if (gzw) gzw.onclick = () => go('gezinKoppel');
}

// ---------- dashboard ----------
function miniKaart(houder, g) {
  const k = new Kaart(houder, g, { klein: true });
  const ids = idsVanGebied(g).filter(id => g.items[id].v === 'poly' && g.items[id].c === 'land');
  const rest = idsVanGebied(g).filter(id => ids.indexOf(id) < 0 && stap(id) > 0);
  k.toon(ids.concat(rest)); k.kleur(id => stap(id) > 0 ? stap(id) : (g.items[id].c === 'land' ? 'neutraal' : 0));
  return k;
}
function schHome() {
  if (!S.naam) { go('welkom'); return; }
  if (klasModus()) { schKlasHome(); return; }
  badgesBijwerken();
  const d = vandaag(), gedaan = Math.min(3, S.dag[d] || 0);
  const ov = S.overhoringen.filter(o => !o.klaar && !o.weg && DATA[o.gebied] && !ovAfgerond(o, d));
  let h = '<div class="wrap">' + instapDashKaart() + '<div class="dash"><div>';
  for (const o of ov) {
    const n = o.datum ? Math.round((new Date(o.datum + 'T12:00') - new Date(d + 'T12:00')) / DAG) : null;
    if (n != null && n < 0) {   // de toets is geweest: de plekken komen na 1 week en na 1 maand nog eens terug
      const b = ovHerhaalBeurt(o, d), wacht = OV_HERHAAL.find(x => -n < x.van && !(S.ovher || {})[o.id + ':' + x.k]);
      h += '<div class="kaart overhoring" style="margin-bottom:18px"><div class="rij"><div><span class="eyebrow">' + (b ? 'Nog eens herhalen' : 'Overhoring van school') + '</span><h2 style="font-size:24px;margin-top:4px">' + esc(o.naam) + '</h2><p class="zacht klein" style="margin:4px 0 0">' +
        (b ? b.tekst + ' Weet je de plekken nog?' : wacht ? 'De toets is geweest. Over ' + (wacht.van + n) + (wacht.van + n === 1 ? ' dag' : ' dagen') + ' herhaal je de plekken, zodat je ze onthoudt.' : o.items.length + ' plekken · ' + pctGekend(o.items) + '% gekend') + '</p></div><span class="sp"></span>' +
        (b ? '<button class="knop" data-ovh="' + o.id + '">Herhalen</button>' : '<button class="knop zacht" data-ov="' + o.id + '">Oefenen</button>') + '</div><div style="margin-top:12px">' + balk(o.items) + '</div></div>';
      continue;
    }
    h += '<div class="kaart overhoring" style="margin-bottom:18px"><div class="rij"><div><span class="eyebrow">Overhoring van school</span><h2 style="font-size:24px;margin-top:4px">' + esc(o.naam) + '</h2><p class="zacht klein" style="margin:4px 0 0">' + o.items.length + ' plekken · ' + pctGekend(o.items) + '% gekend</p></div><span class="sp"></span>' +
      (n != null && n >= 0 ? '<div class="aftel"><span class="n">' + n + '</span><span class="klein">' + (n === 0 ? 'vandaag is<br>de toets' : n === 1 ? 'dag tot<br>de toets' : 'dagen tot<br>de toets') + '</span></div>' : '') +
      '<button class="knop" data-ov="' + o.id + '">Oefenen</button></div><div style="margin-top:12px">' + balk(o.items) + '</div></div>';
  }
  band('Nederland · Europa · Wereld', (S.naam === 'Jij' ? 'Hallo!' : 'Hallo ' + esc(S.naam) + '!'), 'Kies een kaart. Hoe meer je oefent, hoe meer de kaart vol kleurt.');
  h += '<div class="sectie">Jouw kaarten</div><div class="werelden">';
  for (const G of GEBIEDEN) { const g = DATA[G.id]; if (!g) continue; const ids = idsVanGebied(g); h += '<button class="wereld" data-g="' + G.id + '"><span class="mini" id="mini-' + G.id + '"></span><span class="tx"><h3>' + G.naam + '</h3><span class="zacht klein">' + G.sub + '</span><span class="kaartstand">' + kaartDonut(ids, 76) + '<span><b>' + pctGevuld(ids) + '%</b> van de kaart gevuld<small>' + pctGekend(ids) + '% van de plekken gekend</small></span></span></span></button>'; }
  h += '</div><div class="legenda" style="margin-top:12px"><span><i style="background:var(--s0)"></i>nog niet geoefend</span><span><i style="background:var(--s1)"></i>bezig</span><span><i style="background:var(--s2)"></i>gekend</span><span><i style="background:var(--s3)"></i>beheerst</span></div>';
  h += '</div><aside style="display:flex;flex-direction:column;gap:18px"><div class="kaart"><h3 class="kaartkop">Dagmissie</h3><p style="margin:0 0 10px">Speel vandaag drie rondes. Dat is goed voor 30 extra punten.</p><div class="stip">' + [0, 1, 2].map(i => '<i class="' + (i < gedaan ? 'aan' : '') + '"></i>').join('') + '</div></div>' +
    herhaalKaart() + weekKaart() + eigenKaart() + klascodeKaart() + badgesKaart() + '<div id="filmKaart">' + (typeof filmKaartHtml === 'function' ? filmKaartHtml() : '') + '</div>' +
    '<div class="kaart"><h3 class="kaartkop">Wat ken je al?</h3><div class="cats">' + CATS.map(([c, n]) => { const ids = [].concat(...GEBIEDEN.filter(G => DATA[G.id]).map(G => idsVanGebied(DATA[G.id], c))); return ids.length ? '<div class="cat"><b>' + n + '</b>' + balk(ids) + '<span>' + pctGekend(ids) + '%</span></div>' : ''; }).join('') + '</div></div></aside></div></div>';
  app().innerHTML = h;
  for (const G of GEBIEDEN) if (DATA[G.id]) miniKaart($('#mini-' + G.id), DATA[G.id]);
  klascodeKoppel(); weekKoppel(); herhaalKoppel(); eigenKoppel(); instapKoppel();
  document.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { piep('tik'); go('gebied', b.dataset.g); });
  document.querySelectorAll('[data-ov]').forEach(b => b.onclick = () => { piep('tik'); go('set', 'ov', b.dataset.ov); });
  document.querySelectorAll('[data-ovh]').forEach(b => b.onclick = () => { piep('tik'); const o = S.overhoringen.find(x => x.id === b.dataset.ovh), beurt = ovHerhaalBeurt(o); const { g, set } = haalSet('ov', o.id); set.herh = beurt && beurt.k; startSpel(g, set, 'oef'); });
}

// ---------- gebied ----------
const GEBIEDCAT = {};
function schGebied(gid) {
  const g = DATA[gid]; if (S.dicht[gid]) { go('home'); return; }
  const aan = aanbevolen(g); const ids = idsVanGebied(g);
  let h = '<div class="wrap"><div class="rij" style="margin-bottom:14px"><button class="terug" data-terug>← Terug</button><h1 style="font-size:32px">' + g.naam + '</h1><span class="sp"></span><span class="chip">' + pctGevuld(ids) + '% gevuld</span></div><div class="gebied"><div><div class="chips" id="gcats" style="margin-bottom:10px"></div><div id="gkaart"></div><div class="legenda" style="margin-top:10px"><span><i style="background:var(--s0)"></i>nog niet geoefend</span><span><i style="background:var(--s1)"></i>bezig</span><span><i style="background:var(--s2)"></i>gekend</span><span><i style="background:var(--s3)"></i>beheerst</span></div>' +
    '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Per categorie</span><div class="cats" style="margin-top:10px">' + CATS.map(([c, n]) => { const ci = idsVanGebied(g, c); return ci.length ? '<div class="cat"><b>' + n + '</b>' + balk(ci) + '<span>' + pctGekend(ci) + '%</span></div>' : ''; }).join('') + '</div></div></div><div class="lagen">';
  for (const l of g.lagen) {
    const sets = l.sets.filter(s => !setDicht(g, s)); if (!sets.length) continue;
    h += '<div class="kaart laag"><h3><span class="nr">' + l.nr + '</span>' + esc(l.naam) + (aan && aan.laag === l.nr ? '<span class="tip">Aanbevolen</span>' : '') + '</h3><div class="sets">' +
      sets.map(s => '<button class="set" data-set="' + s.id + '"><b>' + esc(s.naam) + '</b><small>' + (s.waarom ? s.waarom.length + ' vragen' : s.items.length + ' plekken') + ' · ' + pctGekend(setIds(s)) + '% gekend' + (groepVan(s.id) ? ' · meestal in ' + groepVan(s.id) : '') + '</small>' + balk(setIds(s)) + (S.stempel[s.id] ? '<span class="stempel">TOETS GEHAALD</span>' : '') + '</button>').join('') + '</div></div>';
  }
  h += '<div class="kaart laag"><h3>Wat ken je al?</h3><p class="klein zacht" style="margin:4px 0 10px">' + (S.start && S.start[g.id] ? 'Je deed de instaptoets op ' + esc(S.start[g.id].datum.split('-').reverse().join('-')) + '. ' + (instapMag(g).mag ? 'Je mag hem opnieuw doen.' : 'Je kunt de instaptoets één keer per maand opnieuw maken. Dat kan weer vanaf ' + instapVanafTekst(instapMag(g)) + '. Ging je de vorige keer omhoog, dan mag het meteen weer. Je ouder kan het ook eerder toestaan.') : 'Doe de instaptoets: hooguit ' + Math.min(3 * g.lagen.length, 15) + ' korte vragen. Weet je iets nog niet, dan stopt hij eerder. Dan weet je waar je kunt beginnen.') + '</p>' + (instapMag(g).mag ? '<button class="knop zacht" id="starttoets">Instaptoets</button>' : '') + '</div>';
  h += '</div></div></div>';
  app().innerHTML = h;
  if ($('#starttoets')) $('#starttoets').onclick = () => { piep('tik'); startInstap(g); };
  KAART = new Kaart($('#gkaart'), g);
  const open_ = ids.filter(id => !g.lagen.some(l => l.sets.some(s => setDicht(g, s) && s.items.indexOf(id) >= 0)));
  // de kaart toont één categorie tegelijk, zodat hij per categorie volloopt en niet alles over elkaar ligt
  const cats = CATS.filter(([c]) => open_.some(id => g.items[id].c === c));
  GEBIEDCAT[gid] = cats.some(([c]) => c === GEBIEDCAT[gid]) ? GEBIEDCAT[gid] : cats[0][0];
  const kies = $('#gcats'); kies.innerHTML = cats.map(([c, n]) => '<button class="chip knopje' + (c === GEBIEDCAT[gid] ? ' aan' : '') + '" data-cat="' + c + '">' + esc(n) + '</button>').join('');
  let zicht = [];
  const teken = () => {
    zicht = open_.filter(id => g.items[id].c === GEBIEDCAT[gid]);
    KAART.toon(zicht, GEBIEDCAT[gid] === 'land' ? [] : context(g)); KAART.kleur(id => stap(id));
    kies.querySelectorAll('[data-cat]').forEach(b => b.classList.toggle('aan', b.dataset.cat === GEBIEDCAT[gid]));
  };
  kies.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { GEBIEDCAT[gid] = b.dataset.cat; teken(); });
  teken();
  KAART.opTik = p => { const id = KAART.raak(p, zicht); if (id) { const it = g.items[id]; toast(it.n + ' · ' + ['nog niet geoefend', 'bezig', 'gekend', 'beheerst'][stap(id)]); zeg(it.n); } };
  document.querySelector('[data-terug]').onclick = () => go('home');
  document.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { piep('tik'); go('set', gid, b.dataset.set); });
}

// ---------- set: spel kiezen ----------
const SPELLEN = [
  ['oef', 'Slim oefenen', 'De app kiest wat jij nu moet oefenen'],
  ['ont', 'Ontdekken', 'Tik op de kaart en leer de namen'],
  ['aan', 'Aanwijzen', 'Wijs de plek aan'],
  ['ben', 'Benoemen', 'Kies de goede naam'],
  ['schr', 'Schrijven', 'Typ de naam'],
  ['puz', 'Kaartpuzzel', 'Sleep de namen op de kaart'],
  ['zet', 'Zet de plek', 'Lege kaart: tik zelf waar de plek ligt'],
  ['race', 'Snelheidsrace', '60 seconden, zo veel mogelijk'],
];
function haalSet(gid, sid) {
  if (gid === 'ov') { const o = S.overhoringen.find(x => x.id === sid); const g = DATA[o.gebied]; const its = o.items.map(i => g.items[i]).filter(Boolean); return { g, set: { id: 'ov-' + o.id, naam: o.naam, items: o.items.filter(i => g.items[i]), vb: kaderVan(its), uitleg: 'Overhoring van school', ov: o } }; }
  if (gid === 'eigen') { const e = eigenRonde(); if (e) return e; }   // Mijn eigen omgeving: plaats alleen op dit apparaat
  return { g: DATA[gid], set: DATA[gid].sets[sid] };
}
function context(g) {
  // de landen (of provincies) van het gebied doen mee als achtergrond, zodat je weet waar je bent
  if (!g._ctx) g._ctx = Object.keys(g.items).filter(id => g.items[id].c === 'land' && g.items[id].v === 'poly' && !id.startsWith('regio:') && !id.startsWith('eerste:'));
  return g._ctx;
}
function schSet(gid, sid) {
  const { g, set } = haalSet(gid, sid); const pk = pctGekend(setIds(set));
  const best = k => S.best[bewaarId(set) + ':' + k];
  let h = '<div class="wrap"><div class="rij" style="margin-bottom:14px"><button class="terug" data-terug>← Terug</button><div><span class="eyebrow">' + esc(set.ov ? 'Overhoring van school' : set.eigen ? 'Nederland · dicht bij huis' : g.naam + ' · laag ' + set.laag) + '</span><h1 style="font-size:30px">' + esc(set.naam) + '</h1></div></div>' +
    '<div class="veld"><div id="skaart"></div><div class="paneel"><div class="kaart"><p style="margin:0 0 10px">' + esc(set.uitleg || '') + '</p><div class="pctrij"><b>' + pk + '%</b><span class="zacht">gekend van ' + (set.waarom ? set.waarom.length + ' vragen' : set.items.length + ' plekken') + '</span></div>' + balk(setIds(set)) + fbRegel(set) + '</div>' + onthoudKaart(set) + (typeof filmBijSet === 'function' ? filmBijSet(set) : '') +
    '<div class="spellen">' + (set.waarom ? [set.vraagsoort === 'kaart' ? ['waarom', 'Kaart lezen', 'Wijs de plek aan en beantwoord een vraag over de kaart'] : ['waarom', 'Waarom ligt het daar?', 'Wijs de plek aan en ontdek waarom hij daar ligt']] : []).concat(SPELLEN).map(([k, n, u]) => '<button class="spel' + (k === (set.waarom ? 'waarom' : 'oef') ? ' hoofd' : '') + '" data-spel="' + k + '"><b>' + n + '</b><span>' + u + '</span>' + (best(k) != null ? '<span>' + (k === 'race' ? 'record ' + best(k) : 'beste ' + best(k) + '%') + '</span>' : '') + '</button>').join('') + '</div>' +
    '<div class="kaart"><span class="eyebrow">Afsluitende toets</span><p class="klein" style="margin:6px 0 10px">' + (S.stempel[bewaarId(set)] ? 'Je hebt deze toets gehaald. Je mag hem altijd opnieuw doen.' : pk >= 80 || set.ov ? 'Net als de echte overhoring: nummers op de kaart, jij typt de namen. Bij 80% goed krijg je een stempel.' : 'Ken je 80% van de plekken? Dan raden we de toets aan. Nu ken je ' + pk + '%.') + '</p><button class="knop' + (pk >= 80 || set.ov ? '' : ' zacht') + '" id="toetsknop">Start de toets</button></div>' +
    (inStoreApp() ? '' : '<div class="kaart"><span class="eyebrow">Werkblad</span><p class="klein" style="margin:6px 0 10px">Liever op papier oefenen? Druk een blinde kaart af met nummers en een invullijst.</p><button class="knop zacht" id="werkbladknop">Werkblad afdrukken</button></div>') + '</div></div></div>';
  app().innerHTML = h; onthoudKoppel(set);
  KAART = new Kaart($('#skaart'), g); KAART.zet(KAART.startKader(set.vb, set.items), true);
  KAART.toon(set.items, context(g, set)); KAART.kleur(id => stap(id));
  KAART.opTik = p => { const id = KAART.raak(p, set.items); if (id) { toast(g.items[id].n); zeg(g.items[id].n); } };
  document.querySelector('[data-terug]').onclick = () => set.ov || set.eigen ? go('home') : go('gebied', g.id);
  document.querySelectorAll('[data-spel]').forEach(b => b.onclick = () => { piep('tik'); startSpel(g, set, b.dataset.spel); });
  if (set.waarom) $('#toetsknop').closest('.kaart').remove();   // waaromvragen hebben geen toets met nummers (controle 1-1-2027)
  else $('#toetsknop').onclick = () => startToets(g, set);
  if ($('#werkbladknop')) $('#werkbladknop').onclick = () => { R = null; werkblad(g, set, false); };
}

// ---------- Zo onthoud je ze (ronde 4): korte geheugensteun vooraf, de eerste keer open ----------
function onthoudKaart(set) {
  if (!set.onthoud) return '';
  const eerste = !(S.onthoud && S.onthoud[bewaarId(set)]);
  return '<details class="kaart onthoud"' + (eerste ? ' open' : '') + '><summary><span class="eyebrow">Zo onthoud je ze</span></summary><p>' + esc(set.onthoud) + '</p>' +
    '<button class="knop zacht" id="onthoudlees" type="button">Lees voor</button></details>';
}
function onthoudKoppel(set) {
  if (!set.onthoud) return;
  const eerste = !(S.onthoud && S.onthoud[bewaarId(set)]);
  S.onthoud = S.onthoud || {}; S.onthoud[bewaarId(set)] = 1; bewaar();
  const k = $('#onthoudlees'); if (k) k.onclick = () => zegNu(set.onthoud);
  if (eerste) zeg('Zo onthoud je ze. ' + set.onthoud);
}
// ---------- foutenbank: plekken die de noodrem heeft geparkeerd ----------
function fbRegel(set) {
  const n = set.items.filter(geparkeerd).length;
  return n ? '<p class="klein zacht" style="margin:10px 0 0">In je foutenbank: ' + n + (n === 1 ? ' plek. Die komt' : ' plekken. Die komen') + ' over een paar dagen vanzelf terug in Slim oefenen.</p>' : '';
}
