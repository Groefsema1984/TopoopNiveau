/* ===== Twijfelvragen: "Klopt deze vraag niet?" (zie KWALITEIT.md, punt 5) =====
   Onder elke uitkomst in een oefenronde staat een knop. Een melding gaat als event mee met de gewone opslag in de
   ouderomgeving (alleen als de app gekoppeld is) en komt in het maandrapport. Geen vrije tekst, geen persoonsgegevens:
   alleen welke plek, welke vraag en de reden. */
const MELD_REDENEN = [['antwoord', 'De plek op de kaart klopt niet'], ['taal', 'De naam is verkeerd geschreven'], ['meer', 'Een ander antwoord is ook goed'], ['onduidelijk', 'De vraag is onduidelijk']];
// zoals het kind de vraag ziet; de naam van de oranje plek staat er alleen voor het rapport achter (het kind ziet die niet)
const MELD_VRAAG = { aan: 'Wijs {n} aan.', ben: 'Hoe heet de oranje plek? [oranje plek: {n}]', schr: 'Hoe heet de oranje plek? (typen) [oranje plek: {n}]' };
function meldCode(g, id) { const t = (g.id + '|' + id).toLowerCase(); let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return 'vq:' + (h >>> 0).toString(36); }
const meldKan = () => true;   // sinds 14-12 voor iedereen, ook zonder koppeling
// Meldknop zonder koppeling (Sander 14-12-2026, thread 20): voor elk kind en elke ouder, ook in de demo. Gekoppeld gaat
// de melding zoals altijd mee met de opslag; zonder koppeling anoniem naar de server. Geen tekstveld, geen account,
// niets wat het kind intypt: alleen app, vraagcode, vaste reden en de vraag zoals de app hem toonde.
function meldAnoniem(m) {
  const basis = (typeof GEZIN !== 'undefined' && GEZIN && GEZIN.url) ? GEZIN.url.replace(/\/$/, '') : 'https://pgdnappzbdlukhtjpkhk.supabase.co';
  const d = { actie: 'melding', app: typeof GEZIN_APP !== 'undefined' ? GEZIN_APP : (typeof GEZIN !== 'undefined' && GEZIN && GEZIN.app) || 'onbekend' };
  ['vc', 'sj', 'ld', 'niv', 'reden', 'vraag', 'opties'].forEach(k => { if (m[k] != null && m[k] !== '') d[k] = String(m[k]); });
  try { fetch(basis + '/functions/v1/teller', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d), keepalive: true }).catch(() => {}); } catch (e) {}
}
function meldVerstuur(e) {
  if (typeof S !== 'undefined' && S && S.gezin && typeof gezinEvent === 'function') { gezinEvent(e); if (typeof bewaar === 'function') bewaar(); }
  else meldAnoniem(e);
}
function meldKnop(pv, voor) {
  if (!meldKan() || !R || !R.id || (R.set && R.set.eigen)) return;   // eigen omgeving: geen melding met plek en buurplaatsen
  const v = document.createElement('div'); v.id = 'meldVak'; v.style.marginTop = '10px';
  v.innerHTML = '<button type="button" class="knop zacht klein" id="meldOpen">Klopt deze vraag niet?</button>';
  pv.insertBefore(v, voor || null); $('#meldOpen').onclick = meldOpen;
}
function meldOpen() {
  const v = $('#meldVak'); if (!v) return;
  v.innerHTML = '<div class="kaart" style="padding:14px"><b>Wat klopt er niet?</b>' +
    MELD_REDENEN.map(([k, t]) => '<label style="display:block;margin-top:8px"><input type="radio" name="meldReden" value="' + k + '"> ' + t + '</label>').join('') +
    '<div class="rij" style="margin-top:12px;gap:8px"><button type="button" class="knop klein" id="meldStuur" disabled>Versturen</button><button type="button" class="knop zacht klein" id="meldTerug">Annuleren</button></div></div>';
  // geen keuze vooraf aangevinkt: anders gaat een snelle tik op Versturen als "De plek op de kaart klopt niet" de deur uit
  v.querySelectorAll('input[name="meldReden"]').forEach(r => { r.onchange = () => { $('#meldStuur').disabled = false; }; });
  $('#meldStuur').onclick = meldStuur; $('#meldTerug').onclick = () => { v.innerHTML = '<button type="button" class="knop zacht klein" id="meldOpen">Klopt deze vraag niet?</button>'; $('#meldOpen').onclick = meldOpen; };
}
function meldStuur() {
  const v = $('#meldVak'); if (!v || !R) return; const r = document.querySelector('input[name="meldReden"]:checked'); if (!r) return;
  const it = R.g.items[R.id], plek = R.g.id + '/' + R.id;
  meldVerstuur({ t: 'melding', vc: meldCode(R.g, R.id), sj: plek + '|' + R.vorm, ld: plek, vorm: R.vorm, niv: (R.set.id ? bewaarId(R.set) : ''), reden: r ? r.value : 'antwoord',
    vraag: (MELD_VRAAG[R.vorm] || '{n}').replace('{n}', it.n).slice(0, 400), opties: (R.opts || []).map(x => R.g.items[x].n).join(' | ').slice(0, 400), juist: it.n });
  v.innerHTML = '<p class="klein zacht" style="margin:0">Dank je! We kijken deze vraag na.</p>';
}
