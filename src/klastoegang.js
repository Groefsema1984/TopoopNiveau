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
