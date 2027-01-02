/* ===== Spelvormen, toets en ouderhoek ===== */
const RONDE = 12;
// iPad/iPhone: een invulveld dat al focus heeft (via inv.focus()) maar zonder schermtoetsenbord, opent bij een tik
// soms het toetsenbord niet meer. Dan halen we de focus eraf en zetten hem in dezelfde tik terug: dat opent het toetsenbord wel.
function toetsenbordBijTik(e) {
  const t = e.target; if (!t || t.tagName !== 'INPUT' || t.disabled || t.readOnly || t.type === 'checkbox' || t.type === 'radio') return;
  const vv = window.visualViewport; if (document.activeElement === t && vv && vv.height < window.innerHeight * 0.85) return; // toetsenbord staat al open
  const pos = t.value.length; if (document.activeElement === t) t.blur(); t.focus(); try { t.setSelectionRange(pos, pos); } catch (x) { }
}
if (typeof document !== 'undefined') document.addEventListener('touchend', toetsenbordBijTik, { passive: true });
function spelScherm(g, set, titel) {
  SCHERM = 'spel'; document.body.dataset.scherm = 'spel'; try { profiel(); band(''); } catch (e) { }   // ook als de instaptoets direct vanaf de voorpagina start: geen sitemenu/kop
  app().innerHTML = '<div class="wrap"><div class="rij" style="margin-bottom:12px"><button class="terug" id="stop">← Stoppen</button><div><span class="eyebrow">' + esc(set.naam) + '</span><h1 style="font-size:26px">' + titel + '</h1></div><span class="sp"></span><div class="voortgang" id="vg"></div></div><div class="veld"><div id="spkaart"></div><div class="paneel" id="pv"></div></div></div>';
  KAART = new Kaart($('#spkaart'), g); KAART.zet(KAART.startKader(set.vb, set.items), true); KAART.toon(set.items, context(g, set));
  $('#stop').onclick = () => {
    if (R && R.m === 'toets' && !R.uit && R.i > 0 && !$('#stopvraag')) {   // eerst vragen: een tik op de verkeerde knop mag geen antwoorden kosten (controle 1-1-2027)
      toetsBewaar(); const d = document.createElement('div'); d.className = 'kaart'; d.id = 'stopvraag';
      d.innerHTML = '<p><b>Wil je stoppen?</b> Je antwoorden blijven tot morgen op dit apparaat bewaard. Dan kun je verder waar je was.</p><div class="rij" style="gap:10px;flex-wrap:wrap"><button class="knop zacht" id="stopja">Ja, stoppen</button><button class="knop" id="stopnee">Nee, ga door</button></div>';
      $('#pv').prepend(d); $('#stopnee').onclick = () => d.remove(); $('#stopja').onclick = () => { R = null; terugNaarSet(g, set); }; return;
    }
    if (R && R.klok) clearInterval(R.klok); R = null;
    // gratis instaptoets zonder account (app): Stoppen gaat terug naar alle vakken, niet opnieuw de toets in (controle 1-1-2027, iPhone zonder terugknop)
    if (S.opnTest && !S.gezin && typeof opnStartUrl === 'function') { location.href = opnStartUrl(); return; }
    terugNaarSet(g, set); };
}
function terugNaarSet(g, set) { if (set.week || set.vrij) go('home'); else if (set.eigen) go('set', 'eigen', ''); else if (set.ov) go('set', 'ov', set.ov.id); else go('set', g.id, set.id); }
// Tijdens een toets of instaptoets verraadt de balk niets: elke gemaakte vraag wordt een blauw streepje ("gemaakt").
// Groen en rood komen pas bij de uitslag (Sander 28-12, kaart A, gelijk aan de andere vakken).
function vgBalk() { const v = $('#vg'); if (!v || !R.qs) return; const toets = (R.m === 'toets' || R.m === 'start') && !R.uitslag, gedaan = toets ? R.i : R.res.length;
  v.innerHTML = R.qs.map((_, i) => i < gedaan ? (toets ? '<i class="gem" title="gemaakt" aria-label="gemaakt"></i>' : '<i class="' + (R.res[i] ? 'ok' : 'x') + '"></i>') : '<i class="' + (i === R.i ? 'nu' : '') + '"></i>').join(''); }
function kleurNu() { KAART.kleur(id => R.m === 'toets' || R.m === 'start' ? 'neutraal' : stap(id)); }

function startSpel(g, set, m) {
  EIGEN = !!set.eigen;
  const ids = [...new Set(set.items)];   // een plek nooit twee keer in één ronde (tweelingregel), ook niet uit een lijst met dubbele plekken
  const titel = { waarom: set.vraagsoort === 'kaart' ? 'Kaart lezen' : 'Waarom ligt het daar?', zet: 'Zet de plek op de kaart', oef: 'Slim oefenen', ont: 'Ontdekken', aan: 'Aanwijzen', ben: 'Benoemen', schr: 'Schrijven', puz: 'Kaartpuzzel', race: 'Snelheidsrace' }[m];
  R = { g, set, m, i: 0, res: [], pt: 0, fout: [], start: Date.now(), mcRij: startSpel.mcRij || 0 }; startSpel.mcRij = 0;   // mcRij: Slimme Start gaat door, nooit 3x meerkeuze over de rondegrens
  spelScherm(g, set, titel); kleurNu();
  if (m === 'waarom') { const rang = id => { const k = vk(set, id); return isDue(k) ? 0 : (wLees(k) || {}).f > 0 && stap(k) <= 1 ? 1 : stap(k) === 0 ? 2 : 3; };
    R.qs = schud(set.waarom.map(w => w.id)).filter(id => g.items[id] && (!set.alleen || set.alleen.includes(id))).sort((a, b) => rang(a) - rang(b)); return volgende(); }   // wat terugkomt en wat fout ging eerst
  if (m === 'ont') return ontdekken();
  if (m === 'puz') return puzzel();
  if (m === 'race') { R.qs = []; R.eind = Date.now() + (leesSteun() ? 90000 : 60000); R.goed = 0; return volgendeRace(); }
  R.qs = m === 'oef' ? kiesRonde(ids, Math.min(RONDE, Math.max(6, ids.length * 2))) : schud(ids).slice(0, Math.min(RONDE, ids.length));
  volgende();
}
function volgende() {
  if (KAART && KAART._auto) { KAART._auto = false; KAART.zet(KAART.thuis); }   // na een ingezoomd klein land eerst terug naar het beginbeeld, anders ligt de volgende plek buiten beeld (controle 1-1-2027b)
  R.zeker = null;   // alleen een typvraag zet Zeker of Twijfel; een tik op de kaart is gewoon het antwoord
  if (R.i >= R.qs.length || (R.m === 'oef' && typeof opnSlimVoorbij === 'function' && opnSlimVoorbij(R))) return rondeEinde();   // Slimme Start: tijd om, stop na de vraag van nu
  if (typeof opnSlimInBeeld === 'function') setTimeout(opnSlimInBeeld, 0);   /* klokje van de Slimme Start weer in beeld, nadat de nieuwe vraag getekend is (keuring 16 r2) */
  const id = R.qs[R.i]; R.id = id; R.vorm = R.m === 'oef' ? vorm(id) : R.m === 'start' ? (R.i % 3 === 2 ? 'aan' : 'ben') : R.m;   // instaptoets: nooit drie keer meerkeuze, elke derde vraag aanwijzen op de kaart
  if (R.m === 'oef' && R.vorm === 'schr' && leesSteun() && Math.random() < 0.5) R.vorm = 'aan';   // dyslexiemodus: minder typen
  R.kop = R.m === 'oef' && R.vorm !== 'ben' && !/^nl-0/.test(R.set.id) && stap(id) >= 2 && Math.random() < 0.35 ? kopVorm(id) : null;   // koppelvraag: land en hoofdstad, plaats en provincie
  if (R.kop) { const it = R.g.items[id], doel = /^hv|^vh/.test(R.kop) ? it.hv : it.in; if (R.qs.indexOf(doel) >= 0) R.kop = null; }   // geen tweeling: de hoofdstad of provincie zelf zit al in deze ronde
  // nooit meer dan 2 meerkeuze achter elkaar (vaste regel): na twee keer Benoemen wordt het een aanwijsvraag; is de plek nog nieuw, dan licht hij eerst even op
  // "Zet de plek op de kaart" ook in Slim oefenen: bij plekken die het kind al kent (stap 2 of hoger) 1 op de 5 aanwijsvragen
  // op een lege kaart. Vrij ophalen zonder grenzen houdt de plek het best vast (ronde 7, V2). Niet bij lijnen.
  if (R.m === 'oef' && !R.kop && R.vorm === 'aan' && stap(id) >= 2 && R.g.items[id].v !== 'lijn' && Math.random() < 0.2) R.vorm = 'zet';
  if (R.leeg && R.vorm !== 'zet') { KAART.toon(R.set.items, context(R.g, R.set)); R.leeg = false; }   // na een vraag op de lege kaart de set weer tonen
  if (R.vorm === 'zet') R.leeg = true;
  R.hulp = false;
  if (R.m === 'oef' && !R.kop && R.vorm === 'ben' && (R.mcRij || 0) >= 2) { R.vorm = 'aan'; R.hulp = stap(id) === 0; }
  R.mcRij = (!R.kop && R.vorm === 'ben') || (R.m === 'start' && R.vorm === 'ben') ? (R.mcRij || 0) + 1 : 0;
  R.poging = 0; R.opts = null;
  if (R.zoomTerug) { KAART.zet(R.zoomTerug); R.zoomTerug = null; }   // na het inzoomen bij dichte plekken: terug naar de kaart van daarvoor
  vgBalk(); kleurNu(); KAART.doel(null); KAART.wisExtra(); KAART.labels([]);
  if (R.kop) return vraagKoppel(id);
  if (R.m === 'waarom') return waaromAanwijzen(id);
  if (R.hulp) return aanwijzenMetHulp(id);
  ({ aan: vraagAanwijzen, ben: vraagBenoemen, schr: vraagSchrijven, zet: vraagZet })[R.vorm](id);
}
// ---------- koppelvragen: twee dingen samen ophalen (land en hoofdstad, plaats en provincie) ----------
// Alleen bij plekken die het kind al kent, en altijd aanwijzen of typen: nooit meerkeuze.
function kopVorm(id) {
  const I = R.g.items, it = I[id];
  if (it.hv && I[it.hv]) { const v = /^nl-4-/.test(R.set.id) ? ['hv-aan', 'hv-schr'] : ['hv-aan', 'hv-schr', 'vh-schr']; return v[Math.floor(Math.random() * v.length)]; }   // in een provinciese set is de provincie altijd de setnaam
  if (it.in && I[it.in] && it.c === 'plaats' && !/^nl-4-/.test(R.set.id)) return 'in-schr';   // in een provinciese set is het antwoord altijd de setnaam
  return null;
}
function vraagKoppel(id) {
  const I = R.g.items, it = I[id], naam = esc(vraagNaam(it, R.g));
  if (R.kop === 'hv-aan') { const l = vraagNaam(I[it.hv], R.g); return vraagAanwijzen(id, { oranje: it.hv, html: 'Wijs de hoofdstad van <b>' + esc(l) + '</b> aan.', zeg: 'Wijs de hoofdstad van ' + l + ' aan.' }); }
  if (R.kop === 'hv-schr') { const l = vraagNaam(I[it.hv], R.g); return vraagSchrijven(id, { oranje: it.hv, html: 'Wat is de hoofdstad van <b>' + esc(l) + '</b>?', zeg: 'Wat is de hoofdstad van ' + l + '?' }); }
  const doel = R.kop === 'vh-schr' ? I[it.hv] : I[it.in], wat = soortWoord(doel) === 'provincie' ? 'provincie' : 'land';
  const html = R.kop === 'vh-schr' ? 'Van welk' + (wat === 'land' ? ' ' : 'e ') + wat + ' is <b>' + naam + '</b> de hoofdstad?' : 'In welke provincie ligt <b>' + naam + '</b>?';
  return vraagSchrijven(id, { doel, oranje: id, html, zeg: html.replace(/<\/?b>/g, '') });
}
function antwoord(goed, uitleg, spel) {
  const it = R.g.items[R.id];
  if (R.poging > 0) R.mis = '';   // alleen de eerste poging telt voor de foutenanalyse
  if (R.poging === 0) { R.res.push(goed); noteer(R.id, goed, R.zeker); if (goed) { const p = R.vorm === 'schr' || R.vorm === 'zet' || R.kop ? 15 : 10; R.pt += p; punten(p); } else R.fout.push(R.id); bewaar(); }
  if (R.m === 'start') { vgBalk(); piep('tik'); setTimeout(() => { if (R && R.m === 'start') { R.i++; instapStopVroeg(); volgende(); } }, 250); return; }
  piep(goed ? 'goed' : 'fout'); vgBalk();
  const pv = $('#pv'); const m = document.createElement('div'); m.className = 'melding ' + (goed ? 'goed' : 'fout');
  m.innerHTML = (goed ? '<b>Goed!</b> ' : '<b>Niet goed.</b> ') + (uitleg || '') + (!goed && R.zeker === true ? '<p class="zf">Je was zeker, maar het was fout. Juist deze plek komt extra vaak terug.</p>' : '') + (it.tip ? '<br><span class="klein">' + esc(it.tip) + '</span>' : '');
  pv.appendChild(m);
  const b = document.createElement('button'); b.className = 'knop'; b.textContent = R.i + 1 >= R.qs.length ? 'Klaar' : 'Volgende'; b.onclick = () => { R.i++; volgende(); };
  if (spel) { const v = document.createElement('div'); pv.appendChild(v); b.hidden = true; spelOefening(v, spel, () => { b.hidden = false; b.focus(); }); }
  pv.appendChild(b); if (!spel) b.focus();
  if (typeof meldKnop === 'function') meldKnop(pv, b);
  const fz = it.tip ? ' ' + it.tip : '';   // Voorlezen aan: ook de feitzin die op het scherm staat (kwaliteitsronde 14-12: alles voorlezen)
  if (goed) zeg(metLw(it, true) + '.' + fz); else zeg(ww(it, 'Dit is ', 'Dit zijn ') + metLw(it) + '.' + fz);
  kleurNu(); KAART.doel(R.id); KAART.labels([{ id: R.id, tekst: it.n }]);
  if (!goed && R.poging === 0 && R.m === 'oef' && !R.kop) noodrem(R.id, m);
  if (!goed && R.poging === 0 && typeof filmNaFout === 'function') { const fk = filmNaFout(); if (fk) m.insertAdjacentHTML('beforeend', fk); }
}
// ---------- noodrem (zoals Rekenen): twee keer fout op dezelfde plek in één ronde ----------
// Niet nog een keer dezelfde vraag: de plek laten zien met de plekken eromheen, parkeren (foutenbank, over 2 dagen terug)
// en eerst een plek die het kind al goed kent.
function noodrem(id, melding) {
  // twee keer fout in deze ronde, of twee keer achter elkaar fout over rondes heen (fr, controle 1-1-2027: een plek komt maar één keer per ronde, dus de rem ging nooit af)
  R.ft = R.ft || {}; R.ft[id] = (R.ft[id] || 0) + 1; const w = wLees(id) || {}; if (R.ft[id] < 2 && (w.fr || 0) < 2) return;
  if (geparkeerd(id)) return;
  wst(id).fr = 0; if (!EIGEN) { S.park = S.park || {}; S.park[id] = Date.now() + 2 * DAG; bewaar(); }   // eigen omgeving: geen plek-id in de foutenbank (die gaat mee met de sync)
  const rest = R.qs.slice(R.i + 1).filter(x => x !== id);
  const bekend = R.set.items.filter(x => x !== id && stap(x) >= 2 && !geparkeerd(x) && R.qs.indexOf(x) < 0);   // geen tweeling
  if (bekend.length) rest.unshift(schud(bekend)[0]);
  R.qs = R.qs.slice(0, R.i + 1).concat(rest);
  const I = R.g.items, [x0, y0] = plekVan(I[id]); const afst = x => { const q = plekVan(I[x]); return (q[0] - x0) ** 2 + (q[1] - y0) ** 2; };
  const buren = R.set.items.filter(x => x !== id && I[x]).sort((a, b) => afst(a) - afst(b)).slice(0, 3);
  KAART.labels([{ id, tekst: I[id].n }].concat(buren.map(x => ({ id: x, tekst: I[x].n }))));
  const p = document.createElement('p'); p.className = 'noodrem';
  p.textContent = 'Deze is nog even lastig, en dat is helemaal normaal. Kijk goed welke plekken eromheen liggen. We parkeren hem: over 2 dagen komt hij terug in je foutenbank. Nu eerst iets wat je al goed kunt.';
  melding.appendChild(p); vgBalk();
}
function vraagAanwijzen(id, opt) {
  const it = R.g.items[id]; opt = opt || {};
  if (opt.oranje) { KAART.doel(opt.oranje); }
  $('#pv').innerHTML = '<div class="kaart"><div class="vraag">' + (opt.html || 'Wijs <b>' + esc(vraagNaam(it, R.g)) + '</b> aan.') + '</div><p class="zacht klein" style="margin:8px 0 0">' + esc(soortNaam(it)) + '. Tik op de kaart. Je kunt in- en uitzoomen.<span class="kbtip"> Met het toetsenbord: Tab naar de kaart, kies met de pijltjes en druk op Enter.</span></p></div>';
  zeg(opt.zeg || 'Wijs ' + vraagNaam(it, R.g) + ' aan.');
  KAART.opTik = p => {
    if (R.klaar) return; if (zoomBijDicht(p, id)) return; const raak = KAART.raak(p, R.set.items, id); KAART.tikStip(p);
    if (R.m === 'start') { R.gegeven = R.gegeven || {}; R.aanwijs = R.aanwijs || {}; R.aanwijs[R.i] = true; R.gegeven[R.i] = raak && R.g.items[raak] ? metLw(R.g.items[raak]) : ''; }   // voor Leer van je fouten
    if (raak === id) { R.klaar = true; KAART.flits(id, true); antwoord(true, ww(it, 'Dat is ', 'Dat zijn ') + esc(metLw(it)) + '.'); }
    else { R.klaar = true; R.mis = foutMisVanPlek(raak, id, R.g); if (raak) KAART.flits(raak, false); KAART.puls(id); antwoord(false, raak ? ww(R.g.items[raak], 'Dat is ', 'Dat zijn ') + esc(metLw(R.g.items[raak])) + '. ' + esc(metLw(it, true)) + ww(it, ' is', ' zijn') + ' oranje gemaakt.' : esc(metLw(it, true)) + ww(it, ' is', ' zijn') + ' oranje gemaakt.'); }
  };
  R.klaar = false;
}
// Tikt het kind tussen plekken die heel dicht bij elkaar liggen, dan zoomt de kaart daar eerst in en tikt het nog een keer.
// Eén keer per vraag, en alleen rond de tik zelf: het goede antwoord wordt niet verklapt.
function zoomBijDicht(p, id) {
  if (R.zoomId === id + ':' + R.i) return false;
  const f = KAART.dichtbij(p, R.set.items); if (!f) return false;
  R.zoomId = id + ':' + R.i; R.zoomTerug = KAART.vb.slice(); KAART.zoomRond(f, p[0], p[1]); toast('Hier liggen plekken dicht bij elkaar. Tik nog een keer.'); piep('tik');
  return true;
}
// aanwijzen met hulp: een nieuwe plek licht eerst 2 seconden op met zijn naam, dan verdwijnt hij en wijst het kind hem zelf aan
function aanwijzenMetHulp(id) {
  const it = R.g.items[id]; R.klaar = true; KAART.opTik = null; KAART.doel(id); KAART.puls(id); KAART.labels([{ id, tekst: it.n }]);
  $('#pv').innerHTML = '<div class="kaart"><div class="vraag">Kijk goed: ' + ww(it, 'dit is', 'dit zijn') + ' <b>' + esc(metLw(it)) + '</b>.</div><p class="zacht klein" style="margin:8px 0 0">Zo meteen wijs je de plek zelf aan.</p></div>';
  if (typeof opnSlimInBeeld === 'function') setTimeout(opnSlimInBeeld, 0);   /* ook bij 'Kijk goed' blijft het klokje in beeld (keuring 16 batch K) */
  const beurt = R; setTimeout(() => { if (R !== beurt || R.id !== id) return; KAART.doel(null); KAART.puls(null); KAART.labels([]); kleurNu(); vraagAanwijzen(id); if (typeof opnSlimInBeeld === 'function') setTimeout(opnSlimInBeeld, 0); }, 2200);
}
// soort binnen een categorie, zodat de foute antwoorden van dezelfde soort zijn (rivier bij rivier, eiland bij eiland)
const SOORT_EILAND = /eiland|^(Texel|Vlieland|Terschelling|Ameland|Schiermonnikoog|Groot-Brittannië|Sicilië|Sardinië|Corsica|Kreta|Mallorca|Balearen|Faeröer|Hebriden|Gotland|Lofoten|Azoren|Madeira|Cycladen|Rhodos|Nova Zembla|Seeland|Madagaskar|Borneo|Nieuw-Guinea|Sumatra|Java|Tasmanië|Antillen|Vuurland)$/;
const SOORT_SCHIER = /chiereiland|^(Balkan|Bretagne|Jutland|Krim|Kola|Peloponnesos|Anatolië|Kamtsjatka|Indochina|Yucatán|Hoorn van Afrika)$/;
const SOORT_BERG = /[Gg]ebergte|Alpen|bergen|Hoogland|Massief|^(Pyreneeën|Karpaten|Apennijnen|Oeral|Kaukasus|Ardennen|Vogezen|Jura|Harz|Tatra|Pindus|Himalaya|Andes|Rocky Mountains|Appalachen|Tiensjan|Hindoekoesj)$/;
const SOORT_WOESTIJN = /woestijn|^(Sahara|Gobi|Kalahari|Namib|Atacama)$/;
function soortVan(it) {
  const n = it.n;
  if (/^landschap:/.test(it.id || '')) return 'landschap';   // duinen, zeeklei, veen, rivieren, zand, heuvelland: alleen elkaars foute antwoord
  if (/^kon:/.test(it.id || '')) return 'koninkrijk';   // Aruba, Curaçao, Sint Maarten, Bonaire, Sint Eustatius, Saba
  if (/^eerste:/.test(it.id || '')) return it.c === 'land' ? 'buurland' : /eilanden$/.test(n) ? 'eilandgroep' : 'richting';   // Mijn eerste kaart (groep 4)
  if (it.c === 'gebied') return it.v === 'lijn' ? 'dijk' : SOORT_SCHIER.test(n) ? 'schiereiland' : SOORT_EILAND.test(n) ? 'eiland' : SOORT_BERG.test(n) ? 'gebergte' : SOORT_WOESTIJN.test(n) ? 'woestijn' : 'streek';
  if (it.c === 'zee' && /^(Oosterschelde|Westerschelde|Haringvliet|Hollands Diep|Grevelingen)$/.test(n)) return 'deltawater';   // Deltawateren zijn elkaars foute antwoord
  if (it.c === 'zee') return /Oceaan|IJszee/.test(n) ? 'oceaan' : /meer|Meer|Meren|^(Vänern|Vättern|Loch Ness)$/.test(n) ? 'meer' : /^(Straat |Bosporus|Skagerrak|Kattegat)/.test(n) ? 'zeestraat' : 'zee';
  if (it.c === 'deel') return /Oceaan|IJszee/.test(n) ? 'oceaan' : 'werelddeel';
  if (it.c === 'water') return /kanaal|Waterweg/i.test(n) ? 'kanaal' : 'rivier';
  return it.c;
}
// Wat voor plek is het, in kindertaal: "provincie", "stad", "rivier". Staat onder elke vraag.
function soortWoord(it) {
  const id = it.id || '';
  if (/^prov:/.test(id)) return 'provincie';
  if (/^regio:de:/.test(id)) return 'deelstaat';
  if (/^regio:be:brussels/.test(id)) return 'gewest';
  if (/^regio:be:/.test(id)) return 'provincie';
  if (/^regio:us:/.test(id)) return 'staat';
  if (/^landschap:/.test(id)) return 'landschap';
  if (/^kon:/.test(id) && it.bg) return 'bijzondere gemeente';
  if (it.c === 'land') return 'land';
  if (it.c === 'hoofdstad') return 'hoofdstad';
  if (it.c === 'plaats') return 'stad';
  if (it.c === 'zee' && /^(Oosterschelde|Westerschelde|Haringvliet|Hollands Diep|Grevelingen)$/.test(it.n)) return 'water';   // Deltawateren: één neutraal woord, anders verklapt het label het antwoord
  if (it.c === 'zee' && /schelde$/i.test(it.n)) return 'zeearm';
  if (/^eerste:(noorden|oosten|zuiden|westen)$/.test(id)) return 'windrichting';
  if (/eilanden$/.test(it.n) || (it.mv && SOORT_EILAND.test(it.n)) || /^(Vuurland|Antillen)$/.test(it.n)) return 'eilanden';
  if (it.n === 'Grote Meren') return 'meren';
  if (/Hoogland/.test(it.n) && !/Scandinavisch|Schotse/.test(it.n)) return 'hoogland';
  return { werelddeel: 'werelddeel', oceaan: 'oceaan', rivier: 'rivier', kanaal: 'kanaal', zee: 'zee', meer: 'meer', zeestraat: 'zeestraat', eiland: 'eiland', schiereiland: 'schiereiland', gebergte: 'gebergte', woestijn: 'woestijn', dijk: 'dijk', streek: 'gebied' }[soortVan(it)] || '';
}
function soortNaam(it, set) {
  set = set || (R && R.set);   // R kan leeg zijn (lijst van school plakken) of geen set hebben (werkblad): controle 1-1-2027b
  let w = soortWoord(it);
  if (w === 'stad') w = 'plaats';   // ook dorpen als Giethoorn en Volendam
  if (w === 'hoofdstad' && set && /^nl-0/.test(set.id) && it.id !== 'plaats:nl:amsterdam') w = 'plaats';   // groep 4 leert alleen: Amsterdam is de hoofdstad
  return w ? w.charAt(0).toUpperCase() + w.slice(1) : (CATNAAM[it.c] || ''); }
// Twee plekken met dezelfde naam (de provincie en de stad Groningen, de staat en de stad Washington): zeg welke je bedoelt.
const HET_WOORD = /^(land|eiland|eilanden|schiereiland|gebied|gebergte|hoogland|meer|kanaal|werelddeel|landschap|gewest)$/;
function vraagNaam(it, g) {
  const dubbel = Object.keys(g.items).some(x => x !== it.id && g.items[x].n === it.n);
  const w = soortWoord(it) === 'hoofdstad' ? 'stad' : soortWoord(it);   // 'de stad Luxemburg', niet 'de hoofdstad Luxemburg'
  return dubbel && w ? (HET_WOORD.test(w) ? 'het ' : 'de ') + w + ' ' + it.n : metLw(it);
}
function plekVan(it) { return it.v === 'punt' ? it.p : it.lp; }
function opties(id) {
  // alle foute antwoorden zijn van dezelfde soort als de oranje plek (rivier bij rivier, provincie bij provincie),
  // en het liefst in de buurt, zodat je echt moet weten welke het is.
  // Geen afleiders die ook goed zouden zijn: niet dezelfde naam, en geen gebied dat de oranje plek overlapt (Balearen bij Mallorca).
  const I = R.g.items, it = I[id], soort = soortVan(it), [x0, y0] = plekVan(it);
  const mag = x => x !== id && I[x].n !== it.n && (it.ov || []).indexOf(x) < 0 && (I[id].ov || []).indexOf(x) < 0 && (I[x].ov || []).indexOf(id) < 0;
  const alle = Object.keys(I);
  const afst = x => { const p = plekVan(I[x]); return (p[0] - x0) ** 2 + (p[1] - y0) ** 2; };
  const dichtbij = (lijst, n) => lijst.sort((a, b) => afst(a) - afst(b)).slice(0, n);
  // groep 4 (Mijn eerste kaart): alleen plekken die het kind in deze set leert, ook als ze van een andere soort zijn
  if (/^nl-0/.test(R.set.id)) return schud([id].concat(schud(R.set.items.filter(mag)).slice(0, 3)));
  // instaptoets, vraag uit Mijn eerste kaart (groep 3-4): ook dan alleen namen uit Mijn eerste kaart (controle 1-1-2027)
  if (R.m === 'start' && R.laagVan && R.laagVan[id] === 0) { const l0 = R.g.lagen.find(l => l.nr === 0); if (l0) return schud([id].concat(schud([...new Set([].concat(...l0.sets.map(s => s.items)))].filter(mag)).slice(0, 3))); }
  // 1. zelfde soort uit deze set, aangevuld met dezelfde soort uit het hele gebied
  let pool = R.set.items.filter(x => mag(x) && soortVan(I[x]) === soort);
  if (pool.length < 6) pool = pool.concat(dichtbij(alle.filter(x => mag(x) && soortVan(I[x]) === soort && pool.indexOf(x) < 0), 6 - pool.length));
  let kies = schud(dichtbij(pool, 6)).slice(0, 3);
  // 2. pas als er echt te weinig van die soort zijn: dezelfde categorie (niet bij de buurlanden: dan liever drie knoppen dan een provincie)
  if (kies.length < 3 && soort !== 'buurland') kies = kies.concat(dichtbij(alle.filter(x => mag(x) && I[x].c === it.c && kies.indexOf(x) < 0), 3 - kies.length));
  return schud([id].concat(kies));
}
// Op een knop: de naam zonder technische haakjes ("Ierland (eiland)" -> "het eiland Ierland"); landschappen houden hun hoofdletter op de knop
function knopNaam(it) { return /\(/.test(it.n) ? metLw(it) : it.n; }   // zelfde vorm als de stem: 'het eiland Sri Lanka', 'de provincie Antwerpen'
// Voorgelezen keuze: "Is het de Noordzee?", "Zijn het de Alpen?", "Is dit het Verenigd Koninkrijk?" (geen 'het het')
function keuzeZin(o) { const l = metLw(o); return (o.mv ? 'Zijn het ' : /^het /.test(l) ? 'Is dit ' : 'Is het ') + l + '?'; }
function vraagBenoemen(id) {
  const it = R.g.items[id]; KAART.zoomOpKlein(id); KAART.doel(id); KAART.puls(id); KAART.opTik = null;
  const op = opties(id); R.opts = op;
  const vr = soortVan(it) === 'richting' ? 'Welke windrichting is oranje?' : 'Hoe heet de oranje plek?';
  $('#pv').innerHTML = '<div class="kaart"><div class="vraag">' + vr + '</div><p class="zacht klein" style="margin:8px 0 12px">' + esc(soortNaam(it)) + '</p><div class="opties">' + op.map(o => '<button class="optie" data-o="' + esc(o) + '">' + esc(knopNaam(R.g.items[o])) + '</button>').join('') + '</div></div>';
  // Voorlezen aan (standaard in groep 3-4, of zelf gekozen): vraag en antwoorden voorlezen, met de Aoede-stem.
  zeg(vr + ' ' + [...document.querySelectorAll('[data-o]')].map(b => keuzeZin(R.g.items[b.dataset.o])).join(' '));   // elke keuze een eigen zin: zo kan de stem ze vooraf inlezen (tools/stem-zinnen.js)
  document.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
    if (R.klaar) return; R.klaar = true; const goed = b.dataset.o === id;
    if (!goed) R.mis = foutMisVanPlek(b.dataset.o, id, R.g);
    if (R.m === 'start') { R.gegeven = R.gegeven || {}; R.gegeven[R.i] = R.g.items[b.dataset.o].n; b.classList.add('gekozen'); return antwoord(goed, ''); }
    b.classList.add(goed ? 'goed' : 'fout'); if (!goed) document.querySelector('[data-o="' + CSS.escape(id) + '"]').classList.add('goed');
    antwoord(goed, goed ? '' : ww(it, 'Het is ', 'Het zijn ') + esc(metLw(it)) + '.');
  });
  R.klaar = false;
}
function vraagSchrijven(id, opt) {
  opt = opt || {}; const it = opt.doel || R.g.items[id], oranje = opt.oranje || id; if (!opt.doel) KAART.zoomOpKlein(oranje); KAART.doel(oranje); KAART.puls(oranje); KAART.opTik = null;
  $('#pv').innerHTML = '<div class="kaart"><div class="vraag">' + (opt.html || (soortVan(it) === 'richting' ? 'Typ de windrichting die oranje is.' : 'Typ de naam van de oranje plek.')) + '</div><p class="zacht klein" style="margin:8px 0 12px">' + esc(soortNaam(it)) + '. Zien we welke plek je bedoelt? Dan telt het goed, ook met een spelfout.</p><input class="invoer" id="inv" type="text" inputmode="text" enterkeyhint="done" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false"><div class="rij" style="margin-top:10px">' +
    // Zeker of Twijfel, net als in de andere vakken (Sander 28-12); in de toets en de instaptoets blijft het één knop
    (zekerVraag() ? '<span class="zekerrij"><button class="knop zekerknop" id="ok" title="Ik weet het zeker"><b>!</b> Zeker</button><button class="knop gokknop" id="twijfel" title="Ik twijfel"><b>?</b> Twijfel</button></span>' : '<button class="knop" id="ok">Controleer</button>') +
    '<button class="knop zacht" id="weet">Weet ik niet</button><button class="knop zacht" id="lees" type="button" title="Lees de vraag voor">🔊 Lees voor</button></div>' +
    (zekerVraag() && !S.twijfelUitleg ? '<p class="zacht klein twijfeluitleg">Weet je het niet zeker? Kies dan <b>? Twijfel</b>.</p>' : '') + '</div>';
  if (zekerVraag() && !S.twijfelUitleg) { S.twijfelUitleg = 1; bewaar(); }
  const vraagZin = opt.zeg || (soortVan(it) === 'richting' ? 'Typ de windrichting die oranje is.' : 'Typ de naam van de oranje plek.'), uitlegZin = zekerVraag() ? ' Weet je het niet zeker? Kies dan Twijfel.' : '';
  zeg(vraagZin); $('#lees').onclick = () => zegNu(vraagZin + uitlegZin);
  const inv = $('#inv'); inv.focus(); R.klaar = false; R.zeker = null;
  const ok = (opgeven) => {
    if (R.klaar) return; const kIt = R.kop && it.kalt ? Object.assign({}, it, { alt: (it.alt || []).concat(it.kalt) }) : it;   // koppelvraag: Engeland bij Londen, Kaapstad bij Zuid-Afrika
    const k = opgeven ? 'fout' : keur(inv.value, kIt, R.g); if (k === 'leeg') { inv.focus(); return; }
    R.klaar = true; inv.disabled = true; const goed = k === 'goed' || k === 'bijna'; inv.classList.add(goed ? 'goed' : 'fout');
    if (k === 'bijna') { const naam = besteNaam(inv.value, it), kaal = zonderLw(inv.value, it); return antwoord(true, 'Je weet de plek. Let op de spelling: jij schreef ' + jijTip(kaal, naam) + ', het is <b>' + spelTip(kaal, naam) + '</b>.', naam); }
    if (!goed) R.mis = opgeven ? 'Geen antwoord' : 'Typte een andere naam';
    const heel = goed && (it.heel || []).some(n => norm(n) === norm(zonderLw(inv.value, it)));
    antwoord(goed, heel ? 'De hele naam is <b>' + esc(it.n) + '</b>.' : goed ? '' : 'Het is <b>' + esc(it.n) + '</b>.');
  };
  $('#ok').onclick = () => { if (zekerVraag()) R.zeker = true; ok(false); }; $('#weet').onclick = () => ok(true);
  if ($('#twijfel')) $('#twijfel').onclick = () => { R.zeker = false; ok(false); };
  inv.addEventListener('keydown', e => { if (e.key !== 'Enter') return; if (!zekerVraag()) return ok(false);
    if (!inv.value.trim()) return; toastKies(); });
}
// Zeker/Twijfel alleen bij het oefenen; in de toets, de instaptoets en de kaartpuzzel blijft het gewoon Controleer
function zekerVraag() { return !!R && !['start', 'toets', 'puz', 'race'].includes(R.m); }
function toastKies() { const m = $('#pv .kieskeuze') || Object.assign(document.createElement('p'), { className: 'klein kieskeuze' }); m.innerHTML = 'Kies <b>! Zeker</b> of <b>? Twijfel</b>.'; $('#pv .kaart').appendChild(m); }
// Na een eerste ronde met alles goed stond er "Je kent nu 0%": een plek telt pas na twee keer goed. Zeg dan hoeveel plekken bezig zijn (controle 1-1-2027).
function kentZin(set) {
  const ids = [...new Set(set.items)], gekend = pctGekend(ids), bezig = ids.filter(id => stap(id) === 1).length;
  if (gekend === 0 && bezig) return ' Je bent met ' + bezig + ' van de ' + ids.length + ' plekken bezig. Nog een keer goed, dan ken je ze.';
  return ' Je kent nu ' + gekend + '% van ' + esc(set.naam) + '.' + (bezig ? ' Met ' + bezig + ' plekken ben je nog bezig.' : '');
}
function rondeEinde() {
  if (R.m === 'start') return instapEinde();
  const goed = R.res.filter(Boolean).length, pct = Math.round(100 * goed / Math.max(1, R.res.length));
  // een ronde met alleen je fouten telt niet als 'beste' van het hele onderdeel, en het percentage gaat over het hele onderdeel (controle 1-1-2027)
  const heel = R.set.heel || R.set, k = bewaarId(R.set) + ':' + R.m; if (!R.set.deel) S.best[k] = Math.max(S.best[k] || 0, pct); if (R.set.herh && R.set.ov) { S.ovher = S.ovher || {}; S.ovher[R.set.ov.id + ':' + R.set.herh] = vandaag(); } if (R.set.week) S.weekKlaar = R.set.week; rondeKlaar(); bewaar();
  KAART.doel(null); KAART.wisExtra(); KAART.labels([]); kleurNu();
  const fout = [...new Set(R.fout)];
  $('#pv').innerHTML = '<div class="kaart"><span class="eyebrow">Ronde klaar</span><h2 style="font-size:32px;margin:6px 0">' + pct + '% goed</h2><p>+' + R.pt + ' punten.' + (R.m === 'waarom' ? ' Je kent nu ' + pctGekend(setIds(R.set)) + '% van deze vragen. Lees bij een foute vraag de uitleg nog eens.' : kentZin(heel)) + '</p>' + (R.m === 'waarom' ? '' : balk(heel.items)) +
    (fout.length ? '<p class="klein" style="margin:12px 0 6px">Nog even oefenen:</p><div class="lijst">' + fout.map(i => '<span>' + esc(knopNaam(R.g.items[i])) + '</span>').join('') + '</div>' : '') +
    '<div class="rij" style="margin-top:14px"><button class="knop" id="nog">Nog een ronde</button><button class="knop zacht" id="kies">Ander spel</button></div></div>';
  $('#nog').onclick = () => { startSpel.mcRij = R.mcRij; startSpel(R.g, R.set, R.m); }; $('#kies').onclick = () => terugNaarSet(R.g, R.set);   // ook over de rondegrens nooit 3x meerkeuze
  if (typeof opnSlimNaRonde === 'function') opnSlimNaRonde($('#pv .kaart'), R);   // Slimme Start: blok van 10 minuten loopt nog (opnapp.js)
  zeg(pct >= 80 ? 'Super gedaan!' : 'Goed geoefend!'); sterFeest();
}
// ---------- instaptoets: wat ken je al? ----------
// Per laag van het gebied drie plekken (benoemen, meerkeuze). De eerste laag met minder dan 2 van de 3 goed wordt
// het startpunt; "Aanbevolen" slaat de lagen daarvoor over. Goede antwoorden tellen mee als geoefend.
function startInstap(g, maxNiv) {
  if (!instapMag(g).mag) { go('gebied', g.id); return; }   // met een account één keer per maand (Sander 28-12)
  const qs = [], laagVan = {};
  // maxNiv (instaptoets in de app, na de groepkeuze): lagen die pas op een hoger niveau aan bod komen, slaan we over
  const nivLaag = l => { const ns = l.sets.map(s => typeof OPN_VAK !== 'undefined' ? OPN_VAK.niveauVan(s.id) : 0).filter(Boolean); return ns.length ? Math.min(...ns) : 0; };
  const lagen = maxNiv ? g.lagen.filter((l, i) => i === 0 || nivLaag(l) <= maxNiv) : g.lagen;
  for (const l of lagen) {
    // geen eilanden van het Koninkrijk in de instaptoets: dan moet de hele kaart tot in de Caraïben in beeld en wordt Nederland piepklein (controle 1-1-2027)
    const ids = [...new Set([].concat(...l.sets.filter(s => !setDicht(g, s)).map(s => s.items)))].filter(id => !(id in laagVan) && !/^kon:/.test(id));
    for (const id of schud(ids).slice(0, lagen.length === 1 ? 6 : 3)) { qs.push(id); laagVan[id] = l.nr; }   // groep 3: één laag, dan zes plekken
  }
  const set = { id: 'start-' + g.id, naam: 'Instaptoets ' + g.naam, items: qs.slice(), vb: g.vb };
  R = { g, set, m: 'start', i: 0, res: [], pt: 0, fout: [], start: Date.now(), qs, laagVan };
  spelScherm(g, set, 'Instaptoets: wat ken je al?'); kleurNu(); volgende();
}
// Stappen terug: is een laag af en had je daar minder dan 2 goed, dan stopt de toets. Moeilijkere lagen hoef je dan niet te doen.
function instapStopVroeg() {
  const l = R.laagVan[R.qs[R.i - 1]]; if (R.i >= R.qs.length || R.laagVan[R.qs[R.i]] === l) return;
  if (R.i < 6 && R.qs.length >= 6) return;   // nooit stoppen na maar drie vragen: één pech-vraag zette een sterk kind in groep 8 op de kaart van groep 4 (controle 1-1-2027)
  const per = {}; R.qs.slice(0, R.i).forEach((id, i) => { const k = R.laagVan[id]; per[k] = per[k] || [0, 0]; per[k][1]++; if (R.res[i]) per[k][0]++; });
  if (Object.values(per).some(([goed, n]) => goed < Math.min(2, n))) { R.qs = R.qs.slice(0, R.i); R.set.items = R.qs.slice(); }   // een laag met minder dan 2 goed: daar begin je
}
function instapEinde() {
  const g = R.g, per = {};
  R.qs.forEach((id, i) => { const l = R.laagVan[id]; per[l] = per[l] || [0, 0]; per[l][1]++; if (R.res[i]) per[l][0]++; });
  const lagen = g.lagen.filter(l => per[l.nr]);
  const zwak = lagen.find(l => per[l.nr][0] < Math.min(2, per[l.nr][1]));
  const laag = zwak ? zwak.nr : (lagen.length ? lagen[lagen.length - 1].nr : 1);
  S.start = S.start || {}; const vorig = S.start[g.id], laagNu = S.gezin && vorig && vorig.laag > laag ? vorig.laag : laag;   // met een account zakt de laag nooit door de instaptoets
  S.start[g.id] = { laag: laagNu, datum: vandaag(), tijd: Date.now(), omhoog: !!(vorig && laagNu > vorig.laag), alles: R.res.length === R.qs.length && R.res.every(Boolean) }; rondeKlaar(); bewaar();
  if (typeof opnKnop === 'function') opnKnop('spel');   // gratis instaptoets in de app: uitslag bewaren (opnapp.js)
  KAART.doel(null); KAART.wisExtra(); KAART.labels([]); KAART.kleur(id => stap(id));
  const naam = (g.lagen.find(l => l.nr === laagNu) || {}).naam || '';   // waar het kind echt begint
  // groep 3-4: korte zinnen (hooguit 8 woorden), vanzelf voorgelezen
  if (S.groep >= 3 && S.groep <= 4 && R.m === 'start') {
    const goedN = R.res.filter(Boolean).length;
    const zinnen = ['Goed gedaan!', 'Je had er ' + goedN + ' van de ' + R.qs.length + ' goed.', 'Je begint bij: ' + naam + '.'];
    $('#pv').innerHTML = '<div class="kaart instapjong"><span class="eyebrow">Instaptoets klaar</span>' + zinnen.map((z, i) => i ? '<p style="font-size:20px;margin:6px 0">' + esc(z) + '</p>' : '<h2 style="font-size:28px;margin:6px 0">' + esc(z) + '</h2>').join('') +
      foutenLijst(true) + '<div class="rij" style="margin-top:14px"><button class="knop" id="kies">Naar de kaart</button></div></div>';
    koppelFoutenLijst(); $('#kies').onclick = () => go('gebied', g.id);
    setTimeout(() => { try { if (document.querySelector('.instapjong')) zegNu(zinnen.join(' ')); } catch (e) { } }, 500);
    return;
  }
  $('#pv').innerHTML = '<div class="kaart"><span class="eyebrow">Instaptoets klaar</span><h2 style="font-size:28px;margin:6px 0">Begin bij: ' + esc(naam) + '</h2>' +
    '<div class="cats" style="margin:10px 0">' + lagen.map(l => '<div class="cat"><b>' + esc(l.naam) + '</b><span>' + per[l.nr][0] + ' van ' + per[l.nr][1] + ' goed</span></div>').join('') + '</div>' +
    '<p class="klein zacht">' + (zwak && zwak === lagen[0] ? 'Je begint bij het begin. Zo leer je de kaart stap voor stap.' : zwak ? 'Wat je al kent, hoef je niet opnieuw te leren. Bij "Aanbevolen" zie je waar je kunt beginnen.' : 'Je kent van elk onderdeel al veel. Oefen verder bij het laatste onderdeel.') + '</p>' +
    foutenLijst() +
    '<div class="rij" style="margin-top:14px"><button class="knop" id="kies">Naar de kaart</button></div></div>';
  koppelFoutenLijst();
  $('#kies').onclick = () => go('gebied', g.id); zeg('Begin bij ' + naam + '.');
}
// Leer van je fouten: na de instaptoets elke foute plek openklikken (zo werkt het in alle vakken van Op Niveau).
// Open je er een, dan licht die plek op de kaart op met de naam erbij.
function foutenLijst(jong) {
  const fout = R.qs.map((id, i) => ({ id, i })).filter(x => !R.res[x.i]);
  if (!fout.length) return '';
  return '<div class="foutenlijst"><h3>Leer van je fouten</h3><p class="klein zacht">' + (jong ? 'Tik op een vraag. Dan zie je het goede antwoord.' : 'Tik op een vraag. Je ziet dan je antwoord, het goede antwoord en waar de plek op de kaart ligt.') + '</p>' +
    fout.map((x, n) => { const it = R.g.items[x.id];
      // aanwijsvraag: de vraag zoals het kind hem kreeg, en de plek waar het op tikte
      const aan = !!(R.aanwijs || {})[x.i], gaf = (R.gegeven || {})[x.i];
      const vraag = aan ? 'Wijs ' + esc(vraagNaam(it, R.g)) + ' aan.' : 'Hoe heet deze plek?';
      const jij = aan ? (gaf ? 'Je wees <b class="fout-jij">' + esc(gaf) + '</b> aan.' : 'Je tikte niet op een plek.') : 'Jouw antwoord: <b class="fout-jij">' + esc(gaf || '–') + '</b>';
      return '<details class="fout-open" data-id="' + esc(x.id) + '"><summary><span class="foutnr">' + (n + 1) + '</span>' + vraag + ' <span class="zacht">(' + esc(soortNaam(it)) + ')</span></summary>' +
        '<p>' + jij + '</p><p>Goed antwoord: <b class="fout-goed">' + esc(metLw(it, true)) + '</b></p>' +
        (it.tip ? '<p class="klein">' + esc(it.tip) + '</p>' : '') + '<p class="klein zacht">De plek is nu oranje op de kaart.</p></details>'; }).join('') + '</div>';
}
function koppelFoutenLijst() {
  document.querySelectorAll('details.fout-open').forEach(d => d.addEventListener('toggle', () => {
    if (!d.open) return;
    document.querySelectorAll('details.fout-open').forEach(x => { if (x !== d) x.open = false; });
    const id = d.dataset.id, it = R.g.items[id]; if (!it) return;
    KAART.doel(id); KAART.puls(id); KAART.labels([{ id, tekst: it.n }]);
  }));
}
function sterFeest(klaar) {
  if (!STERWACHT) { klaar && klaar(); return; } STERWACHT--; piep('ster');
  const d = document.createElement('div'); d.className = 'feest';
  d.innerHTML = '<div class="kaart">' + ster(1) + '<h2>Nieuwe topo-ster!</h2><p>Je hebt er nu <b>' + S.sterren + '</b>.</p><button class="knop" id="fv">Verder</button></div>';
  document.body.appendChild(d); zeg('Nieuwe topo-ster!'); $('#fv').onclick = () => { d.remove(); sterFeest(klaar); };
}

// ---- ontdekken ----
function ontdekken() {
  const g = R.g, set = R.set; const gezien = new Set();
  $('#pv').innerHTML = '<div class="kaart"><div class="vraag">Tik op een plek.</div><p class="zacht klein" style="margin:8px 0 0">' + (S.voorlees ? 'Je hoort en ziet hoe hij heet.' : 'Je ziet hoe hij heet.') + ' Ontdek alle ' + set.items.length + ' plekken.</p></div><div class="kaart" id="info" hidden></div><div class="kaart"><span class="eyebrow">Ontdekt</span><div class="lijst" id="ontd" style="margin-top:8px"></div></div>';
  const lijst = () => { $('#ontd').innerHTML = set.items.map(i => '<span class="' + (gezien.has(i) ? 'ok' : '') + '">' + (gezien.has(i) ? esc(knopNaam(g.items[i])) : '?') + '</span>').join(''); };
  lijst();
  KAART.opTik = p => {
    const id = KAART.raak(p, set.items); if (!id) return; const it = g.items[id]; piep('tik'); zeg(metLw(it, true));
    KAART.doel(id); KAART.labels([{ id, tekst: it.n }]);
    const inf = $('#info'); inf.hidden = false; inf.innerHTML = '<span class="eyebrow">' + esc(soortNaam(it)) + '</span><h2 style="margin:4px 0 6px">' + esc(metLw(it, true)) + '</h2><p class="klein" style="margin:0">' + esc(it.tip || '') + '</p>';
    if (!gezien.has(id)) { gezien.add(id); punten(1); lijst(); if (gezien.size === set.items.length) { toast('Alles ontdekt! Probeer nu Slim oefenen.'); rondeKlaar(); } }
  };
}
// ---- snelheidsrace ----
function volgendeRace() {
  const ids = R.set.items; const id = schud(ids.filter(x => R.qs.indexOf(x) < 0))[0]; if (!id) return raceEinde();   // elke plek één keer; alles gehad = klaar
  R.id = id; R.qs.push(id);
  const it = R.g.items[id]; kleurNu(); KAART.doel(null); KAART.wisExtra();
  const rest = () => Math.max(0, Math.ceil((R.eind - Date.now()) / 1000));
  $('#pv').innerHTML = '<div class="kaart"><div class="rij"><span class="klok" id="klok">' + rest() + '</span><span class="zacht">seconden</span><span class="sp"></span><b style="font-size:24px">' + R.goed + '</b><span class="zacht">goed</span></div><div class="vraag" style="margin-top:10px">Wijs <b>' + esc(metLw(it)) + '</b> aan.</div></div>';
  if (!R.klok) R.klok = setInterval(() => { const k = $('#klok'); if (k) k.textContent = rest(); if (rest() <= 0) { clearInterval(R.klok); R.klok = null; raceEinde(); } }, 250);
  KAART.opTik = p => {
    if (rest() <= 0) return; let raak = KAART.raak(p, ids, id);
    // in de race is er geen tijd om in te zoomen: een tik binnen 20 pixels van de gevraagde plek telt als goed (controle 1-1-2027)
    // maar alleen als de gevraagde plek dichterbij ligt dan elke andere plek van de set: een tik op Enschede is geen Hengelo (controle 1-1-2027b)
    if (raak !== id) { const d = afstand(it, p[0], p[1]); if (d / KAART.u() <= 20 && ids.every(j => j === id || !R.g.items[j] || afstand(R.g.items[j], p[0], p[1]) > d)) raak = id; }
    if (raak === id) { R.goed++; noteer(id, true); punten(5); piep('goed'); KAART.flits(id, true); }
    else { piep('fout'); if (raak) KAART.flits(raak, false); (R.gemist = R.gemist || []).push(id); }   // een misser in de haast telt niet mee voor wat je kent; hij staat wel in de lijst aan het eind
    bewaar(); volgendeRace();
  };
}
function raceEinde() {
  KAART.opTik = null; if (R.klok) { clearInterval(R.klok); R.klok = null; } const alles = R.qs.length >= R.set.items.length && Date.now() < R.eind; const k = bewaarId(R.set) + ':race'; const rec = R.goed > (S.best[k] || 0); S.best[k] = Math.max(S.best[k] || 0, R.goed); rondeKlaar(); bewaar(); kleurNu();
  $('#pv').innerHTML = '<div class="kaart"><span class="eyebrow">' + (alles ? 'Alle plekken gehad' : 'Tijd is om') + '</span><h2 style="font-size:32px;margin:6px 0">' + R.goed + ' goed' + (alles ? ' van de ' + R.qs.length : ' in ' + Math.round((R.eind - R.start) / 1000) + ' seconden') + '</h2><p>' + (rec ? 'Nieuw record!' : 'Je record is ' + S.best[k] + '.') + '</p><div class="rij"><button class="knop" id="nog">Nog een keer</button><button class="knop zacht" id="kies">Ander spel</button></div></div>';
  if (R.gemist && R.gemist.length) { const d = document.createElement('div'); d.className = 'kaart'; d.style.marginTop = '10px';
    d.innerHTML = '<span class="eyebrow">Nog even oefenen</span><p>' + R.gemist.map(x => '<b>' + esc(metLw(R.g.items[x], true)) + '</b>').join(', ') + '</p><button class="knop zacht" id="racemis">Oefen deze plekken</button>';
    $('#pv').appendChild(d); const mis = R.gemist.slice(); KAART.kleur(x => mis.indexOf(x) >= 0 ? 1 : 'neutraal'); KAART.labels(mis.map(x => ({ id: x, tekst: R.g.items[x].n })));
    $('#racemis').onclick = () => startSpel(R.g, Object.assign({}, R.set, { items: mis, deel: true, heel: R.set }), 'aan'); }
  $('#nog').onclick = () => startSpel(R.g, R.set, 'race'); $('#kies').onclick = () => terugNaarSet(R.g, R.set); sterFeest();
}
const nlDatum = d => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || ''); return m ? (+m[3]) + '-' + (+m[2]) + '-' + m[1] : (d || ''); };

// ---- kaartpuzzel: sleep de namen naar de goede plek ----
function puzzel() {
  const g = R.g, set = R.set; const ids = schud(set.items).slice(0, Math.min(10, set.items.length)); R.qs = ids; const goed = new Set(); let fouten = 0;
  KAART.labels(ids.map((id, i) => ({ id, tekst: '•' })));
  const teken = () => {
    $('#pv').innerHTML = '<div class="kaart"><div class="vraag">Sleep elke naam naar de goede plek.</div><p class="zacht klein" style="margin:8px 0 12px">' + goed.size + ' van de ' + ids.length + ' goed</p><div class="chips">' + ids.filter(i => !goed.has(i)).map(i => '<button class="sleep" data-s="' + esc(i) + '">' + esc(knopNaam(g.items[i])) + '</button>').join('') + '</div></div>';
    document.querySelectorAll('[data-s]').forEach(c => c.addEventListener('pointerdown', e => sleep(e, c)));
    if (goed.size === ids.length) {
      const pct = Math.round(100 * ids.length / (ids.length + fouten)); const k = bewaarId(set) + ':puz'; S.best[k] = Math.max(S.best[k] || 0, pct); rondeKlaar(); bewaar();
      $('#pv').innerHTML = '<div class="kaart"><span class="eyebrow">Puzzel klaar</span><h2 style="font-size:30px;margin:6px 0">' + pct + '% in één keer goed</h2><div class="rij"><button class="knop" id="nog">Nog een puzzel</button><button class="knop zacht" id="kies">Ander spel</button></div></div>';
      $('#nog').onclick = () => startSpel(g, set, 'puz'); $('#kies').onclick = () => terugNaarSet(g, set); sterFeest();
    }
  };
  const sleep = (e, c) => {
    e.preventDefault(); const id = c.dataset.s; const z = c.cloneNode(true); z.classList.add('zweef'); document.body.appendChild(z);
    const zet = ev => { z.style.left = (ev.clientX - z.offsetWidth / 2) + 'px'; z.style.top = (ev.clientY - z.offsetHeight / 2) + 'px'; };
    zet(e); c.style.opacity = .3;
    const mv = ev => zet(ev);
    const up = ev => {
      document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); z.remove(); c.style.opacity = 1;
      const r = KAART.svg.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) return;
      const p = KAART.punt(ev); const raak = KAART.raak(p, ids, id);
      if (raak === id) { goed.add(id); noteer(id, true); punten(8); piep('goed'); KAART.flits(id, true); }
      else { fouten++; R.mis = foutMisVanPlek(raak, id, R.g); noteer(id, false); piep('fout'); if (raak) KAART.flits(raak, false); toast(raak ? 'Dat is niet ' + g.items[id].n : 'Daar ligt geen plek uit de puzzel'); }
      bewaar(); KAART.labels(ids.map(i => ({ id: i, tekst: goed.has(i) ? g.items[i].n : '•' }))); kleurNu(); teken();
    };
    document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
  };
  teken();
}

// ---- afsluitende toets ----
function startToets(g, set) {
  EIGEN = !!set.eigen;
  const uniek = [...new Set(set.items)], ids = schud(uniek).slice(0, Math.min(30, uniek.length));   // een plek nooit twee keer in één toets, ook niet uit een lijst met dubbele plekken
  R = { g, set, m: 'toets', qs: ids, i: 0, res: [], ant: {}, start: Date.now() };
  spelScherm(g, set, 'Toets'); KAART.kleur(() => 'neutraal');
  // ingezoomd op de toetsplekken, nummers in witte rondjes die uitwijken (ook op een telefoon niet over elkaar; ronde 5)
  KAART.zet(kaderVan(ids.map(i => g.items[i]), 0.12), true); KAART.labels([]); KAART.nummers(ids);
  // een toets die halverwege stopte (herladen, Stoppen): op dit toestel verder waar je was, hooguit een dag (controle 1-1-2027)
  const oud = toetsTerug(set);
  $('#pv').innerHTML = '<div class="kaart"><span class="eyebrow">Net als de echte toets</span><p>Op de kaart staan ' + ids.length + ' nummers. Typ bij elk nummer de naam. Je ziet pas aan het eind wat goed is.</p>' +
    (oud ? '<p class="klein">Je was al bezig: ' + oud.i + ' van de ' + oud.qs.length + ' nummers gedaan.</p><div class="rij" style="gap:10px;flex-wrap:wrap"><button class="knop" id="verder">Ga verder waar je was</button><button class="knop zacht" id="go">Begin opnieuw</button></div>' : '<button class="knop" id="go">Begin</button>') + '</div>';
  $('#go').onclick = () => { toetsWeg(); toetsVraag(); };
  if (oud) $('#verder').onclick = () => { R.qs = oud.qs; R.ant = oud.ant; R.i = oud.i; R.res = oud.qs.slice(0, oud.i).map(() => true);
    KAART.zet(kaderVan(R.qs.map(i => g.items[i]), 0.12), true); KAART.nummers(R.qs); toetsVraag(); };
}
// De toets bewaren we alleen op dit toestel, zonder naam, en hooguit een dag. Nooit naar de server.
const TOETS_SLEUTEL = 'topo-toets-bezig', TOETS_DUUR = 864e5;
function toetsBewaar() { try { if (!R || R.m !== 'toets' || !R.i) return; localStorage.setItem(TOETS_SLEUTEL, JSON.stringify({ set: bewaarId(R.set), g: R.g.id, qs: R.qs, i: R.i, ant: R.ant, t: Date.now() })); } catch (e) { } }
function toetsWeg() { try { localStorage.removeItem(TOETS_SLEUTEL); } catch (e) { } }
function toetsTerug(set) { try { const o = JSON.parse(localStorage.getItem(TOETS_SLEUTEL) || 'null');
  if (!o || Date.now() - o.t > TOETS_DUUR) { toetsWeg(); return null; }
  if (o.set !== bewaarId(set) || !o.qs || !o.qs.every(id => set.items.indexOf(id) >= 0) || !(o.i > 0 && o.i < o.qs.length)) return null;
  return o; } catch (e) { return null; } }
function toetsVraag() {
  if (R.i >= R.qs.length) return toetsEinde();
  const id = R.qs[R.i]; vgBalk(); KAART.doel(id); KAART.puls(id); KAART.nummerNu(R.i);
  $('#pv').innerHTML = '<div class="kaart"><div class="vraag">Nummer <b>' + (R.i + 1) + '</b></div><p class="zacht klein" style="margin:8px 0 12px">' + esc(soortNaam(R.g.items[id])) + '</p><input class="invoer" id="inv" type="text" inputmode="text" enterkeyhint="done" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false"><div class="rij" style="margin-top:10px"><button class="knop" id="ok">' + (R.i + 1 < R.qs.length ? 'Volgende' : 'Inleveren') + '</button>' + (R.i ? '<button class="knop zacht" id="vorig">Vorige</button>' : '') + '</div></div>';
  const inv = $('#inv'); inv.value = R.ant[id] || ''; inv.focus();
  const ok = () => { R.ant[id] = inv.value; R.res[R.i] = true; R.i++; toetsBewaar(); toetsVraag(); };
  $('#ok').onclick = ok; inv.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
  if ($('#vorig')) $('#vorig').onclick = () => { R.ant[id] = inv.value; R.i--; toetsVraag(); };
}
function toetsEinde() {
  toetsWeg(); KAART.doel(null); KAART.wisExtra(); KAART.nummers(null); let goed = 0; const fout = [], spel = [];
  for (const id of R.qs) { const k = keur(R.ant[id] || '', R.g.items[id], R.g); if (k === 'goed' || k === 'bijna') { goed++; toetsGoed(id); if (k === 'bijna') spel.push(id); } else { R.mis = String(R.ant[id] || '').trim() ? 'Typte een andere naam' : 'Geen antwoord'; noteer(id, false); fout.push(id); } }
  const n = R.qs.length, cijfer = Math.round((1 + 9 * goed / n) * 10) / 10, pct = Math.round(100 * goed / n), gehaald = pct >= 80;
  S.toetsen.push({ set: bewaarId(R.set), naam: bewaarNaam(R.set), datum: vandaag(), goed, van: n, cijfer }); if (gehaald) S.stempel[bewaarId(R.set)] = true; punten(goed * 5); rondeKlaar(); bewaar();
  R.uit = { goed, n, cijfer, gehaald, fout, spel, geoefend: false };
  R.res = R.qs.map(id => fout.indexOf(id) < 0);
  toetsUitslag(true);
}
function toetsUitslag(eerste) {
  const { goed, n, cijfer, gehaald, fout, spel, geoefend } = R.uit;
  KAART.doel(null); KAART.wisExtra(); R.uitslag = true; vgBalk();
  KAART.kleur(id => (R.qs.indexOf(id) < 0 ? 'neutraal' : fout.indexOf(id) < 0 ? 3 : 'neutraal'));
  KAART.labels(R.qs.map(id => ({ id, tekst: R.g.items[id].n })));
  if (eerste) for (const id of fout) KAART.flits(id, false);
  const jij = i => R.ant[i] ? ' <span class="zacht">(jij: ' + esc(R.ant[i]) + ')</span>' : '';
  $('#pv').innerHTML = '<div class="kaart"><span class="eyebrow">Toets klaar</span><div class="rij" style="margin:6px 0"><span style="font:800 52px var(--kop);color:var(--knop)">' + cijfer.toFixed(1).replace('.', ',') + '</span><div><h2>' + goed + ' van de ' + n + ' goed</h2><p class="zacht klein" style="margin:0">' + (gehaald ? 'Gehaald! Je krijgt een stempel.' : 'Bij 80% goed heb je hem gehaald.') + '</p></div></div>' +
    (spel.length ? '<p class="klein" style="margin:10px 0 6px">Goed, want je weet de plek. Maar let op de spelling:</p><div class="lijst">' + spel.map(i => { const nm = besteNaam(R.ant[i], R.g.items[i]), kaal = zonderLw(R.ant[i], R.g.items[i]); return '<span class="ok">' + spelTip(kaal, nm) + ' <span class="zacht">(jij: ' + jijTip(kaal, nm) + ')</span></span>'; }).join('') + '</div>' : '') +
    (fout.length ? '<p class="klein" style="margin:10px 0 6px">Deze waren fout:</p><div class="lijst">' + fout.map(i => '<span>' + esc(knopNaam(R.g.items[i])) + jij(i) + '</span>').join('') + '</div>' : !spel.length ? '<div class="melding goed" style="margin-top:10px">Alles goed. Jij bent klaar voor de toets!</div>' : '') +
    '<div class="rij" style="margin-top:14px">' + (spel.length && !geoefend ? '<button class="knop" id="sp">Oefen de spelling</button>' : '') + (fout.length ? '<button class="knop' + (spel.length && !geoefend ? ' zacht' : '') + '" id="fo">Oefen je fouten</button>' : '') + '<button class="knop zacht" id="kies">Terug</button></div></div>';
  if (eerste) zeg('Je hebt ' + goed + ' van de ' + n + ' goed. Een ' + String(cijfer).replace('.', ' komma ') + '.' + (spel.length ? ' Let nog even op de spelling.' : ''));
  if ($('#sp')) $('#sp').onclick = () => spelRonde(0);
  if ($('#fo')) $('#fo').onclick = () => { const set = Object.assign({}, R.set, { items: fout, vb: R.set.vb, deel: true, heel: R.set }); startSpel(R.g, set, 'oef'); };
  $('#kies').onclick = () => terugNaarSet(R.g, R.set); if (eerste) sterFeest();
}
// na de toets: elk woord met een spelfout één keer goed overtypen, letter voor letter
function spelRonde(i) {
  const spel = R.uit.spel; if (i >= spel.length) { R.uit.geoefend = true; toast('Spelling geoefend!'); return toetsUitslag(false); }
  const id = spel[i], it = R.g.items[id], naam = besteNaam(R.ant[id], it);
  KAART.doel(id); KAART.puls(id); KAART.labels([]);
  $('#pv').innerHTML = '<div class="kaart"><span class="eyebrow">Spelling ' + (i + 1) + ' van ' + spel.length + '</span><div class="vraag" style="margin-top:6px">Jij schreef: <b>' + jijTip(zonderLw(R.ant[id], R.g.items[id]), naam) + '</b></div><p style="margin:8px 0 0">Zo schrijf je het: <b>' + spelTip(zonderLw(R.ant[id], R.g.items[id]), naam) + '</b></p><div id="sv"></div><button class="knop" id="vd" hidden>' + (i + 1 < spel.length ? 'Volgende' : 'Klaar') + '</button></div>';
  spelOefening($('#sv'), naam, () => { const b = $('#vd'); b.hidden = false; b.focus(); });
  $('#vd').onclick = () => spelRonde(i + 1);
}
// Spellingsoefening: één vakje per letter. Het kind typt de letters; alleen de goede letter komt in het vakje.
// Eén verborgen invulveld vangt het typen op (werkt ook met het schermtoetsenbord van de iPad).
function spelOefening(doos, naam, klaar) {
  const tekens = Array.from(naam); const letter = c => /\p{L}/u.test(c); const basis = c => norm(c) || c.toLowerCase();
  let pos = 0; const volgendeLetter = () => { while (pos < tekens.length && !letter(tekens[pos])) pos++; };
  doos.innerHTML = '<div class="spelvak"><p class="klein" style="margin:12px 0 6px"><b>Schrijf het goed:</b> typ de ' + tekens.filter(letter).length + ' letters in de vakjes.</p>' +
    '<div class="vakjes" id="vakjes">' + tekens.map((c, i) => letter(c) ? '<span class="vakje" data-i="' + i + '"></span>' : '<span class="vast">' + (c === ' ' ? '&nbsp;' : esc(c)) + '</span>').join('') +
    '<input id="spelin" type="text" inputmode="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Typ de letters van ' + esc(naam) + '"></div></div>';
  const inp = doos.querySelector('#spelin'), vak = i => doos.querySelector('.vakje[data-i="' + i + '"]');
  const teken = () => { doos.querySelectorAll('.vakje').forEach(v => v.classList.toggle('nu', +v.dataset.i === pos)); };
  volgendeLetter(); teken();
  inp.addEventListener('input', () => {
    const typ = Array.from(inp.value); inp.value = '';
    for (const c of typ) {
      if (pos >= tekens.length) break; if (!letter(c)) continue;
      const v = vak(pos);
      if (basis(c) === basis(tekens[pos])) { v.textContent = tekens[pos]; v.classList.add('goed'); pos++; volgendeLetter(); }
      else { v.classList.remove('mis'); void v.offsetWidth; v.classList.add('mis'); piep('fout'); break; }
    }
    teken();
    if (pos >= tekens.length) { inp.disabled = true; doos.querySelector('.spelvak').classList.add('klaar'); piep('goed'); zeg(naam + '.'); klaar(); }
  });
  inp.focus();
}

// ---------- ouderhoek op dit apparaat (met een ouderaccount kan het ook in het ouderportaal op op-niveau.nl) ----------
let OUDER_OPEN = false, PIN_IN = '';
function schOuder(stapje) {
  if (!OUDER_OPEN) return pinScherm();
  let h = '<div class="wrap" style="max-width:980px"><div class="rij" style="margin-bottom:14px"><button class="terug" id="tr">← Terug</button><h1 style="font-size:30px">Ouderhoek</h1></div>' +
    '<div class="kaart"><span class="eyebrow">Overhoring van school klaarzetten</span><p class="klein">Kies de plekken die op het werkblad van school staan. Ze komen bij ' + esc(S.naam) + ' bovenaan als <b>Overhoring van school</b>, met een aftelling naar de toets.' + (S.gezin ? ' Dit kan ook vanaf uw eigen telefoon of laptop: log in op op-niveau.nl en kies bij uw kind <b>Overhoring van school</b>.' : '') + '</p>' +
    '<div class="rij"><select class="invoer" id="og" style="max-width:220px">' + GEBIEDEN.filter(G => DATA[G.id]).map(G => '<option value="' + G.id + '">' + G.naam + '</option>').join('') + '</select><select class="invoer" id="os" style="max-width:360px"></select></div>' +
    '<div class="rij" style="margin:10px 0"><button class="knop klein zacht" id="alle">Alles aan</button><button class="knop klein zacht" id="geen">Alles uit</button><input class="invoer" id="zoek" placeholder="Zoek een plek om toe te voegen" style="max-width:320px;font-size:16px"></div>' + plakHtml('o') + '<div class="vinkjes" id="vk"></div>' +
    '<div class="rij" style="margin-top:12px"><input class="invoer" id="onaam" placeholder="Naam, bijv. Topo blok 3" maxlength="60" style="max-width:420px;font-size:16px"><label class="klein">Toetsdatum <input type="date" id="odatum" class="invoer" style="width:auto;font-size:16px;padding:8px"></label><button class="knop" id="oopsl">Klaarzetten</button></div></div>';
  const ovs = S.overhoringen.filter(o => !o.weg);
  if (ovs.length) h += '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Overhoringen</span><table style="margin-top:8px"><tr><th>Naam</th><th>Plekken</th><th>Gekend</th><th>Toets</th><th></th></tr>' + ovs.map(o => '<tr><td>' + esc(o.naam) + '</td><td>' + o.items.length + '</td><td>' + pctGekend(o.items) + '%</td><td>' + (o.datum ? nlDatum(o.datum) : '–') + '</td><td><button class="knop klein zacht" data-wis="' + o.id + '">' + (o.klaar ? 'Verwijderen' : 'Archiveren') + '</button></td></tr>').join('') + '</table></div>';
  h += '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Onderdelen dichtzetten</span><p class="klein">Alles staat open. Zet hier dicht wat uw kind (nog) niet moet zien.</p>' + GEBIEDEN.filter(G => DATA[G.id]).map(G => { const g = DATA[G.id]; return '<details style="margin:8px 0"><summary><label><input type="checkbox" data-dicht="' + g.id + '" ' + (S.dicht[g.id] ? '' : 'checked') + '> <b>' + g.naam + '</b></label></summary><div class="vinkjes" style="max-height:none">' + g.lagen.map(l => l.sets.map(s => '<label><input type="checkbox" data-dicht="' + s.id + '" ' + (S.dicht[s.id] ? '' : 'checked') + '> ' + l.nr + '. ' + esc(s.naam) + '</label>').join('')).join('') + '</div></details>'; }).join('') + '</div>';
  h += '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Toetsen</span>' + (S.toetsen.length ? '<table style="margin-top:8px"><tr><th>Datum</th><th>Onderdeel</th><th>Goed</th><th>Cijfer</th></tr>' + S.toetsen.slice().reverse().map(t => '<tr><td>' + nlDatum(t.datum) + '</td><td>' + esc(t.naam) + '</td><td>' + t.goed + ' / ' + t.van + '</td><td><b>' + t.cijfer.toFixed(1).replace('.', ',') + '</b></td></tr>').join('') + '</table>' : '<p class="zacht klein">Nog geen toetsen gemaakt.</p>') + '</div>';
  h += gezinOuderKaart();
  h += '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Alles wissen</span><p class="klein zacht">Wist alle voortgang op dit apparaat.</p><div id="rs"><button class="knop klein zacht" id="r1">Reset…</button></div></div></div>';
  app().innerHTML = h; gezinOuderKnoppen();
  $('#tr').onclick = () => { OUDER_OPEN = false; go('home'); };
  const og = $('#og'), os = $('#os'), vk = $('#vk'); let gekozen = new Set();
  const vulSets = () => { const g = DATA[og.value]; os.innerHTML = g.lagen.map(l => l.sets.map(s => '<option value="' + s.id + '">' + l.nr + '. ' + esc(s.naam) + '</option>').join('')).join(''); vulVinkjes(); };
  const vulVinkjes = () => { const g = DATA[og.value]; const s = g.sets[os.value]; const extra = [...gekozen].filter(i => s.items.indexOf(i) < 0 && g.items[i]); vk.innerHTML = s.items.concat(extra).map(i => '<label><input type="checkbox" data-i="' + esc(i) + '" ' + (gekozen.has(i) ? 'checked' : '') + '> ' + esc(g.items[i].n) + '</label>').join(''); vk.querySelectorAll('[data-i]').forEach(c => c.onchange = () => { c.checked ? gekozen.add(c.dataset.i) : gekozen.delete(c.dataset.i); }); };
  og.onchange = () => { gekozen = new Set(); vulSets(); }; os.onchange = vulVinkjes; vulSets();
  $('#alle').onclick = () => { DATA[og.value].sets[os.value].items.forEach(i => gekozen.add(i)); vulVinkjes(); };
  $('#geen').onclick = () => { gekozen = new Set(); vulVinkjes(); };
  $('#zoek').oninput = function () { const q = norm(this.value); if (q.length < 2) { vulVinkjes(); return; } const g = DATA[og.value]; const hits = Object.keys(g.items).filter(i => norm(g.items[i].n).indexOf(q) >= 0).slice(0, 40); vk.innerHTML = hits.map(i => '<label><input type="checkbox" data-i="' + esc(i) + '" ' + (gekozen.has(i) ? 'checked' : '') + '> ' + esc(g.items[i].n) + ' <span class="zacht klein">' + esc(CATNAAM[g.items[i].c] || '') + '</span></label>').join('') || '<p class="zacht klein">Niets gevonden.</p>'; vk.querySelectorAll('[data-i]').forEach(c => c.onchange = () => { c.checked ? gekozen.add(c.dataset.i) : gekozen.delete(c.dataset.i); }); };
  plakKoppel('o', () => DATA[og.value], () => DATA[og.value].sets[os.value].items, () => gekozen, () => { const g = DATA[og.value]; vk.innerHTML = [...gekozen].filter(i => g.items[i]).map(i => '<label><input type="checkbox" data-i="' + esc(i) + '" checked> ' + esc(g.items[i].n) + '</label>').join(''); vk.querySelectorAll('[data-i]').forEach(c => c.onchange = () => { c.checked ? gekozen.add(c.dataset.i) : gekozen.delete(c.dataset.i); }); });
  $('#oopsl').onclick = () => { if (!gekozen.size) { toast('Kies eerst plekken'); return; } const naam = $('#onaam').value.trim() || 'Overhoring van school'; S.overhoringen.push({ id: 'o' + Date.now().toString(36), naam: naam.slice(0, 60), datum: $('#odatum').value || '', gebied: og.value, items: [...gekozen], u: Date.now() }); bewaar(); toast('Klaargezet voor ' + S.naam); schOuder(); };
  document.querySelectorAll('[data-wis]').forEach(b => b.onclick = () => { const o = S.overhoringen.find(x => x.id === b.dataset.wis); if (o.klaar) Object.assign(o, { weg: true, items: [] }); else o.klaar = true; o.u = Date.now(); bewaar(); schOuder(); });
  document.querySelectorAll('[data-dicht]').forEach(c => c.onchange = () => { if (c.checked) delete S.dicht[c.dataset.dicht]; else S.dicht[c.dataset.dicht] = true; bewaar(); });
  $('#r1').onclick = () => { $('#rs').innerHTML = '<p><b>Weet u het zeker?</b> Dit kan niet ongedaan worden.</p><div class="rij"><button class="knop klein" id="r2">Ja, alles wissen</button><button class="knop klein zacht" id="r0">Nee</button></div>'; $('#r0').onclick = () => schOuder(); $('#r2').onclick = () => { const pin = S.pin; S = nieuweToestand(); S.pin = pin; bewaar(); try { localStorage.removeItem(EIGEN_SLEUTEL); localStorage.removeItem(EIGEN_W_SLEUTEL); } catch (e) {} _eigenW = null; OUDER_OPEN = false; go('home'); }; };
}
function pinScherm() {
  const nieuw = !S.pin;
  app().innerHTML = '<div class="wrap"><div class="kaart" style="max-width:420px;margin:0 auto;display:flex;flex-direction:column;gap:14px;align-items:center;text-align:center"><h2>Ouderhoek</h2><p class="zacht">' + (nieuw ? 'Kies een pincode van 4 cijfers. Die heeft u nodig om hier terug te komen.' : 'Typ de pincode.') + '</p><div class="stipjes">' + [0, 1, 2, 3].map(i => '<i class="' + (i < PIN_IN.length ? 'aan' : '') + '"></i>').join('') + '</div><div class="pin">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : '<button data-p="' + k + '">' + k + '</button>').join('') + '</div><p id="pm" class="zacht"></p><button class="terug" id="tr">← Terug</button></div></div>';
  $('#tr').onclick = () => go('home');
  document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
    const k = b.dataset.p; if (k === '⌫') PIN_IN = PIN_IN.slice(0, -1); else if (PIN_IN.length < 4) PIN_IN += k;
    if (PIN_IN.length === 4) { if (nieuw) { S.pin = PIN_IN; bewaar(); OUDER_OPEN = true; } else if (PIN_IN === S.pin) OUDER_OPEN = true; const fout = !OUDER_OPEN; PIN_IN = ''; schOuder(); if (fout) $('#pm').textContent = 'Die code klopt niet.'; return; }
    pinScherm();
  });
}

// ---------- start ----------
setInterval(() => { if (document.visibilityState === 'visible' && SCHERM === 'spel') { const d = vandaag(); S.tijd[d] = (S.tijd[d] || 0) + 15; bewaar(); } }, 15000);
// Mijn schoolomgeving: ?omgeving=<provincie> opent de set "landschap, wonen en werken" van die provincie.
// Alleen de provincie die de school kiest. Die keuze wordt niet bewaard; wat je oefent wel, zoals altijd.
// Op welke naam bewaren we de voortgang van een set? Mijn schoolomgeving bewaart nooit de provincie (die gaat anders
// mee met de gezinssync): alle provinciesets delen de neutrale naam 'nl-4-omgeving'.
function bewaarNaam(set) { return /^nl-4-omgeving-/.test(set.id) ? 'Mijn schoolomgeving' : set.naam; }
function omgevingSet(p) {
  const sid = 'nl-4-omgeving-' + String(p || '').toLowerCase().replace(/[^a-z-]/g, '');
  return p && DATA.nl && DATA.nl.lagen.some(l => l.sets.some(s => s.id === sid)) ? sid : null;
}
function start() {
  laadToestand(); hulpstandToepassen();
  $('#logo').onclick = () => { if (gezinDicht() || !S.naam) { go('voorpagina'); return; } if (R && R.klok) clearInterval(R.klok); R = null; go('home'); };
  app().innerHTML = '<div class="wrap"><p class="zacht">Kaarten laden…</p></div>';
  window.addEventListener('hashchange', () => { if (location.hash === '#docent' && DATA.nl) go('docent'); });
  const gz = gezinStart();
  try { filmsLaden(); } catch (e) { }
  const klasLink = new URLSearchParams(location.search).get('klas') && !S.gezin;   // klascode-link zonder account: naar het codeveld
  const omgParam = new URLSearchParams(location.search).get('omgeving');   // mijn schoolomgeving: de school kiest de provincie (?omgeving=noord-holland)
  Promise.all(GEBIEDEN.map(G => laadGebied(G.id).catch(() => null))).then(() => { const om = omgevingSet(omgParam); if (om && !gz && S.naam && !gezinDicht() && !klasModus()) { history.replaceState(null, '', location.pathname); go('set', 'nl', om); klasToegangCheck(); return; } go(gz || (klasLink && gezinDicht() ? 'gezinKoppel' : location.hash === '#installeren' ? 'installeren' : location.hash === '#docent' ? 'docent' : gezinDicht() ? 'voorpagina' : S.naam ? 'home' : 'welkom')); klasToegangCheck(); });
}
/* ===== Werkblad: blinde kaart met nummers om af te drukken (oefenmateriaal, geen toets) ===== */
function werkblad(g, set, metAntwoord) {
  const ids = R && R.wb && R.wb.set === set.id ? R.wb.ids : schud(set.items).slice(0, Math.min(30, set.items.length));
  R = { wb: { set: set.id, ids } };
  SCHERM = 'werkblad'; document.body.dataset.scherm = 'werkblad'; try { profiel(); band(''); } catch (e) { }
  const regels = ids.map((id, i) => '<li><span class="wbnr">' + (i + 1) + '.</span><span class="wbsoort">' + esc(soortNaam(g.items[id], set)) + '</span><span class="wblijn">' + (metAntwoord ? esc(g.items[id].n) : '') + '</span></li>').join('');
  app().innerHTML = '<div class="wrap werkblad"><div class="rij wbknoppen" style="margin-bottom:14px"><button class="terug" id="wbterug">← Terug</button><span class="sp"></span>' +
    '<label class="wbvink"><input type="checkbox" id="wbant"' + (metAntwoord ? ' checked' : '') + '> Antwoorden invullen (om na te kijken)</label><button class="knop" id="wbdruk">Afdrukken</button></div>' +
    '<div class="wbkop"><div><span class="eyebrow">Topo op Niveau · werkblad</span><h1>' + esc(set.naam) + '</h1></div><div class="wbnaam">Naam: <span></span></div></div>' +
    '<p class="wbuitleg">Schrijf bij elk nummer de naam van de plek. Je mag een atlas gebruiken als je het niet meer weet.</p>' +
    '<div class="wbveld"><div id="wbkaart"></div><ol class="wblijst">' + regels + '</ol></div></div>';
  KAART = new Kaart($('#wbkaart'), g, { klein: true, pr: 4 }); KAART.zet(kaderVan(ids.map(i => g.items[i]), 0.1), true);   // ingezoomd op de plekken zelf: dan is de kaart zo groot mogelijk KAART.toon(set.items, context(g, set));
  KAART.kleur(() => 'neutraal'); KAART.labels([]); wbNummers(g, ids);
  $('#wbterug').onclick = () => { R = null; terugNaarSet(g, set); };
  $('#wbdruk').onclick = () => window.print();
  $('#wbant').onchange = e => werkblad(g, set, e.target.checked);
}
/* ===== Waarom ligt het daar? Eerst de plek aanwijzen, dan één waarom-vraag (nooit twee keer meerkeuze achter elkaar) ===== */
function waaromAanwijzen(id) {
  const it = R.g.items[id];
  $('#pv').innerHTML = '<div class="kaart"><div class="vraag">Wijs <b>' + esc(vraagNaam(it, R.g)) + '</b> aan.</div><p class="zacht klein" style="margin:8px 0 0">' + esc(soortNaam(it)) + '. Daarna volgt een ' + (R.set.vraagsoort === 'kaart' ? 'vraag over de kaart' : 'waarom-vraag') + '.<span class="kbtip"> Met het toetsenbord: Tab naar de kaart, kies met de pijltjes en druk op Enter.</span></p></div>';
  zeg('Wijs ' + vraagNaam(it, R.g) + ' aan.');
  R.klaar = false;
  KAART.opTik = p => {
    if (R.klaar) return; if (zoomBijDicht(p, id)) return; const raak = KAART.raak(p, R.set.items, id); KAART.tikStip(p); R.klaar = true; KAART.opTik = null;
    const goed = raak === id; KAART.flits(goed ? id : raak, goed); if (!goed) KAART.puls(id);
    KAART.doel(id); KAART.labels([{ id, tekst: it.n }]); piep(goed ? 'goed' : 'tik');
    const m = document.createElement('div'); m.className = 'melding ' + (goed ? 'goed' : 'fout');
    m.innerHTML = goed ? '<b>Goed!</b> ' + ww(it, 'Dat is ', 'Dat zijn ') + esc(metLw(it)) + '.' : (raak ? ww(R.g.items[raak], 'Dat is ', 'Dat zijn ') + esc(metLw(R.g.items[raak])) + '. ' : '') + esc(metLw(it, true)) + ww(it, ' is', ' zijn') + ' oranje gemaakt.';
    $('#pv').appendChild(m); zeg(m.textContent);
    setTimeout(() => { if (R && R.m === 'waarom' && R.id === id) waaromVraag(id); }, goed ? 900 : 2200);
  };
}
function waaromVraag(id) {
  const it = R.g.items[id], w = R.set.waarom.find(x => x.id === id), op = schud([w.a].concat(w.f));
  KAART.doel(id); KAART.puls(id); KAART.labels([{ id, tekst: it.n }].concat(w.van && R.g.items[w.van] ? [{ id: w.van, tekst: R.g.items[w.van].n }] : [])); R.klaar = false;
  if (w.van && R.g.items[w.van]) KAART.tikStip(R.g.items[w.van].p);   // windrichting: de plek waar je staat ook op de kaart
  $('#pv').innerHTML = '<div class="kaart"><span class="eyebrow">' + (R.set.vraagsoort === 'kaart' ? 'Kaart lezen' : 'Waarom?') + '</span><div class="vraag" style="margin-top:4px">' + esc(w.v) + '</div><div class="opties" style="margin-top:12px">' + op.map((o, i) => '<button class="optie" data-w="' + i + '">' + esc(o) + '</button>').join('') + '</div></div>';
  zeg(w.v + ' ' + op.map(o => /[.!?]$/.test(o) ? o : o + '.').join(' Of: '));   // korte keuzes (kaart lezen) met een punt: elke keuze een eigen zin
  document.querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
    if (R.klaar) return; R.klaar = true; const goed = op[+b.dataset.w] === w.a;
    b.classList.add(goed ? 'goed' : 'fout'); if (!goed) document.querySelector('[data-w="' + op.indexOf(w.a) + '"]').classList.add('goed');
    R.res.push(goed); noteer(vk(R.set, id), goed); if (goed) { R.pt += 10; punten(10); } else R.fout.push(id); bewaar();
    piep(goed ? 'goed' : 'fout'); vgBalk();
    const pv = $('#pv'), m = document.createElement('div'); m.className = 'melding ' + (goed ? 'goed' : 'fout');
    m.innerHTML = (goed ? '<b>Goed!</b> ' : '<b>Niet helemaal.</b> ') + esc(w.u); pv.appendChild(m);
    zeg(w.u);
    const k = document.createElement('button'); k.className = 'knop'; k.textContent = R.i + 1 >= R.qs.length ? 'Klaar' : 'Volgende'; k.onclick = () => { R.i++; volgende(); };
    pv.appendChild(k); k.focus();
  });
}
// Nummers op het werkblad: een wit rondje met een dik zwart cijfer, met een lijntje naar de plek als het rondje opzij moest.
// Rondjes duwen elkaar weg, zodat ook plekken die dicht bij elkaar liggen (Enschede en Hengelo) twee leesbare nummers hebben.
function wbNummers(g, ids) { KAART.nummers(ids); }   // werkblad: zelfde rondjes als de toets (kaart.js)
if (typeof document !== 'undefined') document.addEventListener('keydown', e => { if (e.key === 'Tab') document.body.classList.add('kb'); });   // toetsenbordtip pas tonen als iemand Tab gebruikt
/* ===== Zet de plek op de kaart: lege kaart, het kind tikt zelf waar de plek ligt (vrij ophalen, zonder stippen om uit te kiezen) ===== */
function vraagZet(id) {
  const it = R.g.items[id], ctx = context(R.g, R.set);   // landen en provincies blijven als grijze achtergrond staan, ook de gevraagde: geen gat dat het antwoord verraadt
  KAART.toon([], ctx); KAART.kleur(() => 'neutraal'); KAART.labels([]); KAART.wisExtra();
  $('#pv').innerHTML = '<div class="kaart"><div class="vraag">' + ww(it, 'Waar ligt', 'Waar liggen') + ' <b>' + esc(vraagNaam(it, R.g)) + '</b>?</div><p class="zacht klein" style="margin:8px 0 0">' + esc(soortNaam(it)) + '. De kaart is leeg: tik zelf op de plek. Je kunt in- en uitzoomen.</p></div>';
  zeg(ww(it, 'Waar ligt ', 'Waar liggen ') + vraagNaam(it, R.g) + '? Tik op de kaart.');
  R.klaar = false;
  KAART.opTik = p => {
    if (R.klaar) return; R.klaar = true; KAART.opTik = null;
    const u = KAART.u(), d = afstand(it, p[0], p[1]) / u, tol = it.v === 'punt' ? 30 : it.v === 'lijn' ? 22 : 12, goed = d <= tol, bijna = !goed && d <= tol * 3;
    KAART.toon([id], ctx); KAART.flits(id, goed); if (!goed) KAART.puls(id);   // puls eerst: die maakt de extra laag leeg
    const q = it.v === 'punt' ? it.p : it.lp; if (!goed) el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: 'zetlijn', 'stroke-width': 2.5 * u, 'stroke-dasharray': (6 * u) + ' ' + (4 * u) }, KAART.lExtra);
    KAART.tikStip(p); if (!goed) R.mis = bijna ? 'Zette de plek net naast de goede plek' : 'Zette de plek ver van de goede plek';
    antwoord(goed, goed ? 'Precies goed: daar ' + ww(it, 'ligt ', 'liggen ') + esc(metLw(it)) + '.' : bijna ? 'Je zat er dichtbij. ' + esc(metLw(it, true)) + ww(it, ' ligt', ' liggen') + ' een stukje verderop, bij het oranje.' : esc(metLw(it, true)) + ww(it, ' ligt', ' liggen') + ' bij het oranje. De stippellijn wijst van jouw tik naar de goede plek.');
  };
}
/* ===== Topo van de week: één korte gemengde ronde per week met plekken die het kind al kent (afwisselen en herhalen, geen toets) ===== */
function weekSleutel(t) { const d = t ? new Date(t) : new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7); const j = new Date(d.getFullYear(), 0, 4); return d.getFullYear() + '-W' + String(1 + Math.round(((d - j) / DAG - 3 + (j.getDay() + 6) % 7) / 7)).padStart(2, '0'); }
function weekRonde() {
  const key = weekSleutel(), kand = GEBIEDEN.map(G => DATA[G.id]).filter(Boolean).filter(g => !S.dicht[g.id]).map(g => ({ g, ids: idsVanGebied(g).filter(i => stap(i) >= 2) })).filter(x => x.ids.length >= 8);
  if (!kand.length) return null;
  const { g, ids } = kand[parseInt(key.slice(-2), 10) % kand.length];   // elke week een ander gebied (als je er meer kent)
  const items = ids.slice().sort((a, b) => ((S.w[a] || {}).t || 0) - ((S.w[b] || {}).t || 0)).slice(0, 12);   // het langst niet geoefend eerst
  return { g, set: { id: 'week-' + key, naam: 'Topo van de week', items, vb: kaderVan(items.map(i => g.items[i]), 0.15), uitleg: 'Plekken die je al kent, door elkaar.', week: key } };
}
function weekKaart() {
  const w = weekRonde(); if (!w) return '';
  const klaar = S.weekKlaar === w.set.week;
  return '<div class="kaart"><h3 class="kaartkop">Topo van de week</h3><p style="margin:0 0 10px">' + (klaar ? 'Gedaan voor deze week. Volgende week staan er nieuwe plekken klaar.' : w.set.items.length + ' plekken uit ' + esc(w.g.naam) + ' die je al kent, door elkaar. Weet je ze nog?') + '</p>' +
    (klaar ? '' : '<button class="knop" id="weekstart">Start</button>') + '</div>';
}
/* ===== Herhaling van vandaag (ronde 8): de plekken die vandaag aan de beurt zijn uit alle sets van één gebied, door elkaar.
   Gespreid en gemengd herhalen over sets heen; het gebied met de meeste plekken die klaarstaan komt eerst. Hoogstens 12. ===== */
function herhaalRonde() {
  const kand = GEBIEDEN.map(G => DATA[G.id]).filter(Boolean).filter(g => !S.dicht[g.id])
    .map(g => ({ g, ids: idsVanGebied(g).filter(i => isDue(i) && !geparkeerd(i)) })).filter(x => x.ids.length >= 4).sort((a, b) => b.ids.length - a.ids.length);
  if (!kand.length) return null;
  const { g, ids } = kand[0], items = ids.slice().sort((a, b) => S.w[a].due - S.w[b].due).slice(0, 12);   // wat het langst wacht eerst
  return { g, totaal: ids.length, set: { id: 'herhaal-' + g.id, naam: 'Herhaling van vandaag', vrij: true, items, vb: kaderVan(items.map(i => g.items[i]), 0.15), uitleg: 'Plekken die vandaag aan de beurt zijn, uit al je onderdelen door elkaar.' } };
}
function herhaalKaart() {
  const h = herhaalRonde(); if (!h) return '';
  return '<div class="kaart"><h3 class="kaartkop">Herhaling van vandaag</h3><p style="margin:0 0 10px">' + h.totaal + (h.totaal === 1 ? ' plek' : ' plekken') + ' uit ' + esc(h.g.naam) +
    ' staan klaar om te herhalen, uit al je onderdelen door elkaar. Zo onthoud je ze het best.</p><button class="knop" id="herhaalstart">Herhaal ' + h.set.items.length + ' plekken</button></div>';
}
function herhaalKoppel() { const b = $('#herhaalstart'); if (!b) return; b.onclick = () => { const h = herhaalRonde(); if (h) { piep('tik'); startSpel(h.g, h.set, 'oef'); } }; }
function weekKoppel() { const b = $('#weekstart'); if (!b) return; b.onclick = () => { const w = weekRonde(); if (w) { piep('tik'); startSpel(w.g, w.set, 'oef'); } }; }
