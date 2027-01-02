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
