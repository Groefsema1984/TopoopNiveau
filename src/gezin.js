/* ===== Ouderomgeving Op Niveau: koppelen met een ouderaccount, voortgang bewaren, abonnement =====
   Topo op Niveau werkt alleen met een ouderaccount: zonder koppeling ziet het kind de voorpagina.
   GEZIN.url = de ouderomgeving (Supabase-project Op Niveau, EU). Voor tests: window.GEZIN_URL = '' zet hem uit
   (dan werkt de app helemaal op het apparaat). De master-ontwikkelaarscode (master.js) opent de app ook zonder koppeling.
   - koppelt een kind de app met de koppellink of koppelcode van op-niveau.nl (link ...?koppel=ABCD-EFGH),
   - gaat de voortgang naar de ouderomgeving (functie app?app=topo) en terug naar andere apparaten,
   - stopt het oefenen netjes als het abonnement afloopt; niets gaat verloren. */
// Codevelden (data-code="aantal groepen van 4"): hoofdletters vanzelf, het streepje komt vanzelf, plakken van een hele code werkt ook.
if (typeof document !== "undefined") document.addEventListener('input', e => {
  const el = e.target, n = el && el.dataset ? +el.dataset.code : 0; if (!n) return;
  const max = n * 4, schoon = t => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  let ruw = el.value;
  // geplakt met tekst eromheen (bijvoorbeeld "Accountcode: ABCD-EFGH-…")? Pak dan alleen de code.
  if (schoon(ruw).length > max) { const m = ruw.toUpperCase().match(new RegExp('[A-Z0-9]{4}(?:[-\\s]?[A-Z0-9]{4}){' + (n - 1) + '}')); if (m) ruw = m[0]; }
  const pos = el.selectionStart == null ? ruw.length : el.selectionStart, aanEind = pos >= el.value.length;
  const s = schoon(ruw).slice(0, max), voor = Math.min(schoon(el.value.slice(0, pos)).length, s.length);
  let v = (s.match(/.{1,4}/g) || []).join('-');
  if (s.length && s.length % 4 === 0 && s.length < max && !String(e.inputType || '').startsWith('delete')) v += '-';
  if (v === el.value) return;
  el.value = v;
  const p = aanEind ? v.length : voor + Math.floor(Math.max(voor - 1, 0) / 4);
  try { el.setSelectionRange(p, p); } catch (_) {}
});
const GEZIN = { url: typeof window !== 'undefined' && typeof window.GEZIN_URL === 'string' ? window.GEZIN_URL : 'https://pgdnappzbdlukhtjpkhk.supabase.co', portaal: 'https://op-niveau.nl/account.html', app: 'topo' };
const GEZIN_SLEUTEL_OUTBOX = 'topoopniveau-outbox';
const GEZIN_SCHOON = c => String(c || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 12);
// iPad/iPhone in Safari (niet vanaf het beginscherm)
const GEZIN_IOS_SAFARI = (() => { try { const ua = navigator.userAgent || '', ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  return ios && !OPN_APP && !(navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)); } catch (e) { return false; } })();
const GEZIN_KOPPEL = (() => { try {
  const uitLink = GEZIN_SCHOON(new URLSearchParams(location.search).get('koppel'));
  if (uitLink && GEZIN_IOS_SAFARI) {
    // Koppellink geopend in Safari op de iPad: zonder manifest neemt iOS bij "Zet op beginscherm" dit adres (met de code) als startadres.
    // Zo koppelt de app op het beginscherm zichzelf bij de eerste keer openen. Als reserve bewaren we de code ook 7 dagen in een cookie.
    document.querySelectorAll('link[rel="manifest"]').forEach(l => l.remove());
    document.cookie = 'opn-koppel=' + uitLink + ';max-age=604800;path=/;SameSite=Lax;Secure';
  }
  if (uitLink) return uitLink;
  const m = GEZIN_IOS_SAFARI ? null : document.cookie.match(/(?:^|;\s*)opn-koppel=([A-Z0-9-]{8,12})/);
  return m ? GEZIN_SCHOON(m[1]) : '';
} catch (e) { return ''; } })();
function gezinKoekjeWeg() { try { document.cookie = 'opn-koppel=;max-age=0;path=/;SameSite=Lax;Secure'; } catch (e) { } }
let syncStatus = '', syncFout = '', _syncBezig = null, _vuil = false;

const gezinAan = () => !!GEZIN.url;
const gezinUrl = () => GEZIN.url.replace(/\/$/, '') + '/functions/v1/app?app=' + GEZIN.app;
function gezinToegang() { if (!S.gezin) return true; const t = S.toegang; return !t || (t.ok !== false && (!t.tot || Date.now() < t.tot)); }
// dicht: zonder koppeling (en zonder master-code) alleen de voorpagina en het koppelscherm
const gezinDicht = () => gezinAan() && !S.gezin && !S.opnTest && !(typeof gsMaster === 'function' && gsMaster()) && !(typeof klasToegang === 'function' && klasToegang());   // opnTest: gratis instaptoets in de app (opnapp.js)
function gezinBlok(naam, a, b) {
  if (typeof klasModus === 'function' && klasModus() && !S.opnTest) return ktScherm(naam, a, b);   // klastoegang: alleen de overhoring van school
  if (gezinDicht() && naam === 'voorpagina' && typeof ktKlaarLees === 'function' && ktKlaarLees()) return 'klasKlaar';   // na de toets: eindscherm voor het kind
  if (gezinDicht()) return ['voorpagina', 'gezinKoppel', 'installeren', 'docent'].includes(naam) ? naam : 'voorpagina';   // docent: klascode maken kan zonder account
  if (naam === 'voorpagina' && S.naam) return 'home';
  return S.gezin && !gezinToegang() && !['gezinGesloten', 'gezinKoppel', 'welkom', 'installeren'].includes(naam) ? 'gezinGesloten' : naam;
}

// ---------- outbox met antwoorden (blijft bewaard tot de server ze heeft) ----------
function outbox() { try { return JSON.parse(localStorage.getItem(GEZIN_SLEUTEL_OUTBOX) || '[]'); } catch (e) { return []; } }
function zetOutbox(l) { try { localStorage.setItem(GEZIN_SLEUTEL_OUTBOX, JSON.stringify(l.slice(-1000))); } catch (e) { } }
function gezinEvent(e) {
  if (!S.gezin) return;
  const l = outbox(); l.push(Object.assign({ eid: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), tijd: Date.now() }, e)); zetOutbox(l);
}
function gezinVuil() { _vuil = true; }

// ---------- samenvoegen (zelfde regels als de server: nieuwste wint, tellers het hoogste) ----------
const GZ_MAX = new Set(['pt', 'sterren', 'g', 'f', 'instapVrij']);   // instapVrij: toestemming van de ouder (alleen de server schrijft het), het nieuwste tijdstip wint
function gzMerge(a, b, k) {
  if (a === undefined || a === null) return b; if (b === undefined || b === null) return a;
  if (Array.isArray(a) && Array.isArray(b)) {
    const ab = a.concat(b);
    if (ab.length && ab.every(x => x && typeof x === 'object' && (x.id || x.eid))) {
      // per id één versie: de nieuwste (b) wint, behalve als de andere een latere wijzigtijd u heeft (overhoringen uit het ouderportaal)
      const s = new Map(), u = []; ab.reverse().forEach(x => { const key = x.id || x.eid; if (!s.has(key)) { s.set(key, u.length); u.push(x); } else if ((x.u || 0) > (u[s.get(key)].u || 0)) u[s.get(key)] = x; }); return u.reverse();
    }
    return b;
  }
  if (typeof a === 'object' && typeof b === 'object') { const o = {}; for (const x of Object.keys(a).concat(Object.keys(b))) if (!(x in o)) o[x] = gzMerge(a[x], b[x], x); return o; }
  if (typeof a === 'number' && typeof b === 'number' && GZ_MAX.has(k)) return Math.max(a, b);
  return b;
}
function gezinNeemOver(staat) {
  if (!staat || typeof staat !== 'object') return;
  const eigen = { pin: S.pin, stem: S.stem, voorlees: S.voorlees, gezin: S.gezin, toegang: S.toegang };
  const [oud, nieuw] = (S.upd || 0) <= (staat.upd || 0) ? [S, staat] : [staat, S];
  const m = gzMerge(oud, nieuw); m.upd = Math.max(S.upd || 0, staat.upd || 0);
  for (const k of ['id', 'klas']) delete m[k];
  S = Object.assign(nieuweToestand(), m, eigen, { naam: staat.naam || S.naam });
  try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) { }
}
function teVersturen() { const o = Object.assign({}, S); for (const k of ['pin', 'gezin', 'toegang', 'stem']) delete o[k]; return o; }

async function gezinPost(d) {
  const r = await fetch(gezinUrl(), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
  let j = {}; try { j = await r.json(); } catch (e) { }
  if (!r.ok || j.fout) { const f = new Error(j.fout || j.error || ('Fout ' + r.status)); f.status = r.status; throw f; }
  return j;
}
// de server kent dit apparaat niet meer: de ouder ontkoppelde het of verwijderde het account
const gezinOntkoppeld = () => !!(S.gezin && S.toegang && S.toegang.status === 'ontkoppeld');
function gezinStand(t) { if (!t) return; const was = gezinToegang(); S.toegang = { ok: !!t.ok, tot: t.tot ? +new Date(t.tot) || t.tot : 0, status: t.status || '' }; try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) { } return was; }

// ---------- koppelen ----------
// Koppelen in één keer: het startscherm op op-niveau.nl geeft de apparaatsleutel van dit vak mee in het #-deel (#opnk=id.sleutel).
// Is dit apparaat nog niet gekoppeld, dan haalt het vak daarmee naam, groep en voortgang op. De sleutel verloopt niet.
let GEZIN_SLEUTEL = (() => { try {
  const m = /[#&]opnk=([0-9a-fA-F-]{8,40})\.([A-Za-z0-9_-]{16,100})/.exec(decodeURIComponent(location.hash || ''));
  if (!m) return null;
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
  return { i: m[1], t: m[2] };
} catch (e) { return null; } })();
async function gezinKoppel(code) {
  const sl = !String(code || '').trim() && GEZIN_SLEUTEL;
  let j; try { j = await gezinPost(sl ? { actie: 'koppel', id: sl.i, token: sl.t } : { actie: 'koppel', code }); } catch (e) { GEZIN_SLEUTEL = null; throw e; }
  S.gezin = { id: j.id, code: j.code, naam: j.naam, klas: j.klas, demo: !!j.demo };
  S.naam = j.naam || S.naam;
  if (j.staat) gezinNeemOver(j.staat);
  if (j.steun) steunVanServer(j.steun);
  // demo voor scholen: de proefleerling zit in de groep die op het startscherm is gekozen (?groep=3..8), anders groep 6
  if (j.demo) { const gr = globalThis.OPN_GROEP >= 3 && globalThis.OPN_GROEP <= 8 ? globalThis.OPN_GROEP : 6; S.gezin.klas = 'groep ' + gr; S.groep = gr; if (gr <= 4) S.voorlees = true; }
  gezinStand(j.toegang); S.upd = Date.now(); bewaar(); _vuil = true;
  gezinKoekjeWeg(); try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { }
  return j;
}
// iPad/iPhone in de browser: de app op het beginscherm heeft een eigen geheugen, los van Safari.
// Daarom eerst op het beginscherm zetten en dan in die app koppelen, anders moet het twee keer.
function gezinEerstBeginscherm() { return GEZIN_IOS_SAFARI && !(typeof OPN_TERUG !== 'undefined' && OPN_TERUG) && !(typeof OPN_SCHIL !== 'undefined' && OPN_SCHIL); }
function gezinBeginschermUitleg() {
  const deel = '<svg viewBox="0 0 24 24" width="22" height="22" aria-label="deel-icoon" style="vertical-align:-5px"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 11H6v9h12v-9h-2" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linejoin="round"/></svg>';
  return '<div class="kaart" id="gzIos" style="border:2px solid var(--knop);text-align:left;margin:12px 0"><h3 style="margin-top:0">📲 Zet Topo op Niveau op je beginscherm</h3><ol>' +
    '<li>Tik op het deel-icoon ' + deel + ' en kies <b>Zet op beginscherm</b>, daarna <b>Voeg toe</b>.</li>' +
    '<li>Open Topo op Niveau vanaf het beginscherm. De app koppelt dan vanzelf. Je hoeft niets te typen.</li></ol>' +
    (GEZIN_KOPPEL ? '<p class="klein zacht">Vraagt de app toch om een code? Typ dan <b style="letter-spacing:1px">' + esc(GEZIN_KOPPEL) + '</b>. De code werkt 7 dagen, één keer.</p>' : '') + '</div>';
}
function schGezinKoppel() {
  const ios = gezinEerstBeginscherm();
  band('Ouderaccount', 'Koppel dit apparaat', 'Met de koppelcode van je ouder bewaar je je voortgang veilig, ook op andere apparaten.');
  app().innerHTML = '<div class="wrap"><div class="welkom kaart"><span class="eyebrow">Koppelen</span><h2>Typ de koppelcode</h2><p class="klein zacht" style="margin:0 0 8px">Heb je een klascode van school? Die heeft 6 tekens. Typ hem ook hier.</p>' + (ios ? gezinBeginschermUitleg() + '<p class="zacht">Liever gewoon hier in de browser oefenen? Dat kan ook: koppel dan hieronder.</p>' : ((GEZIN_KOPPEL || GEZIN_SLEUTEL) ? '<p class="zacht">Even geduld, we koppelen dit apparaat…</p>' : '<p class="zacht">Je ouder maakt de code op op-niveau.nl.</p>')) +
    '<input class="invoer" id="gzCode" data-code="2" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH" maxlength="30" style="font-family:ui-monospace,Menlo,Consolas,monospace;letter-spacing:.1em;text-transform:uppercase" value="' + esc(GEZIN_KOPPEL) + '">' +
    '<div class="rij" style="margin-top:12px"><button class="knop' + (ios ? ' zacht' : '') + '" id="gzStart">' + (ios ? 'Toch hier in de browser koppelen' : 'Koppelen') + '</button><button class="terug" id="gzTerug">← Terug</button></div><div id="gzMelding"></div>' +
    (OPN_APP ? '<p class="klein zacht" style="margin-top:8px">Bent u de ouder? Een koppelcode maakt u in uw account op op-niveau.nl.</p></div></div>'
      : '<p class="klein zacht" style="margin-top:8px">Bent u de ouder? <a href="' + GEZIN.portaal + '">Log in op op-niveau.nl</a> om een koppelcode te maken. Nog geen account? <a href="' + GEZIN.portaal + '?aanmelden=1">Aanmelden</a>.</p></div></div>');
  const doe = async () => {
    const b = $('#gzStart'); b.disabled = true; $('#gzMelding').innerHTML = '';
    const code = $('#gzCode').value;
    if (code.replace(/[^A-Za-z0-9]/g, '').length === 6 && typeof klasToegangHalen === 'function') {   // klascode van school (klastoegang)
      try { await klasToegangHalen(code); toast('De overhoring staat klaar'); go(S.naam ? 'home' : 'welkom'); }
      catch (e) { $('#gzMelding').innerHTML = '<div class="melding fout">' + esc(foutTekst(e)) + '</div>'; b.disabled = false; }
      return;
    }
    if (code.replace(/[^A-Za-z0-9]/g, '').length !== 8 && typeof gsMasterIn === 'function' && await gsMasterIn(code)) { toast('Ontwikkelaarsmodus aan op dit apparaat.'); go(S.naam ? 'home' : 'welkom'); return; }
    try { await gezinKoppel(code); if (opnNaKoppelen()) return; toast('Gekoppeld! Welkom, ' + S.naam + '.'); go('home'); }
    catch (e) { if (navigator.onLine !== false) gezinKoekjeWeg(); $('#gzMelding').innerHTML = '<div class="melding fout">' + esc(e.status === 429 ? 'Te vaak geprobeerd. Wacht een kwartiertje.' : e.message || 'Deze koppelcode klopt niet.') + '</div>'; b.disabled = false; }
  };
  $('#gzStart').onclick = doe; $('#gzCode').addEventListener('keydown', e => { if (e.key === 'Enter') doe(); });
  const t = $('#gzTerug'); if (t) t.onclick = () => go(S.naam ? 'home' : 'voorpagina');
  const kl = new URLSearchParams(location.search).get('klas');   // link met klascode (?klas=CODE) op een apparaat zonder account
  if (kl && !$('#gzCode').value) { $('#gzCode').value = klCode(kl); history.replaceState(null, '', location.pathname); setTimeout(doe, 60); return; }
  // koppellink op een laptop, Android of in de app op het beginscherm: meteen koppelen, niets typen
  if (((GEZIN_KOPPEL && $('#gzCode').value) || GEZIN_SLEUTEL) && !ios && (!S.gezin || gezinOntkoppeld())) setTimeout(doe, 60);
}

// ---------- abonnement gestopt ----------
function schGezinGesloten() {
  if (gezinOntkoppeld()) {
    band('Niet meer gekoppeld', 'Dit apparaat is niet meer gekoppeld', '');
    app().innerHTML = '<div class="wrap"><div class="welkom kaart"><span class="eyebrow">Niet meer gekoppeld</span><h2>Dit apparaat is niet meer gekoppeld</h2><p>Je ouder of verzorger heeft dit apparaat losgekoppeld of het account gestopt. Wil je weer oefenen? Vraag je ouder om een nieuwe koppellink van op-niveau.nl en open die op dit apparaat.</p>' +
      '<div class="rij" style="margin-top:12px"><button class="knop" id="gzNieuw">Ik heb een nieuwe code</button></div></div></div>';
    $('#gzNieuw').onclick = () => go('gezinKoppel'); return;
  }
  band('Even pauze', 'Het abonnement loopt niet meer', '');
  app().innerHTML = '<div class="wrap"><div class="welkom kaart"><span class="eyebrow">Even pauze</span><h2>Oefenen kan nu niet</h2><p>Het abonnement van Topo op Niveau loopt niet meer. Vraag je ouder om in te loggen op op-niveau.nl. Alles wat je geleerd hebt, blijft bewaard.</p>' +
    '<div class="rij" style="margin-top:12px"><button class="knop" id="gzOpnieuw">Opnieuw proberen</button><a class="knop zacht" href="' + GEZIN.portaal + '" target="_blank" rel="noopener">Inloggen op op-niveau.nl</a></div></div></div>';
  $('#gzOpnieuw').onclick = async () => { await sync(); if (gezinToegang()) go('home'); else toast('Het abonnement loopt nog niet.'); };
}

// ---------- opslaan bij de ouderomgeving ----------
function sync() {
  if (!gezinAan() || !S.gezin) return Promise.resolve();
  if (_syncBezig) return _syncBezig;
  _syncBezig = (async () => {
    const ev = outbox().slice(0, 300);
    try {
      const j = await gezinPost(Object.assign({ actie: 'sync2', id: S.gezin.id, code: S.gezin.code, staat: teVersturen(), events: ev }, typeof opnDossierVak === 'function' && opnDossierVak() ? { vak: opnDossierVak() } : {}));
      const was = gezinStand(j.toegang);
      if (j.steun) steunVanServer(j.steun);
      if (j.toegang && j.toegang.ok) {
        const klaar = new Set(j.verwerkt || []); zetOutbox(outbox().filter(e => !klaar.has(e.eid)));
        if (j.staat) { gezinNeemOver(j.staat); if (SCHERM === 'home') go('home'); }   // bijv. een overhoring die de ouder in het portaal klaarzette
        _vuil = false;
      }
      syncStatus = 'ok'; syncFout = '';
      if (was && !gezinToegang() && SCHERM !== 'gezinGesloten') go('gezinGesloten');
    } catch (e) {
      if (e.status === 401) {   // niet (meer) gekoppeld: hier stopt het oefenen
        S.toegang = { ok: false, tot: 0, status: 'ontkoppeld' }; zetOutbox([]); try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (_) { }
        syncStatus = 'ok'; syncFout = ''; if (SCHERM !== 'gezinGesloten') go('gezinGesloten');
      } else { syncStatus = 'fout'; syncFout = e.message || ''; }
    }
    finally { _syncBezig = null; }
  })();
  return _syncBezig;
}

// ---------- ouderhoek: stand van de koppeling ----------
function gezinOuderKaart() {
  if (!gezinAan()) return '';
  if (!S.gezin) return '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Ouderaccount</span><p class="klein">Met een ouderaccount bewaart u de voortgang veilig en kunt u op meer apparaten oefenen. Log in op op-niveau.nl, maak een koppelcode en typ die hier.</p><div class="rij"><button class="knop klein" id="gzNaarKoppel">Koppelcode invoeren</button><a class="knop klein zacht" href="' + GEZIN.portaal + '" target="_blank" rel="noopener">Inloggen</a></div></div>';
  return '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Ouderaccount</span><p class="klein">Gekoppeld als <b>' + esc(S.gezin.naam || S.naam) + '</b>' + (S.gezin.klas ? ' (' + esc(S.gezin.klas) + ')' : '') + '. De voortgang wordt bewaard in de ouderomgeving' + (syncStatus === 'fout' ? '; nu even niet: ' + esc(syncFout) : '') + '.</p><a class="knop klein zacht" href="' + GEZIN.portaal + '" target="_blank" rel="noopener">Inloggen op op-niveau.nl</a></div>';
}
function gezinOuderKnoppen() { const b = $('#gzNaarKoppel'); if (b) b.onclick = () => go('gezinKoppel'); }

// ---------- opstarten ----------
function gezinStart() {
  if (!gezinAan()) return null;
  setInterval(() => { if (_vuil || outbox().length) sync(); }, 60000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sync(); });
  // Demo voor scholen: "Opnieuw beginnen" geeft ?opnieuw=1 mee. Alleen bij een proefleerling van een democode
  // (S.gezin.demo, of de bijnaam Demo die de server daar altijd geeft) begint Topo dan leeg en koppelt opnieuw. Echte leerlingen ongemoeid.
  if (GEZIN_KOPPEL && /[?&]opnieuw=1/.test(location.search) && S.gezin && (S.gezin.demo || S.gezin.naam === 'Demo' || S.naam === 'Demo')) {
    try { localStorage.removeItem(SLEUTEL); localStorage.removeItem(GEZIN_SLEUTEL_OUTBOX); } catch (e) { } S = nieuweToestand(); }
  // al gekoppeld (de app op het beginscherm opent altijd met hetzelfde adres): de code negeren
  if (GEZIN_KOPPEL && S.gezin && !gezinOntkoppeld()) { gezinKoekjeWeg(); if (opnNaKoppelen()) return null; try { if (location.search) history.replaceState(null, '', location.pathname + location.hash); } catch (e) { } }
  else if (GEZIN_KOPPEL) return 'gezinKoppel';
  else if (GEZIN_SLEUTEL && (!S.gezin || gezinOntkoppeld())) return 'gezinKoppel';
  if (S.gezin) sync().then(() => { if (!gezinToegang() && SCHERM !== 'gezinGesloten') go('gezinGesloten'); });
  return null;
}
