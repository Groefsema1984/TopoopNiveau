/* ===== Twijfelvragen: "Klopt deze vraag niet?" (zie KWALITEIT.md, punt 5) =====
   Onder elke uitkomst in een oefenronde staat een knop. Een melding gaat als event mee met de gewone opslag in de
   ouderomgeving (alleen als de app gekoppeld is) en komt in het maandrapport. Geen vrije tekst, geen persoonsgegevens:
   alleen welke plek, welke vraag en de reden. */
const MELD_REDENEN = [['antwoord', 'De plek op de kaart klopt niet'], ['taal', 'De naam is verkeerd geschreven'], ['meer', 'Een ander antwoord is ook goed'], ['onduidelijk', 'De vraag is onduidelijk']];
const MELD_VRAAG = { aan: 'Wijs {n} aan.', ben: 'Welke plek is oranje? ({n})', schr: 'Schrijf de naam van de oranje plek. ({n})' };
function meldCode(g, id) { const t = (g.id + '|' + id).toLowerCase(); let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return 'vq:' + (h >>> 0).toString(36); }
const meldKan = () => !!(S && S.gezin);
function meldKnop(pv, voor) {
  if (!meldKan() || !R || !R.id) return;
  const v = document.createElement('div'); v.id = 'meldVak'; v.style.marginTop = '10px';
  v.innerHTML = '<button type="button" class="knop zacht klein" id="meldOpen">Klopt deze vraag niet?</button>';
  pv.insertBefore(v, voor || null); $('#meldOpen').onclick = meldOpen;
}
function meldOpen() {
  const v = $('#meldVak'); if (!v) return;
  v.innerHTML = '<div class="kaart" style="padding:14px"><b>Wat klopt er niet?</b>' +
    MELD_REDENEN.map(([k, t], i) => '<label style="display:block;margin-top:8px"><input type="radio" name="meldReden" value="' + k + '"' + (i ? '' : ' checked') + '> ' + t + '</label>').join('') +
    '<div class="rij" style="margin-top:12px;gap:8px"><button type="button" class="knop klein" id="meldStuur">Versturen</button><button type="button" class="knop zacht klein" id="meldTerug">Annuleren</button></div></div>';
  $('#meldStuur').onclick = meldStuur; $('#meldTerug').onclick = () => { v.innerHTML = '<button type="button" class="knop zacht klein" id="meldOpen">Klopt deze vraag niet?</button>'; $('#meldOpen').onclick = meldOpen; };
}
function meldStuur() {
  const v = $('#meldVak'); if (!v || !R) return; const r = document.querySelector('input[name="meldReden"]:checked');
  const it = R.g.items[R.id], plek = R.g.id + '/' + R.id;
  gezinEvent({ t: 'melding', vc: meldCode(R.g, R.id), sj: plek + '|' + R.vorm, ld: plek, vorm: R.vorm, niv: R.set.id || '', reden: r ? r.value : 'antwoord',
    vraag: (MELD_VRAAG[R.vorm] || '{n}').replace('{n}', it.n).slice(0, 400), opties: (R.opts || []).map(x => R.g.items[x].n).join(' | ').slice(0, 400), juist: it.n });
  bewaar();
  v.innerHTML = '<p class="klein zacht" style="margin:0">Dank je! We kijken deze vraag na.</p>';
}
