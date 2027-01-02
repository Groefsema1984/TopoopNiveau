/* ===== Motor: gebieden laden, voortgang, beheersing en slim herhalen ===== */
const GEBIEDEN = [
  { id: 'nl', naam: 'Nederland', bestand: 'data/nl.js', sub: 'Provincies, plaatsen, wateren en streken' },
  { id: 'eu', naam: 'Europa', bestand: 'data/eu.js', sub: 'Landen, hoofdsteden, zeeën en gebergtes' },
  { id: 'wereld', naam: 'De wereld', bestand: 'data/wereld.js', sub: 'Werelddelen, landen en hoofdsteden' },
];
const CATS = [
  ['deel', 'Werelddelen en oceanen'], ['land', 'Landen, provincies en staten'], ['hoofdstad', 'Hoofdsteden'], ['plaats', 'Grote plaatsen'],
  ['water', 'Rivieren en waterwegen'], ['zee', 'Zeeën en meren'], ['gebied', 'Gebergtes en gebieden'], ['landschap', 'Landschappen'],
];
const CATNAAM = Object.fromEntries(CATS);
const DATA = {};
let _wacht = {};
function TOPO_DATA(d) {
  for (const id in d.items) d.items[id].id = id;
  d.sets = {}; for (const l of d.lagen) for (const s of l.sets) { s.laag = l.nr; s.gebied = d.id; d.sets[s.id] = s; }
  DATA[d.id] = d; if (_wacht[d.id]) { _wacht[d.id](d); delete _wacht[d.id]; }
}
function laadGebied(id) {
  if (DATA[id]) return Promise.resolve(DATA[id]);
  const g = GEBIEDEN.find(x => x.id === id);
  return new Promise((ok, fout) => { _wacht[id] = ok; const s = document.createElement('script'); s.src = g.bestand + '?v=' + BOUW; s.onerror = () => fout(new Error('laden mislukt')); document.head.appendChild(s); });
}

// ---------- toestand ----------
const SLEUTEL = 'topoopniveau-v1', DAG = 864e5;
function nieuweToestand() { return { v: 1, naam: '', pt: 0, meter: 0, sterren: 0, w: {}, best: {}, rec: {}, toetsen: [], stempel: {}, dag: {}, tijd: {}, missie: {}, dicht: {}, overhoringen: [], ovher: {}, park: {}, pin: '', stem: true, voorlees: false, start: {} }; }
let S = nieuweToestand();
function laadToestand() { try { const r = localStorage.getItem(SLEUTEL); if (r) { const o = JSON.parse(r); if (o && o.v) S = Object.assign(nieuweToestand(), o); } } catch (e) { } }
function bewaar() { S.upd = Date.now(); gezinVuil(); try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) { } }
function vandaag(t) { const d = t ? new Date(t) : new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

// ---------- beheersing per plek ----------
// 0 nieuw · 1 bezig · 2 gekend (2x achter elkaar goed) · 3 beheerst (na een paar dagen nog goed, of goed in de toets)
const HERHAAL = [2, 7, 14, 30, 60]; // 2 dagen, 1 week, 2 weken, 1 maand, 2 maanden (zelfde als Rekenen en Taal)
// Mijn eigen omgeving (keuring 23-12, privacy): tijdens een eigen ronde gaat de voortgang naar een eigen localStorage-sleutel,
// niet naar S.w, en er gaan geen antwoord-events naar de ouderomgeving. Zo is de woonplaats niet terug te rekenen uit de sync.
let EIGEN = false, _eigenW = null;
const EIGEN_W_SLEUTEL = 'topo-eigen-voortgang';
function eigenW() { if (!_eigenW) { try { _eigenW = JSON.parse(localStorage.getItem(EIGEN_W_SLEUTEL) || '{}') || {}; } catch (e) { _eigenW = {}; } } return _eigenW; }
function eigenBewaarW() { try { localStorage.setItem(EIGEN_W_SLEUTEL, JSON.stringify(eigenW())); } catch (e) { } }
function wst(id) { if (EIGEN) { const W = eigenW(); return W[id] || (W[id] = S.w[id] ? Object.assign({}, S.w[id]) : { g: 0, f: 0, r: 0 }); } return S.w[id] || (S.w[id] = { g: 0, f: 0, r: 0 }); }
function wLees(id) { return (EIGEN && eigenW()[id]) || S.w[id]; }
function stap(id) { const x = wLees(id); if (!x || (!x.g && !x.f)) return 0; if (x.b) return 3; if (x.r >= (x.zf ? 3 : 2)) return 2; return 1; }
// zeker: true (Zeker), false (Twijfel) of leeg (tik op de kaart, toets). Zeker én fout (zf) moet 3 keer achter elkaar goed
// voordat de plek gekend is; daarna komt hij terug na 2 dagen en een week, zoals elke plek (Sander 28-12, zelfde als de andere vakken).
// Foutenanalyse voor het ouderaccount (thread 13, 1-1-2027; zoals t:'fout' in de motorvakken). Bij elk fout antwoord één event
// met alleen woorden uit vaste lijsten: domein (N Nederland, E Europa, W Wereld: de volgorde van de ringen op het startscherm),
// type (soort plek of vraag) en misc (soort denkfout). Nooit wat het kind typte of welke plek het aanwees.
const FOUT_DOMEIN = { nl: 'N', eu: 'E', wereld: 'W' };
const FOUT_TYPE = { deel: 'Werelddelen en oceanen', land: 'Landen', hoofdstad: 'Hoofdsteden', plaats: 'Grote plaatsen', water: 'Rivieren en waterwegen', zee: 'Zeeën en meren', gebied: 'Gebergtes en gebieden', landschap: 'Landschappen' };
const FOUT_TYPES = ['Provincies', 'Mijn eerste kaart', 'Waarom ligt het daar?', 'Kaart lezen'].concat(Object.values(FOUT_TYPE));
const FOUT_MISC = ['Verwisseld met een plek in de buurt', 'Verwisseld met een plek van dezelfde soort', 'Andere soort plek gekozen', 'Tikte op een lege plek op de kaart', 'Zette de plek net naast de goede plek', 'Zette de plek ver van de goede plek', 'Typte een andere naam', 'Geen antwoord'];
function foutGebied(id) { if (typeof R !== 'undefined' && R && R.g && (R.g.items[id] || /^v:/.test(id))) return R.g; for (const G of GEBIEDEN) if (DATA[G.id] && DATA[G.id].items[id]) return DATA[G.id]; return null; }
function foutType(id, g) {
  if (/^v:/.test(id)) return typeof R !== 'undefined' && R && R.set && R.set.vraagsoort === 'kaart' ? 'Kaart lezen' : 'Waarom ligt het daar?';
  if (/^eerste:/.test(id)) return 'Mijn eerste kaart';
  const it = g && g.items[id]; if (!it) return '';
  return g.id === 'nl' && it.c === 'land' ? 'Provincies' : FOUT_TYPE[it.c] || '';
}
// welke denkfout: de aangewezen of gekozen plek (raak) tegenover de gevraagde plek (id). Alleen de soort, nooit de plek zelf.
function foutMisVanPlek(raak, id, g) {
  g = g || foutGebied(id); if (!g || !raak) return 'Tikte op een lege plek op de kaart';
  const a = g.items[id], b = g.items[raak]; if (!a || !b) return '';
  if (a.c !== b.c) return 'Andere soort plek gekozen';
  const pt = x => x.v === 'punt' ? x.p : x.lp; const pa = pt(a); if (!pa) return 'Verwisseld met een plek van dezelfde soort';
  const d = x => { const q = pt(x); return q ? Math.hypot(q[0] - pa[0], q[1] - pa[1]) : Infinity; };
  const dichtst = Object.values(g.items).filter(x => x.c === a.c && x.id !== id).sort((x, y) => d(x) - d(y)).slice(0, 4).map(x => x.id);
  return dichtst.indexOf(raak) >= 0 ? 'Verwisseld met een plek in de buurt' : 'Verwisseld met een plek van dezelfde soort';
}
function foutEvent(id, zeker) {
  const g = foutGebied(id), dom = g && FOUT_DOMEIN[g.id]; if (!dom) return;
  const type = foutType(id, g), mis = typeof R !== 'undefined' && R && R.mis;
  gezinEvent(Object.assign({ t: 'fout', domein: dom }, FOUT_TYPES.indexOf(type) >= 0 ? { type } : {}, FOUT_MISC.indexOf(mis) >= 0 ? { misc: mis } : {}, zeker === true || zeker === false ? { zeker } : {}));
}
function noteer(id, goed, zeker) {
  const x = wst(id), nu = Date.now(); x.t = nu;
  if (EIGEN) setTimeout(eigenBewaarW, 0); else { gezinEvent({ t: 'antw', id, goed: !!goed, ...(zeker === true || zeker === false ? { zeker } : {}) }); if (!goed) foutEvent(id, zeker); }
  if (typeof R !== 'undefined' && R) R.mis = '';
  if (!goed) { x.f++; x.fr = (x.fr || 0) + 1; x.r = 0; x.b = false; x.k = 0; x.h = 0; x.due = 0; if (zeker === true) x.zf = 1; return; }
  x.g++; x.r++; x.fr = 0;
  if (x.r >= (x.zf ? 3 : 2) && !x.k) { x.k = nu; x.h = 0; x.due = nu + HERHAAL[0] * DAG; x.zf = 0; }   // daarna gewoon terug na 2 dagen en een week (HERHAAL)
  else if (x.k && x.due && nu >= x.due) { x.h = (x.h || 0) + 1; x.b = true; x.due = nu + HERHAAL[Math.min(x.h, HERHAAL.length - 1)] * DAG; }
}
function toetsGoed(id) { if (EIGEN) setTimeout(eigenBewaarW, 0); else gezinEvent({ t: 'toets', id, goed: true }); const x = wst(id); x.g++; x.r = Math.max(x.r, 2); x.b = true; x.k = x.k || Date.now(); x.h = Math.max(x.h || 0, 1); x.due = Date.now() + HERHAAL[1] * DAG; }
// Na de toetsdatum komt een overhoring van school nog twee keer terug: na 1 week en na 1 maand (herhaald ophalen, gewoon oefenen, geen extra toets)
const OV_HERHAAL = [{ k: 'w', van: 7, tot: 29, tekst: 'Een week geleden had je deze overhoring.' }, { k: 'm', van: 30, tot: 60, tekst: 'Een maand geleden had je deze overhoring.' }];
function dagenNaToets(o, d) { return o.datum ? Math.round((new Date((d || vandaag()) + 'T12:00') - new Date(o.datum + 'T12:00')) / DAG) : null; }
function ovHerhaalBeurt(o, d) { const n = dagenNaToets(o, d); if (n == null || n < 1) return null; const her = S.ovher || {}; return OV_HERHAAL.find(b => n >= b.van && n <= b.tot && !her[o.id + ':' + b.k]) || null; }
function ovAfgerond(o, d) { const n = dagenNaToets(o, d); if (n == null || n < 1) return false; const her = S.ovher || {}; return n > 60 || !!her[o.id + ':m']; }
function bewaarId(set) { return /^nl-4-omgeving-/.test(set.id) ? 'nl-4-omgeving' : set.id; }
// Waarom-, kaartlees- en themavragen hebben een eigen stand (panel 28-12): per set en plek, want dezelfde plek staat in meer sets met een andere vraag.
// Ze komen terug zoals plekken (na 2 dagen, 1 week ...), staan in Planning en Foutenbank, en het percentage van zo'n set gaat over die vragen.
function vk(set, id) { return 'v:' + bewaarId(set) + ':' + id; }
function setIds(set) { return set.waarom ? set.waarom.map(w => vk(set, w.id)) : set.items; }
function isDue(id) { const x = wLees(id); return !!(x && x.k && x.due && Date.now() >= x.due); }
function telling(ids) { const t = [0, 0, 0, 0]; const gezien = new Set(); for (const id of ids) { if (gezien.has(id)) continue; gezien.add(id); t[stap(id)]++; } t.n = gezien.size; return t; }
function pctGekend(ids) { const t = telling(ids); return t.n ? Math.round(100 * (t[2] + t[3]) / t.n) : 0; }
function pctGevuld(ids) { const t = telling(ids); return t.n ? Math.round(100 * (t[3] + t[2] * 0.75 + t[1] * 0.25) / t.n) : 0; }
function balk(ids) { const t = telling(ids), n = t.n || 1; return '<div class="balk"><i class="s3" style="width:' + (100 * t[3] / n) + '%"></i><i class="s2" style="width:' + (100 * t[2] / n) + '%"></i><i class="s1" style="width:' + (100 * t[1] / n) + '%"></i></div>'; }
function idsVanGebied(g, cat) { const s = new Set(); for (const l of g.lagen) for (const st of l.sets) for (const id of st.items) if (!cat || g.items[id].c === cat) s.add(id); return [...s]; }
function setDicht(g, set) { return !!(S.dicht[g.id] || S.dicht[set.id]); }
// na de instaptoets: lagen die het kind al kent overslaan bij "Aanbevolen"
// zonder instaptoets: de groep van het kind (keuze bij de start) slaat onderdelen over die duidelijk voor jongere groepen zijn
function teJong(sid) { if (!S.groep) return false; const r = groepVan(sid); const m = /brugklas/.test(r) ? 9 : Math.max(0, ...((r.match(/\d+/g) || []).map(Number))); return m > 0 && m < S.groep - 2; }
// Instaptoets opnieuw (Sander 28-12, gelijk in alle vakken, zie instapMag in Rekenen src/toets.js): met een account één
// keer per maand per kaart. Ging de laag de vorige keer omhoog, dan mag het meteen weer; een ouder kan het eerder toestaan
// (S.instapVrij, tijd van het toestaan, alleen de server schrijft het). Zonder account en met de master-code altijd.
const INSTAP_WACHT = 30 * DAG;
function instapTijd(st) { return st.tijd || (st.datum ? new Date(st.datum + 'T12:00:00').getTime() : 0); }
function instapMag(g) {
  const st = S.start && g && S.start[g.id];
  if (!st || !S.gezin || (typeof gsMaster === 'function' && gsMaster())) return { mag: true };
  if (S.instapVrij && S.instapVrij > instapTijd(st)) return { mag: true, ouder: true };
  if (st.omhoog) return { mag: true };
  const vanaf = instapTijd(st) + INSTAP_WACHT; return { mag: Date.now() >= vanaf, vanaf };
}
function instapVanafTekst(m) { return new Date(m.vanaf).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' }); }
// Een onderdeel is af bij 80% gekend én als elke plek minstens één keer gevraagd is: anders bleven plekken als Overijssel en
// Noord-Brabant in Slimme Start voor altijd grijs (10 van de 12 provincies gekend = 83%, Sander 1-1-2027).
function setAf(s) { const ids = setIds(s); return pctGekend(ids) >= 80 && !ids.some(id => stap(id) === 0 && !geparkeerd(id)); }
function aanbevolen(g) { const st = S.start && S.start[g.id]; for (const l of g.lagen) { if (st && l.nr < st.laag) continue; for (const s of l.sets) if (!setDicht(g, s) && !setAf(s) && (st || !teJong(s.id))) return s; } for (const l of g.lagen) for (const s of l.sets) if (!setDicht(g, s) && !setAf(s)) return s; return null; }
// Richtlijn: in welke groep oefenen de meeste scholen dit onderdeel (zie DEKKING.md). Elke school volgt haar eigen methode.
const GROEP_RICHTLIJN = [[/^nl-0/, 'groep 4'], [/^nl-1/, 'groep 4-5'], [/^nl-2/, 'groep 5'], [/^nl-3k$/, 'groep 5-6'], [/^nl-3h$/, 'groep 7-8'], [/^nl-3l$/, 'groep 7-8'], [/^nl-3/, 'groep 6-8'], [/^nl-4/, 'groep 7-8'], [/^eu-[12]/, 'groep 7'], [/^eu-4-waarom$/, 'groep 8'], [/^w-4-waarom$/, 'groep 8'], [/^eu-[34]/, 'groep 7-8'], [/^eu-5/, 'brugklas'],
  [/^w-1-gradennet$/, 'brugklas'], [/^w-1/, 'groep 6'], [/^w-[23]-(bekend|steden)$/, 'groep 8'], [/^w-4/, 'groep 8'], [/^w-[235]/, 'brugklas']];
const groepVan = sid => (GROEP_RICHTLIJN.find(([r]) => r.test(sid)) || [0, ''])[1];

// ---------- punten, sterren, dagmissie ----------
const PER_STER = 100;
let STERWACHT = 0;
function punten(n) { if (n <= 0) return; S.pt += n; S.meter += n; while (S.meter >= PER_STER) { S.meter -= PER_STER; S.sterren++; STERWACHT++; } bewaar(); }
function rondeKlaar() { const d = vandaag(); S.dag[d] = (S.dag[d] || 0) + 1; if (S.dag[d] >= 3 && !S.missie[d]) { S.missie[d] = true; punten(30); setTimeout(() => toast('Dagmissie volbracht: +30 punten!'), 300); } bewaar(); sync(); }

// ---------- adaptief kiezen ----------
function gewicht(id) { const s = stap(id); if (s === 0) return 3; if (s === 1) return wLees(id).r === 0 && wLees(id).f ? 7 : 5; if (s === 2) return isDue(id) ? 5 : 1.2; return isDue(id) ? 4 : 0.4; }
// foutenbank: geparkeerde plekken (noodrem) komen pas na 2 dagen terug, en dan als eerste
function geparkeerd(id) { return !!(S.park && S.park[id] && Date.now() < S.park[id]); }
function kiesRonde(ids, n) {
  if (ids.every(geparkeerd)) return kiesRonde2(ids, n);   // alles geparkeerd: dan toch gewoon oefenen
  const terug = ids.filter(id => S.park && S.park[id] && !geparkeerd(id)); terug.forEach(id => delete S.park[id]);
  ids = ids.filter(id => !geparkeerd(id) && terug.indexOf(id) < 0);
  return terug.slice(0, 3).concat(kiesRonde2(ids, Math.max(0, n - Math.min(3, terug.length))));
}
function kiesRonde2(ids, n) {
  // maximaal 4 nieuwe plekken tegelijk; daarna komen ze pas als de vorige gekend zijn
  const bezig = ids.filter(id => stap(id) === 1).length;
  // vaste regel (Sander 12-12): elke plek hooguit één keer per ronde. Kent het kind nog weinig plekken, dan mogen er
  // iets meer nieuwe bij (tot de ronde 6 plekken heeft), anders wordt de ronde te kort.
  const nieuw = ids.filter(id => stap(id) === 0), bekend = ids.length - nieuw.length; const ruimte = Math.max(1, 4 - bezig, Math.min(6, n) - bekend);
  const toegestaan = new Set(ids.filter(id => stap(id) !== 0).concat(schud(nieuw).slice(0, ruimte)));
  const pool = ids.filter(id => toegestaan.has(id));
  const uit = [];
  for (let i = 0; i < n; i++) {
    // geen tweeling: dezelfde plek niet nog eens in deze ronde, ook niet in een andere vorm
    let tot = 0; const w = pool.map(id => { let g = gewicht(id); if (uit.indexOf(id) >= 0) g = 0; tot += g; return g; });
    if (!tot) break; let r = Math.random() * tot, k = 0; while (r > w[k] && k < pool.length - 1) { r -= w[k]; k++; }
    if (!w[k]) k = w.findIndex(x => x > 0);   // afronding: nooit een plek met gewicht 0 (al gevraagd)
    uit.push(pool[k]);
  }
  return uit;
}
// vraagvorm past bij hoe goed het kind de plek al kent
function vorm(id) { const x = wLees(id); const s = stap(id); if (s === 0) return 'ben'; if (s === 1) return x.r >= 1 ? 'aan' : (x.f > x.g ? 'ben' : 'aan'); return Math.random() < 0.6 ? 'schr' : 'aan'; }

// ---------- hulpjes ----------
function schud(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ĳ/g, 'ij').replace(/y/g, 'ij').replace(/[\s\-–'’.!?,;:"“”‘«»]/g, ''); }
// twee omgewisselde buurletters (Utrceht, Limbrug) tellen als één tikfout (controle 1-1-2027)
function lev(a, b) { const m = []; for (let i = 0; i <= a.length; i++) { m[i] = [i]; for (let j = 1; j <= b.length; j++) { m[i][j] = i ? Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : j;
  if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] && a[i - 1] !== b[j - 1]) m[i][j] = Math.min(m[i][j], m[i - 2][j - 2] + 1); } } return m[a.length][b.length]; }
// Typen nakijken. Hoofdletters, accenten, spaties en streepjes tellen niet; een deel tussen haakjes mag weg ("Ierland" bij "Ierland (eiland)").
// Spelfouten tellen goed ('bijna') als we zeker weten welke plek het kind bedoelt: het antwoord lijkt (op klank) genoeg op de naam
// en lijkt niet net zo veel of meer op een andere plek uit hetzelfde gebied (Gambia/Zambia, Iran/Irak). Het kind krijgt dan een spellingstip.
function zonderHaakjes(s) { return String(s).replace(/\s*\([^)]*\)\s*/g, ' ').trim(); }
// klankvorm: veelvoorkomende spelfouten vallen weg (dubbele letters, ei/ij, au/ou, c/k, z/s, v/f, ch/g, d/t aan het eind)
function klank(s) {
  return norm(s).replace(/ph/g, 'f').replace(/th/g, 't').replace(/ck/g, 'k').replace(/ch/g, 'g').replace(/c(?=[eiij])/g, 's').replace(/c/g, 'k').replace(/q/g, 'k').replace(/x/g, 'ks')
    .replace(/z/g, 's').replace(/v/g, 'f').replace(/ei/g, 'ij').replace(/au/g, 'ou').replace(/dt\b/g, 't').replace(/d$/, 't').replace(/(.)\1+/g, '$1');
}
function naamAfstand(x, naam) { return Math.min(lev(x, norm(naam)), lev(x, norm(zonderHaakjes(naam))), lev(klank(x), klank(naam)), lev(klank(x), klank(zonderHaakjes(naam)))); }
function spelRuimte(naam) { const L = klank(zonderHaakjes(naam)).length; return L >= 4 ? Math.max(1, Math.floor(L / 4)) : L >= 3 && norm(naam).length >= 4 ? 1 : 0; }
// Een lidwoord voor de naam mag ("de Noordzee", "het IJsselmeer"), en ook de vorm van de knop en de stem
// ("het eiland Ierland", "de provincie Antwerpen", "Luxemburg in België"). Eerst kijken we naar wat er staat
// (zo blijft "De Bilt" of "Den Haag" goed), daarna zonder lidwoord en soortwoord; het beste oordeel telt (checkronde 17-12).
// Het soortwoord dat onder het typvak staat, mag het kind ook meetypen: "provincie Utrecht", "rivier de Rijn", "Saharawoestijn",
// "Luxemburg-Stad" (nakijkronde 16, 27-12). Alleen het woord dat bij deze plek hoort: "stad Utrecht" bij de provincie blijft fout.
// Vooraan mag elk woord; achteraan alleen woorden die geen gewoon deel van een naam zijn (dus niet "land" of "zee": Nederland, Noordzee).
const SOORT_VOOR = { provincie: 'provincie', deelstaat: 'deelstaat|staat', staat: 'staat', stad: 'stad|plaats', hoofdstad: 'hoofdstad|stad|plaats', rivier: 'rivier', kanaal: 'kanaal',
  eiland: 'eiland', eilanden: 'eilanden', schiereiland: 'schiereiland', gebergte: 'gebergte', woestijn: 'woestijn', meer: 'meer', zee: 'zee', oceaan: 'oceaan', land: 'land', water: 'water', zeestraat: 'zeestraat',
  werelddeel: 'werelddeel', 'bijzondere gemeente': 'bijzondere gemeente|eiland|gemeente', meren: 'meren', hoogland: 'hoogland' };
const SOORT_ACHTER = { provincie: 'provincie', stad: 'stad', hoofdstad: 'stad', rivier: 'rivier', eiland: 'eiland', schiereiland: 'schiereiland', gebergte: 'gebergte', woestijn: 'woestijn', meer: 'meer' };
function zonderLw(inv, it) {
  let s = String(inv).trim().replace(/^(het|dat|dit)\s+(is|zijn)\s+/i, '').replace(/^(de|het|een|'t)\s+/i, '');
  s = s.replace(/(^|[\s-])st(?:\.\s*|\s+)(?=\S)/i, '$1Sint ');   // St. Maarten, St Petersburg
  const m = it && /^(.*) \((eiland|schiereiland|gebied|provincie|deelstaat|België)\)$/.exec(it.n);
  if (m && m[2] === 'België') s = s.replace(/\s+in\s+belgi[eë]$/i, '').replace(/^(belgisch|provincie)\s+/i, '');
  else if (m) s = s.replace(new RegExp('^' + m[2] + '\\s+', 'i'), '');
  const w = it && typeof soortWoord === 'function' ? soortWoord(it) : '';
  // niet als de naam zelf zo begint of eindigt (Meer van Genève, Bodenmeer, Lelystad)
  const voor = SOORT_VOOR[w] && new RegExp('^(' + SOORT_VOOR[w] + ')\\s+((de|het)\\s+)?', 'i'), achter = SOORT_ACHTER[w] && new RegExp('\\s*-?\\s*(' + SOORT_ACHTER[w] + ')$', 'i');
  if (voor && !voor.test(it.n)) s = s.replace(voor, '');
  if (achter && !new RegExp('(' + SOORT_ACHTER[w] + ')$', 'i').test(zonderHaakjes(it.n))) s = s.replace(achter, '');
  return s;
}
function keur(inv, it, g) {
  const r = keurNaam(inv, it, g); if (r === 'goed' || r === 'leeg') return r;
  const z = zonderLw(inv, it); if (z === String(inv).trim() || !z) return r;
  const r2 = keurNaam(z, it, g), rang = ['leeg', 'fout', 'bijna', 'goed'];
  return rang.indexOf(r2) > rang.indexOf(r) ? r2 : r;
}
const RICHTING_OM = [['noord', 'zuid'], ['oost', 'west'], ['north', 'south'], ['east', 'west']];
function richtingOm(s) { const uit = []; for (const [a, b] of RICHTING_OM) for (const [v, n] of [[a, b], [b, a]]) { let i = s.indexOf(v); while (i >= 0) { uit.push(s.slice(0, i) + n + s.slice(i + v.length)); i = s.indexOf(v, i + 1); } } return uit; }
function keurNaam(inv, it, g) {
  const x = norm(zonderHaakjes(inv)); if (!x) return 'leeg';
  const namen = [it.n].concat(it.alt || [], it.kort || []); const opties = namen.map(norm).concat(namen.map(n => norm(zonderHaakjes(n))));
  if (opties.indexOf(x) >= 0) return 'goed';
  if ((it.heel || []).some(n => norm(n) === x)) return 'goed';   // Brabant bij Noord-Brabant: goed, met de tip dat de hele naam langer is (controle 1-1-2027b)
  if ((it.niet || []).some(n => norm(n) === x)) return 'fout';
  // alleen de windrichting omgedraaid (Oostkapelle bij Westkapelle, Northampton bij Southampton): een andere plek, dus fout (controle 1-1-2027)
  if (namen.some(n => richtingOm(norm(n)).indexOf(x) >= 0)) return 'fout';   // lijkt op de naam, maar is een andere plek (Zuidelijke IJszee bij de Noordelijke)
  // Mijn eerste kaart (groep 4): bij een windrichting vergelijken we alleen met de andere windrichtingen. "Wees" is dan
  // een tikfout voor west(en), geen twijfel met Weesp of Weert die in deze vraag niet bedoeld kunnen zijn (controle 16, 25-12).
  // De korte vormen (it.kort: noord, N) tellen alleen bij de eigen vraag, nooit als twijfel bij een andere plek: plaatsvragen werken als vroeger.
  // Typt het kind precies de naam van een andere plek (Weesp bij westen), dan is dat altijd fout.
  const eerste = o => /^eerste:/.test(o.id || ''), mee = o => !eerste(it) || (eerste(o) && o.c === it.c);
  if (g && g.items) for (const k in g.items) { const o = g.items[k]; if (o !== it && o.n !== it.n && norm(zonderHaakjes(o.n)) === x) return 'fout'; }
  // bijna (een spelfout) alleen als het één naam is: "niet Kanaal" of "Delfzijl Leek" is geen tikfout (panel 28-12)
  const woorden = (s, streep) => String(s).trim().split(streep ? /[\s\-–]+/ : /\s+/).filter(Boolean), nw = woorden(String(inv).replace(/[()]/g, ' '));   // "Noord Holland" mag: de naam telt dan als twee woorden
  if (nw.some(w => /^(niet|geen)$/i.test(w)) && !namen.some(n => /(^|\s)(niet|geen)(\s|$)/i.test(n))) return 'fout';
  if (nw.length > Math.max(...namen.map(n => woorden(n.replace(/[()]/g, ' '), true).length))) return 'fout';   // Limburg België mag (Limburg (België))
  let best = Infinity; for (const n of namen) { const d = naamAfstand(x, n); if (d <= spelRuimte(n) && d < best) best = d; }
  if (best === Infinity) return 'fout';
  // lijkt het net zo veel op een andere plek? Dan weten we niet welke het kind bedoelt. (Zelfde naam maar ander soort plek, zoals Luxemburg en Luxemburg (België), telt niet mee.)
  if (g && g.items) for (const k in g.items) { const o = g.items[k]; if (o === it || !mee(o) || o.n === it.n || namen.indexOf(o.n) >= 0 || opties.indexOf(norm(zonderHaakjes(o.n))) >= 0) continue; for (const n of [o.n].concat(o.alt || [])) if (namen.indexOf(n) < 0 && naamAfstand(x, n) <= best) return 'fout'; }
  return 'bijna';
}
// de schrijfwijze die het meest lijkt op wat het kind typte (bij Kief: Kiev, niet Kyiv)
function besteNaam(inv, it) { inv = zonderLw(inv, it); const x = norm(zonderHaakjes(inv)); let b = it.n, bd = Infinity; for (const n of [it.n].concat(it.alt || [])) { const d = naamAfstand(x, n); if (d < bd) { bd = d; b = n; } } return zonderHaakjes(b); }
// spellingstip: de letters die het kind anders schreef, krijgen een kleur
function spelTip(inv, naam, kl) {
  const a = Array.from(naam), b = Array.from(String(inv)); const k = c => norm(c) || c.toLowerCase();
  const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = k(a[i]) === k(b[j]) && /\p{L}/u.test(a[i]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  let i = 0, j = 0, h = '';
  while (i < a.length) {
    if (j < b.length && k(a[i]) === k(b[j]) && /\p{L}/u.test(a[i]) && L[i][j] === L[i + 1][j + 1] + 1) { h += esc(a[i]); i++; j++; }
    else if (j < b.length && L[i][j + 1] >= L[i + 1][j]) j++;
    else { h += /\p{L}/u.test(a[i]) ? '<mark class="' + (kl || 'spelfout') + '">' + esc(a[i]) + '</mark>' : esc(a[i]); i++; }
  }
  return h;
}
// wat het kind typte, met de letters die te veel of anders waren doorgestreept
function jijTip(inv, naam) { return spelTip(naam, String(inv).trim(), 'spelteveel'); }
// Naam in een zin: met lidwoord ("de Donau"), en een deel tussen haakjes wordt gewone taal ("het eiland Ierland", "de provincie Namen").
function metLw(it, hoofd) {
  let n = it.n, lw = it.lw;
  const m = /^(.*) \((eiland|schiereiland|gebied|provincie|deelstaat|België)\)$/.exec(n);
  if (m) { if (m[2] === 'België') n = m[1] + ' in België'; else { n = m[2] + ' ' + m[1]; lw = /^(provincie|deelstaat)$/.test(m[2]) ? 'de' : 'het'; } }
  if (/^landschap:/.test(it.id || '')) n = n.charAt(0).toLowerCase() + n.slice(1);   // soortnaam midden in een zin: "Wijs de duinen aan."
  const s = (lw ? lw + ' ' : '') + n; return hoofd ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}
// Werkwoord dat past bij de naam: "De Alpen zijn oranje gemaakt", "Waar liggen de Waddeneilanden?"
function ww(it, enk, mv) { return it && it.mv ? mv : enk; }
let STEM = null, AC = null;
function kiesStem() { try { const v = speechSynthesis.getVoices(); STEM = v.find(x => /^nl[-_]NL/i.test(x.lang)) || v.find(x => /^nl/i.test(x.lang)) || null; } catch (e) { } }
try { speechSynthesis.onvoiceschanged = kiesStem; kiesStem(); } catch (e) { }
// voorlezen alleen met de stem Aoede (aoede.js, via de server van Op Niveau); NOOIT de computerstem (vaste regel Sander 12-12).
// alleenApparaat: tekst met iets persoonlijks gaat nooit naar de server, en wordt dus niet voorgelezen.
// Voorlezen staat standaard UIT (Sander 12-12: "ik kan zelf lezen"); aan met de knop Voorlezen bovenin of de dyslexiemodus.
// Uitspraak voor de stem (op het scherm blijft de gewone naam): Sander koos 15-12 "Sertogenbosch".
const UITSPRAAK = [[/'s-Hertogenbosch/g, 'Sertogenbosch'], [/(\d)\.(\d{3})\b/g, '$1$2']];   // 2.700 -> 2700, zodat de stem geen 'punt' zegt
function uitspraak(t) { return UITSPRAAK.reduce((s, [r, v]) => s.replace(r, v), String(t)); }
function zeg(t, alleenApparaat) { if (!S.voorlees || alleenApparaat) return; t = uitspraak(t);
  if (typeof aoedeLees === 'function') aoedeLees([{ taal: 'nl', t }], { tempo: .92, aoedeTempo: 1, stem: () => STEM }); }
// knop "Lees voor": leest altijd voor, ook als Voorlezen uit staat (het kind kiest er zelf voor)
function zegNu(t) { t = uitspraak(t); if (typeof aoedeLees === 'function') aoedeLees([{ taal: 'nl', t }], { tempo: .92, aoedeTempo: 1, stem: () => STEM }); }
function piep(s) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime, n = s === 'goed' ? [660, 990] : s === 'ster' ? [523, 659, 784, 1047] : s === 'tik' ? [880] : [300, 220]; n.forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = s === 'fout' ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + i * .08); g.gain.exponentialRampToValueAtTime(.14, t + i * .08 + .02); g.gain.exponentialRampToValueAtTime(.0001, t + i * .08 + .2); o.connect(g); g.connect(AC.destination); o.start(t + i * .08); o.stop(t + i * .08 + .22); }); } catch (e) { } }
// Gedeelde aoede.js meldt 'Voorlezen lukt nu even niet' via melding(); in Topo is dat een toast (bestond nog niet, dus bleef het stil zonder uitleg).
function melding(t) { toast(t); }
// Een kapotte verbinding geeft in de browser Engelse tekst ("Failed to fetch", "Load failed"). Laat een kind dan een gewone zin zien (controle 1-1-2027).
function foutTekst(e) { const m = String((e && e.message) || ''); return !m || e instanceof TypeError || /fetch|load failed|network/i.test(m) ? 'Geen verbinding. Kijk of je internet hebt en probeer het opnieuw.' : m; }
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2400); }
const $ = s => document.querySelector(s);
