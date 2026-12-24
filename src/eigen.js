/* ===== Mijn eigen omgeving (grote ronde 22-12, Topo punt "Wat kan erbij"): de plaatsen, het water en de gebieden rond je eigen plaats.
   Anoniem door ontwerp: de gekozen plaats staat ALLEEN op dit apparaat (eigen localStorage-sleutel, niet in S), dus hij gaat nooit
   mee met de gezinssync naar de ouderomgeving. De set heet altijd 'eigen', zonder plaatsnaam, ook in S.best en S.stempel.
   De plekken zelf zijn gewone NL-plekken: die oefent elk kind, dus de voortgang verraadt niet waar het kind woont. ===== */
const EIGEN_SLEUTEL = 'topo-eigen-plek';
function eigenPlek() { try { const id = localStorage.getItem(EIGEN_SLEUTEL) || ''; return DATA.nl && DATA.nl.items[id] ? id : ''; } catch (e) { return ''; } }
function eigenZet(id) { try { if (id) localStorage.setItem(EIGEN_SLEUTEL, id); else localStorage.removeItem(EIGEN_SLEUTEL); } catch (e) { } }
// kortste afstand (kaarteenheden) van een punt tot een plek: punt, lijn of vlak (hoekpunten; in het vlak = 0)
function eigenAfstand(p, it) {
  if (it.v === 'punt') return Math.hypot(it.p[0] - p[0], it.p[1] - p[1]);
  let m = 1e9, binnen = false;
  for (const r of it.g) {
    for (let i = 0; i < r.length; i += 2) m = Math.min(m, Math.hypot(r[i] - p[0], r[i + 1] - p[1]));
    if (it.v === 'poly') for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > p[1]) !== (r[j + 1] > p[1]) && p[0] < (r[j] - r[i]) * (p[1] - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) binnen = !binnen;
  }
  return binnen ? 0 : m;
}
// Kaarteenheden: Nederland is ongeveer 3 eenheden per km. Water en gebieden alleen als ze echt in de buurt liggen (binnen ~30 km).
const EIGEN_PLAATSEN = 8, EIGEN_WATER = 2, EIGEN_GEBIED = 2, EIGEN_DICHTBIJ = 90;
function eigenItems(id) {
  const g = DATA.nl, I = g.items, it = I[id]; if (!it) return [];
  const naast = (filter, n, max) => Object.keys(I).filter(k => k !== id && filter(I[k], k)).map(k => [k, eigenAfstand(it.p, I[k])]).filter(x => !max || x[1] <= max).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]);
  const items = [id];
  if (it.in && I[it.in] && I[it.in].n !== it.n) items.push(it.in);   // je eigen provincie (niet als de plaats zelf zo heet, zoals Utrecht en Groningen; de buurplaatsen kunnen de provincie wel hebben, de app noemt dan 'de stad Utrecht')
  items.push(...naast(x => x.c === 'plaats' || x.c === 'hoofdstad', EIGEN_PLAATSEN));
  items.push(...naast(x => x.c === 'water' || (x.c === 'zee' && x.v === 'poly'), EIGEN_WATER, EIGEN_DICHTBIJ));
  items.push(...naast((x, k) => x.c === 'gebied' && x.v === 'poly' && !/^eerste:/.test(k), EIGEN_GEBIED, EIGEN_DICHTBIJ));
  return items.filter((k, i, a) => a.indexOf(k) === i);
}
function eigenRonde() {
  const id = eigenPlek(); if (!id) return null;
  const g = DATA.nl, items = eigenItems(id);
  return { g, set: { id: 'eigen', naam: 'Mijn eigen omgeving', items, vb: kaderVan(items.map(i => g.items[i]), 0.25), uitleg: 'De plaatsen, het water en de gebieden rond ' + g.items[id].n + '.', eigen: true } };
}
function eigenKeuzes() {
  const I = DATA.nl.items;
  return Object.keys(I).filter(k => I[k].c === 'plaats' || I[k].c === 'hoofdstad').sort((a, b) => I[a].n.localeCompare(I[b].n, 'nl'));
}
// percentage op het beginscherm uit de eigen voortgang (topo-eigen-voortgang), niet uit S.w
function eigenPct(ids) { const oud = EIGEN; EIGEN = true; try { return pctGekend(ids); } finally { EIGEN = oud; } }
function eigenKaart() {
  if (!DATA.nl || S.dicht.nl) return '';
  const id = eigenPlek();
  if (!id) return '<div class="kaart"><h3 class="kaartkop">Mijn eigen omgeving</h3><p style="margin:0 0 10px">Kies je eigen plaats, of een plaats dichtbij. Dan oefen je de plekken in je buurt.</p>' +
    '<label class="klein" for="eigenkies">Jouw plaats</label><select id="eigenkies" class="invoer" style="margin:6px 0 10px"><option value="">Kies een plaats</option>' + eigenKeuzes().map(k => '<option value="' + esc(k) + '">' + esc(DATA.nl.items[k].n) + '</option>').join('') + '</select>' +
    '<p class="klein zacht" style="margin:0">Je plaats en wat je hier oefent, blijven alleen op dit apparaat. Ze gaan niet naar de ouderomgeving.</p></div>';
  const r = eigenRonde();
  return '<div class="kaart"><h3 class="kaartkop">Mijn eigen omgeving</h3><p style="margin:0 0 10px">' + r.set.items.length + ' plekken rond ' + esc(DATA.nl.items[id].n) + ' · ' + eigenPct(r.set.items) + '% gekend</p>' +
    '<div class="rij"><button class="knop" id="eigenstart">Oefenen</button><button class="knop zacht" id="eigenanders">Andere plaats</button></div></div>';
}
function eigenKoppel() {
  const k = $('#eigenkies'); if (k) k.onchange = () => { if (!k.value) return; piep('tik'); eigenZet(k.value); go('set', 'eigen', ''); };
  const s = $('#eigenstart'); if (s) s.onclick = () => { piep('tik'); go('set', 'eigen', ''); };
  const a = $('#eigenanders'); if (a) a.onclick = () => { piep('tik'); eigenZet(''); go('home'); };
}
