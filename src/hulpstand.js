/* ===== Dyslexiemodus (extra leessteun) =====
   Neutrale schakelaar S.leessteun. De ouder zet hem aan in het portaal op op-niveau.nl (komt mee bij koppelen en
   opslaan), of het kind zet hem aan bij Account. We bewaren alleen aan of uit: geen reden, geen verklaring.
   Alleen hulpmiddelen uit de landelijke richtlijnen voor scholen (Rijksoverheid, Protocol ERWD): voorlezen, meer
   ruimte in de tekst, extra tijd, spelling niet meetellen buiten spelling, minder typen. Geen speciaal lettertype. */
const leesSteun = () => !!(typeof S !== 'undefined' && S && S.leessteun);
const HULP_PUNTEN = [
  'De vraag en de namen van de plekken worden voorgelezen.',
  'Meer ruimte tussen letters, woorden en regels.',
  'Bij de snelheidsrace 50% meer tijd.',
  'Een spelfout telt niet mee: zien we welke plek je bedoelt, dan is het goed.',
  'Minder typen: vaker aanwijzen of kiezen in plaats van de naam typen.',
];
function hulpstandToepassen() { if (typeof document !== 'undefined' && document.body) document.body.classList.toggle('leessteun', leesSteun()); }
function zetLeessteun(aan) { S.leessteun = !!aan; if (aan) S.voorlees = true; bewaar(); hulpstandToepassen(); toast('Dyslexiemodus staat ' + (aan ? 'aan.' : 'uit.')); if (typeof kopBalk === 'function') try { kopBalk(); } catch (e) { } }
// Stand uit het ouderportaal: alleen overnemen als de ouder iets veranderde.
function steunVanServer(st) {
  if (!S || !st || typeof st !== 'object' || typeof st.lezen !== 'boolean') return;
  const was = S.steunSrv || {};
  if (st.lezen !== was.lezen) { S.leessteun = st.lezen; if (st.lezen) S.voorlees = true; }
  S.steunSrv = { lezen: !!st.lezen, rekenen: !!st.rekenen };
  try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) { }
  hulpstandToepassen();
}
function steunKaartHtml() {
  return '<div class="kaart steunkaart" style="margin-top:16px"><h3 class="kaartkop">Extra steun</h3>' +
    '<label class="steunvink"><input type="checkbox" id="leessteunVink"' + (leesSteun() ? ' checked' : '') + '> <b>Dyslexiemodus</b> <span class="zacht">(extra leessteun)</span></label>' +
    '<ul class="klein">' + HULP_PUNTEN.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' +
    '<p class="klein zacht" style="margin:8px 0 0">Deze hulpmiddelen komen uit de landelijke richtlijnen voor scholen. Je hebt geen verklaring nodig. We bewaren alleen of het aan is.' + (S.gezin ? ' Je ouder kan het ook aanzetten op op-niveau.nl.' : '') + '</p></div>';
}
function steunKaartKnoppen() { const v = $('#leessteunVink'); if (v) v.onchange = () => zetLeessteun(v.checked); }
