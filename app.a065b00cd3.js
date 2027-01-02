const BOUW = 'a065b00cd3';
// ===== Op Niveau-app (App Store en Google Play) · © 2026 Op Niveau =====
// De winkel-app zet "OpNiveauApp" in de user-agent. Dan: geen uitleg over het beginscherm, geen betaalknoppen (inStoreApp),
// een knop terug naar alle vakken, en na het koppelen terug naar op-niveau.nl (zo koppelt één link alle vakken achter elkaar).
// Ook vanaf het startscherm op op-niveau.nl/app in de browser (?schil=1): knop terug, voortgang mee terug, Slimme Start.
// Zelfde bestand in Rekenen, Taal, Topo en Typen. Wat per vak anders is, staat in OPN_VAK (src/opnvak.js).
const OPN_APP = /OpNiveauApp/.test((typeof navigator !== 'undefined' && navigator.userAgent) || '');
const OPN_START = 'https://op-niveau.nl/app/?winkel=1';
const OPN_SCHIL = OPN_APP || (() => { try {
  if (/[?&]schil=0/.test(location.search)) { ['opn-schil', 'opn-test', 'opn-terug', 'opn-slim-tot', 'opn-slim-start', 'opn-slim-deel', 'opn-slim-volgend', 'opn-slim-dag'].forEach(k => sessionStorage.removeItem(k)); return false; }   // ?schil=0: gewone site (bv. 'Meer over' na de instaptoets)
  if (/[?&](schil|test)=1/.test(location.search)) sessionStorage.setItem('opn-schil', '1');   // ?test=1 (instaptoets) werkt ook zonder ?schil=1
  return sessionStorage.getItem('opn-schil') === '1';
} catch (e) { return false; } })();
const OPN_TERUG = (() => { try {
  const t = new URLSearchParams(location.search).get('terug') || '';
  if (/^https:\/\/op-niveau\.nl\/[^\s<>"']*$/.test(t)) sessionStorage.setItem('opn-terug', t);
  return sessionStorage.getItem('opn-terug') || '';
} catch (e) { return ''; } })();
// ?koppelen=1: de app opent dit vak om een koppelcode in te typen (knop op het startscherm van de app)
let OPN_KOPPELEN = OPN_APP && (() => { try { return /[?&]koppelen=1/.test(location.search); } catch (e) { return false; } })();
// Slimme Start (?slim=15): meteen oefenen, een kwartier lang. Daarna terug naar alle vakken.
// Slimme Start voor alle vakken bestaat uit twee delen van 10 minuten: ?slim=10&deel=herhaal&volgend=Taal (eerst herhalen in dit vak),
// daarna via het startscherm ?slim=10&deel=nieuw in een ander vak (nieuwe stof).
(() => { try {
  const q = new URLSearchParams(location.search), m = /^\d+$/.exec(q.get('slim') || ''), s = (x => x && +x[0] >= 15 ? x : null)(/^[1-9]\d{1,4}$/.exec(q.get('slims') || ''));   /* slims onder 15 is ongeldig, niet ophogen (keuring 16 V2) */
  if (m || s) {   // slims: de resterende seconden van een blok dat eerder vandaag gestopt is (Sander 25-12)
    sessionStorage.setItem('opn-slim-tot', String(Date.now() + (s ? Math.min(q.get('deel') ? 600 : 900, +s[0]) * 1000 : Math.min(30, Math.max(5, +m[0])) * 60000))); sessionStorage.setItem('opn-slim-start', '1');
    const deel = q.get('deel'), volgend = q.get('volgend') || '';
    if (deel === 'herhaal' || deel === 'nieuw') sessionStorage.setItem('opn-slim-deel', deel); else sessionStorage.removeItem('opn-slim-deel');
    // werd dit blok vandaag al eens afgebroken (app helemaal afgesloten)? Dan verder met de bewaarde rest (Sander 25-12)
    // alleen via "Ga verder waar je was" (?slimverder=1); een nieuwe Slimme Start begint met de volle tijd (keuring 16 SR1)
    if (!s && (deel === 'herhaal' || deel === 'nieuw')) { const d = new Date(), vandaag = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
      const o = JSON.parse(localStorage.getItem('opn-slimrest-vak') || 'null');
      if (q.get('slimverder') === '1' && o && o.d === vandaag && o.deel === deel) { sessionStorage.setItem('opn-slim-tot', String(Date.now() + (o.rest >= 15 ? Math.min(600, o.rest) * 1000 : 0)));
        if (o.rest < 15) sessionStorage.removeItem('opn-slim-start'); }   /* niets meer over: meteen de klaar-knop, geen nieuwe ronde (SR2b) */   /* minder dan 15 s over telt als klaar (SR2) */
      else localStorage.removeItem('opn-slimrest-vak'); }
    /* Slimme Start van één vak (15 min): app dicht of tabblad weg? Dan verder met de rest, op weg naar de ster (Sander 27-12).
       Gestopt via Stoppen of het menu: dan geeft het startscherm de rest mee als ?slims=. */
    if (!s && !deel) { const d = new Date(), vandaag = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
      const o = JSON.parse(localStorage.getItem('opn-slimrest-vak') || 'null');
      if (o && o.d === vandaag && o.deel === 'vak' && o.rest >= 15) sessionStorage.setItem('opn-slim-tot', String(Date.now() + Math.min(900, o.rest) * 1000));
      else localStorage.removeItem('opn-slimrest-vak'); }
    if (deel === 'herhaal' && /^[A-Za-z &]{2,30}$/.test(volgend)) sessionStorage.setItem('opn-slim-volgend', volgend); else sessionStorage.removeItem('opn-slim-volgend');
    /* gelezen: weg uit het adres. De terugknop (Android, iOS vegen) in deel 2 start zo geen nieuw deel 1 (keuring 16 SR18) */
    ['slim', 'slims', 'slimverder', 'deel', 'volgend'].forEach(k => q.delete(k)); const z = q.toString();
    history.replaceState(history.state, '', location.pathname + (z ? '?' + z : '') + location.hash);
  }
} catch (e) { } })();
const opnSlimDeel = () => { try { return sessionStorage.getItem('opn-slim-deel') || ''; } catch (e) { return ''; } };
const opnSlimVolgend = () => { try { return sessionStorage.getItem('opn-slim-volgend') || ''; } catch (e) { return ''; } };
// Een oude Slimme Start (tabblad bleef bv. 's nachts open, tijd al meer dan een uur om) telt niet meer: dan verdwijnt
// het klokje en begint de Slimme Start vanaf het startscherm weer met de volle tijd. Zo kan een oud tabblad ook niet
// meteen "deel 1 klaar" zeggen. Een Slimme Start die over middernacht loopt, loopt gewoon door.
const OPN_SLIM_OUD = 3600000;
const opnSlimTot = () => { try {
  const tot = +sessionStorage.getItem('opn-slim-tot') || 0;
  if (tot && Date.now() - tot > OPN_SLIM_OUD) { ['opn-slim-tot', 'opn-slim-start', 'opn-slim-deel', 'opn-slim-volgend', 'opn-slim-dag'].forEach(k => sessionStorage.removeItem(k)); return 0; }
  return +sessionStorage.getItem('opn-slim-tot') || 0; } catch (e) { return 0; } };
// De resterende tijd van een blok ook op dit apparaat bewaren (Sander 25-12): wordt de app midden in een blok helemaal
// afgesloten, dan gaat dit vak bij de volgende Slimme Start van vandaag verder met die rest ('opn-slimrest-vak', alleen hier).
// 'nog 5 minuten', 'nog 1 minuut', onder een minuut 'nog even' (keuring 16 T1: 'min' kent groep 3 niet, en in Rekenen is het het minteken)
const opnMinuten = tot => { const ms = tot - Date.now(), r = Math.ceil(ms / 60000); return ms < 60000 ? 'even' : r === 1 ? '1 minuut' : r + ' minuten'; };
function opnSlimBewaar() { try {
  const tot = +sessionStorage.getItem('opn-slim-tot') || 0, deel = opnSlimDeel() || (tot ? 'vak' : ''); if (!deel) return;   /* 'vak' = Slimme Start van één vak (Sander 27-12) */
  const d = new Date(), rest = Math.round((tot - Date.now()) / 1000);
  if (tot) localStorage.setItem('opn-slimrest-vak', JSON.stringify({ d: d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(), deel, rest: rest >= 15 ? rest : 0 }));   /* 0 = klaar (SR2) */
  else localStorage.removeItem('opn-slimrest-vak'); } catch (e) { } }
if (typeof document !== 'undefined') { const opnWeerInBeeld = () => { if (document.hidden) { opnSlimBewaar(); return; } if (typeof opnSlimBalk === 'function' && document.body) opnSlimBalk(); };
  document.addEventListener('visibilitychange', opnWeerInBeeld); window.addEventListener('pageshow', opnWeerInBeeld); window.addEventListener('pagehide', opnSlimBewaar); }
// Gratis instaptoets (?test=1, vanaf het startscherm bij een vak dat nog niet open is): zonder account één keer per vak
// per apparaat de instaptoets (Typen: de proefles). Daarna gaat het vak dicht: uitslag en "vraag je ouder om te koppelen".
// Er gaat niets naar de server; de uitslag (alleen getallen) staat in localStorage 'opn-test-<vak>'. Zie OPN_VAK.test.
let OPN_TEST = OPN_SCHIL && (() => { try {
  if (/[?&]test=1/.test(location.search)) sessionStorage.setItem('opn-test', '1');
  return sessionStorage.getItem('opn-test') === '1';
} catch (e) { return false; } })();
const opnTestSleutel = () => 'opn-test-' + (typeof OPN_VAK !== 'undefined' ? OPN_VAK.id : '');
function opnTestUitslag() { try { return JSON.parse(localStorage.getItem(opnTestSleutel()) || 'null'); } catch (e) { return null; } }
// true: dit scherm is overgenomen door de instaptoets (beginnen of het dichte vak)
function opnTestStap(scherm) {
  const T = typeof OPN_VAK !== 'undefined' && OPN_VAK.test;
  if (!T || typeof document === 'undefined' || !document.body) return false;
  if (T.heeftAccount()) { if (OPN_TEST) { OPN_TEST = false; try { sessionStorage.removeItem('opn-test'); } catch (e) { } } return false; }
  if (scherm === 'gezinKoppel' || OPN_KOPPELEN) return false;   // koppelen mag altijd, ook via ?koppelen=1 uit de app: dan vervangt het account de test (controle 1-1-2027b)
  // gewone browser zonder startscherm: de voorpagina en inloggen blijven gewoon bereikbaar (bijvoorbeeld voor de ouder)
  if (!OPN_SCHIL && ['voorpagina', 'welkom', 'inloggen', 'installeren', 'kopen'].includes(scherm)) return false;
  if (!T.isTest()) {
    if (!OPN_TEST) return false;
    if (!opnTestUitslag()) { opnTestBegin(T); return true; }
    opnTestDicht(); return true;                  // de test is op dit apparaat al gedaan
  }
  if (T.klaar() && !opnTestUitslag()) {
    const u = T.uitslag(); u.t = Date.now();
    try { localStorage.setItem(opnTestSleutel(), JSON.stringify(u)); } catch (e) { }
    if (scherm === T.uitslagScherm) return false;   // eerst de gewone uitslag van de toets laten zien
  }
  if (opnTestUitslag()) { opnTestDicht(); return true; }
  if (!T.mag(scherm)) {
    // alleen wie in DIT bezoek al in de toets zat, krijgt een uitweg naar Alle vakken (zoals Typen). Na herladen of
    // terugkomen start de toets gewoon weer; anders kwam je er op dit apparaat nooit meer in (controle 1-1-2027b)
    if (OPN_TEST_BEZIG && OPN_SCHIL) { opnTestStoppen(T); return true; }
    opnTestBegin(T); return true;
  }
  OPN_TEST_BEZIG = true;   // de toets staat in beeld
  return false;
}
let OPN_TEST_BEZIG = false;
function opnTestBegin(T) { OPN_TEST_BEZIG = true; setTimeout(() => T.start(), 0); }   // vanaf nu staat de toets in beeld: een menuknop geeft de stopvraag
function opnTestStoppen(T) {
  const el = document.getElementById('app') || document.body, wat = T.wat || 'instaptoets';
  el.innerHTML = '<div class="wrap smal"><div class="kaart" style="text-align:center"><h2>Wil je stoppen met de ' + wat + '?</h2>' +
    '<p>Je kunt hem later opnieuw beginnen.</p><div class="rij" style="justify-content:center;flex-wrap:wrap;gap:10px;margin-top:14px">' +
    '<button class="knop oranje" id="opnStopNee">Nee, ga verder</button><a class="knop zacht" id="opnStopJa" href="#">← Alle vakken</a></div></div></div>';
  document.getElementById('opnStopNee').onclick = () => T.start();
  const ja = document.getElementById('opnStopJa'); ja.href = opnStartUrl(); ja.onclick = () => { ja.href = opnStartUrl(); };
}
function opnOuderRegel() {
  if (OPN_APP) return '<p style="margin:0 0 6px;font-size:15px;color:#4A5578">Voor ouders: heeft u al een account? Maak dan in het ouderportaal een QR-code en scan die hier met <b>Ik heb een koppelcode</b>.</p>';
  const d = new Date(), actie = d >= new Date(2026, 11, 31) && d < new Date(2027, 1, 1);
  if (!actie) return '<p style="margin:0 0 6px;font-size:15px;color:#4A5578">Voor ouders: op <a href="https://op-niveau.nl/" style="color:#0C1D48;font-weight:700">op-niveau.nl</a> kunt u alle vakken 7 dagen gratis proberen.</p>';
  return '<div style="margin:14px 0 6px;padding:12px 14px;border-radius:12px;background:#FFF3E6;border:2px solid #F28C28;font-size:15px;text-align:left">' +
    '<b>Voor ouders: nu 30 dagen gratis</b><br>Maak vóór 1 februari een account en probeer alle vakken 30 dagen gratis, zonder betaalgegevens. Daarna stopt het vanzelf. Na het aanmelden koppelt u dit apparaat met een QR-code.' +
    '<br><a href="https://op-niveau.nl/account.html?aanmelden=1&van=instaptoets" style="display:inline-block;margin-top:8px;color:#0C1D48;font-weight:700">Account maken →</a></div>';
}
function opnTestDicht() {
  OPN_TEST_BEZIG = false;   // toets voorbij: geen stopvraag meer
  const u = opnTestUitslag() || {}, naam = OPN_VAK.naam || '', wat = OPN_VAK.test.wat || 'instaptoets', el = document.getElementById('app') || document.body;
  const esc2 = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const delen = (u.delen || []).map(([d, n]) => '<li style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:6px 0;border-bottom:1px solid rgba(12,29,72,.1)"><span>' + esc2(d) + '</span><b>' + (typeof n === 'number' ? 'niveau ' + n : esc2(n || '–')) + '</b></li>').join('');
  // groep 3-4: korte zinnen (hooguit 8 woorden), geen niveaugetal, en de stem leest het voor (keuring 16, 22-12)
  const gr = (() => { try { const g = Number(globalThis.OPN_GROEP || 0); if (g) return g; const k = typeof S !== 'undefined' && S ? String(S.groep || S.klas || '') : ''; return /^(groep )?[3-8]$/i.test(k.trim()) ? Number(k.replace(/\D/g, '')) : 0; } catch (e) { return 0; } })();
  if (gr >= 3 && gr <= 4) {
    // net klaar (minder dan 10 minuten geleden): "Goed gedaan" en vanzelf voorlezen; later terug: "al gedaan" en wachten op de knop
    const vers = !!(u.t && Date.now() - u.t < 10 * 60 * 1000);
    const kop = vers ? 'Goed gedaan, je bent klaar!' : 'Deze toets heb je al gedaan.', zin = 'Wil je verder oefenen? Vraag thuis of op school om hulp.', slot = 'Deze toets doe je één keer.';
    el.innerHTML = '<div style="max-width:560px;margin:28px auto 90px;padding:0 16px"><div style="background:#fff;border:1px solid rgba(12,29,72,.12);border-radius:18px;padding:24px 20px;text-align:center;box-shadow:0 6px 24px rgba(12,29,72,.08);color:#0C1D48;font-size:20px">' +
      '<h2 id="opnTestKop" tabindex="-1" style="margin:6px 0 14px">' + kop + '</h2><p style="margin:0 0 6px">' + zin + '</p>' +
      opnOuderRegel() +
      '<div style="display:flex;flex-direction:column;gap:10px;margin-top:16px"><button type="button" id="opnTestLees" style="font:700 16px system-ui,sans-serif;min-height:48px;border-radius:12px;border:' + (vers ? '2px solid #0C1D48;background:#fff' : '0;background:#F28C28') + ';color:#0C1D48;cursor:pointer"><span aria-hidden="true">🔊 </span>Lees voor</button>' +
      '<button type="button" id="opnTestKoppel" style="font:700 16px system-ui,sans-serif;min-height:48px;border-radius:12px;border:' + (vers ? '0;background:#F28C28' : '2px solid #0C1D48;background:#fff') + ';color:#0C1D48;cursor:pointer">Ik heb een koppelcode</button>' +
      '<a id="opnTestTerug" href="' + esc2(opnStartUrl()) + '" style="font:700 16px/48px system-ui,sans-serif;min-height:48px;border-radius:12px;border:2px solid #0C1D48;color:#0C1D48;text-decoration:none"><span aria-hidden="true">← </span>Alle vakken</a></div>' +
      '<p style="margin:14px 0 0;font-size:15px;color:#4A5578">' + slot + '</p></div></div>';
    // voorlezen met de eigen stem en het eigen tempo van het vak
    const lees = () => { const t = kop + ' ' + zin + ' ' + slot; try {
      if (typeof zegNu === 'function') zegNu(t);
      else if (typeof speelStukken === 'function') speelStukken([{ taal: 'nl', t }]);
      else if (typeof aoedeLees === 'function') aoedeLees([{ taal: 'nl', t }], typeof roosTempo === 'function' ? { aoedeTempo: roosTempo() } : {});
    } catch (e) { } };
    clearTimeout(globalThis.OPN_JONG_TIMER);
    const l = document.getElementById('opnTestLees'); if (l) l.onclick = () => { clearTimeout(globalThis.OPN_JONG_TIMER); lees(); };
    if (vers && !globalThis.OPN_JONG_GELEZEN) globalThis.OPN_JONG_TIMER = setTimeout(() => { globalThis.OPN_JONG_GELEZEN = true; lees(); }, 500);   // hooguit één keer per bezoek vanzelf
    const k = document.getElementById('opnTestKoppel'); if (k) k.onclick = () => { clearTimeout(globalThis.OPN_JONG_TIMER); if (typeof go === 'function') go('gezinKoppel'); };
    const a = document.getElementById('opnAlle'); if (a) a.hidden = true;
    window.scrollTo(0, 0); try { document.getElementById('opnTestKop').focus({ preventScroll: true }); } catch (e) { }
    return;
  }
  el.innerHTML = '<div style="max-width:560px;margin:28px auto 90px;padding:0 16px"><div style="background:#fff;border:1px solid rgba(12,29,72,.12);border-radius:18px;padding:24px 20px;text-align:center;box-shadow:0 6px 24px rgba(12,29,72,.08);color:#0C1D48">' +
    '<div style="font:700 12px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#C8651A">Gratis ' + wat + '</div>' +
    '<h2 style="margin:10px 0 14px">' + (u.t ? 'Je ' + wat + ' voor ' + esc2(naam) + ' is klaar!' : 'Je hebt de ' + wat + ' voor ' + esc2(naam) + ' al gedaan') + '</h2>' +
    (u.n ? '<div style="display:inline-grid;place-items:center;width:110px;height:110px;border-radius:50%;border:10px solid #F28C28;font:800 40px/1 system-ui,sans-serif">' + u.n + '</div><p style="margin:8px 0 0"><b>Jij zit op niveau ' + u.n + '</b> van de 12 niveaus.</p>' : '') +
    (delen ? '<ul style="list-style:none;padding:0;margin:16px auto;max-width:340px;text-align:left">' + delen + '</ul>' : '') +
    '<p style="margin:16px 0 6px">Wil je verder oefenen op jouw niveau? Vraag je ouder of verzorger om ' + esc2(naam) + ' te koppelen.</p>' +
    opnOuderRegel() +
    '<div style="display:flex;flex-direction:column;gap:10px;margin-top:16px"><button type="button" id="opnTestKoppel" style="font:700 16px system-ui,sans-serif;min-height:48px;border-radius:12px;border:0;background:#F28C28;color:#0C1D48;cursor:pointer">Ik heb een koppelcode</button>' +
    '<a id="opnTestTerug" href="' + esc2(opnStartUrl()) + '" style="font:700 16px/48px system-ui,sans-serif;min-height:48px;border-radius:12px;border:2px solid #0C1D48;color:#0C1D48;text-decoration:none">← Alle vakken</a></div>' +
    '<p style="margin:14px 0 0;font-size:14px;color:#4A5578">De gratis ' + wat + ' kun je één keer per vak doen.</p></div></div>';
  const k = document.getElementById('opnTestKoppel'); if (k) k.onclick = () => { if (typeof go === 'function') go('gezinKoppel'); };
  const a = document.getElementById('opnAlle'); if (a) a.hidden = true;
  window.scrollTo(0, 0);
}
// Het adres van het startscherm, met de voortgang van dit vak erbij (alleen getallen: niveau, procent, per onderdeel).
function opnStartUrl() {
  let u = OPN_APP ? OPN_START : 'https://op-niveau.nl/app/';
  if (location.hostname === 'raw.githack.com') u = 'https://raw.githack.com/Groefsema1984/doorsturen-op-niveau/claude/project-thread-jfgxyj/app/index.html';   // alleen de testlink
  try {
    const T = typeof OPN_VAK !== 'undefined' && OPN_VAK.test, halfTest = T && T.isTest() && !opnTestUitslag();   // gestopte instaptoets: geen voortgang meesturen (zoals Verkeer, controle 1-1-2027b)
    const v = !halfTest && typeof OPN_VAK !== 'undefined' && OPN_VAK.voortgang && OPN_VAK.voortgang();
    if (v && v.d) u += (u.indexOf('?') > -1 ? '&' : '?') + 'vg=' + [OPN_VAK.id, v.n || 0, Math.round(v.p || 0), v.d.map(x => Math.max(0, Math.min(100, Math.round(x || 0)))).join('.'), Math.max(0, Math.min(999, Math.round(v.h || 0)))].join('~');
  } catch (e) { }
  try {   // nog tijd over in een blok van de Slimme Start? Dan onthoudt het startscherm die rest voor vandaag (Sander 25-12)
    const tot = opnSlimTot(), deel = opnSlimDeel() || (tot ? 'vak' : '');
    /* slimvak: het startscherm geeft rest en ster alleen aan het vak dat ze stuurt (keuring 16 V1) */
    const sv = deel === 'vak' && typeof OPN_VAK !== 'undefined' && /^[a-z]{2,20}$/.test(OPN_VAK.id || '') ? 'slimvak=' + OPN_VAK.id : '';
    if (deel && tot - Date.now() >= 15000) u += (u.indexOf('?') > -1 ? '&' : '?') + 'slimrest=' + Math.round((tot - Date.now()) / 1000) + '&slimdeel=' + deel + (sv ? '&' + sv : '');
    else if (sv) u += (u.indexOf('?') > -1 ? '&' : '?') + sv;
  } catch (e) { }
  return u;
}
// na het koppelen (of als dit apparaat al gekoppeld was): terug naar de koppelpagina op op-niveau.nl voor het volgende vak
function opnNaKoppelen() { if (!OPN_TERUG) return false; try { sessionStorage.removeItem('opn-terug'); } catch (e) { } location.href = OPN_TERUG; return true; }
// knop "Alle vakken" (in de winkel-app en vanaf het startscherm, alleen op het beginscherm van het vak).
// reclame: dit scherm is de voorpagina of het koopscherm van het vak (standaard: schermnaam 'voorpagina' of 'kopen').
function opnKnop(scherm, reclame) {
  if (opnTestStap(scherm)) return;
  if (!OPN_SCHIL || typeof document === 'undefined' || !document.body) return;
  if (OPN_KOPPELEN && scherm !== 'gezinKoppel') {
    OPN_KOPPELEN = false;
    const al = typeof S !== 'undefined' && S && S.gezin;
    if (al && opnNaKoppelen()) return;   // al gekoppeld: meteen terug
    if (!al && typeof go === 'function') { setTimeout(() => go('gezinKoppel'), 0); return; }
  }
  if (OPN_SCHIL) {
    // de voorpagina en het koopscherm van een vak (met prijzen en aanmelden) horen niet in de winkel-app: terug naar alle vakken
    if (reclame === undefined ? (scherm === 'voorpagina' || scherm === 'kopen') : reclame) { location.replace(opnStartUrl()); return; }
    // winkelregels: geen links naar prijzen, het ouderportaal of aanmelden, ook niet in het menu of de voettekst
    document.querySelectorAll('a[href]').forEach(l => { if (/prijzen|account\.html|aanmelden|kopen/.test(l.getAttribute('href') || '')) l.style.display = 'none'; });
  }
  // Slimme Start: zodra het kind op het beginscherm van het vak is (ingelogd), meteen beginnen (herhalen of slim oefenen)
  try {
    if (scherm === 'home' && sessionStorage.getItem('opn-slim-start') && typeof OPN_VAK !== 'undefined' && OPN_VAK.slim) {
      sessionStorage.removeItem('opn-slim-start');
      const herhaal = opnSlimDeel() === 'herhaal' && OPN_VAK.herhaal;
      setTimeout(() => herhaal ? OPN_VAK.herhaal() : OPN_VAK.slim(), 0);
    }
  } catch (e) { }
  let a = document.getElementById('opnAlle');
  if (!a) {
    a = document.createElement('a'); a.id = 'opnAlle'; a.textContent = '← Alle vakken';
    a.style.cssText = 'position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:60;background:#0C1D48;color:#fff;font:700 15px/1 system-ui,sans-serif;padding:12px 16px;border-radius:999px;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.25)';
    a.onclick = () => { a.href = opnStartUrl(); };
    document.body.appendChild(a);
  }
  a.href = opnStartUrl();
  a.hidden = !['home', 'welkom', 'voorpagina', 'instapIntro'].includes(scherm);
  opnSchermNu = scherm;
  opnSlimBalk();
  // Slimme Start: ronde klaar, maar het blok van 10 minuten loopt nog: verder in dit vak (zie opnSlimNaRonde)
  if (scherm === 'uitslag' && typeof SES !== 'undefined' && SES && SES.soort === 'oefen') opnSlimNaRonde(document.querySelector('#app .kaart'), SES);
}
// Klokje bovenaan (strook onder de kop) tijdens Slimme Start: hoeveel minuten nog, daarna terug naar alle vakken (of door naar deel 2).
// Na de tijd is het klokje alleen klikbaar buiten een vraag (keuring 16 SR20); in een vraag maakt het kind die eerst af.
let opnSchermNu = '';
const OPN_SLIM_BEZIG = ['quiz', 'oefentoets', 'examen', 'exTaalQ', 'lokaalQuiz', 'begrippenspel', 'spel', 'les', 'instap', 'typen', 'oefen',
  'herhaal', 'foutloos', 'haas', 'luister', 'paren', 'regen', 'schrijf', 'snel', 'niveautoets', 'opfris', 'echt', 'eigen', 'accent'];   /* alleen op een scherm met een vraag of een opdracht moet het kind eerst afmaken (keuring 16 SR28) */
// Komt de volgende vraag in beeld terwijl het klokje boven uit beeld is gescrold, dan terug naar boven (Topo, keuring 25-12).
function opnSlimInBeeld() {
  const b = document.getElementById('opnSlim');
  if (b && !b.hidden && b.getBoundingClientRect().top < 0) window.scrollTo(0, 0);   /* ook half uit beeld telt (keuring 16) */
}
function opnSlimBalk() {
  opnSlimBewaar();   /* elke 20 seconden (en bij terugkomen) de rest bewaren */
  const tot = opnSlimTot(); let b = document.getElementById('opnSlim');
  if (!tot) { if (b) b.hidden = true; const a = document.getElementById('opnAlle'); if (a) a.style.bottom = 'calc(12px + env(safe-area-inset-bottom))'; return; }
  const deel = opnSlimDeel(), volgend = opnSlimVolgend();
  const klaarUrl = () => { const u = opnStartUrl(); return u + (u.indexOf('?') > -1 ? '&' : '?') + (volgend ? 'verder=1' : 'slimklaar=1'); /* slimklaar: vinkje van vandaag op het startscherm */ };
  if (!b) {
    b = document.createElement('a'); b.id = 'opnSlim'; b.setAttribute('role', 'status');   /* -webkit-touch-callout:none in de stijl hieronder: iPad opent dan geen voorvertoning bij lang indrukken (melding Sander 25-12) */
    b.style.cssText = 'display:block;position:relative;z-index:9;box-sizing:border-box;width:100%;background:#F28C28;color:#0C1D48;font:700 15px/1.25 system-ui,sans-serif;padding:9px 16px;text-align:center;text-decoration:none;-webkit-touch-callout:none';
    /* niet meer zwevend: zwevend viel de klok over de naamknop (iPad) en over antwoorden (iPhone, meldingen 25-12) */
    b.onclick = e => { if (Date.now() < opnSlimTot()) { e.preventDefault(); return; } b.href = klaarUrl(); try { ['opn-slim-tot', 'opn-slim-deel', 'opn-slim-volgend'].forEach(k => sessionStorage.removeItem(k)); localStorage.removeItem('opn-slimrest-vak'); } catch (x) { } };
    /* Een strook in de pagina, direct onder de kop: zo dekt het klokje nooit een antwoord af (melding 25-12, iPhone: knop lag over antwoord C) */
    const kop = document.querySelector('body>header,body>.topnav,body>.app-kop');
    if (kop && kop.parentNode === document.body) kop.after(b); else document.body.insertBefore(b, document.body.firstChild);
    setInterval(opnSlimBalk, 20000);
  }
  b.hidden = false;
  const rest = Math.ceil((tot - Date.now()) / 60000);
  const wat = deel === 'herhaal' ? 'Deel 1 · herhalen' : deel === 'nieuw' ? 'Deel 2 · nieuwe stof' : 'Slimme Start';
  if (rest > 0) { b.textContent = '⏱ ' + (deel ? wat + ' · nog ' + opnMinuten(tot) : 'Nog ' + opnMinuten(tot) + ' voor een ster'); b.removeAttribute('href'); b.style.pointerEvents = 'none'; b.style.opacity = '.92'; }
  else {
    const vrij = !OPN_SLIM_BEZIG.includes(opnSchermNu);
    b.textContent = !vrij ? '⏱ Tijd is om · maak dit af' : volgend ? '✓ Klaar! Naar deel 2 →' : '✓ Klaar! Terug naar alle vakken →';   /* kort: 1-2 regels (SR20) */
    if (vrij) { b.href = klaarUrl(); b.style.pointerEvents = 'auto'; b.style.opacity = '1'; } else { b.removeAttribute('href'); b.style.pointerEvents = 'none'; b.style.opacity = '.92'; }
    b.style.fontSize = '17px'; b.style.padding = '12px 16px';
  }
  /* 'Alle vakken' blijft linksonder; het klokje staat nu bovenaan in de pagina en dekt niets af */
  try { const a = document.getElementById('opnAlle'); if (a) a.style.bottom = 'calc(12px + env(safe-area-inset-bottom))'; } catch (e) { }
}

// Slimme Start-blok van 10 minuten (Sander 25-12): is een ronde klaar en loopt de tijd nog, dan gaat het kind in hetzelfde
// vak verder (OPN_VAK.verder: na het herhalen nieuwe stof, bij voorkeur in hetzelfde onderdeel). Er komt dus geen herhaling
// van steeds dezelfde twee of drie vragen. Is de tijd om, dan wijst één grote knop naar deel 2 of terug naar alle vakken.
// el: de kaart met de uitslag van de ronde; vorig: de ronde die net klaar is (alleen om het onderdeel te kiezen).
// Tijd om tijdens een ronde die binnen de Slimme Start begon: de ronde stopt na de vraag van nu (keuring 16 SB2).
// Een ronde die pas na de tijd begint (bijvoorbeeld Nog een ronde) loopt gewoon door.
function opnSlimVoorbij(ses) {
  const t = opnSlimTot(); if (!t || !ses) return false;
  if (ses.slimTot == null) ses.slimTot = Date.now() < t ? t : 0;
  return !!ses.slimTot && Date.now() >= ses.slimTot;
}
function opnSlimNaRonde(el, vorig) {
  try {
    const tot = opnSlimTot(); if (!tot || !el || typeof OPN_VAK === 'undefined' || typeof document === 'undefined') return false;
    const volgend = opnSlimVolgend(), deel = opnSlimDeel(), rest = Math.ceil((tot - Date.now()) / 60000);
    const knop = document.createElement('div'); knop.id = 'opnSlimVerder';
    knop.style.cssText = 'margin:0 0 16px;padding:14px 16px;border-radius:14px;background:#FFF3E6;border:2px solid #F28C28;color:#0C1D48;text-align:center';
    const b = document.createElement(rest > 0 ? 'button' : 'a'); b.type = 'button';
    b.style.cssText = 'display:block;width:100%;font:700 18px/1.2 system-ui,sans-serif;min-height:52px;border-radius:12px;border:0;background:#F28C28;color:#0C1D48;cursor:pointer;text-decoration:none;padding:14px 12px;margin-top:8px';
    b.style.webkitTouchCallout = 'none'; b.setAttribute('draggable', 'false');
    const p = document.createElement('p'); p.style.cssText = 'margin:0;font:600 16px/1.35 system-ui,sans-serif';
    if (rest > 0 && typeof OPN_VAK.verder === 'function') {
      const herh = vorig && vorig.ctx && (vorig.ctx.modus === 'herhaal' || vorig.ctx.modus === 'fouten');
      const nog = 'Nog ' + opnMinuten(tot);   /* minuten voluit, onder een minuut 'Nog even' (keuring 16 SB2b, T1, T3) */
      p.textContent = herh ? 'Goed herhaald! Nu krijg je nieuwe vragen. ' + nog + '.' : 'Goed bezig! ' + nog + ' oefenen.';
      /* Slimme Start van één vak: de knop noemt de minuten tot de ster (Sander 27-12) */
      if (!deel) { p.textContent = herh ? 'Goed herhaald! Nu krijg je nieuwe vragen.' : 'Goed bezig!'; b.textContent = 'Speel nog ' + opnMinuten(tot) + ' voor een ster →'; }
      else b.textContent = 'Verder oefenen →';
      b.onclick = () => { if (Date.now() >= opnSlimTot()) { knop.remove(); opnSlimNaRonde(el, vorig); return; }   /* tijd intussen om: geen nieuwe ronde meer */
        try { OPN_VAK.verder(vorig); } catch (e) { } };
    } else if (rest <= 0) {
      p.textContent = volgend ? 'Deel 1 is klaar!' : 'Je Slimme Start is klaar!';
      b.textContent = volgend ? 'Door naar deel 2: ' + volgend + ' →' : 'Terug naar alle vakken →';
      const u = opnStartUrl(); b.href = u + (u.indexOf('?') > -1 ? '&' : '?') + (volgend ? 'verder=1' : 'slimklaar=1');
      b.onclick = () => { try { ['opn-slim-tot', 'opn-slim-deel', 'opn-slim-volgend'].forEach(k => sessionStorage.removeItem(k)); localStorage.removeItem('opn-slimrest-vak'); } catch (e) { } };
      const vanzelf = document.createElement('small'); vanzelf.style.cssText = 'display:block;margin-top:8px;font:500 14px/1.3 system-ui,sans-serif';
      /* vanzelf verder pas na 20 s rust: tikken, scrollen of een toets zet de teller terug, en een open feestvenster (nieuwe ster) of
         een tabblad op de achtergrond houdt hem stil (keuring 16 SR21). De tekst telt zichtbaar af. */
      let n = 20; const zet = () => { vanzelf.textContent = 'Over ' + n + (n === 1 ? ' seconde' : ' seconden') + ' ga je vanzelf verder.'; }; zet(); setTimeout(() => knop.appendChild(vanzelf), 0);
      const rust = () => { n = 20; zet(); }, ev = ['scroll', 'touchstart', 'pointerdown', 'keydown', 'wheel'];
      ev.forEach(x => addEventListener(x, rust, { passive: true }));
      const tik = setInterval(() => { if (!document.body.contains(b)) { clearInterval(tik); ev.forEach(x => removeEventListener(x, rust)); return; }
        if (document.hidden || document.querySelector('.feest')) return; n--; zet();
        if (n <= 0) { clearInterval(tik); ev.forEach(x => removeEventListener(x, rust)); b.onclick(); location.href = b.href; } }, 1000);
    } else return false;
    knop.appendChild(p); knop.appendChild(b);
    if (rest > 0) {   // stoppen mag altijd; het startscherm onthoudt de resterende tijd voor vandaag (Sander 25-12)
      const st = document.createElement('button'); st.type = 'button'; st.textContent = 'Stoppen';
      st.style.cssText = 'display:block;margin:10px auto 0;background:none;border:0;color:#0C1D48;font:600 15px/1.2 system-ui,sans-serif;text-decoration:underline;cursor:pointer;min-height:44px;min-width:120px;padding:8px 16px;border-radius:10px';
      st.onfocus = () => { st.style.outline = '3px solid #0C1D48'; st.style.outlineOffset = '2px'; }; st.onblur = () => { st.style.outline = ''; };
      st.onclick = () => { const u = opnStartUrl(), bijna = opnSlimTot() - Date.now() < 15000;   /* minder dan 15 s over: telt als klaar (keuring 16 SR2) */
        try { ['opn-slim-tot', 'opn-slim-deel', 'opn-slim-volgend', 'opn-slim-start'].forEach(k => sessionStorage.removeItem(k)); localStorage.removeItem('opn-slimrest-vak'); } catch (e) { }
        location.href = bijna ? u + (u.indexOf('?') > -1 ? '&' : '?') + (volgend ? 'verder=1' : 'slimklaar=1') : u; };
      knop.appendChild(st);
    }
    el.insertBefore(knop, el.firstChild);
    // tijdens het blok geen andere wegen uit de uitslag: de andere knoppen onderaan verdwijnen (stoppen mag; de rest blijft bewaard)
    el.querySelectorAll('.voet button, .voet a, .rij button, .rij a').forEach(x => { if (!knop.contains(x)) x.style.display = 'none'; });
    try { b.focus({ preventScroll: true }); } catch (e) { }
    return true;
  } catch (e) { return false; }
}

// Groep uit de app: op-niveau.nl/app geeft ?groep= mee, alleen een getal 3-14 (3-8 = groep 3-8, 9-14 = klas 1-6).
// Het vak kiest daarmee zelf de groep voor als die nog niet bekend is. Er wordt niets anders bewaard dan dit getal, alleen in deze sessie.
globalThis.OPN_GROEP = (() => { try {
  const q = new URLSearchParams(location.search).get('groep'), n = +(q || sessionStorage.getItem('opn-groep') || 0);
  if (n >= 3 && n <= 14) { if (q) sessionStorage.setItem('opn-groep', String(n)); return n; }
} catch (e) { } return 0; })();

// In de app (winkel-app of het startscherm van op-niveau.nl/app) leidt niets naar buiten: geen andere sites, geen prijzen,
// aanmelden, sociale media of winkels. Alleen links binnen dit scherm, bestanden die de app zelf maakt (blob:/data:)
// en de knop terug naar alle vakken mogen. Ook wat later op het scherm komt, wordt meteen nagekeken.
(function opnLinkWacht() {
  if (typeof OPN_SCHIL === 'undefined' || !OPN_SCHIL || typeof document === 'undefined') return;
  const magLink = h => {
    if (!h || /^(#|javascript:|blob:|data:)/i.test(h)) return true;
    let u; try { u = new URL(h, location.href); } catch (e) { return false; }
    if (u.origin === location.origin && u.pathname === location.pathname) return true;
    try { const s = new URL(opnStartUrl(), location.href); return u.origin === s.origin && u.pathname === s.pathname; } catch (e) { return false; }
  };
  const ruim = () => document.querySelectorAll('a[href]').forEach(a => {
    if (a.id !== 'opnAlle' && a.style.display !== 'none' && !magLink(a.getAttribute('href'))) a.style.display = 'none';
  });
  const begin = () => {
    const st = document.createElement('style'); st.textContent = '.voettekst{display:none!important}';
    (document.head || document.documentElement).appendChild(st);
    ruim(); if (document.body) new MutationObserver(ruim).observe(document.body, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', begin); else begin();
  document.addEventListener('click', e => {
    const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (a && a.id !== 'opnAlle' && !magLink(a.getAttribute('href'))) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  const open = window.open; window.open = function (u) { return magLink(String(u || '')) ? open.apply(window, arguments) : null; };
})();

/* iPhone/iPad-app: de statusbalk (klok, batterij) krijgt de achtergrond van de pagina, zodat tekst die omhoog schuift
   er niet onderdoor loopt (Sander 25-12, titel "Instaptoets" onder de klok). In een gewone browser is de hoogte 0. */
function opnStatusBalk(){ try { if (document.getElementById('opnStatusBalk') || !document.body) return;
  const kl = x => x && x !== 'transparent' && !/rgba\(0, 0, 0, 0\)/.test(x) ? x : '';
  const d = document.createElement('div'); d.id = 'opnStatusBalk'; d.setAttribute('aria-hidden', 'true');
  d.style.cssText = 'position:fixed;top:0;left:0;right:0;height:env(safe-area-inset-top);z-index:9997;pointer-events:none;background:' + (kl(getComputedStyle(document.body).backgroundColor) || kl(getComputedStyle(document.documentElement).backgroundColor) || '#fff');
  document.body.appendChild(d) } catch (e) { } }
if (typeof document !== 'undefined') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', opnStatusBalk); else opnStatusBalk() }

/* Socialemediaknoppen Op Niveau: in de voettekst van elke site en app, in deze vaste volgorde.
   DIT IS DE ENIGE PLEK MET DE PROFIELLINKS. Dit bestand is in elke Op Niveau-repo precies hetzelfde:
   pas je een link aan, kopieer het bestand dan naar alle repo's (zie de README van op-niveau.nl).
   - TikTok: de gebruikersnaam kan pas na 31-12-2026 worden gewijzigd; pas daarna de link hieronder aan.
   - LinkedIn: bedrijfspagina Op Niveau.
   - YouTube: kanaal Op Niveau (@opniveau). LEEG = GEEN KNOP. Pas invullen (https://www.youtube.com/@opniveau) als het kanaal
     openbare filmpjes heeft en Sander akkoord gaf; zie YOUTUBE.md. Alleen een gewone link, nooit een ingebed filmpje (cookies).
   Iconen: Simple Icons (CC0). Ze nemen de tekstkleur over (currentColor), dus de rustige kleur van de voettekst.
   - Winkels: adressen van de Op Niveau-app in de App Store en Google Play (OP_NIVEAU_WINKELS hieronder).
     LEEG = GEEN KNOPPEN. Vul een adres pas in als de app in Nederland echt te downloaden is. */
var OP_NIVEAU_SOCIAAL = [
  { naam: 'Instagram', url: 'https://www.instagram.com/op_niveau.nl/',
    pad: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077' },
  { naam: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61597145458784',
    pad: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z' },
  { naam: 'TikTok', url: 'https://www.tiktok.com/@opniveau.nl',
    pad: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z' },
  { naam: 'LinkedIn', url: 'https://www.linkedin.com/company/op-niveau/',
    pad: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z' },
  { naam: 'YouTube', url: 'https://www.youtube.com/@opniveau',
    pad: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z' }
];

var OP_NIVEAU_WINKELS = {
  ios: '',       // https://apps.apple.com/nl/app/id6844096679 (in de EU zichtbaar na de controle van de handelaarsgegevens door Apple)
  android: ''    // https://play.google.com/store/apps/details?id=nl.opniveau.app (na goedkeuring door Google)
};

/* De knoppen als HTML, met de winkelknoppen erachter (als die er zijn). Elke link opent in een nieuw tabblad; de naam staat in aria-label en title. */
function sociaalKnoppen() {
  var a = OP_NIVEAU_SOCIAAL.filter(function (s) { return s.url; }).map(function (s) {
    return '<a href="' + s.url + '" target="_blank" rel="noopener noreferrer" aria-label="Op Niveau op ' + s.naam + ' (opent in een nieuw tabblad)" title="' + s.naam + '">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="' + s.pad + '"/></svg></a>';
  }).join('');
  return (a ? '<nav class="on-sociaal" aria-label="Op Niveau op sociale media">' + a + '</nav>' : '') + winkelKnoppen();
}

/* Kleine rij socials bovenin de banner (element met data-sociaal-kop). Niet in de app zelf. */
function sociaalKop() {
  var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  if (/OpNiveauApp/.test(ua)) return '';
  return OP_NIVEAU_SOCIAAL.filter(function (s) { return s.url; }).map(function (s) {
    return '<a href="' + s.url + '" target="_blank" rel="noopener noreferrer" aria-label="Op Niveau op ' + s.naam + ' (opent in een nieuw tabblad)" title="' + s.naam + '">' +
      '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="' + s.pad + '"/></svg></a>';
  }).join('');
}

/* Winkelknoppen (App Store, Google Play). Leeg als er nog geen adres is, of als we al in de app zitten
   (de winkels staan in de app geen verwijzing naar een winkel of de site toe). Op een Apple-apparaat de App Store eerst. */
function winkelKnoppen() {
  var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  if (/OpNiveauApp/.test(ua)) return '';
  var w = typeof OP_NIVEAU_WINKELS === 'object' ? OP_NIVEAU_WINKELS : {};
  var k = [];
  if (w.ios) k.push('<a class="on-winkel" href="' + w.ios + '" target="_blank" rel="noopener" aria-label="Download Op Niveau in de App Store (opent in een nieuw tabblad)"><small>Download in de</small><b>App Store</b></a>');
  if (w.android) k.push('<a class="on-winkel" href="' + w.android + '" target="_blank" rel="noopener" aria-label="Download Op Niveau in Google Play (opent in een nieuw tabblad)"><small>Ontdek het op</small><b>Google Play</b></a>');
  if (k.length > 1 && /Android/.test(ua)) k.reverse();
  return k.length ? '<span class="on-winkels">' + k.join('') + '</span>' : '';
}

/* Statische pagina's: zet de knoppen in elk leeg element met data-sociaal (socials, met de winkelknoppen erbij)
   en data-winkels (alleen winkelknoppen). Een blok met data-winkels-blok staat verborgen (hidden) en
   verschijnt pas als er een winkeladres is; een blok met data-zonder-winkels verdwijnt dan. */
(function () {
  if (typeof document === 'undefined') return;
  function vul() {
    var winkels = winkelKnoppen(), el = document.querySelectorAll('[data-sociaal]'), i;
    for (i = 0; i < el.length; i++) if (!el[i].firstChild) el[i].outerHTML = sociaalKnoppen();
    el = document.querySelectorAll('[data-sociaal-kop]');
    for (i = 0; i < el.length; i++) if (!el[i].firstChild) { el[i].innerHTML = sociaalKop(); el[i].classList.add('on-sociaal', 'on-sociaal-kop'); }
    el = document.querySelectorAll('[data-winkels]');
    for (i = 0; i < el.length; i++) if (!el[i].firstChild) el[i].innerHTML = winkels;
    if (!winkels) return;
    el = document.querySelectorAll('[data-winkels-blok]');
    for (i = 0; i < el.length; i++) el[i].hidden = false;
    el = document.querySelectorAll('[data-zonder-winkels]');
    for (i = 0; i < el.length; i++) el[i].hidden = true;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vul); else vul();
})();

// ===== Uitspraak bij het voorlezen: gelijk in alle vakken van Op Niveau =====
// Dit bestand is in elk vak hetzelfde (Rekenen, Taal, Engels, Topo, Typen, Verkeer, Geschiedenis, N&T, Burgerschap, Begrijpend Lezen).
// Het verandert alleen wat de stem hoort, nooit wat er op het scherm staat. Alleen voor Nederlandse tekst.
// Bron van de regels: luistermoment Sander 22-12 (onderwijskwaliteit/luistermoment/uitslag-sander-22-12.md).
//  - Romeins cijfer na een vorstennaam, ook vlak voor een punt: "Willem V." -> "Willem de Vijfde."
//  - cijfers in subscript gewoon uitspreken: CO₂ -> CO2, H₂O -> H2O
//  - eenheden voluit, ook in breuken: g/cm³ -> gram per kubieke centimeter, 10 N/kg -> 10 newton per kilogram
//  - m²/cm² = vierkante, m³/cm³ = kubieke
//  - een afkorting tussen haakjes direct na het voluit geschreven woord niet voorlezen: kilowattuur (kWh) -> kilowattuur
//  - een eenheid los tussen haakjes: (mm) -> in millimeter (een losse hoofdletter niet: "Verbanden (V)" kan een domeincode zijn)
//  - dubbele punt met spaties tussen getallen = gedeeld door; × (of x tussen getallen) = keer
//  - ",0" achter een geheel getal voor een eenheid niet uitspreken: 1,0 g/cm³ -> 1 gram per kubieke centimeter
//  - luisterronde 2: 1,5 -> anderhalf, andere kommagetallen met "komma" (geld niet), = -> is, H₂O -> H twee O,
//    maat tussen haakjes met een korte pauze, iets dat tussen haakjes herhaald wordt maar één keer
// Kloktijden (12:30), schaal (1:100 zonder spaties) en losse letters zoals "groep 8A" blijven ongemoeid.
const UITSPRAAK_EENHEID = {
  km: 'kilometer', m: 'meter', dm: 'decimeter', cm: 'centimeter', mm: 'millimeter',
  'km²': 'vierkante kilometer', 'm²': 'vierkante meter', 'dm²': 'vierkante decimeter', 'cm²': 'vierkante centimeter', 'mm²': 'vierkante millimeter',
  'km³': 'kubieke kilometer', 'm³': 'kubieke meter', 'dm³': 'kubieke decimeter', 'cm³': 'kubieke centimeter', 'mm³': 'kubieke millimeter',
  kg: 'kilogram', g: 'gram', mg: 'milligram', l: 'liter', dl: 'deciliter', cl: 'centiliter', ml: 'milliliter',
  h: 'uur', u: 'uur', min: 'minuut', s: 'seconde',
  N: 'newton', kN: 'kilonewton', J: 'joule', kJ: 'kilojoule', W: 'watt', kW: 'kilowatt', Wh: 'wattuur', kWh: 'kilowattuur',
  V: 'volt', Pa: 'pascal', hPa: 'hectopascal', kPa: 'kilopascal', Hz: 'hertz', dB: 'decibel', '°C': 'graden Celsius', 'Ω': 'ohm'
};
// eenheden die zonder getal ervoor ook herkenbaar zijn (geen losse letters en geen "Pa": die kunnen ook iets anders zijn)
const UITSPRAAK_LOS = ['km²', 'm²', 'dm²', 'cm²', 'mm²', 'km³', 'm³', 'dm³', 'cm³', 'mm³', 'kWh', 'km', 'cm', 'mm', 'kg', 'mg', 'ml', 'kW', 'Wh', 'hPa', 'kPa', 'Hz', 'dB', '°C'];
const UITSPRAAK_TEL = ['Eerste', 'Tweede', 'Derde', 'Vierde', 'Vijfde', 'Zesde', 'Zevende', 'Achtste', 'Negende', 'Tiende', 'Elfde', 'Twaalfde', 'Dertiende', 'Veertiende', 'Vijftiende', 'Zestiende', 'Zeventiende', 'Achttiende', 'Negentiende', 'Twintigste'];
const UITSPRAAK_VORST = 'Willem|Karel|Filips|Hendrik|Lodewijk|Frederik|Floris|Dirk|Jan|Otto|Eduard|Richard|George|Elizabeth|Elisabeth|Jacobus|Jakob|Leopold|Albert|Boudewijn|Maximiliaan|Ferdinand|Napoleon|Alexander|Nicolaas|Peter|Catharina|Gustaaf|Christiaan|Paulus|Pius|Leo|Gregorius|Innocentius|Bonifatius|Johannes|Benedictus|Constantijn|Rudolf|Maria|Henri|Louis|Charles|Henry';
const UITSPRAAK_GETAL = ['nul', 'een', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien', 'elf', 'twaalf'];
function uitspraakGetal(n) { return UITSPRAAK_GETAL[+n] || n; }
function uitspraakRomeins(r) {
  const w = { I: 1, V: 5, X: 10 }; let n = 0;
  for (let i = 0; i < r.length; i++) { const a = w[r[i]], b = w[r[i + 1]] || 0; n += a < b ? -a : a; }
  return n;
}
// tussen haakjes: geen losse kleine letters, want (m), (v) en (o) zijn ook het geslacht van een woord
const UITSPRAAK_HAAKJES = () => Object.keys(UITSPRAAK_EENHEID).filter(e => !/^[a-z]$/.test(e)).sort((a, b) => b.length - a.length).map(UITSPRAAK_ESC).join('|');
const UITSPRAAK_MEER = { s: 'seconden', min: 'minuten' };
const UITSPRAAK_ESC = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// langste eerst, zodat "kWh" niet als "kW" + "h" gelezen wordt
const UITSPRAAK_ALLE = Object.keys(UITSPRAAK_EENHEID).sort((a, b) => b.length - a.length).map(UITSPRAAK_ESC).join('|');
// na een eenheid mag geen letter of cijfer komen (dus "m" in "meter" of "min" in "minder" telt niet)
const UITSPRAAK_NA = '(?![\\p{L}\\p{N}²³-])';
// 1,5 wordt alleen "anderhalf" vóór een tijd, maat of aantal (anderhalf uur, anderhalve meter) of na "door" (90 gedeeld door anderhalf);
// in een vraag over kommagetallen ("Is 1,5 groter dan 1,25?") hoort het kind hetzelfde getal als het ziet
const UITSPRAAK_HALF_HET = ['uur', 'jaar', 'miljoen', 'miljard', 'kilo', 'gram', 'kilogram', 'procent', 'keer'];
const UITSPRAAK_HALF_DE = ['meter', 'kilometer', 'centimeter', 'millimeter', 'liter', 'deciliter', 'milliliter', 'minuut', 'seconde', 'dag', 'week', 'maand', 'eeuw'];
function UITSPRAAK_ANDERHALF(woord, ervoor) {
  const w = String(woord || '').trim().toLowerCase();
  if (UITSPRAAK_HALF_HET.includes(w)) return 'anderhalf';
  if (UITSPRAAK_HALF_DE.includes(w)) return 'anderhalve';
  if (/\bdoor $/.test(ervoor) && w) return 'anderhalf';
  return '';
}
const UITSPRAAK_REGELS = [
  // cijfers in subscript: CO₂ -> CO2
  [/(\p{L})([₀-₉]+)(?=\p{L})/gu, (m, l, c) => l + ' ' + uitspraakGetal([...c].map(x => x.charCodeAt(0) - 0x2080).join('')) + ' '],   // H₂O -> H twee O
  [/[₀-₉]/g, c => String(c.charCodeAt(0) - 0x2080)],   // CO₂ -> CO2 (zo goedgekeurd)
  // Romeins cijfer na een vorstennaam vlak voor een leesteken: Willem V. -> Willem de Vijfde.
  [new RegExp('\\b(' + UITSPRAAK_VORST + ') (X{0,2}(?:IX|IV|V?I{0,3}))(?=[.,;:!?)])', 'g'), (m, naam, r) => { const n = r ? uitspraakRomeins(r) : 0; return n >= 1 && n <= 20 ? naam + ' de ' + UITSPRAAK_TEL[n - 1] : m; }],
  // ",0" achter een geheel getal vlak voor een eenheid: 1,0 g/cm³ -> 1 g/cm³
  [new RegExp('(\\d),0 ?(?=(?:' + UITSPRAAK_ALLE + ')' + UITSPRAAK_NA + ')', 'gu'), '$1 '],
  // breuk van eenheden: g/cm³, km/h, N/kg -> gram per kubieke centimeter, kilometer per uur, newton per kilogram
  [new RegExp('(^|[^\\p{L}])(' + UITSPRAAK_ALLE + ')\\/(' + UITSPRAAK_ALLE + ')' + UITSPRAAK_NA, 'gu'), (m, voor, a, b) => voor + UITSPRAAK_EENHEID[a] + ' per ' + UITSPRAAK_EENHEID[b]],
  // afkorting tussen haakjes direct na het voluit geschreven woord: kilowattuur (kWh), pascal (Pa) -> weg
  [new RegExp('(\\p{L}+) \\((' + UITSPRAAK_HAAKJES() + ')\\)', 'gu'), (m, woord, e) => UITSPRAAK_EENHEID[e].toLowerCase().endsWith(woord.toLowerCase()) ? woord : /^[A-Z]$/.test(e) ? m : woord + ', in ' + (UITSPRAAK_MEER[e] || UITSPRAAK_EENHEID[e]) + ','] ,
  // eenheid na een getal: 50 mm, 10 N, 3 h -> 50 millimeter, 10 newton, 3 uur (een losse kleine letter alleen met een spatie: 1920s of 18s blijft)
  [new RegExp('(\\d+(?:,\\d+)?)( ?)(' + UITSPRAAK_ALLE + ')' + UITSPRAAK_NA, 'gu'), (m, d, sp, e, op, str) => !sp && /^[a-z]$/.test(e) ? m : e === 'min' && /^ ?\d/.test(str.slice(op + m.length)) ? m : d + ' ' + (d !== '1' && UITSPRAAK_MEER[e] || UITSPRAAK_EENHEID[e])],   // "10 min 7" is min (minus), geen minuten
  // losse eenheid die geen gewoon woord kan zijn: per cm³, in kWh -> per kubieke centimeter, in kilowattuur
  [new RegExp('(^|[^\\p{L}])(' + UITSPRAAK_LOS.sort((a, b) => b.length - a.length).map(UITSPRAAK_ESC).join('|') + ')' + UITSPRAAK_NA, 'gu'), (m, voor, e) => voor + UITSPRAAK_EENHEID[e]],
  // rekentekens tussen getallen
  // schaal en verhouding: schaal 1 : 100 -> 1 op 100, verhouding 2 : 3 : 5 -> 2 staat tot 3 staat tot 5 (vóór de deelregel)
  [/\b(schaal\p{L}*|verhouding\p{L}*)([^.?!:]{0,40}?)(\d+(?:[ .]\d{3})*(?: : \d+(?:[ .]\d{3})*)+)/giu, (m, w, tussen, getal) => w + tussen + getal.replace(/ : /g, /^verhouding/i.test(w) ? ' staat tot ' : ' op ')],
  [/(\d) : (?=\d)/g, '$1 gedeeld door '],
  [/ = *(?=[.?!]|$)/g, ' is ' + 'puntje '.repeat(3).trim()],   // open plek na het isteken
  [/ = /g, ' is '],
  // kommagetallen: 1,5 voor een woord = anderhalf ("anderhalf uur", "door anderhalf is"), in een som blijft het 1 komma 5; andere kommagetallen met het woord komma (de stem liet de komma soms weg). Geld blijft zoals het is.
  [/(^|[^\d.,€])(€ ?)?(\d+),(\d+)(?!\d|[.,]\d| ?(?:euro|cent))(?=( \p{L}+)?)/gu, (m, voor, eur, a, b, woord, op, str) => eur ? m : voor + (a === '1' && b === '5' && UITSPRAAK_ANDERHALF(woord, str.slice(Math.max(0, op - 12), op + voor.length)) || (a + ' komma ' + (b[0] === '0' ? b.split('').join(' ') : b)))],
  [/ × /g, ' keer '],
  [/(\d) ?[×x] ?(?=\d)/g, '$1 keer '],
  // staat tussen haakjes nog eens hetzelfde als ervoor (kilometer per uur (km/h)), dan één keer
  [/([^()]{2,60}) \(([^()]{2,60})\)/g, (m, voor, in_) => voor.toLowerCase().endsWith(in_.toLowerCase()) ? voor : m],
  // een maat tussen haakjes krijgt een korte pauze: (1 gram per kubieke centimeter) -> , 1 gram per kubieke centimeter,
  [/ \(((?:\d[\d.]*(?: komma \d+)?|anderhalf) [\p{L} ]+)\)/gu, ', $1,'],
  [/,(\s*,)+/g, ','], [/,\s*([.?!])/g, '$1'], [/,\s*$/, '']
];
// gaat de vraag over hoe je een afkorting of eenheid schrijft (Taal), dan blijven de eenheden zoals ze er staan
const UITSPRAAK_SCHRIJFVRAAG = /afkort|schrijf je|spelling|een punt\b|zonder punt|geen punt/i;
function aoedeUitspraak(t) {
  let x = String(t ?? '');
  const regels = UITSPRAAK_SCHRIJFVRAAG.test(x) ? UITSPRAAK_REGELS.slice(0, 2) : UITSPRAAK_REGELS;   // alleen subscript en Romeinse cijfers
  for (const [r, v] of regels) x = x.replace(r, v);
  return x.replace(/[ \t]{2,}/g, ' ');
}
if (typeof module !== 'undefined') module.exports = { aoedeUitspraak };

// Op Niveau · voorleesstem Aoede (Google Chirp 3 HD). Zelfde bestand in alle vakken: bij een wijziging overal bijwerken.
// De app stuurt alleen de tekst van een zin en de taal naar de server van Op Niveau (functie "stem"), nooit iets over het kind.
// De server neemt elke zin één keer op en geeft een vast geluidsbestand terug. Lukt dat niet (geen internet, dagrem vol, oude browser),
// dan proberen we het nog een keer. Lukt het dan nog niet, dan stopt het voorlezen met een korte melding.
// Vaste regel Sander (12-12): alleen Aoede, NOOIT de computerstem als terugval (aoedeApparaat wordt niet meer gebruikt).
// Is de dagrem vol, dan blijven zinnen die al zijn opgenomen gewoon werken: de server geeft die eerst, vóór de dagrem (14-12).
const AOEDE = { url: 'https://pgdnappzbdlukhtjpkhk.supabase.co/functions/v1/stem', uit: false, vol: false, urls: new Map(), reserve: new Map(), el: null, beurt: 0, klaar: null, bezig: false };
function aoedeOntgrendel() {   // iPhone/iPad: geluid mag pas na een tik; tijdens de tik het audio-element even stil laten spelen
  try { if (AOEDE.el || typeof Audio === 'undefined') return; const a = new Audio(); AOEDE.el = a;
    a.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAACAgICA'; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { }
}
function aoedeUrl(t, taal) {
  t = String(t).replace(/\s+/g, ' ').trim(); const k = taal + '|' + t;
  if (AOEDE.urls.has(k)) return AOEDE.urls.get(k);
  if (AOEDE.uit || !t || t.length > 300 || !/[A-Za-zÀ-ÿ0-9]/.test(t) || typeof fetch !== 'function') return Promise.resolve(null);
  const p = new Promise(ok => {
    const stop = typeof AbortController === 'function' ? new AbortController() : null; const tijd = setTimeout(() => { try { stop && stop.abort(); } catch (e) { } AOEDE.urls.delete(k); ok(null); }, 12000);
    fetch(AOEDE.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ t, taal, gh: 1 }),   /* gh: 1 = deze app speelt de reserve af als stem(2).op-niveau.nl niet laadt */ signal: stop ? stop.signal : undefined })
      .then(r => r.json()).then(j => { clearTimeout(tijd); if (j && j.ok && j.url) { if (j.reserve) AOEDE.reserve.set(j.url, j.reserve); return ok(j.url); } if (j && j.fout === 'vol') AOEDE.vol = true; AOEDE.urls.delete(k); ok(null); })
      .catch(() => { clearTimeout(tijd); AOEDE.urls.delete(k); ok(null); });
  });
  AOEDE.urls.set(k, p); return p;
}
function aoedeSpeel(url, tempo) {
  return new Promise(klaar => {
    let af = false; const k = x => { if (af) return; af = true; AOEDE.klaar = null; klaar(x); }; AOEDE.klaar = k;
    try { const a = AOEDE.el || (AOEDE.el = new Audio()); a.onended = () => k(true); a.onerror = () => k(false); a.src = url;
      try { a.preservesPitch = true; a.defaultPlaybackRate = tempo; a.playbackRate = tempo; } catch (e) { }
      const p = a.play(); if (p && p.catch) p.catch(() => k(false)); } catch (e) { k(false); }
  });
}
function aoedeApparaat(z, taal, tempo, stem) {   // één zin met de stem van het apparaat, wacht tot hij klaar is
  return new Promise(klaar => {
    if (typeof speechSynthesis === 'undefined') return klaar(false);
    let af = false; const k = x => { if (af) return; af = true; clearTimeout(t); AOEDE.klaar = null; klaar(x); }; AOEDE.klaar = k;
    const t = setTimeout(() => k(true), 4000 + z.length * 150);
    try { const u = new SpeechSynthesisUtterance(z); u.lang = stem ? stem.lang : (taal === 'en' ? 'en-GB' : 'nl-NL'); if (stem) u.voice = stem; u.rate = tempo; u.pitch = 1;
      u.onend = () => k(true); u.onerror = () => k(false); speechSynthesis.speak(u); } catch (e) { k(false); }
  });
}
// ----- meeloopbalk: loopt mee met de stem, zodat je ziet hoe ver het voorlezen is (Sander 10-12, zoals bij Engels) -----
// Staat er een .luisterbalk op het scherm, dan loopt die mee; anders verschijnt bovenaan het scherm een dun balkje.
// Voortgang = voorgelezen tekens / alle tekens; binnen een zin met de opname (currentTime/duration) of een schatting.
const ABALK = { aan: false, tot: 1, klaar: 0, zin: 0, frac: 0, start: 0, duur: 1, audio: false, raf: 0 };
function aoedeBalkEls() {
  if (typeof document === 'undefined' || !document.body) return [];
  let els = Array.from(document.querySelectorAll('.luisterbalk'));
  if (!els.length) { const b = document.createElement('div'); b.className = 'luisterbalk vast'; b.setAttribute('role', 'progressbar'); b.setAttribute('aria-label', 'Voorlezen');
    b.setAttribute('aria-valuemin', '0'); b.setAttribute('aria-valuemax', '100'); b.appendChild(document.createElement('span')); document.body.appendChild(b); els = [b]; }
  return els;
}
function aoedeBalkZet(p) { const w = Math.max(0, Math.min(1, p)); aoedeBalkEls().forEach(b => { b.classList.toggle('aan', ABALK.aan); const s = b.firstElementChild; if (s) s.style.width = (w * 100).toFixed(1) + '%'; b.setAttribute('aria-valuenow', String(Math.round(w * 100))); }); }
function aoedeBalkTik() {
  try { cancelAnimationFrame(ABALK.raf); } catch (e) { } if (!ABALK.aan) return;
  let f = ABALK.frac; const a = AOEDE.el;
  if (ABALK.audio && a && a.duration > 0 && isFinite(a.duration)) f = Math.min(1, a.currentTime / a.duration);
  else if (!ABALK.audio && ABALK.start) f = Math.min(.97, (Date.now() - ABALK.start) / ABALK.duur);
  ABALK.frac = f; aoedeBalkZet((ABALK.klaar + ABALK.zin * f) / ABALK.tot);
  try { ABALK.raf = requestAnimationFrame(aoedeBalkTik); } catch (e) { }
}
function aoedeBalkStart(tot) { Object.assign(ABALK, { aan: true, tot: Math.max(1, tot), klaar: 0, zin: 0, frac: 0, start: 0, audio: false }); aoedeBalkZet(0); aoedeBalkTik(); }
function aoedeBalkZin(len, audio, tempo) { Object.assign(ABALK, { zin: len, frac: 0, audio: !!audio, start: audio ? 0 : Date.now(), duur: Math.max(600, len * 75 / (tempo || 1)) }); }
function aoedeBalkZinKlaar() { ABALK.klaar += ABALK.zin; Object.assign(ABALK, { zin: 0, frac: 0, start: 0 }); }
function aoedeBalkStop(af) { try { cancelAnimationFrame(ABALK.raf); } catch (e) { } if (!ABALK.aan) return; if (af) aoedeBalkZet(1); ABALK.aan = false; setTimeout(() => { if (!ABALK.aan) aoedeBalkZet(af ? 1 : 0); }, af ? 600 : 0); }
const aoedeZinnen = t => String(t).replace(/([.!?])\s+/g, '$1\n').split('\n').map(z => z.trim()).filter(Boolean);
function aoedeStop() { AOEDE.beurt++; AOEDE.bezig = false; aoedeBalkStop(false); try { if (AOEDE.el) AOEDE.el.pause(); } catch (e) { } try { if (AOEDE.klaar) AOEDE.klaar(false); } catch (e) { } try { speechSynthesis.cancel(); } catch (e) { } }
// stukken: [{taal:'nl'|'en', t:'tekst'}]. Nederlandse tekst gaat eerst langs aoedeUitspraak (uitspraak.js, gelijk in alle vakken). o.tempo: tempo voor de apparaatstem; o.aoedeTempo: afspeeltempo van de opname; o.stem(taal): stem van het apparaat
async function aoedeLees(stukken, o = {}) {
  aoedeStop(); aoedeOntgrendel(); const beurt = AOEDE.beurt; AOEDE.bezig = true;
  const rij = []; stukken.forEach(x => aoedeZinnen((x.taal || 'nl') === 'nl' && typeof aoedeUitspraak === 'function' ? aoedeUitspraak(x.t) : x.t).forEach(z => rij.push({ z, taal: x.taal || 'nl' })));
  rij.slice(0, 3).forEach(x => aoedeUrl(x.z, x.taal));   // alvast ophalen
  aoedeBalkStart(rij.reduce((n, x) => n + x.z.length, 0));
  for (let i = 0; i < rij.length; i++) {
    if (beurt !== AOEDE.beurt) return;
    if (rij[i + 3]) aoedeUrl(rij[i + 3].z, rij[i + 3].taal);
    const { z, taal } = rij[i]; let url = await aoedeUrl(z, taal);
    if (!url && !AOEDE.vol && beurt === AOEDE.beurt) url = await aoedeUrl(z, taal);   // een nieuwe zin opnemen duurt soms even: nog één keer proberen
    if (beurt !== AOEDE.beurt) return;
    aoedeBalkZin(z.length, !!url);
    if (url && await aoedeSpeel(url, o.aoedeTempo || 1)) { aoedeBalkZinKlaar(); continue; }
    if (url && beurt === AOEDE.beurt && await aoedeSpeel(url, o.aoedeTempo || 1)) { aoedeBalkZinKlaar(); continue; }   // afspelen geweigerd (bijv. nog geen tik gehad): nog één keer
    // laadt stem.op-niveau.nl of stem2.op-niveau.nl niet (404, netwerk, CSP)? Dan dezelfde opname van Supabase (keuring 16, 1-1-2027)
    const res = url && AOEDE.reserve.get(url);
    if (res && beurt === AOEDE.beurt && await aoedeSpeel(res, o.aoedeTempo || 1)) { aoedeBalkZinKlaar(); continue; }
    if (beurt !== AOEDE.beurt) return;
    if (!url && !AOEDE.vol) { await new Promise(r => setTimeout(r, 1500)); if (beurt !== AOEDE.beurt) return; url = await aoedeUrl(z, taal);   // derde poging na een korte pauze
      if (url && await aoedeSpeel(url, o.aoedeTempo || 1)) { aoedeBalkZinKlaar(); continue; } }
    if (beurt !== AOEDE.beurt) return;
    // geen computerstem: stoppen met een korte melding
    AOEDE.bezig = false; aoedeBalkStop(false);
    try { if (typeof melding === 'function') melding('Voorlezen lukt nu even niet. Probeer het zo nog eens.', 4000); } catch (e) { }
    return;
  }
  if (beurt === AOEDE.beurt) { AOEDE.bezig = false; aoedeBalkStop(true); }
}
// iPhone/iPad: geluid mag pas na een tik. Ontgrendel het audio-element bij de eerste tik op de pagina,
// zodat ook het vanzelf voorlezen bij de volgende vraag met Aoede gaat (en niet met de stem van het apparaat).
try { if (typeof document !== 'undefined') ['pointerdown', 'touchend', 'keydown'].forEach(e => document.addEventListener(e, aoedeOntgrendel, { capture: true, passive: true })); } catch (e) { }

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

/* ===== Kaart: tekent een gebied als SVG, met zoomen, schuiven en tikken ===== */
const SVGNS = 'http://www.w3.org/2000/svg';
function el(tag, attrs, ouder) { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (ouder) ouder.appendChild(e); return e; }
function ringPad(rs) { let d = ''; for (const r of rs) { d += 'M' + r[0] + ',' + r[1]; for (let i = 2; i < r.length; i += 2) d += 'L' + r[i] + ',' + r[i + 1]; d += 'Z'; } return d; }
function lijnPad(ls) { let d = ''; for (const r of ls) { d += 'M' + r[0] + ',' + r[1]; for (let i = 2; i < r.length; i += 2) d += 'L' + r[i] + ',' + r[i + 1]; } return d; }

// --- meetkunde voor het tikken ---
function inRing(x, y, r) { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const xi = r[i], yi = r[i + 1], xj = r[j], yj = r[j + 1]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c; } return c; }
function dSeg(x, y, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; let t = l ? ((x - ax) * dx + (y - ay) * dy) / l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(x - ax - t * dx, y - ay - t * dy); }
function dLijn(x, y, r, dicht) { let m = 1e9; const n = r.length; for (let i = 2; i < n; i += 2) m = Math.min(m, dSeg(x, y, r[i - 2], r[i - 1], r[i], r[i + 1])); if (dicht && n > 4) m = Math.min(m, dSeg(x, y, r[n - 2], r[n - 1], r[0], r[1])); return m; }
function afstand(it, x, y) {
  if (it.v === 'punt') return Math.hypot(x - it.p[0], y - it.p[1]);
  if (it.v === 'lijn') { let m = 1e9; for (const r of it.g) m = Math.min(m, dLijn(x, y, r, false)); return m; }
  for (const r of it.g) if (inRing(x, y, r)) return 0;
  let m = 1e9; for (const r of it.g) m = Math.min(m, dLijn(x, y, r, true)); return m;
}
function oppervlak(it) {
  if (it._opp != null) return it._opp;
  let a = 0; if (it.v === 'poly') for (const r of it.g) { let s = 0; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) s += (r[j] + r[i]) * (r[j + 1] - r[i + 1]); a += Math.abs(s / 2); }
  return (it._opp = a);
}
function kaderVan(items, marge) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const neem = (x, y) => { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
  for (const it of items) { if (it.v === 'punt') neem(it.p[0], it.p[1]); else for (const r of it.g) for (let i = 0; i < r.length; i += 2) neem(r[i], r[i + 1]); }
  let w = Math.max(x1 - x0, 60), h = Math.max(y1 - y0, 60); const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; const m = 1 + 2 * (marge == null ? 0.12 : marge); w *= m; h *= m;
  return [cx - w / 2, cy - h / 2, w, h];
}

class Kaart {
  constructor(houder, gebied, opt) {
    this.g = gebied; this.opt = opt || {}; this.houder = houder;
    houder.classList.add('kaartvak'); if (this.opt.klein) houder.classList.add('klein');
    houder.innerHTML = '';
    const svg = this.svg = el('svg', { viewBox: gebied.vb.join(' '), preserveAspectRatio: 'xMidYMid meet', role: 'img', 'aria-label': 'Kaart van ' + gebied.naam });
    houder.appendChild(svg);
    el('rect', { x: -5000, y: -5000, width: 12000, height: 12000, fill: 'var(--zee)' }, svg);
    // De gevraagde plek is oranje MET witte schuine strepen (arcering). Zo lijkt hij nooit op een plek die je al
    // aan het leren bent (de voortgangskleuren zijn grijs, geel en groen). Eigen id per kaart; de strepen houden
    // bij in- en uitzoomen dezelfde breedte op het scherm (zie schaal()).
    const pid = 'doelArc' + (Kaart.n = (Kaart.n || 0) + 1);
    const pat = this._arc = el('pattern', { id: pid, patternUnits: 'userSpaceOnUse', width: 10, height: 10, patternTransform: 'rotate(45)' }, el('defs', {}, svg));
    this._arcVul = el('rect', { width: 10, height: 10, fill: 'var(--oranje)' }, pat); this._arcStreep = el('rect', { width: 3, height: 10, fill: '#fff', 'fill-opacity': 0.85 }, pat);
    svg.style.setProperty('--doelvul', 'url(#' + pid + ')');
    this.lBasis = el('g', {}, svg);
    this.lPoly = el('g', {}, svg);
    // meren en rivieren liggen óver de gekleurde landen en provincies, anders verdwijnen ze eronder
    this.lBoven = el('g', { class: 'boven' }, svg);
    const BOVEN = { water: 1, meer: 1, rivier: 1 };
    for (const b of gebied.basis) el('path', { d: b.d, class: 'k-' + b.k + ' ks' }, BOVEN[b.k] ? this.lBoven : this.lBasis);
    this.lGebied = el('g', {}, svg); this.lLijn = el('g', {}, svg); this.lPunt = el('g', {}, svg); this.lLbl = el('g', {}, svg); this.lNr = el('g', { class: 'nrlaag' }, svg); this.lExtra = el('g', {}, svg);
    this.nodes = {}; this.ids = [];
    this.vb = gebied.vb.slice(); this.thuis = gebied.vb.slice();
    if (!this.opt.klein) {
      const z = document.createElement('div'); z.className = 'zoom';
      z.innerHTML = '<button type="button" aria-label="Inzoomen">+</button><button type="button" aria-label="Uitzoomen">−</button><button type="button" aria-label="Hele kaart" style="font-size:16px">⤢</button>';
      // op een telefoon staan de knoppen onder de kaart: dan hoeft er rechts geen strook vrij en ligt er nooit een nummer onder een knop (controle 1-1-2027)
      this.knopOnder = typeof matchMedia === 'function' && matchMedia('(max-width: 699px)').matches;
      if (this.knopOnder) { z.classList.add('zoomonder'); houder.after(z); } else houder.appendChild(z);
      const [bi, bu, bt] = z.querySelectorAll('button');
      bi.onclick = () => this.zoomRond(0.7); bu.onclick = () => this.zoomRond(1 / 0.7); bt.onclick = () => this.zet(this.thuis);
      this.bediening(); this.toetsenbord();
    }
    new ResizeObserver(() => this.schaal()).observe(houder);
  }
  // welke plekken staan er op de kaart; ctx = plekken die alleen als achtergrond meedoen
  toon(ids, ctx) {
    for (const l of [this.lPoly, this.lGebied, this.lLijn, this.lPunt, this.lLbl]) l.innerHTML = '';
    this.nodes = {}; this.ids = ids.slice(); this._kb = null; if (this.lKb) this.lKb.innerHTML = ''; const I = this.g.items;
    const teken = (id, neutraal) => {
      const it = I[id]; if (!it) return; let n;
      // werelddelen, oceanen en zeeën zijn grove vlakken: ze liggen ONDER de landen, anders bedekken ze een gevraagd land (Guyana onder Zuid-Amerika, Sander 28-12)
      const onder = it.v === 'poly' && (it.c === 'deel' || it.c === 'zee' || id.startsWith('oceaan:'));
      if (it.v === 'poly') { n = el('path', { d: ringPad(it.g), class: 'it-poly c-' + it.c + (id.startsWith('oceaan:') ? ' c-zee' : '') }, it.c === 'land' || onder ? this.lPoly : this.lGebied); if (onder) this.lPoly.insertBefore(n, this.lPoly.firstChild); }
      else if (it.v === 'lijn') n = el('path', { d: lijnPad(it.g), class: 'it-lijn c-' + it.c }, this.lLijn);
      else n = el('circle', { cx: it.p[0], cy: it.p[1], r: 4, class: 'it-punt c-' + it.c }, this.lPunt);
      if (neutraal) n.classList.add('neutraal');
      n.dataset.id = id; this.nodes[id] = n;
    };
    // grote vlakken eerst, zodat een klein gebied dat erin ligt (Lesotho, Berlijn, Brussel) erbovenop komt en zichtbaar blijft
    const opGrootte = l => l.map((id, i) => [id, i, I[id] && I[id].v === 'poly' ? oppervlak(I[id]) : 0]).sort((x, y) => (y[2] - x[2]) || (x[1] - y[1])).map(x => x[0]);
    for (const id of opGrootte((ctx || []).filter(id => ids.indexOf(id) < 0))) teken(id, true);
    for (const id of opGrootte(ids)) teken(id, false);
    this.schaal();
  }
  kleur(fn) { for (const id of this.ids) { const n = this.nodes[id]; if (!n) continue; n.classList.remove('s-0', 's-1', 's-2', 's-3', 'neutraal'); const k = fn(id); if (k === 'neutraal') n.classList.add('neutraal'); else n.classList.add('s-' + k); } }
  doel(id) { for (const k in this.nodes) this.nodes[k].classList.toggle('doel', k === id); if (id && this.nodes[id] && this.nodes[id].parentNode) this.nodes[id].parentNode.appendChild(this.nodes[id]); }
  flits(id, goed) { const n = this.nodes[id]; if (!n) return; const c = goed ? 'flitsgoed' : 'flitsfout'; n.classList.add(c); setTimeout(() => n.classList.remove(c), 1300); }
  puls(id) { this.lExtra.innerHTML = ''; if (!id) return; const it = this.g.items[id]; const p = it.v === 'punt' ? it.p : it.lp; this._puls = el('circle', { cx: p[0], cy: p[1], r: 10, class: 'puls' }, this.lExtra); this.schaal(); }
  tikStip(p) { el('circle', { cx: p[0], cy: p[1], r: 3 * this.u(), class: 'tikstip' }, this.lExtra); }
  wisExtra() { this.lExtra.innerHTML = ''; this._puls = null; }
  labels(lijst) { // [{id, tekst, nr}]
    this.lLbl.innerHTML = ''; this._lbl = lijst || [];
    for (const l of this._lbl) { const it = this.g.items[l.id]; if (!it) continue; const p = it.v === 'punt' ? it.p : it.lp; const t = el('text', { x: p[0], y: p[1], class: 'lbl' + (l.nr ? ' nr' : ''), 'text-anchor': it.v === 'punt' ? 'start' : 'middle', 'dominant-baseline': 'central' }, this.lLbl); t.textContent = l.tekst; t.dataset.punt = it.v === 'punt' ? 1 : 0; }
    this.schaal();
  }
  // ---- beeld ----
  u() { const r = this.svg.getBoundingClientRect(); if (!r.width) return this.vb[2] / 800; return Math.max(this.vb[2] / r.width, this.vb[3] / r.height); }
  schaal() {
    const u = this.u(); const pr = (this.opt.pr || (this.opt.klein ? 2.2 : 5.5)) * u;
    for (const id of Object.keys(this.nodes)) { const n = this.nodes[id]; if (n.tagName === 'circle') n.setAttribute('r', pr); else if (n.classList.contains('it-lijn')) n.style.strokeWidth = this.opt.klein ? 2 : 5; }
    for (const t of this.lLbl.children) { t.style.fontSize = (13 * u) + 'px'; t.style.strokeWidth = (3.5 * u) + 'px'; if (t.dataset.punt === '1') t.setAttribute('dx', 8 * u); }
    if (this._puls) this._puls.setAttribute('r', 16 * u);
    if (this._arc) { const s = 9 * u; this._arc.setAttribute('width', s); this._arc.setAttribute('height', s); this._arcVul.setAttribute('width', s); this._arcVul.setAttribute('height', s); this._arcStreep.setAttribute('width', 3 * u); this._arcStreep.setAttribute('height', s); }
    if (this._nr && Math.abs(u - this._nrU) > this._nrU * 0.02) this.tekenNummers();
  }
  // ---- nummers in witte rondjes (werkblad en toets): rondjes wijken uit, met een steeltje en een donker bolletje op de plek ----
  // lijst = [id, ...] in volgorde (nummer = plaats + 1); nu = index van het nummer dat nu gevraagd wordt (oranje rondje, de plek zelf krijgt de arcering)
  nummers(lijst, nu) { this._nr = lijst ? lijst.slice() : null; this._nrNu = nu; this._nrU = 0; this.tekenNummers(); }
  nummerNu(nu) { this._nrNu = nu; for (const c of this.lNr.querySelectorAll('.wbrond')) c.classList.toggle('nu', +c.dataset.i === nu); }
  tekenNummers() {
    const L = this.lNr; L.innerHTML = ''; if (!this._nr) return;
    const u = this._nrU = this.u(), r = 12 * u, I = this.g.items;
    const b = this._nr.map((id, i) => { const it = I[id], p = it.v === 'punt' ? it.p : it.lp; const op = it.v === 'punt'; return { i, ax: p[0], ay: p[1], x: p[0] + (op ? 1.6 * r : 0), y: p[1] - (op ? 1.6 * r : 0), op }; });
    for (let k = 0; k < 200; k++) {
      for (let a = 0; a < b.length; a++) for (let c = a + 1; c < b.length; c++) {
        const A = b[a], C = b[c]; let dx = C.x - A.x, dy = C.y - A.y, d = Math.hypot(dx, dy); const min = 2 * r + 3 * u;
        if (d < min) { if (d < 1e-6) { dx = 1; dy = 0; d = 1; } const f = (min - d) / 2; A.x -= dx / d * f; A.y -= dy / d * f; C.x += dx / d * f; C.y += dy / d * f; }
      }
      for (const B of b) { // een rondje mag zijn eigen stip niet bedekken, en ook geen andere stip
        for (const P of b) { if (!P.op) continue; const dx = B.x - P.ax, dy = B.y - P.ay, d = Math.hypot(dx, dy), min = r + 5 * u; if (d < min) { const ex = d < 1e-6 ? 1 : dx / d, ey = d < 1e-6 ? -1 : dy / d; B.x = P.ax + ex * min; B.y = P.ay + ey * min; } }
        const ver = B.op ? 1.6 * r : 0; const dx = B.x - B.ax, dy = B.y - B.ay, d = Math.hypot(dx, dy); if (d > ver + r) { B.x -= dx * 0.03; B.y -= dy * 0.03; }
      }
    }
    for (const B of b) if (Math.hypot(B.x - B.ax, B.y - B.ay) > r * 0.9) el('line', { x1: B.ax, y1: B.ay, x2: B.x, y2: B.y, class: 'wbstreep', 'stroke-width': 1.4 * u }, L);
    for (const B of b) if (B.op || Math.hypot(B.x - B.ax, B.y - B.ay) > r * 0.9) el('circle', { cx: B.ax, cy: B.ay, r: 4 * u, class: 'wbbol', 'stroke-width': 1.3 * u }, L);
    for (const B of b) {
      el('circle', { cx: B.x, cy: B.y, r, class: 'wbrond' + (B.i === this._nrNu ? ' nu' : ''), 'stroke-width': 1.8 * u, 'data-i': B.i }, L);
      const t = el('text', { x: B.x, y: B.y + 0.5 * u, class: 'wbcijfer', 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': (B.i + 1 > 9 ? 13 : 15) * u }, L); t.textContent = String(B.i + 1);
    }
  }
  // Startkader van een set: het kader van de set, vergroot tot elke plek erin valt (Bakoe, Hawaï), en op een smal scherm
  // rechts een strook vrij voor de zoomknoppen, zodat er nooit een plek onder een knop ligt (ronde 8).
  startKader(vb, ids) {
    const I = this.g.items; let [x0, y0, x1, y1] = [vb[0], vb[1], vb[0] + vb[2], vb[1] + vb[3]]; const m = vb[2] * 0.03;
    for (const id of ids || []) { const it = I[id]; if (!it) continue; const q = it.v === 'punt' ? it.p : it.lp; if (!q) continue;
      x0 = Math.min(x0, q[0] - m); x1 = Math.max(x1, q[0] + m); y0 = Math.min(y0, q[1] - m); y1 = Math.max(y1, q[1] + m); }
    let w = x1 - x0, h = y1 - y0; const r = this.svg.getBoundingClientRect();
    if (!this.opt.klein && !this.knopOnder && r.width && r.width < 700) {
      const knop = 58; for (let k = 0; k < 3; k++) { const s = Math.max(w / r.width, h / r.height), leegRechts = (r.width * s - w) / 2; if (leegRechts >= knop * s) break; w += knop * s - leegRechts; }
      // houd de oude middenlijn: de extra strook komt alleen rechts
    }
    return [x0, y0, w, h];
  }
  // Is de oranje plek op het scherm kleiner dan 24 pixels, dan zoomen we in tot hij goed te zien is (Benoemen en Schrijven, controle 1-1-2027).
  // Alleen inzoomen, nooit uitzoomen; Hele kaart (⤢) gaat terug naar het startkader.
  zoomOpKlein(id) {
    if (this._auto) { this._auto = false; this.zet(this.thuis); }   // vorige keer zelf ingezoomd: eerst terug naar het startkader
    const it = this.g.items[id]; if (!it || it.v === 'punt' || !it.g) return; const r = this.svg.getBoundingClientRect(); if (!r.width) return;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const ring of it.g) for (let i = 0; i < ring.length; i += 2) { x0 = Math.min(x0, ring[i]); x1 = Math.max(x1, ring[i]); y0 = Math.min(y0, ring[i + 1]); y1 = Math.max(y1, ring[i + 1]); }
    const u = this.u(), px = Math.max(x1 - x0, y1 - y0) / u; if (!(px < 24)) return;
    const [vx, vy, vw, vh] = this.vb, k = Math.max(px / 48, this.g.vb[2] / 40 / vw), cx = it.lp ? it.lp[0] : (x0 + x1) / 2, cy = it.lp ? it.lp[1] : (y0 + y1) / 2;
    if (k >= 1) return; this.zet([cx - vw * k / 2, cy - vh * k / 2, vw * k, vh * k]); this._auto = true;
  }
  zet(vb, thuis) { if (thuis) this.thuis = vb.slice(); this.vb = vb.slice(); this.svg.setAttribute('viewBox', this.vb.map(v => +v.toFixed(2)).join(' ')); this.schaal(); }
  zoomRond(f, cx, cy) {
    const [x, y, w, h] = this.vb; if (cx == null) { cx = x + w / 2; cy = y + h / 2; }
    const max = this.g.vb[2] * 1.6, min = this.g.vb[2] / 40; let nw = Math.max(min, Math.min(max, w * f)); const k = nw / w;
    this.zet([cx - (cx - x) * k, cy - (cy - y) * k, w * k, h * k]);
  }
  punt(e) { const pt = this.svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const m = this.svg.getScreenCTM(); if (!m) return null; const q = pt.matrixTransform(m.inverse()); return [q.x, q.y]; }
  bediening() {
    const ptrs = new Map(); let start = null, pinch = null, verschoven = false;
    const svg = this.svg;
    svg.addEventListener('pointerdown', e => { svg.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); verschoven = false; if (ptrs.size === 1) start = { x: e.clientX, y: e.clientY, vb: this.vb.slice() }; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), vb: this.vb.slice(), m: this.punt({ clientX: (a[0] + b[0]) / 2, clientY: (a[1] + b[1]) / 2 }) }; } });
    svg.addEventListener('pointermove', e => {
      if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptrs.size === 2 && pinch) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); this.vb = pinch.vb.slice(); this.zoomRond(pinch.d / d, pinch.m[0], pinch.m[1]); verschoven = true; return; }
      if (ptrs.size === 1 && start) { const dx = e.clientX - start.x, dy = e.clientY - start.y; if (!verschoven && Math.hypot(dx, dy) < 8) return; verschoven = true; const u = this.u(); this.zet([start.vb[0] - dx * u, start.vb[1] - dy * u, start.vb[2], start.vb[3]]); }
    });
    const eind = e => { const was = ptrs.has(e.pointerId); ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (ptrs.size === 0) { if (was && !verschoven && e.type === 'pointerup' && this.opTik) { const p = this.punt(e); if (p) this.opTik(p, e); } start = null; } };
    svg.addEventListener('pointerup', eind); svg.addEventListener('pointercancel', eind);
    svg.addEventListener('wheel', e => { e.preventDefault(); const p = this.punt(e); this.zoomRond(e.deltaY > 0 ? 1.15 : 1 / 1.15, p[0], p[1]); }, { passive: false });
  }
  // Aanwijzen zonder muis of vinger: Tab naar de kaart, met de pijltjes naar de volgende plek in die richting, Enter kiest.
  // We zeggen niet hoe de plek heet (dat is juist de vraag), alleen het nummer van de plek.
  toetsenbord() {
    const svg = this.svg; svg.setAttribute('tabindex', '0'); svg.setAttribute('focusable', 'true');
    this.lKb = el('g', {}, svg);
    const live = this._live = document.createElement('p'); live.className = 'sr'; live.setAttribute('aria-live', 'polite'); this.houder.appendChild(live);
    const pt = id => { const it = this.g.items[id]; return it.v === 'punt' ? it.p : it.lp; };
    const toon = () => {
      this.lKb.innerHTML = ''; const id = this._kb; if (!id) return; const p = pt(id), u = this.u();
      el('circle', { cx: p[0], cy: p[1], r: 13 * u, class: 'kbring', 'stroke-width': 3 * u }, this.lKb);
      const [x, y, w, h] = this.vb; if (p[0] < x || p[0] > x + w || p[1] < y || p[1] > y + h) this.zet([p[0] - w / 2, p[1] - h / 2, w, h]);
      live.textContent = 'Plek ' + (this.ids.indexOf(id) + 1) + ' van ' + this.ids.length + '. Druk op Enter om deze plek te kiezen.';
    };
    svg.addEventListener('keydown', e => {
      if (!this.opTik || !this.ids.length) return;
      const R4 = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
      if (R4) {
        e.preventDefault();
        if (!this._kb) { this._kb = this.ids.slice().sort((a, b) => pt(a)[0] - pt(b)[0])[R4[0] < 0 ? this.ids.length - 1 : 0]; return toon(); }
        const p = pt(this._kb); let best = null, bs = 1e18;
        for (const id of this.ids) { if (id === this._kb) continue; const q = pt(id), dx = q[0] - p[0], dy = q[1] - p[1], voor = dx * R4[0] + dy * R4[1], dwars = Math.abs(dx * R4[1] - dy * R4[0]); if (voor <= 0) continue; const sc = voor + 2.5 * dwars; if (sc < bs) { bs = sc; best = id; } }
        if (best) { this._kb = best; toon(); }
      } else if (e.key === 'PageDown' || e.key === 'PageUp') {   // langs alle plekken op volgorde: zo is elke plek altijd te bereiken
        e.preventDefault(); const n = this.ids.length, i = this.ids.indexOf(this._kb); this._kb = this.ids[((i < 0 ? (e.key === 'PageDown' ? -1 : 0) : i) + (e.key === 'PageDown' ? 1 : n - 1)) % n]; toon();
      } else if ((e.key === 'Enter' || e.key === ' ') && this._kb) { e.preventDefault(); const id = this._kb; this._kb = null; this.lKb.innerHTML = ''; this.opTik(pt(id).slice(), e); }
      else if (e.key === 'Escape') { this._kb = null; this.lKb.innerHTML = ''; }
    });
    svg.addEventListener('blur', () => { this.lKb.innerHTML = ''; });
    svg.addEventListener('focus', () => { if (this._kb) toon(); });
  }
  // Plekken die zelfs helemaal ingezoomd minder dan 24 pixels uit elkaar liggen (Rome en Vaticaanstad, Kinshasa en Brazzaville):
  // op het scherm is dat één stip, dus een tik op die stip telt voor allebei.
  onscheidbaar() {
    if (this.g._ons) return this.g._ons;
    const I = this.g.items, drempel = this.g.vb[2] / 40 * 24 / 356, uit = {}, lijst = Object.keys(I).filter(k => I[k].v === 'punt');
    for (let i = 0; i < lijst.length; i++) for (let j = i + 1; j < lijst.length; j++) { const a = I[lijst[i]].p, b = I[lijst[j]].p;
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < drempel) { (uit[lijst[i]] = uit[lijst[i]] || []).push(lijst[j]); (uit[lijst[j]] = uit[lijst[j]] || []).push(lijst[i]); } }
    return (this.g._ons = uit);
  }
  // Liggen er rond de tik twee of meer kleine plekken dichter dan 24 pixels bij elkaar (Amsterdam en Utrecht op de wereldkaart,
  // Saint Lucia en Saint Vincent), dan geeft dit de zoomfactor waarmee ze 32 pixels uit elkaar komen te liggen; anders 0.
  // Er wordt ingezoomd rond de plek waar het kind tikte, dus de kaart verklapt niets.
  dichtbij(p, ids) {
    const u = this.u(), I = this.g.items, ons = this.onscheidbaar(), pt = it => it.v === 'punt' ? it.p : it.lp;
    const bij = ids.filter(id => { const it = I[id]; if (!it || it.v === 'lijn' || !pt(it)) return false; if (it.v === 'poly' && Math.sqrt(oppervlak(it)) / u >= 20) return false; return afstand(it, p[0], p[1]) <= 24 * u; });
    let m = 1e9;
    for (let i = 0; i < bij.length; i++) for (let j = i + 1; j < bij.length; j++) { if ((ons[bij[i]] || []).indexOf(bij[j]) >= 0) continue; const a = pt(I[bij[i]]), b = pt(I[bij[j]]); m = Math.min(m, Math.hypot(a[0] - b[0], a[1] - b[1]) / u); }
    if (m >= 24) return 0;
    return Math.max(0.05, m / 32);
  }
  // welke plek is aangetikt (uit de lijst ids)
  raak(p, ids, doel) {
    const u = this.u(), I = this.g.items; let best = null, bs = 1e9;
    for (const id of ids) {
      const it = I[id]; if (!it) continue; const d = afstand(it, p[0], p[1]);
      const tol = (it.v === 'punt' ? 20 : it.v === 'lijn' ? 16 : 7) * u; if (d > tol) continue;
      let s;
      if (it.v === 'punt') s = -1e6 + d; else if (it.v === 'lijn') s = -5e5 + d; else s = d > 0 ? 1e5 + d : Math.log(1 + oppervlak(it));
      if (s < bs) { bs = s; best = id; }
    }
    // tik je binnen het gevraagde gebied op een deel ervan (Mallorca in de Balearen, Rijnmond in de Randstad), dan is dat goed
    if (doel && best && best !== doel && I[doel] && (I[doel].ov || []).indexOf(best) >= 0 && afstand(I[doel], p[0], p[1]) === 0) return doel;
    // tik je midden in het gevraagde gebied, dan is dat goed, ook als daar een stip, rivier of klein gebied ligt
    // (Italië aantikken bij Rome gaf anders "Dat is Vaticaanstad", de Alpen bij de Rijn gaf "Dat is de Rijn")
    if (doel && best && best !== doel && I[doel] && I[doel].v === 'poly' && afstand(I[doel], p[0], p[1]) === 0 && (I[best].v !== 'poly' || oppervlak(I[best]) < oppervlak(I[doel]))) return doel;
    // een heel klein gebied (Luxemburg op de kaart van heel Europa, een paar pixels groot) is met een vinger bijna niet te raken:
    // tik je er net naast (samen een vak van ongeveer 26 pixels, hooguit 10 pixels marge) en ligt het gevraagde gebied dichterbij dan wat je anders raakt, dan telt het als goed
    const kl = doel && best !== doel && I[doel] && I[doel].v === 'poly' ? Math.sqrt(oppervlak(I[doel])) / u : 99;   // grootte in schermpixels
    const dg = kl < 20 ? afstand(I[doel], p[0], p[1]) : 1e9;
    if (dg <= Math.min(10, (26 - kl) / 2) * u && (!best || dg <= afstand(I[best], p[0], p[1]) || I[best].v === 'poly' && afstand(I[best], p[0], p[1]) === 0 && oppervlak(I[best]) > oppervlak(I[doel]))) return doel;
    if (doel && best && best !== doel && (this.onscheidbaar()[doel] || []).indexOf(best) >= 0) return doel;
    return best;
  }
}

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

// © 2026 Op Niveau · De app installeren: op de iPad (Safari: Zet op beginscherm), Chromebook, Android en computer.
// Overgenomen uit Rekenen op Niveau (src/installeren.js); hier als los scherm 'installeren'. Geen tracking: alleen een vlag op het apparaat.
const INST={prompt:null,klaar:false};
const INST_APP=(document.querySelector('meta[name="apple-mobile-web-app-title"]')||{}).content||document.title;
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); INST.prompt=e; if(typeof SCHERM!=='undefined'&&SCHERM==='installeren') go('installeren') });
window.addEventListener('appinstalled',()=>{ INST.prompt=null; INST.klaar=true; if(typeof SCHERM!=='undefined'&&SCHERM==='installeren') go('installeren') });
// Geopend vanuit de Google Play-app (Trusted Web Activity start met ?bron=play): onthouden op dit apparaat,
// zodat de app daar geen betaalscherm toont (Google Play staat betalen buiten Play om niet toe).
(function(){ try{ const b=new URLSearchParams(location.search).get('bron'); if(b==='play') localStorage.setItem('opniveau-bron','play'); if(b==='web') localStorage.removeItem('opniveau-bron') }catch(e){} })();
function inStoreApp(){ try{ return OPN_APP||localStorage.getItem('opniveau-bron')==='play'||/^android-app:\/\//.test(document.referrer) }catch(e){ return false } }
function alsApp(){ return OPN_APP||INST.klaar||inStoreApp()||navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches) }
function apparaat(){
  const ua=navigator.userAgent||'';
  const ios=/iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);   // iPadOS doet zich voor als Mac
  if(ios) return /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)?'ios-ander':'ios';
  if(/CrOS/.test(ua)) return 'chromebook';
  if(/Android/.test(ua)) return 'android';
  return 'computer';
}
async function installeerNu(){
  if(!INST.prompt) return go('installeren');
  INST.prompt.prompt(); const k=await INST.prompt.userChoice.catch(()=>({})); INST.prompt=null;
  if(k&&k.outcome==='accepted'){ INST.klaar=true }
  go('installeren');
}
// korte link voor het welkomstscherm, het pilotscherm en Account (niet tonen als de app al geïnstalleerd is)
function installLink(){
  if(alsApp()) return '';
  const a=apparaat(), w=a==='ios'||a==='ios-ander'?'op je iPad of iPhone':a==='chromebook'?'op je Chromebook':a==='android'?'op je tablet of telefoon':'op je apparaat';
  return `<p class="zacht mid klein vpinstall">📲 <a href="#installeren" data-inst="scherm">Zet ${esc(INST_APP)} als app ${w}</a></p>`;
}
const INST_DEEL=`<svg viewBox="0 0 24 24" width="22" height="22" aria-label="deel-icoon" style="vertical-align:-5px"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 11H6v9h12v-9h-2" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linejoin="round"/></svg>`;
const INST_PLUS=`<svg viewBox="0 0 24 24" width="22" height="22" aria-label="plus-icoon" style="vertical-align:-5px"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const INST_STAPPEN={
  ios:['iPad of iPhone (Safari)',[
    `Open deze pagina in <b>Safari</b>.`,
    `Tik op de deelknop ${INST_DEEL} (op de iPad rechtsboven, op de iPhone onderin). Zie je het niet? Tik dan eerst op de drie puntjes ⋯ naast het adres.`,
    `Veeg omlaag en kies <b>Zet op beginscherm</b> ${INST_PLUS}.`,
    `Laat de naam staan en tik op <b>Voeg toe</b>. Het icoon van ${'{APP}'} staat nu tussen je apps en opent zonder adresbalk.`,
    `Open de app via het nieuwe icoon en koppel of log <b>daar</b> in, niet in Safari.`]],
  'ios-ander':['iPad of iPhone (Chrome, Edge of Firefox)',[
    `Tik op de deelknop ${INST_DEEL} in de adresbalk of in het menu.`,
    `Kies <b>Zet op beginscherm</b> ${INST_PLUS}. Staat het er niet tussen? Open de pagina dan in <b>Safari</b> en volg de stappen voor Safari.`,
    `Tik op <b>Voeg toe</b>. Open de app via het nieuwe icoon en koppel of log daar in.`]],
  chromebook:['Chromebook',[
    `Klik rechts in de adresbalk op de installeerknop (een scherm met een pijltje), of open het menu ⋮ en kies <b>Casten, opslaan en delen › Pagina installeren</b> (soms heet het <b>App installeren</b>).`,
    `Klik op <b>Installeren</b>. ${'{APP}'} staat nu in je lijst met apps en kun je vastzetten op de plank.`,
    `Lukt het niet? Op een Chromebook van school kan de beheerder installeren hebben uitgezet. Je kunt de app gewoon in Chrome gebruiken.`]],
  android:['Android-tablet of telefoon',[
    `Open deze pagina in <b>Chrome</b>.`,
    `Tik op het menu ⋮ rechtsboven en kies <b>App installeren</b> of <b>Toevoegen aan startscherm</b>.`,
    `Tik op <b>Installeren</b>. ${'{APP}'} staat nu tussen je apps.`]],
  computer:['Computer (Chrome of Edge)',[
    `Klik rechts in de adresbalk op de installeerknop, of open het menu en kies <b>App installeren</b> (Edge: <b>Apps › Deze site als app installeren</b>).`,
    `Klik op <b>Installeren</b>. Op een Mac met Safari: kies <b>Archief › Voeg toe aan Dock</b>.`]],
};
// uitlegfilmpje (zonder geluid) voor ouders: eigen kopie in media/ (de Content-Security-Policy staat geen andere sites toe)
const INST_FILM='media/installeren-v4.mp4', INST_POSTER='media/installeren-poster-v4.jpg';
function INST_FILMBLOK(){ return `<details class="kaart instfilm"><summary><b>Bekijk het filmpje: zo zet u de app op uw apparaat</b> <span class="zacht">(2 min., zonder geluid)</span></summary><video controls playsinline preload="none" poster="${INST_POSTER}" style="width:100%;border-radius:10px;margin-top:12px;background:#0C1D48"><source src="${INST_FILM}" type="video/mp4">Uw browser kan dit filmpje niet afspelen.</video></details>` }
function instKaart(k,open){
  const [titel,stappen]=INST_STAPPEN[k];
  const lijst=`<ol class="inststappen">${stappen.map(s=>`<li>${s.split('{APP}').join(esc(INST_APP))}</li>`).join('')}</ol>`;
  return open?`<div class="kaart"><h2 style="margin-top:0">${titel}</h2>${lijst}</div>`:`<details class="kaart"><summary><b>${titel}</b></summary>${lijst}</details>`;
}
// de gratis app Op Niveau uit de App Store en Google Play (adressen in OP_NIVEAU_WINKELS, src/sociaal.js; leeg = niet tonen)
function instWinkel(){
  const w=typeof winkelKnoppen==='function'&&!alsApp()?winkelKnoppen():'';
  return w?`<div class="kaart"><h2 style="margin-top:0">De gratis app Op Niveau</h2><p>Op iPhone, iPad en Android kan het ook met de gratis app Op Niveau uit de App Store of Google Play. Daarin staan al je vakken bij elkaar.</p>${w}</div><h3 style="margin:22px 0 8px">Liever zonder app? Zet de website op je beginscherm</h3>`:'';
}
function schInstalleren(){
  band('');
  const a=apparaat();
  const kop=alsApp()?`<div class="kaart"><h2 style="margin-top:0">✓ ${esc(INST_APP)} staat als app op dit apparaat</h2><p style="margin:0">Je kunt hem openen via het icoon tussen je apps. Je voortgang blijft gewoon bewaard.</p></div>`
    :INST.prompt?`<div class="kaart mid"><h2 style="margin-top:0">Installeren met één klik</h2><p>Dit apparaat kan ${esc(INST_APP)} direct installeren.</p><div class="voet" style="justify-content:center"><button class="knop" type="button" data-inst="nu">Installeer ${esc(INST_APP)}</button></div></div>`
    :instKaart(a,true);
  const rest=Object.keys(INST_STAPPEN).filter(k=>k!==a||alsApp()||INST.prompt);
  app().innerHTML=`<div class="wrap smal"><div class="top"><h1>Als app gebruiken</h1></div>
   ${instWinkel()}
   <p class="zacht">${instWinkel()?'':'Je hebt geen App Store of Play Store nodig. '}Zet ${esc(INST_APP)} op je beginscherm: dan opent hij met één tik, zonder adresbalk, en werkt hij ook als het internet even weg is.</p>
   ${alsApp()?'':INST_FILMBLOK()}${kop}<h3 style="margin:22px 0 8px">Ander apparaat?</h3>${rest.map(k=>instKaart(k,false)).join('')}
   <p class="zacht klein" style="margin-top:18px"><b>Let op bij de iPad en iPhone: eerst op het beginscherm zetten, dan pas koppelen.</b> De app op je beginscherm heeft een eigen geheugen, los van Safari. Koppel daarom <b>in de app op je beginscherm</b>, met de QR-code of koppellink van je ouder (op-niveau.nl). Al in Safari gekoppeld? Maak dan op op-niveau.nl een nieuwe koppelcode en typ die in de app op het beginscherm. Je voortgang staat op de server en komt dan gewoon terug.</p></div>`;
}

// geen onclick in de HTML (strenge Content-Security-Policy): één luisteraar voor de installeerknoppen
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-inst]'); if (!t) return; e.preventDefault(); if (t.dataset.inst === 'nu') installeerNu(); else go('installeren'); });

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

// ===== Master-ontwikkelaarsinlog van Op Niveau (in alle apps precies hetzelfde bestand) =====
// Eén persoonlijke code die in elke app alles opent: alle niveaus en levels, alles bekijken, het docentscherm.
// - In de app staat alleen een PBKDF2-hash van de code (SHA-256, 310.000 rondes, eigen zout). De code zelf staat nergens.
// - Intypen kan in elk docent-inlogveld. Daarna blijft dit apparaat ontgrendeld (localStorage 'gs-master').
//   Alle apps op groefsema1984.github.io delen die opslag: één keer inloggen opent ze allemaal.
// - Leerlinggegevens blijven op de server beveiligd: daar staat dezelfde code als scripteigenschap MASTER_CODE.
// - Nieuwe code? node tools/masterhash.js "nieuwe code" en vervang GS_MASTER hieronder in elke app.
const GS_MASTER = { zout:'53f9cf2edac16f4de9305d71fdc2f092', rondes:310000, hash:'41f70387e1bb11cb9e56b02b26b86c39e4dff6f9023a4f742132232142dabbea' };
const GS_MASTER_KEY = 'gs-master';
const gsMasterNorm = c => String(c||'').trim().toLowerCase();
async function gsMasterCheck(code){
  try{
    const c=gsMasterNorm(code); if(!c||!(window.crypto&&crypto.subtle)) return false;
    const zout=new Uint8Array(GS_MASTER.zout.match(/../g).map(h=>parseInt(h,16)));
    const sleutel=await crypto.subtle.importKey('raw',new TextEncoder().encode(c),'PBKDF2',false,['deriveBits']);
    const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:zout,iterations:GS_MASTER.rondes},sleutel,256);
    return [...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,'0')).join('')===GS_MASTER.hash;
  }catch(e){ return false }
}
// code op dit apparaat (alleen gezet na een geslaagde controle)
const gsMasterCode = () => { try{ return localStorage.getItem(GS_MASTER_KEY)||'' }catch(e){ return '' } };
const gsMaster = () => !!gsMasterCode();
// controleert de code; klopt hij, dan wordt dit apparaat ontgrendeld en geeft hij true
async function gsMasterIn(code){
  if(!await gsMasterCheck(code)) return false;
  try{ localStorage.setItem(GS_MASTER_KEY,gsMasterNorm(code)) }catch(e){}
  return true;
}
// vergrendelt dit apparaat weer (in alle apps tegelijk)
function gsMasterUit(){ try{ localStorage.removeItem(GS_MASTER_KEY) }catch(e){} }
// Makerstoegang vanaf het startscherm van de Op Niveau-app: het startscherm opent het vak met #gsm=<code>.
// De code gaat meteen uit het adres. Is hij nieuw op dit apparaat, dan stopt de app even (de rest van dit script
// draait niet, zodat het vak niet doorstuurt), wordt de code gecontroleerd tegen GS_MASTER en laadt de pagina opnieuw.
if(/^#gsm=/.test(location.hash)){
  const c=gsMasterNorm(decodeURIComponent(location.hash.slice(5)));
  history.replaceState(null,'',location.pathname+location.search);
  if(c!==gsMasterCode()){ gsMasterIn(c).then(()=>location.reload()); throw new Error('De code wordt gecontroleerd'); }
}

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

/* ===== Klaslijst met een klascode =====
   De leerkracht kiest de plekken van de overhoring en krijgt een code van 6 tekens (30 dagen geldig).
   Kinderen typen die code in en krijgen de lijst als "Overhoring van school". Anoniem: alleen plek-id's,
   een naam voor de lijst en een toetsdatum. Geen namen van leerkrachten, scholen of kinderen. */
const KL_MAX = 200;
const klUrl = () => typeof window.KLAS_URL === 'string' ? window.KLAS_URL : GEZIN.url ? GEZIN.url.replace(/\/$/, '') + '/functions/v1/klaslijst' : '';
async function klPost(d) {
  if (!klUrl()) throw new Error('Klascodes werken nu even niet. Probeer het later opnieuw.');
  let r; try { r = await fetch(klUrl(), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); } catch (e) { throw new Error('Geen verbinding. Controleer het internet en probeer het opnieuw.'); }
  let j = {}; try { j = await r.json(); } catch (e) { }
  if (r.status === 429) throw new Error('Even te vaak geprobeerd. Wacht een kwartier en probeer het dan opnieuw.');
  if (!r.ok || !j.ok) throw new Error(j.fout || 'Er ging iets mis. Probeer het later opnieuw.');
  return j;
}
function klCode(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); }

// ---------- kind: code invullen op het startscherm ----------
function klascodeKaart() {
  return '<div class="kaart"><h3 class="kaartkop">Klascode</h3><p class="klein" style="margin:0 0 10px">Kreeg je een code van je juf of meester? Typ hem hier. Dan komen de plekken van de overhoring bovenaan.</p>' +
    '<div class="rij"><input class="invoer klcode" id="klcode" maxlength="7" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" placeholder="ABC234" aria-label="Klascode"><button class="knop" id="klhaal">Ophalen</button></div><p class="klein" id="klmeld" role="status" style="margin:8px 0 0"></p></div>';
}
function klascodeKoppel() {
  const inv = $('#klcode'), knop = $('#klhaal'), meld = $('#klmeld'); if (!inv) return;
  const haal = async () => {
    const code = klCode(inv.value); if (code.length !== 6) { meld.textContent = 'Een klascode heeft 6 tekens.'; inv.focus(); return; }
    knop.disabled = true; meld.textContent = 'Even ophalen…';
    try {
      const { lijst } = await klPost({ actie: 'lijst_ophalen', code });
      const g = DATA[lijst.gebied]; const items = [...new Set((lijst.items || []).filter(i => g && g.items[i]))];
      if (!items.length) throw new Error('Deze lijst heeft geen plekken die Topo op Niveau kent.');
      const id = 'k-' + code, oud = S.overhoringen.find(o => o.id === id);
      if (oud && !oud.weg) { meld.textContent = 'Deze overhoring staat er al.'; knop.disabled = false; return; }
      const o = { id, naam: String(lijst.naam || 'Overhoring van school').slice(0, 60), datum: lijst.datum || '', gebied: lijst.gebied, items, u: Date.now() };
      if (oud) Object.assign(oud, o, { weg: false, klaar: false }); else S.overhoringen.push(o);
      bewaar(); piep('goed'); toast('De overhoring staat klaar'); go('home');
    } catch (e) { meld.textContent = foutTekst(e); knop.disabled = false; }
  };
  knop.onclick = haal; inv.addEventListener('keydown', e => { if (e.key === 'Enter') haal(); });
  const p = new URLSearchParams(location.search).get('klas'); if (p && !inv.value) { inv.value = klCode(p); history.replaceState(null, '', location.pathname); haal(); }
}

// ---------- leerkracht: lijst maken op de docentpagina ----------
function klascodeMaken() {
  const G = GEBIEDEN.filter(x => DATA[x.id]);
  return '<div class="kaart"><span class="eyebrow">Klaslijst delen</span><h3 class="kaartkop" style="margin-top:4px">Maak een klascode voor de overhoring</h3>' +
    '<p class="klein" style="margin:0 0 12px">Kies de plekken die op het werkblad van uw klas staan. U krijgt een code van 6 tekens. Leerlingen typen die code in Topo op Niveau en oefenen dan precies deze plekken. De code is 30 dagen geldig. Er worden geen namen van leerlingen, leerkrachten of scholen bewaard.</p>' +
    '<div class="rij"><select class="invoer" id="klg" style="max-width:220px" aria-label="Gebied">' + G.map(x => '<option value="' + x.id + '">' + x.naam + '</option>').join('') + '</select><select class="invoer" id="kls" style="max-width:360px" aria-label="Onderdeel"></select></div>' +
    '<div class="rij" style="margin:10px 0"><button class="knop klein zacht" id="klalle">Alles aan</button><button class="knop klein zacht" id="klgeen">Alles uit</button><input class="invoer" id="klzoek" placeholder="Zoek een plek om toe te voegen" style="max-width:320px;font-size:16px"></div>' + plakHtml('kl') + '<div class="vinkjes" id="klvk"></div>' +
    '<div class="rij" style="margin-top:12px"><input class="invoer" id="klnaam" placeholder="Naam, bijv. Topo blok 3" maxlength="60" style="max-width:420px;font-size:16px"><label class="klein">Toetsdatum <input type="date" id="kldatum" class="invoer" style="width:auto;font-size:16px;padding:8px"></label><button class="knop" id="klmaak">Maak klascode</button></div><p class="klein zacht" style="margin:4px 0 0">Gebruik geen namen van kinderen in de naam van de lijst.</p>' + klasToegangVink() +
    '<div id="kluit" role="status" style="margin-top:12px"></div></div>';
}
function klascodeMakenKoppel() {
  const kg = $('#klg'), ks = $('#kls'), vk = $('#klvk'), uit = $('#kluit'); if (!kg) return; let gekozen = new Set();
  const vink = ids => { const g = DATA[kg.value]; vk.innerHTML = ids.map(i => '<label><input type="checkbox" data-i="' + esc(i) + '" ' + (gekozen.has(i) ? 'checked' : '') + '> ' + esc(g.items[i].n) + '</label>').join('') || '<p class="zacht klein">Niets gevonden.</p>'; vk.querySelectorAll('[data-i]').forEach(c => c.onchange = () => { c.checked ? gekozen.add(c.dataset.i) : gekozen.delete(c.dataset.i); }); };
  const vulVinkjes = () => { const g = DATA[kg.value], s = g.sets[ks.value]; vink(s.items.concat([...gekozen].filter(i => s.items.indexOf(i) < 0 && g.items[i]))); };
  const vulSets = () => { const g = DATA[kg.value]; ks.innerHTML = g.lagen.map(l => l.sets.map(s => '<option value="' + s.id + '">' + l.nr + '. ' + esc(s.naam) + '</option>').join('')).join(''); vulVinkjes(); };
  kg.onchange = () => { gekozen = new Set(); vulSets(); }; ks.onchange = vulVinkjes; vulSets();
  $('#klalle').onclick = () => { DATA[kg.value].sets[ks.value].items.forEach(i => gekozen.add(i)); vulVinkjes(); };
  $('#klgeen').onclick = () => { gekozen = new Set(); vulVinkjes(); };
  $('#klzoek').oninput = function () { const q = norm(this.value); if (q.length < 2) { vulVinkjes(); return; } const g = DATA[kg.value]; vink(Object.keys(g.items).filter(i => norm(g.items[i].n).indexOf(q) >= 0).slice(0, 40)); };
  plakKoppel('kl', () => DATA[kg.value], () => DATA[kg.value].sets[ks.value].items, () => gekozen, () => { $('#klzoek').value = ''; vink([...gekozen]); });
  $('#klmaak').onclick = async () => {
    if (!gekozen.size) { toast('Kies eerst plekken'); return; }
    if (gekozen.size > KL_MAX) { toast('Kies hooguit ' + KL_MAX + ' plekken'); return; }
    const kt = !!($('#kltoegang') && $('#kltoegang').checked);
    if (kt && !$('#kldatum').value) { toast('Kies eerst de toetsdatum'); return; }
    const b = $('#klmaak'); b.disabled = true; uit.innerHTML = '<p class="klein">Even geduld…</p>';
    try {
      const r = await klPost(Object.assign({ actie: 'lijst_maken', lijst: { naam: $('#klnaam').value.trim() || 'Overhoring van school', datum: $('#kldatum').value || '', gebied: kg.value, items: [...gekozen] } }, kt ? { toegang: true, master: gsMasterCode() } : {}));
      const tot = r.toegang ? 'en met ' + nlDatum(ktEindDag(r.verloopt)) : nlDatum(String(r.verloopt).slice(0, 10)), link = 'https://topoopniveau.nl/?klas=' + r.code;
      uit.innerHTML = '<div class="klcodeuit"><span class="klein">Klascode</span><b>' + esc(r.code) + '</b><span class="klein">Geldig tot ' + esc(tot) + ' · ' + gekozen.size + ' plekken</span></div>' +
        (r.toegang ? '<p class="klein" style="margin:10px 0 0"><b>Klastoegang staat aan.</b> In de Op Niveau-app tikken kinderen zonder account op <b>Ik heb een koppelcode</b> en typen deze code. Op een computer openen ze de link hieronder. Ze oefenen dan alleen deze plekken, tot en met ' + esc(nlDatum(ktEindDag(r.verloopt))) + '.</p>' + (ktEindDag(r.verloopt) < $('#kldatum').value ? '<p class="klein fouttekst" style="margin:6px 0 0">Let op: een klascode is hooguit 30 dagen open. Hij gaat dus vóór de toets dicht. Maak hem liever later.</p>' : '') : '') +
        '<p class="klein" style="margin:10px 0 4px">Zet de code op het bord, of deel deze link:</p><div class="rij"><input class="invoer" readonly value="' + esc(link) + '" id="kllink" style="max-width:420px;font-size:15px"><button class="knop klein zacht" id="klkopie">Kopieer link</button></div>';
      $('#klkopie').onclick = () => { const l = $('#kllink'); l.select(); try { navigator.clipboard.writeText(l.value); toast('Link gekopieerd'); } catch (e) { document.execCommand('copy'); } };
    } catch (e) { uit.innerHTML = '<p class="klein fouttekst">' + esc(foutTekst(e)) + '</p>'; }
    b.disabled = false;
  };
}

// ---------- lijst van school plakken: de app herkent de plekken, ook met een spelfout ----------
function herkenLijst(tekst, g, voorkeur) {
  const regels = String(tekst || '').split(/[\n;,\t•]+/).map(r => r.replace(/^\s*(\d+|[a-z])[.)]\s*/i, '').replace(/\s+/g, ' ').trim()).filter(r => r.length > 1).slice(0, 300);
  const ids = [], onbekend = [], gekozenUit = [], twijfel = []; const alle = Object.keys(g.items);
  const neem = (r, kand) => {
    const inSet = kand.filter(i => (voorkeur || []).indexOf(i) >= 0), k = inSet.length ? inSet : kand;
    for (const i of k) if (ids.indexOf(i) < 0) ids.push(i);
    if (k.length > 1) twijfel.push(r + ': ' + k.map(i => soortNaam(g.items[i]).toLowerCase() || g.items[i].n).join(' én '));
  };
  for (const r of regels) {
    const x = norm(zonderHaakjes(r)); if (!x) continue;
    const precies = alle.filter(i => { const it = g.items[i]; return [it.n].concat(it.alt || [], it.heel || []).some(n => norm(n) === x || norm(zonderHaakjes(n)) === x); });
    if (precies.length) { neem(r, precies); continue; }
    const bijna = alle.filter(i => keur(r, g.items[i], g) === 'bijna');
    if (bijna.length && bijna.every(i => g.items[i].n === g.items[bijna[0]].n)) { neem(r, bijna); gekozenUit.push(r + ' → ' + g.items[bijna[0]].n); } else onbekend.push(r);   // Utreht: stad en provincie heten allebei Utrecht
  }
  return { ids, onbekend, gekozenUit, twijfel, regels: regels.length };
}
function plakHtml(pre) {
  return '<details class="plak" style="margin:8px 0"><summary class="klein"><b>Lijst van school plakken</b> (de app zoekt de plekken erbij)</summary>' +
    '<textarea class="invoer" id="' + pre + 'plak" rows="5" style="font-size:15px;margin-top:8px" placeholder="Plak of typ de plekken, elk op een eigen regel of met komma’s ertussen. Bijvoorbeeld: Zwolle, Deventer, IJssel"></textarea>' +
    '<div class="rij" style="margin-top:8px"><button class="knop klein" id="' + pre + 'herken">Zoek de plekken</button></div><div class="klein" id="' + pre + 'plakuit" role="status" style="margin-top:8px"></div></details>';
}
function plakKoppel(pre, g, voorkeur, gekozen, klaar) {
  const b = $('#' + pre + 'herken'); if (!b) return;
  b.onclick = () => {
    const r = herkenLijst($('#' + pre + 'plak').value, g(), voorkeur()); r.ids.forEach(i => gekozen().add(i)); klaar();
    $('#' + pre + 'plakuit').innerHTML = '<p style="margin:0"><b>' + r.ids.length + ' plekken gevonden</b> en aangevinkt.</p>' +
      (r.gekozenUit.length ? '<p style="margin:4px 0 0">Verbeterd: ' + r.gekozenUit.map(esc).join(', ') + '.</p>' : '') +
      (r.twijfel.length ? '<p style="margin:4px 0 0">Dezelfde naam, allebei aangevinkt: ' + r.twijfel.map(esc).join('; ') + '. Haal weg wat niet hoort.</p>' : '') +
      (r.onbekend.length ? '<p class="fouttekst" style="margin:4px 0 0">Niet gevonden: ' + r.onbekend.map(esc).join(', ') + '. Kies een ander gebied of zoek de plek hieronder.</p>' : '');
  };
}

/* ===== Klastoegang: een klas oefent zonder account alleen de overhoring van school =====
   Een klascode met toegang (alleen te maken met de master-code, zie het docentscherm) laat een kind zonder account
   precies die overhoring oefenen: alle oefenvormen, de oefentoets en de afsluitende toets. De rest van Topo blijft dicht.
   De toegang loopt tot en met de toetsdag. Daarna gaat hij vanzelf dicht. Met de master-code kan hij ook eerder dicht.
   Op dit apparaat staat alleen de code en tot wanneer hij geldig is (localStorage 'topo-klastoegang'), niets over het kind.
   Er gaat niets naar een account of naar de server, behalve de klascode zelf bij het ophalen. */
const KT_SLEUTEL = 'topo-klastoegang';
function ktLees() {
  try {
    const t = JSON.parse(localStorage.getItem(KT_SLEUTEL) || 'null');
    if (!t || !/^[A-Z2-9]{6}$/.test(t.code || '')) return null;
    if (!(Date.parse(t.tot) > Date.now())) { ktKlaar('geweest'); return null; }
    return t;
  } catch (e) { return null; }
}
function ktWeg() { try { localStorage.removeItem(KT_SLEUTEL); } catch (e) { } }
// na de toets (of dichtgezet): 14 dagen lang een vriendelijk eindscherm in plaats van de voorpagina voor ouders
const KT_KLAAR = 'topo-klastoegang-klaar';
function ktKlaar(waarom) { ktWeg(); try { localStorage.setItem(KT_KLAAR, JSON.stringify({ w: waarom, t: Date.now() })); } catch (e) { } }
function ktKlaarLees() { try { const k = JSON.parse(localStorage.getItem(KT_KLAAR) || 'null'); if (k && Date.now() - k.t < 14 * 864e5) return k; localStorage.removeItem(KT_KLAAR); } catch (e) { } return null; }
// laatste dag waarop de code open is: de server sluit hem de dag erna om 01:00 UTC (of na hooguit 30 dagen)
function ktEindDag(tot) { const d = new Date(Date.parse(tot) - 25 * 3600e3); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
const KT_DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'], KT_MND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
function ktDatum(dag) { const d = new Date(dag + 'T12:00'); return isNaN(d) ? '' : KT_DAGEN[d.getDay()] + ' ' + d.getDate() + ' ' + KT_MND[d.getMonth()]; }
function klasToegang() { return !!ktLees(); }
// klasmodus: wel klastoegang, geen account en geen master-code
function klasModus() { return klasToegang() && !(typeof S !== 'undefined' && S && S.gezin) && !(typeof gsMaster === 'function' && gsMaster()); }
function ktOvId() { const t = ktLees(); return t ? 'k-' + t.code : ''; }
// welke schermen in klasmodus mogen; de rest gaat naar het startscherm met alleen de overhoring
function ktScherm(naam, a, b) {
  if (!S.naam && naam !== 'gezinKoppel' && naam !== 'docent' && naam !== 'installeren') return 'welkom';
  if (naam === 'set') return a === 'ov' && b === ktOvId() ? 'set' : 'home';
  return ['welkom', 'home', 'gezinKoppel', 'installeren', 'docent'].includes(naam) ? naam : 'home';
}

// code ophalen en de toegang op dit apparaat zetten
async function klasToegangHalen(code) {
  code = klCode(code);
  const { lijst } = await klPost({ actie: 'lijst_ophalen', code });
  if (!lijst.toegang) throw new Error('Deze klascode opent Topo niet. Vraag je juf of meester om hulp.');
  const g = DATA[lijst.gebied], items = [...new Set((lijst.items || []).filter(i => g && g.items[i]))];
  if (!items.length) throw new Error('Deze lijst heeft geen plekken die Topo op Niveau kent.');
  if (S.opnTest) { delete S.opnTest; if (S.naam === 'Gast') S.naam = ''; }   // de gratis instaptoets is klaar: nu verder met de klas
  const id = 'k-' + code, oud = S.overhoringen.find(o => o.id === id);
  const o = { id, naam: String(lijst.naam || 'Overhoring van school').slice(0, 60), datum: lijst.datum || '', gebied: lijst.gebied, items, u: Date.now() };
  if (oud) Object.assign(oud, o, { weg: false, klaar: false }); else S.overhoringen.push(o);
  bewaar();
  try { localStorage.setItem(KT_SLEUTEL, JSON.stringify({ code, tot: lijst.verloopt })); localStorage.removeItem(KT_KLAAR); } catch (e) { }
  return o;
}
// bij het starten even nagaan of de code nog open is (dichtgezet of verlopen: dan gaat de toegang dicht)
async function klasToegangCheck() {
  const t = ktLees(); if (!t || !klUrl()) return;
  let r; try { r = await fetch(klUrl(), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ actie: 'lijst_ophalen', code: t.code }) }); } catch (e) { return; }   // geen internet: gewoon door
  if (r.status === 404) { ktKlaar(Date.parse(t.tot) - Date.now() < 30 * 3600e3 ? 'geweest' : 'dicht'); if (gezinDicht() && SCHERM !== 'gezinKoppel' && SCHERM !== 'docent') go('voorpagina'); return; }
  try { const j = await r.json(); if (j.ok && j.lijst && j.lijst.verloopt) localStorage.setItem(KT_SLEUTEL, JSON.stringify({ code: t.code, tot: j.lijst.verloopt })); } catch (e) { }
}

// startscherm in klasmodus: alleen de overhoring van school
function schKlasHome() {
  const t = ktLees(), o = S.overhoringen.find(x => x.id === ktOvId());
  if (!o || !DATA[o.gebied]) { ktWeg(); go(gezinDicht() ? 'voorpagina' : 'home'); return; }
  const d = vandaag(), n = o.datum ? Math.round((new Date(o.datum + 'T12:00') - new Date(d + 'T12:00')) / DAG) : null;
  const tot = ktDatum(ktEindDag(t.tot));
  band('Klascode van school', S.naam && S.naam !== 'Jij' ? 'Hallo ' + esc(S.naam) + '!' : 'Hallo!', 'Je juf of meester heeft de plekken voor de toets klaargezet.');
  app().innerHTML = '<div class="wrap" style="max-width:760px"><div class="kaart overhoring"><div class="rij"><div><span class="eyebrow">Overhoring van school</span><h2 style="font-size:24px;margin-top:4px">' + esc(o.naam) + '</h2>' +
    '<p class="zacht klein" style="margin:4px 0 0">' + o.items.length + ' plekken · ' + pctGekend(o.items) + '% gekend</p></div><span class="sp"></span>' +
    (n === 0 ? '<div class="aftel"><span class="klein">vandaag is<br>de toets</span></div>' : n != null && n > 0 ? '<div class="aftel"><span class="n">' + n + '</span><span class="klein">' + (n === 1 ? 'dag tot<br>de toets' : 'dagen tot<br>de toets') + '</span></div>' : '') +
    '<button class="knop" data-ov="' + esc(o.id) + '">Oefenen</button></div><div style="margin-top:12px">' + balk(o.items) + '</div></div>' +
    '<div class="kaart" style="margin-top:18px"><h3 class="kaartkop">Zo oefen je</h3><p class="klein" style="margin:0">Kies Oefenen. Daar vind je alle spellen en de oefentoets. Oefen elke dag een beetje. De plekken die je nog lastig vindt, komen vaker terug.</p>' +
    '<p class="klein zacht" style="margin:10px 0 0">Je kunt oefenen tot en met ' + esc(tot) + '.</p></div></div>';
  document.querySelectorAll('[data-ov]').forEach(b => b.onclick = () => { piep('tik'); go('set', 'ov', b.dataset.ov); });
}

// eindscherm voor het kind na de toets: geen prijzen, geen verkooppagina
function schKlasKlaar() {
  const k = ktKlaarLees() || {}, geweest = k.w !== 'dicht';
  band('Klascode van school', 'Goed geoefend!', '');
  app().innerHTML = '<div class="wrap" style="max-width:640px"><div class="welkom kaart"><span class="eyebrow">Klascode van school</span><h2>' + (geweest ? 'De toets is geweest.' : 'De klascode is nu dicht.') + ' Goed geoefend!</h2>' +
    '<p>Wil je verder oefenen? Vraag thuis om hulp.</p><div class="rij" style="margin-top:12px;justify-content:center"><button class="knop zacht" id="ktLees">Lees voor</button><button class="terug" id="ktCode">Ik heb een nieuwe code</button></div></div></div>';
  $('#ktLees').onclick = () => zegNu((geweest ? 'De toets is geweest.' : 'De klascode is nu dicht.') + ' Goed geoefend! Wil je verder oefenen? Vraag thuis om hulp.');
  $('#ktCode').onclick = () => { try { localStorage.removeItem(KT_KLAAR); } catch (e) { } go('gezinKoppel'); };
}

// ---------- docentscherm: klastoegang maken en dichtzetten (alleen met de master-code) ----------
function klasToegangVink() {
  if (!(typeof gsMaster === 'function' && gsMaster())) return '';
  return '<label class="klein" style="display:flex;gap:8px;align-items:flex-start;margin:10px 0 0"><input type="checkbox" id="kltoegang" style="margin-top:3px"> <span><b>Klastoegang:</b> kinderen zonder account mogen met deze code alleen deze plekken oefenen, tot en met de toetsdag. Kies dan ook een toetsdatum.</span></label>';
}
function klasToegangDicht() {
  if (!(typeof gsMaster === 'function' && gsMaster())) return '';
  return '<div class="kaart" style="margin-top:16px"><span class="eyebrow">Klastoegang</span><h3 class="kaartkop" style="margin-top:4px">Klascode dichtzetten</h3>' +
    '<p class="klein" style="margin:0 0 10px">Een klascode met toegang gaat de dag na de toets vanzelf dicht. Wilt u hem eerder dichtzetten? Typ de code hier.</p>' +
    '<div class="rij"><input class="invoer klcode" id="kldicht" maxlength="7" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC234" aria-label="Klascode om dicht te zetten"><button class="knop zacht" id="kldichtknop">Zet dicht</button></div><p class="klein" id="kldichtmeld" role="status" style="margin:8px 0 0"></p></div>';
}
function klasToegangDichtKoppel() {
  const b = $('#kldichtknop'); if (!b) return;
  b.onclick = async () => {
    const code = klCode($('#kldicht').value), m = $('#kldichtmeld');
    if (code.length !== 6) { m.textContent = 'Een klascode heeft 6 tekens.'; return; }
    b.disabled = true; m.textContent = 'Even geduld…';
    try { await klPost({ actie: 'lijst_sluiten', code, master: gsMasterCode() }); m.textContent = 'Klascode ' + code + ' is dicht. Kinderen kunnen er vanaf de volgende keer niet meer mee oefenen.'; }
    catch (e) { m.textContent = foutTekst(e); }
    b.disabled = false;
  };
}

// Gemaakt met tools/kerndoelen.js uit dezelfde koppeling als kerndoelen/koppeling.json. Niet met de hand bewerken.
const KD_TOPO={"bron":"https://www.eerstekamer.nl/nonav/overig/20251121/kerndoelen_en_toelichting_mens_en_2/document","kerndoelen":{"PO-26A":"Wereldbeeld: plekken, landen, werelddelen en landschappen op de kaart","PO-26B":"De aarde als leefomgeving: hoe mens en natuur elkaar beïnvloeden","VO-25A":"Wereldbeeld: ruimtelijke patronen herkennen met kaarten en plaatsnamen","VO-25B":"De aarde als leefomgeving: water, bodem, klimaat en grondstoffen","PO-25C":"De eigen schoolomgeving verkennen vanuit meerdere invalshoeken"},"sets":{"nl-0a":[["PO-26A"],"Nederland: Nederland en de buren","groep 4"],"nl-0b":[["PO-26A"],"Nederland: Noord, oost, zuid en west","groep 4"],"nl-1":[["PO-26A"],"Nederland: De 12 provincies","groep 4-5"],"nl-1-waarom":[["PO-26A","PO-26B"],"Nederland: Waarom is het zo?","groep 4-5"],"nl-2":[["PO-26A"],"Nederland: Provinciehoofdsteden","groep 5"],"nl-2-waarom":[["PO-26A","PO-26B"],"Nederland: Waarom is het zo?","groep 5"],"nl-3a":[["PO-26A"],"Nederland: Grote plaatsen","groep 6-8"],"nl-3b":[["PO-26A"],"Nederland: Waddeneilanden","groep 6-8"],"nl-3c":[["PO-26A"],"Nederland: Streken","groep 6-8"],"nl-3d":[["PO-26A"],"Nederland: Zeeën, meren en zeearmen","groep 6-8"],"nl-3e":[["PO-26A"],"Nederland: Rivieren en kanalen","groep 6-8"],"nl-3g":[["PO-26A","PO-26B"],"Nederland: Landschappen van Nederland","groep 6-8"],"nl-3h":[["PO-26A","PO-26B"],"Nederland: Waarom ligt het daar?","groep 7-8"],"nl-3k":[["PO-26A"],"Nederland: Kaart lezen","groep 5-6"],"nl-3l":[["PO-26A","PO-26B"],"Nederland: Thematische kaarten","groep 7-8"],"nl-3f":[["PO-26A"],"Nederland: Het Koninkrijk der Nederlanden","groep 6-8"],"nl-4-noord-holland":[["PO-26A"],"Nederland: Noord-Holland","groep 7-8"],"nl-4-omgeving-noord-holland":[["PO-26A","PO-26B","PO-25C"],"Nederland: Noord-Holland: landschap, wonen en werken","groep 7-8"],"nl-4-zuid-holland":[["PO-26A"],"Nederland: Zuid-Holland","groep 7-8"],"nl-4-omgeving-zuid-holland":[["PO-26A","PO-26B","PO-25C"],"Nederland: Zuid-Holland: landschap, wonen en werken","groep 7-8"],"nl-4-utrecht":[["PO-26A"],"Nederland: Utrecht","groep 7-8"],"nl-4-omgeving-utrecht":[["PO-26A","PO-26B","PO-25C"],"Nederland: Utrecht: landschap, wonen en werken","groep 7-8"],"nl-4-zeeland":[["PO-26A"],"Nederland: Zeeland","groep 7-8"],"nl-4-omgeving-zeeland":[["PO-26A","PO-26B","PO-25C"],"Nederland: Zeeland: landschap, wonen en werken","groep 7-8"],"nl-4-noord-brabant":[["PO-26A"],"Nederland: Noord-Brabant","groep 7-8"],"nl-4-omgeving-noord-brabant":[["PO-26A","PO-26B","PO-25C"],"Nederland: Noord-Brabant: landschap, wonen en werken","groep 7-8"],"nl-4-limburg":[["PO-26A"],"Nederland: Limburg","groep 7-8"],"nl-4-omgeving-limburg":[["PO-26A","PO-26B","PO-25C"],"Nederland: Limburg: landschap, wonen en werken","groep 7-8"],"nl-4-gelderland":[["PO-26A"],"Nederland: Gelderland","groep 7-8"],"nl-4-omgeving-gelderland":[["PO-26A","PO-26B","PO-25C"],"Nederland: Gelderland: landschap, wonen en werken","groep 7-8"],"nl-4-overijssel":[["PO-26A"],"Nederland: Overijssel","groep 7-8"],"nl-4-omgeving-overijssel":[["PO-26A","PO-26B","PO-25C"],"Nederland: Overijssel: landschap, wonen en werken","groep 7-8"],"nl-4-flevoland":[["PO-26A"],"Nederland: Flevoland","groep 7-8"],"nl-4-omgeving-flevoland":[["PO-26A","PO-26B","PO-25C"],"Nederland: Flevoland: landschap, wonen en werken","groep 7-8"],"nl-4-drenthe":[["PO-26A"],"Nederland: Drenthe","groep 7-8"],"nl-4-omgeving-drenthe":[["PO-26A","PO-26B","PO-25C"],"Nederland: Drenthe: landschap, wonen en werken","groep 7-8"],"nl-4-friesland":[["PO-26A"],"Nederland: Friesland","groep 7-8"],"nl-4-omgeving-friesland":[["PO-26A","PO-26B","PO-25C"],"Nederland: Friesland: landschap, wonen en werken","groep 7-8"],"nl-4-groningen":[["PO-26A"],"Nederland: Groningen","groep 7-8"],"nl-4-omgeving-groningen":[["PO-26A","PO-26B","PO-25C"],"Nederland: Groningen: landschap, wonen en werken","groep 7-8"],"nl-4-waarom":[["PO-26A","PO-26B"],"Nederland: Waarom is het zo?","groep 7-8"],"eu-1-buren":[["PO-26A"],"Europa: Nederland en de buren","groep 7"],"eu-1-west-europa":[["PO-26A"],"Europa: West-Europa","groep 7"],"eu-1-noord-europa":[["PO-26A"],"Europa: Noord-Europa","groep 7"],"eu-1-midden-europa":[["PO-26A"],"Europa: Midden-Europa","groep 7"],"eu-1-zuid-europa":[["PO-26A"],"Europa: Zuid-Europa","groep 7"],"eu-1-zuidoost-europa":[["PO-26A"],"Europa: Zuidoost-Europa","groep 7"],"eu-1-oost-europa":[["PO-26A"],"Europa: Oost-Europa","groep 7"],"eu-1-alle":[["PO-26A"],"Europa: Alle landen van Europa","groep 7"],"eu-1-waarom":[["PO-26A","PO-26B"],"Europa: Waarom is het zo?","groep 7"],"eu-2-buren":[["PO-26A"],"Europa: Hoofdsteden dichtbij","groep 7"],"eu-2-west-europa":[["PO-26A"],"Europa: Hoofdsteden West-Europa","groep 7"],"eu-2-noord-europa":[["PO-26A"],"Europa: Hoofdsteden Noord-Europa","groep 7"],"eu-2-midden-europa":[["PO-26A"],"Europa: Hoofdsteden Midden-Europa","groep 7"],"eu-2-zuid-europa":[["PO-26A"],"Europa: Hoofdsteden Zuid-Europa","groep 7"],"eu-2-zuidoost-europa":[["PO-26A"],"Europa: Hoofdsteden Zuidoost-Europa","groep 7"],"eu-2-oost-europa":[["PO-26A"],"Europa: Hoofdsteden Oost-Europa","groep 7"],"eu-2-alle":[["PO-26A"],"Europa: Alle hoofdsteden van Europa","groep 7"],"eu-2-waarom":[["PO-26A","PO-26B"],"Europa: Waarom is het zo?","groep 7"],"eu-3-steden":[["PO-26A"],"Europa: Grote steden","groep 7-8"],"eu-3-zeeen":[["PO-26A"],"Europa: Zeeën en oceanen","groep 7-8"],"eu-3-meren":[["PO-26A"],"Europa: Meren","groep 7-8"],"eu-3-rivieren":[["PO-26A"],"Europa: Rivieren","groep 7-8"],"eu-3-waarom":[["PO-26A","PO-26B"],"Europa: Waarom is het zo?","groep 7-8"],"eu-4-bergen":[["PO-26A"],"Europa: Gebergtes","groep 7-8"],"eu-4-eilanden":[["PO-26A"],"Europa: Eilanden","groep 7-8"],"eu-4-gebieden":[["PO-26A"],"Europa: Schiereilanden en streken","groep 7-8"],"eu-4-waarom":[["PO-26A","PO-26B"],"Europa: Waarom ligt het daar?","groep 8"],"eu-4-kaart":[["PO-26A"],"Europa: Kaart lezen in Europa","groep 7-8"],"eu-4-thema":[["PO-26A","PO-26B"],"Europa: Thematische kaarten van Europa","groep 7-8"],"eu-5-de-staten":[["VO-25A"],"Europa: Duitsland: deelstaten","brugklas"],"eu-5-de":[["VO-25A"],"Europa: Duitsland: steden","brugklas"],"eu-5-be-prov":[["VO-25A"],"Europa: België: provincies en Brussel","brugklas"],"eu-5-be":[["VO-25A"],"Europa: België: steden","brugklas"],"eu-5-fr":[["VO-25A"],"Europa: Frankrijk: steden","brugklas"],"eu-5-gb":[["VO-25A"],"Europa: Verenigd Koninkrijk: steden","brugklas"],"eu-5-es":[["VO-25A"],"Europa: Spanje: steden","brugklas"],"eu-5-it":[["VO-25A"],"Europa: Italië: steden","brugklas"],"eu-5-waarom":[["VO-25A","VO-25B"],"Europa: Waarom is het zo?","brugklas"],"w-1-delen":[["PO-26A"],"De wereld: De werelddelen","groep 6"],"w-1-oceanen":[["PO-26A"],"De wereld: De oceanen","groep 6"],"w-1-gradennet":[["VO-25A","VO-25B"],"De wereld: Gradennet en tijdzones","brugklas"],"w-2-bekend":[["PO-26A"],"De wereld: Bekende landen","groep 8"],"w-2-europa":[["VO-25A"],"De wereld: Landen van Europa","brugklas"],"w-2-azie":[["VO-25A"],"De wereld: Landen van Azië","brugklas"],"w-2-afrika":[["VO-25A"],"De wereld: Landen van Afrika","brugklas"],"w-2-noord-en-midden-amerika":[["VO-25A"],"De wereld: Landen van Noord- en Midden-Amerika","brugklas"],"w-2-zuid-amerika":[["VO-25A"],"De wereld: Landen van Zuid-Amerika","brugklas"],"w-2-oceanie":[["VO-25A"],"De wereld: Landen van Oceanië","brugklas"],"w-2-waarom":[["VO-25A","VO-25B"],"De wereld: Waarom is het zo?","brugklas"],"w-3-bekend":[["PO-26A"],"De wereld: Bekende hoofdsteden","groep 8"],"w-3-steden":[["PO-26A"],"De wereld: Wereldsteden","groep 8"],"w-3-europa":[["VO-25A"],"De wereld: Hoofdsteden van Europa","brugklas"],"w-3-azie":[["VO-25A"],"De wereld: Hoofdsteden van Azië","brugklas"],"w-3-afrika":[["VO-25A"],"De wereld: Hoofdsteden van Afrika","brugklas"],"w-3-noord-en-midden-amerika":[["VO-25A"],"De wereld: Hoofdsteden van Noord- en Midden-Amerika","brugklas"],"w-3-zuid-amerika":[["VO-25A"],"De wereld: Hoofdsteden van Zuid-Amerika","brugklas"],"w-3-oceanie":[["VO-25A"],"De wereld: Hoofdsteden van Oceanië","brugklas"],"w-3-waarom":[["VO-25A","VO-25B"],"De wereld: Waarom is het zo?","brugklas"],"w-4-rivieren":[["PO-26A"],"De wereld: Rivieren","groep 8"],"w-4-zeeen":[["PO-26A"],"De wereld: Zeeën en golven","groep 8"],"w-4-meren":[["PO-26A"],"De wereld: Meren","groep 8"],"w-4-bergen":[["PO-26A"],"De wereld: Gebergtes","groep 8"],"w-4-gebieden":[["PO-26A"],"De wereld: Woestijnen en landschappen","groep 8"],"w-4-eilanden":[["PO-26A"],"De wereld: Eilanden en schiereilanden","groep 8"],"w-4-waarom":[["PO-26A","PO-26B"],"De wereld: Waarom ligt het daar?","groep 8"],"w-5-staten":[["VO-25A"],"De wereld: De 50 staten","brugklas"],"w-5-steden":[["VO-25A"],"De wereld: Steden in de VS","brugklas"],"w-5-waarom":[["VO-25A","VO-25B"],"De wereld: Waarom is het zo?","brugklas"]}};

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

/* ===== Voorpagina Topo op Niveau =====
   Vaste opbouw van elke vakpagina (zelfde in Rekenen, Taal en Topo; keuze Sander 2-12, "format A"):
   kop zoals op-niveau.nl · hero · filmpje · wat oefent uw kind · zo werkt het (4 vaste kaarten) · zo ziet het eruit (6)
   · voor wie en welke niveaus · aan de slag (alles via op-niveau.nl) · ook Op Niveau (de andere vakken) · voettekst.
   Aanmelden, prijzen, inloggen, scholen, contact en privacy staan op op-niveau.nl. */
const VP = {
  app: 'Topo op Niveau', vak: 'topo',
  basis: 'https://op-niveau.nl/',
  doelgroep: 'groep 4 tot en met de brugklas',
  kop: 'Topografie oefenen op een echte kaart',
  intro: 'Topo op Niveau groeit met uw kind mee, van groep 4 tot en met de brugklas. Uw kind oefent op een echte kaart van Nederland, Europa en de wereld, van grof naar fijn. Door slim herhalen onthoudt uw kind de plekken, ook na de toets. En u zet de overhoring van school met een paar klikken klaar.',
  usp: ['Op een echte kaart', 'Blijvend onthouden', 'De topo van school'],
  film: { src: 'media/uitleg-topo.mp4', poster: 'media/uitleg-topo-poster-v2.jpg', tekst: 'Zo werkt Topo op Niveau, in drie minuten (zonder geluid, met uitleg in beeld).' },
  onderdelen: [
    ['Nederland', 'Provincies, provinciehoofdsteden, grote plaatsen, plaatsen per provincie, wateren, zeeën, eilanden en gebieden.'],
    ['Europa', 'Landen en hoofdsteden per regio, grote steden, zeeën, rivieren, gebergtes, eilanden, de Duitse deelstaten en de Belgische provincies.'],
    ['De wereld', 'Werelddelen en oceanen, landen en hoofdsteden per werelddeel, wereldsteden, rivieren, woestijnen, gebergtes en de staten van Amerika.']
  ],
  werkt: [
    'De app kiest zelf de vragen. Een nieuwe plek begint makkelijk met kiezen, daarna aanwijzen op de kaart en tot slot de naam typen.',
    'Mis? Dan wordt de goede plek oranje op de kaart, met een geheugensteuntje erbij. Kleine spelfoutjes rekenen we goed, met de juiste schrijfwijze.',
    'Weet uw kind een plek twee keer achter elkaar, dan kent het die plek. Daarna komt de plek terug na 2 dagen, 1 week, 2 weken, 1 maand en 2 maanden. Zo kent uw kind de kaart ook na de toets nog.',
    'Per kaart ziet uw kind hoeveel plekken het al kent. Een toets zoals op school: nummers op de kaart, uw kind typt de namen. In de ouderhoek zet u de overhoring van school klaar.'
  ],
  schermen: [
    ['home', 'Kaarten die vollopen', 'Per kaart en per onderdeel ziet uw kind hoe ver het is. Bovenaan staat de overhoring van school, met de dagen tot de toets.'],
    ['aanwijzen', 'Aanwijzen op de kaart', 'Mis? Dan wordt de goede plek oranje, met een geheugensteuntje erbij.'],
    ['schrijven', 'Zelf de naam typen', 'Kleine spelfoutjes rekenen we goed, met de juiste schrijfwijze erbij.'],
    ['toets', 'Een toets zoals op school', 'Nummers op de kaart, uw kind typt de namen. Bij 80% goed volgt een stempel.'],
    ['ouders', 'De ouderhoek', 'Kies een onderdeel, vink aan wat op het werkblad staat en voeg zelf plekken toe.'],
    ['puzzel', 'Zeven spelvormen', 'Ook ontdekken, benoemen, een kaartpuzzel en een snelheidsrace van een minuut.']
  ],
  niveaus: 'Van grof naar fijn: eerst provincies, landen en werelddelen, daarna hoofdsteden en grote plaatsen, en tot slot plaatsen per provincie, rivieren, zeeën en gebergtes. Alles staat open. In de ouderhoek kunt u onderdelen dichtzetten die uw kind nog niet hoeft te leren.',
  ladder: ['Groep 4', 'Groep 5', 'Groep 6', 'Groep 7', 'Groep 8', 'Brugklas']
};
// Alle tien vakken, in dezelfde volgorde en met dezelfde tekst als op op-niveau.nl
const VP_VAKKEN = [
  ['rekenen', 'Rekenen op Niveau', 'Groep 3 tot en met 6 vwo', 'Getallen, verhoudingen, meten en meetkunde, verbanden.', 'https://rekenenopniveau.nl/'],
  ['taal', 'Taal op Niveau', 'Groep 3 tot en met 6 vwo', 'Lezen, woordenschat, spelling en grammatica, met voorleesknop.', 'https://taal-op-niveau.nl/'],
  ['topo', 'Topo op Niveau', 'Groep 4 tot en met de brugklas', 'Nederland, Europa en de wereld op een echte kaart.', 'https://topoopniveau.nl/'],
  ['engels', 'Engels op Niveau', 'Groep 3 tot en met 6 vwo', 'Woorden, grammatica, lezen en luisteren, met een Britse voorleesstem.', 'https://engelsopniveau.nl/'],
  ['lezen', 'Begrijpend Lezen op Niveau', 'Groep 3 tot en met 6 vwo', 'Teksten begrijpen met vaste leesstrategieën, stap voor stap.', 'https://op-niveau.nl/begrijpend-lezen/uitleg/'],
  ['natuur', 'Natuur & Techniek op Niveau', 'Groep 3 tot en met klas 3', 'Planten, dieren, het lichaam, techniek en proefjes om zelf te doen.', 'https://natuurentechniekopniveau.nl/uitleg/'],
  ['burgerschap', 'Burgerschap op Niveau', 'Groep 3 tot en met 6 vwo', 'Samenleven, democratie, rechten en mediawijsheid.', 'https://burgerschapopniveau.nl/uitleg/'],
  ['geschiedenis', 'Geschiedenis op Niveau', 'Groep 5 tot en met klas 3', 'De tien tijdvakken en de canon, met tijdlijnen en bronnen.', 'https://geschiedenisopniveau.nl/uitleg/'],
  ['verkeer', 'Verkeer op Niveau', 'Groep 3 tot en met klas 4', 'Borden, voorrang en veilig fietsen, tot verkeersexamen en brommertheorie.', 'https://verkeeropniveau.nl/uitleg/'],
  ['typen', 'Typen op Niveau', 'Groep 5 tot volwassen', 'Blind typen met tien vingers, tot het typdiploma.', 'https://typenopniveau.nl/']
];
// Vier vaste kaarten "Zo werkt het" (koppen en iconen zijn in elk vak gelijk)
const VP_WERKT = [
  ['Groeit met uw kind mee', '<path d="M4 18h4v-4h4v-4h4V6h4"/><path d="M16 6h4v4"/>'],
  ['Leren van fouten', '<path d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/><path d="M9.5 19h5M10.5 21.5h3"/>'],
  ['Blijvend onthouden', '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 3v5h5"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 21v-5h-5"/>'],
  ['Zelf zien dat je groeit', '<path d="M4 20h16"/><path d="M7 16v-3M12 16V9M17 16V5"/>']
];
const vpIcoon = d => '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
// Slimme Start: een kwartier oefenen dat de app zelf kiest, op het startscherm van Op Niveau (op-niveau.nl/app en de app)
function vpSlim() {
  const vak = VP.app.replace(' op Niveau', ''), typen = VP.vak === 'typen';
  return `<div class="kaart vpslim"><div class="vpslimkop"><span class="vpslimic" aria-hidden="true"><svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="22" r="14" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M20 22V14M20 22l6 4M15 4h10" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg></span>
     <div><span class="eyebrow vpslimey">Nieuw</span><h3>Slimme Start: de app kiest wat uw kind oefent</h3></div></div>
     <p>Met Slimme Start kiest de app zelf wat uw kind het beste kan oefenen. Uw kind oefent ${typen ? 'met de toetsen die nog lastig zijn' : 'met vragen die het bijna kan, en met vragen die het eerder fout had'}. Een klokje laat zien hoeveel minuten er nog over zijn.</p>
     <ul><li><b>Slimme Start bij ${esc(vak)}:</b> 15 minuten oefenen in dit vak.</li>
      <li><b>Slimme Start voor alle vakken:</b> 20 minuten. Eerst 10 minuten herhalen in het vak waar het meeste klaarstaat om te herhalen, daarna 10 minuten nieuwe stof in een ander vak.</li>
      <li><b>Niveau en voortgang:</b> op het startscherm ziet uw kind per vak het niveau (van 1 tot 12), hoeveel procent het al op weg is naar het volgende niveau, en per onderdeel een cirkel die zich vult.</li></ul>
     <p class="klein zacht">U vindt Slimme Start op het startscherm van Op Niveau: <a href="https://op-niveau.nl/app/">op-niveau.nl/app</a>.</p></div>`;
}

function vpNaar(id) { const d = $('#' + id); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

function schVoorpagina() {
  const b = VP.basis;
  band(esc(VP.app) + ' · ' + esc(VP.doelgroep), esc(VP.kop), esc(VP.intro),
    '<div class="rij vpknoppen"><a class="knop groot oranje" href="' + b + 'account.html?aanmelden=1">Probeer 7 dagen gratis</a><a class="knop groot turkoois" href="https://op-niveau.nl/demo/?vak=topo">Probeer een paar vragen</a><button class="knop groot paars" id="vpFilmknop" type="button">▶ Bekijk het filmpje</button></div>' +
    '<ul class="vpusp">' + VP.usp.map(u => '<li>' + esc(u) + '</li>').join('') + '</ul>');
  app().innerHTML = '<main class="vp">' +
    '<section class="vpblok" id="filmpje"><div class="vpin vpfilmblok"><span class="eyebrow">Het filmpje</span><h2>Zo werkt ' + esc(VP.app) + '</h2>' +
    '<figure class="vpfilm kaart"><video controls preload="metadata" playsinline poster="' + VP.film.poster + '" width="1600" height="900"><source src="' + VP.film.src + '" type="video/mp4"></video><figcaption>' + esc(VP.film.tekst) + '</figcaption></figure></div></section>' +
    '<section class="vpblok vpgrijs"><div class="vpin"><span class="eyebrow">Wat oefent uw kind?</span><h2>Drie kaarten, laag voor laag</h2>' +
    '<div class="vponderdelen">' + VP.onderdelen.map(([t, x]) => '<div class="kaart vponderdeel"><h3>' + esc(t) + '</h3><p>' + esc(x) + '</p></div>').join('') + '</div></div></section>' +
    '<section class="vpblok" id="zo-werkt-het"><div class="vpin"><span class="eyebrow">Zo werkt het</span><h2>Elke app werkt op dezelfde slimme manier</h2>' +
    '<div class="vpkenmerken">' + VP_WERKT.map(([t, ic], i) => '<div class="kaart vpkenmerk"><span class="vpicoon">' + vpIcoon(ic) + '</span><h3>' + esc(t) + '</h3><p>' + esc(VP.werkt[i]) + '</p></div>').join('') + '</div>' + vpSlim() + '</div></section>' +
    '<section class="vpblok vpgrijs" id="zo-ziet-het-eruit"><div class="vpin"><span class="eyebrow">Zo ziet het eruit</span><h2>Een kijkje in de app</h2>' +
    '<div class="vpschermen">' + VP.schermen.map(([f, t, x], i) => '<figure class="kaart"><img src="voorpagina/' + f + '.jpg" alt="' + esc(t) + '" loading="lazy" width="960" height="745"><figcaption><b>' + (i + 1) + '. ' + esc(t) + '</b>' + esc(x) + '</figcaption></figure>').join('') + '</div></div></section>' +
    '<section class="vpblok"><div class="vpin"><span class="eyebrow">Voor wie en welke niveaus?</span><h2>Van ' + esc(VP.doelgroep) + '</h2>' +
    '<p class="vplead">' + esc(VP.niveaus) + '</p><ol class="vpladder" aria-label="Voor wie">' + VP.ladder.map((g, i) => '<li><b>' + (i + 1) + '</b><span>' + esc(g) + '</span></li>').join('') + '</ol></div></section>' +
    '<section class="vpblok vpgrijs" id="aan-de-slag"><div class="vpin"><div class="kaart vpstartblok"><div><span class="eyebrow">Aan de slag</span><h2>Probeer 7 dagen gratis</h2>' +
    '<p>U regelt alles op op-niveau.nl: een ouderaccount maken, een of meer apps kiezen en uw kind toevoegen. De eerste 7 dagen zijn gratis. Alle prijzen vindt u op op-niveau.nl. Uw kind heeft geen e-mailadres of wachtwoord nodig: na het inloggen koppelt u het apparaat met een QR-code of link.</p>' +
    '<p class="klein">Bent u leerkracht? <a href="#docent" id="vpdocent">Maak een klascode</a> voor de plekken van uw overhoring. Daarvoor heeft u geen account nodig.</p></div>' +
    '<div class="rij vprij"><a class="knop oranje" href="' + b + 'account.html?aanmelden=1">Aanmelden</a><a class="knop zacht" href="' + b + 'prijzen.html">Prijzen</a><a class="knop zacht" href="' + b + 'account.html">Inloggen</a></div>' + (typeof winkelKnoppen === 'function' && winkelKnoppen() ? '<p class="klein" style="margin:14px 0 6px">Of download de gratis app Op Niveau:</p>' + winkelKnoppen() : '') + '</div></div></section>' +
    '<section class="vpblok"><div class="vpin"><span class="eyebrow">Ook Op Niveau</span><h2>Combineer met een andere app</h2>' +
    '<div class="vpzussen">' + VP_VAKKEN.filter(v => v[0] !== VP.vak).map(([k, n, g, x, u]) => '<a class="kaart vpzuskaart" data-vak="' + k + '" href="' + u + '"><span class="eyebrow">' + esc(g) + '</span><h3>' + esc(n) + '</h3><p>' + esc(x) + '</p><b>Meer over ' + esc(n.replace(' op Niveau', '')) + ' →</b></a>').join('') + '</div>' +
    '<div class="kaart vpstart"><div><h3>Al een account?</h3><p class="zacht">Log in op op-niveau.nl. Daar koppelt u ook de iPad of laptop van uw kind, met een QR-code of link.</p><p class="klein zacht">Heb je een koppelcode of een klascode van school? <a href="#" id="vpKoppel">Typ hem hier in</a>.</p></div><a class="knop oranje" href="' + b + 'account.html">Inloggen</a></div>' + installLink() +
    '</div></section></main>';
  $('#vpKoppel').onclick = e => { e.preventDefault(); go('gezinKoppel'); };
  $('#vpFilmknop').onclick = () => vpNaar('filmpje');
}

// ===== Uitlegfilmpjes (zoals Rekenen PR 179, thread 17) =====
// De filmpjes staan op media.op-niveau.nl/uitleg/films (sinds 29-12, eigen media-site; één plek voor alle vakken). films.json geeft {id,vak,groep,titel},
// koppeling.json per vak: film-id -> lijst set-id's (in Topo is een set het leerdoel). Lukt het laden niet (offline,
// nog geen films), dan is er gewoon geen filmknop. Wat het kind bekeken heeft, blijft alleen op dit apparaat (localStorage).
// Adaptief: na 2 fouten in dezelfde set in één ronde een kaartje "Bekijk de uitleg" (nooit verplicht, hoogstens 1x per dag per set).
// Geen inline onclick (CSP): knoppen met data-film, één luisteraar op document.
const FILM_BASIS = 'https://media.op-niveau.nl/uitleg/films/', FILM_VAK = 'topo', FILM_SLEUTEL = 'opn-films-' + FILM_VAK, FILM_FOUTEN = 2;
let FILMS = null;   // null = nog niet geladen, false = niet beschikbaar, anders {lijst, perSet, perId}
function filmsLaden() {
  if (FILMS !== null || filmsLaden.bezig || typeof fetch !== 'function') return; filmsLaden.bezig = true;
  const haal = f => fetch(FILM_BASIS + f, { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject(r.status));
  Promise.all([haal('films.json'), haal('koppeling.json')]).then(([lijst, kop]) => {
    const k = (kop && kop[FILM_VAK]) || {}, perSet = {}, perId = {};
    const eigen = (Array.isArray(lijst) ? lijst : []).filter(f => f && f.vak === FILM_VAK && /^[a-z0-9-]+$/.test(f.id || '') && f.titel);
    eigen.forEach(f => { perId[f.id] = f; (Array.isArray(k[f.id]) ? k[f.id] : []).forEach(sid => { if (/^[a-z0-9-]+$/.test(sid)) (perSet[sid] = perSet[sid] || []).push(f); }); });
    FILMS = eigen.length ? { lijst: eigen, perSet, perId } : false;
  }).catch(() => { FILMS = false; }).finally(() => { filmsLaden.bezig = false; filmKaartVullen(); });
}
const filmLocal = () => { try { return JSON.parse(localStorage.getItem(FILM_SLEUTEL)) || {}; } catch (e) { return {}; } };
function filmLocalZet(f) { const d = filmLocal(); f(d); try { localStorage.setItem(FILM_SLEUTEL, JSON.stringify(d)); } catch (e) { } }
const filmDag = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
const filmUrl = (f, ext) => FILM_BASIS + FILM_VAK + '/' + f.id + ext;
const filmVoorSet = sid => { const l = FILMS && FILMS.perSet[sid]; return l && l.length ? l[0] : null; };
// Het filmpje staat meteen als beeld (poster): één tik en het speelt af (wens Sander 25-12). Geen knop of venster meer.
const filmVideo = f => '<video class="filmvideo" controls playsinline preload="none" crossorigin="anonymous" data-uitleg="' + f.id + '" aria-label="Uitlegfilmpje: ' + esc(f.titel) + '" poster="' + filmUrl(f, '-poster.jpg') + '"><source src="' + filmUrl(f, '.mp4') + '" type="video/mp4"><track kind="captions" srclang="nl" label="Nederlands" src="' + filmUrl(f, '.vtt') + '" default></video>';
document.addEventListener('play', e => {
  const v = e.target; if (!v || !v.dataset || !v.dataset.uitleg) return;
  try { aoedeStop(); } catch (x) { }
  document.querySelectorAll('video').forEach(w => { if (w !== v) try { w.pause(); } catch (x) { } });
  const id = v.dataset.uitleg; filmLocalZet(x => { x.b = Object.assign({}, x.b, { [id]: 1 }); });
}, true);
const filmKnop = (f, tekst, sid) => '<button class="knop zacht klein" type="button" data-film="' + f.id + '"' + (sid ? ' data-filmset="' + sid + '"' : '') + '>▶ ' + tekst + '</button>';
// kaartje onder de feedback na een fout (spel.js antwoord): pas bij de 2e fout in dezelfde set in deze ronde
function filmNaFout() {
  if (!FILMS || !R || !R.set || ['toets', 'start', 'race'].indexOf(R.m) >= 0) return '';
  if (filmIsHerhaling()) return filmHulp();   // herhaling: meteen bij de eerste fout, als hulpknop
  R.setFout = (R.setFout || 0) + 1; if (R.setFout < FILM_FOUTEN) return '';
  const f = filmVoorSet(R.set.id); if (!f) return '';
  const d = filmLocal(); if (d.a && d.a[R.set.id] === filmDag()) return '';
  filmLocalZet(x => { x.a = Object.assign({}, x.a, { [R.set.id]: filmDag() }); });
  return '<div class="filmkaart"><span class="eyebrow">Uitlegfilmpje</span><p class="klein">In het filmpje "' + esc(f.titel) + '" zie je hoe je ze onthoudt.</p><div class="filmbeeld">' + filmVideo(f) + '</div></div>';
}
// knop op het setscherm, bij "Zo onthoud je ze"
function filmBijSet(set) { const f = FILMS && filmVoorSet(set.id); return f ? '<div class="filmbeeld">' + filmVideo(f) + '</div>' : ''; }
function filmOpen(id) {
  const f = FILMS && FILMS.perId[id]; if (!f) return;
  try { aoedeStop(); } catch (e) { }
  filmSluit(); const terug = document.activeElement;
  const laag = document.createElement('div'); laag.className = 'filmlaag'; laag.id = 'filmLaag';
  laag.setAttribute('role', 'dialog'); laag.setAttribute('aria-modal', 'true'); laag.setAttribute('aria-label', f.titel);
  laag.innerHTML = '<div class="filmvak"><h2>' + esc(f.titel) + '</h2><video controls playsinline preload="metadata" crossorigin="anonymous" poster="' + filmUrl(f, '-poster.jpg') + '"><source src="' + filmUrl(f, '.mp4') + '" type="video/mp4"><track kind="captions" srclang="nl" label="Nederlands" src="' + filmUrl(f, '.vtt') + '" default></video>' +
    '<div class="rij" style="justify-content:flex-end;margin-top:12px"><button class="knop zacht" type="button" id="filmDicht">Sluiten</button></div></div>';
  laag.addEventListener('click', e => { if (e.target === laag || e.target.id === 'filmDicht') filmSluit(); });
  laag._terug = terug; document.body.appendChild(laag); document.body.classList.add('filmopen');
  const v = laag.querySelector('video'); v.addEventListener('play', () => filmLocalZet(x => { x.b = Object.assign({}, x.b, { [id]: 1 }); }), { once: true });
  try { v.focus(); } catch (e) { }
}
function filmSluit() {
  const l = document.getElementById('filmLaag'); if (!l) return;
  try { l.querySelector('video').pause(); } catch (e) { }
  l.remove(); document.body.classList.remove('filmopen'); try { l._terug && l._terug.focus(); } catch (e) { }
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('filmLaag')) filmSluit(); });
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-film]'); if (b) filmOpen(b.dataset.film); });
// kaart op het beginscherm met alle Topo-filmpjes (gevuld zodra de lijst geladen is)
function filmKaartHtml() {
  if (!FILMS) return '';
  const b = filmLocal().b || {};
  return '<div class="kaart"><h3 class="kaartkop">Uitlegfilmpjes</h3><p class="klein" style="margin:0 0 10px">Korte filmpjes die laten zien hoe je de kaart onthoudt.</p><div class="filmrij">' +
    FILMS.lijst.map(f => '<div class="filmtegel">' + filmVideo(f) + '<span><b>' + esc(f.titel) + '</b>' + (b[f.id] ? '<small>✓ bekeken</small>' : '') + '</span></div>').join('') + '</div></div>';
}
function filmKaartVullen() { const el = document.getElementById('filmKaart'); if (el) el.innerHTML = filmKaartHtml(); }

// ===== Filmpjes terug in de app (Sander 29-12, "Ja, alle drie"; zoals src/kijkvraag.js in de motorvakken) =====
// 1. Kijkvraag: is een filmpje met vragen (films.json, veld vragen: 'vraag|goed|fout[|fout[|fout]]|seconde|uitleg') uitgekeken,
//    dan volgt één vraag over wat er te zien was. Bij een fout: een knop om terug te kijken vanaf die seconde.
//    Vragen vlak na een filmpje helpen beter onthouden (Szpunar, Khan en Schacter 2013). Het antwoord blijft op dit apparaat.
// 2. Herhaling (Herhaling van vandaag, Foutenbank): de plek komt terug zonder filmpje (zelf ophalen, Roediger en Karpicke 2006).
//    Gaat die fout, dan staat het filmpje van het onderdeel erbij achter een hulpknop (hoogstens 1x per dag per onderdeel).
// Topo heeft geen proefgroepen: de meting doen de motorvakken.
function kvLees(s) {
  const p = String(s == null ? '' : s).split('|').map(x => x.trim()), n = p.length;
  if (n < 5 || n > 7 || !p[0] || !p[1]) return null;
  const sec = Number(p[n - 2]), fout = p.slice(2, n - 2).filter(Boolean);
  if (!fout.length || fout.length !== n - 4 || !(sec >= 0) || fout.includes(p[1])) return null;
  return { vraag: p[0], goed: p[1], fout, sec: Math.floor(sec), uitleg: p[n - 1] };
}
const kvVragen = f => (f && Array.isArray(f.vragen) ? f.vragen : []).map(kvLees).filter(Boolean);
const kvTijd = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
// om de beurt (lokaal geteld per filmpje): wie opnieuw kijkt, krijgt een andere vraag
function kvKies(f) {
  const l = kvVragen(f); if (!l.length) return null;
  const k = (filmLocal().k || {})[f.id] || 0; filmLocalZet(x => { x.k = Object.assign({}, x.k, { [f.id]: k + 1 }); });
  return l[k % l.length];
}
document.addEventListener('ended', e => {
  const v = e.target; if (!v || !v.dataset || !v.dataset.uitleg || !v.parentNode) return;
  const f = FILMS && FILMS.perId[v.dataset.uitleg]; if (!f || v.parentNode.querySelector('.kijkvraag')) return;
  const q = kvKies(f); if (!q) return;
  const mix = [{ t: q.goed, goed: true }].concat(q.fout.map(t => ({ t, goed: false }))).map(o => [Math.random(), o]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const blok = document.createElement('div'); blok.className = 'kijkvraag'; blok.setAttribute('role', 'group'); blok.setAttribute('aria-label', 'Kijkvraag');
  blok.innerHTML = '<span class="eyebrow">Kijkvraag</span><p class="kvvraag">' + esc(q.vraag) + '</p><div class="kvopties">' +
    mix.map((o, i) => '<button class="knop zacht klein kvoptie" type="button" data-kv="' + i + '"><b>' + 'ABCD'[i] + '</b> ' + esc(o.t) + '</button>').join('') + '</div><div class="kvfb" aria-live="polite"></div>';
  blok._kv = { q, mix, v }; v.parentNode.appendChild(blok);
  try { if (R && R.m === 'oef' && document.body.contains(blok)) R.mcRij = (R.mcRij || 0) + 1; } catch (x) { }   // telt als meerkeuze: nooit 3x achter elkaar
  try { blok.querySelector('.kvoptie').focus({ preventScroll: true }); } catch (x) { }
}, true);
document.addEventListener('click', e => {
  const b = e.target && e.target.closest && e.target.closest('.kvoptie'); if (!b) return;
  const blok = b.closest('.kijkvraag'), x = blok && blok._kv; if (!x || blok.dataset.klaar) return; blok.dataset.klaar = '1';
  const o = x.mix[+b.dataset.kv]; if (!o) return;
  blok.querySelectorAll('.kvoptie').forEach((k, i) => { k.disabled = true; if (x.mix[i].goed) k.classList.add('kvgoed'); else if (k === b) k.classList.add('kvfout'); });
  const fb = blok.querySelector('.kvfb');
  fb.innerHTML = o.goed ? '<p><b>Goed gezien!</b> ' + esc(x.q.uitleg) + '</p>' : '<p><b>Het goede antwoord is: ' + esc(x.q.goed) + '.</b> ' + esc(x.q.uitleg) + '</p><p><button class="knop zacht klein kvterug" type="button">Kijk terug vanaf ' + kvTijd(x.q.sec) + '</button></p>';
  const t = fb.querySelector('.kvterug'); if (t) t.addEventListener('click', () => { try { x.v.currentTime = x.q.sec; x.v.play(); } catch (y) { } });
});
// herhaling: het onderdeel (set) van deze plek dat een filmpje heeft
function filmSetVanPlek(g, id) { if (!FILMS || !g || !g.lagen) return null; for (const l of g.lagen) for (const s of l.sets) if (s.items.indexOf(id) >= 0 && filmVoorSet(s.id)) return s; return null; }
function filmHulp() {
  const s = filmSetVanPlek(R.g, R.id); if (!s) return '';
  const f = filmVoorSet(s.id), d = filmLocal(); if (d.a && d.a[s.id] === filmDag()) return '';
  filmLocalZet(x => { x.a = Object.assign({}, x.a, { [s.id]: filmDag() }); });
  return '<details class="filmkaart filmhulp"><summary class="knop zacht klein">Hulp: bekijk het filmpje "' + esc(f.titel) + '"</summary><div class="filmbeeld">' + filmVideo(f) + '</div></details>';
}
const filmIsHerhaling = () => !!(R && R.set && /^(herhaal|fouten)-/.test(R.set.id || ''));

// ===== Op Niveau-app: dit vak op het startscherm · © 2026 Op Niveau =====
// Voortgang die mee teruggaat naar het startscherm (alleen getallen) en hoe Slimme Start begint. Zie opnapp.js.
// d = procent gekend per kaart (Nederland, Europa, Wereld).
// Niveau op de schaal 1 t/m 12 van Op Niveau: elk onderdeel hoort bij een groep (GROEP_RICHTLIJN), groep 3 = niveau 1,
// groep 8 = niveau 6, brugklas = niveau 7. Het niveau is het laagste niveau met onderdelen die nog niet voor 80% gekend zijn;
// p = hoeveel van dat niveau al gekend is.
const OPN_VAK = {
  id: 'topo', naam: 'Topo',
  niveauVan(sid) { const g = groepVan(sid); if (!g) return 0; if (/brugklas/.test(g)) return 7; const m = /groep (\d+)/.exec(g); return m ? Math.max(1, +m[1] - 2) : 0; },
  voortgang() {
    if (typeof S === 'undefined' || !S || !S.naam) return null;
    const d = GEBIEDEN.map(G => (DATA[G.id] && !S.dicht[G.id]) ? pctGekend(idsVanGebied(DATA[G.id])) : 0);
    const per = {};
    for (const G of GEBIEDEN) { const g = DATA[G.id]; if (!g || S.dicht[G.id]) continue;
      for (const l of g.lagen) for (const s of l.sets) { if (setDicht(g, s)) continue; const n = this.niveauVan(s.id); if (n) (per[n] = per[n] || []).push(pctGekend(setIds(s))); } }
    const nivs = Object.keys(per).map(Number).sort((a, b) => a - b);
    let n = nivs.find(x => per[x].some(p => p < 80)) || nivs[nivs.length - 1] || 1;
    const p = per[n] ? per[n].reduce((a, b) => a + b, 0) / per[n].length : 0;
    return { n, p, d, h: this.dueSets().length };   // h telt kaartsets (zoals leerdoelen in de andere vakken), niet losse plekken: anders wint Topo altijd de Slimme Start (25-12)
  },
  // sets met plekken die vandaag terug moeten komen (slim herhalen 2d/1w/2w/1m/2m), meeste eerst
  dueSets() {
    const uit = [];
    for (const G of GEBIEDEN) { const g = DATA[G.id]; if (!g || S.dicht[G.id]) continue;
      for (const l of g.lagen) for (const s of l.sets) { if (setDicht(g, s)) continue; const due = s.waarom ? s.waarom.map(w => w.id).filter(id => isDue(vk(s, id))) : s.items.filter(isDue); if (due.length) uit.push({ g, s, due }); } }
    return uit.sort((a, b) => b.due.length - a.due.length);
  },
  // Slimme Start deel 1 (herhalen): de set met de meeste plekken om te herhalen, alleen die plekken; anders gewoon slim oefenen
  // Een waarom-, kaartlees- of themaset (set.waarom) start altijd met die vragen (vorm 'waarom'), nooit als gewone aanwijsronde:
  // anders kwamen de plekken van die set (de provincies) steeds terug en telde er niets mee, zodat de set nooit af kwam (Sander 1-1-2027).
  start(g, s, extra) { startSpel(g, Object.assign({}, s, { auto: 1 }, extra || {}), s.waarom ? 'waarom' : 'oef'); },
  herhaal() { const x = this.dueSets()[0]; if (x) this.start(x.g, x.s, x.s.waarom ? { alleen: x.due } : { items: x.due }); else this.slim(); },
  // Slimme Start: de ronde is klaar, maar het blok van 10 minuten loopt nog (opnapp.js opnSlimNaRonde): verder in hetzelfde
  // gebied met de aanbevolen set (nieuwe plekken), zodat het geen herhaling van dezelfde plekken wordt.
  // Koos het kind zelf een set (ook een lager niveau) of een spel, dan blijft het daarop tot het zelf iets anders kiest
  // (Sander 28-12). Een gekozen deel ervan (Planning, Foutenbank) gaat verder met de hele set.
  verder(r) { const g = r && r.g; startSpel.mcRij = (r && r.mcRij) || 0;
    if (g && r.set && !r.set.auto && !/^(herhaal|fouten)-/.test(r.set.id || '') && !S.dicht[g.id] && !setDicht(g, r.set)) {
      const heel = g.lagen.flatMap(l => l.sets).find(x => x.id === r.set.id) || r.set;
      startSpel(g, heel, ['oef', 'ont', 'aan', 'ben', 'schr', 'zet', 'waarom'].includes(r.m) ? r.m : 'oef'); return; }
    const s = g && !S.dicht[g.id] && aanbevolen(g); if (s) this.start(g, s); else this.slim(); },
  slim() {
    for (const G of GEBIEDEN) { const g = DATA[G.id]; if (!g || S.dicht[G.id]) continue; const s = aanbevolen(g); if (s) { this.start(g, s); return; } }
  },
  // Gratis instaptoets in de app (zie opnapp.js): een anonieme toestand op dit apparaat ('Gast'), de instaptoets van Nederland,
  // daarna dicht. Uitslag: het niveau (1 t/m 12) van de laag waar het kind kan beginnen.
  test: {
    wat: 'instaptoets', uitslagScherm: 'spel',
    heeftAccount() { return !!(S.gezin || (typeof gsMaster === 'function' && gsMaster()) || (typeof klasToegang === 'function' && klasToegang())); },   // klastoegang telt als toegang
    isTest() { return !!S.opnTest; },
    start() { S = Object.assign(nieuweToestand(), { naam: 'Gast', opnTest: true }); bewaar(); topoGroepKiezen(); },
    klaar() { return !!(S.opnTest && S.start && S.start.nl); },
    mag(scherm) { return scherm === 'spel'; },
    uitslag() {
      const g = DATA.nl, laag = g.lagen.find(l => l.nr === S.start.nl.laag) || g.lagen[0];
      const ns = laag.sets.map(x => OPN_VAK.niveauVan(x.id)).filter(Boolean), laagste = ns.length ? Math.min(...ns) : 1;
      // alles goed: minstens het niveau van de eigen groep (groep 5 = 3, klas 1 = 7), anders kwam niemand hoger dan 5 (controle 1-1-2027)
      const n = S.start.nl.alles ? Math.max(laagste, Math.min(7, (S.groep || 3) - 2)) : laagste;
      return { n, delen: [['Nederland, begin bij', laag.naam]] };
    }
  }
};

// Leerlingdossier: dezelfde getallen gaan bij het opslaan mee naar de server (alleen getallen, geen naam), zodat het
// startscherm, het ouderportaal en de leerkracht alle vakken samen kunnen laten zien. od = aantal oefendagen (5 min of meer).
function opnDossierVak() {
  try {
    const v = OPN_VAK.voortgang(); if (!v || !v.n) return null;
    const dag = (typeof S !== 'undefined' && S && S.dag) || {};
    return { n: v.n, p: Math.round(v.p || 0), d: (v.d || []).map(x => Math.round(x || 0)), h: v.h || 0, od: Object.values(dag).filter(s => s >= 300).length };
  } catch (e) { return null; }
}

// Instaptoets in de app: eerst de groep kiezen (zoals in de andere vakken). De toets vraagt dan geen lagen die pas
// in een hogere groep aan bod komen. Groep 3 krijgt alleen Mijn eerste kaart (laag 0), groep 4 ook Provincies;
// middelbare school = alles. Groep 3 en 4 zien eerst een korte uitleg die vanzelf wordt voorgelezen (grote ronde 22-12).
const TOPO_INTRO_JONG = ['We kijken wat je al kent.', 'Tik op het goede antwoord.', 'Weet je het niet zeker? Kies wat jij denkt.', 'Fout is niet erg.'];
function topoInstapStart(g) {
  const maxNiv = g <= 3 ? 1 : Math.max(2, g - 2);
  if (g > 4) { startInstap(DATA.nl, maxNiv); return; }
  SCHERM = 'spel'; document.body.dataset.scherm = 'spel';
  app().innerHTML = '<div class="wrap smal"><div class="kaart instapjong"><span class="eyebrow">Instaptoets</span><h1 style="font-size:26px;margin:6px 0 12px">Wat ken je al?</h1>' +
    TOPO_INTRO_JONG.map(z => '<p style="font-size:20px;margin:6px 0">' + esc(z) + '</p>').join('') +
    '<div class="rij" style="flex-wrap:wrap;gap:10px;margin-top:14px"><button class="knop" type="button" id="instapBegin">Begin</button><button class="knop zacht" type="button" id="instapLees">🔊 Lees voor</button></div></div></div>';
  const lees = () => { try { zegNu(TOPO_INTRO_JONG.join(' ')); } catch (e) { } };
  $('#instapLees').onclick = lees; $('#instapBegin').onclick = () => { try { if (typeof aoedeStop === 'function') aoedeStop(); } catch (e) { } startInstap(DATA.nl, maxNiv); };
  setTimeout(() => { if (document.querySelector('.instapjong')) lees(); }, 500);
}
function topoGroepKiezen() {
  SCHERM = 'spel'; document.body.dataset.scherm = 'spel'; try { profiel(); band(''); } catch (e) { }
  // Groep al gekozen in de app (OPN_GROEP 3-14, zie opnapp.js): die knop staat dan klaar
  const vk = globalThis.OPN_GROEP ? Math.min(9, OPN_GROEP) : 0;
  // Eén instap: de groep komt uit de app, dus niet opnieuw vragen
  if (vk >= 3) { S.groep = vk; bewaar(); topoInstapStart(vk); return; }
  const knop = (g, t) => '<button class="knop' + (g === vk ? '' : ' zacht') + '" type="button" data-groep="' + g + '">' + t + '</button>';
  app().innerHTML = '<div class="wrap smal"><div class="kaart"><span class="eyebrow">Instaptoets</span><h1 style="font-size:26px;margin:6px 0 12px">In welke groep zit je?</h1>' +
    '<p class="klein zacht">Dan krijg je alleen vragen die bij jouw groep passen.</p><div class="rij" style="flex-wrap:wrap;gap:10px;margin-top:12px">' +
    [3, 4, 5, 6, 7, 8].map(g => knop(g, 'Groep ' + g)).join('') + knop(9, 'Middelbare school') + '</div></div></div>';
  app().querySelectorAll('[data-groep]').forEach(b => b.onclick = () => {
    const g = +b.dataset.groep; S.groep = g; bewaar(); topoInstapStart(g);
  });
  const klaar = app().querySelector('[data-groep="' + vk + '"]'); if (klaar) klaar.focus();
}
