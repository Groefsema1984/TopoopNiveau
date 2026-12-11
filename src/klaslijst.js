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
      const g = DATA[lijst.gebied]; const items = (lijst.items || []).filter(i => g && g.items[i]);
      if (!items.length) throw new Error('Deze lijst heeft geen plekken die Topo op Niveau kent.');
      const id = 'k-' + code, oud = S.overhoringen.find(o => o.id === id);
      if (oud && !oud.weg) { meld.textContent = 'Deze overhoring staat er al.'; knop.disabled = false; return; }
      const o = { id, naam: String(lijst.naam || 'Overhoring van school').slice(0, 60), datum: lijst.datum || '', gebied: lijst.gebied, items, u: Date.now() };
      if (oud) Object.assign(oud, o, { weg: false, klaar: false }); else S.overhoringen.push(o);
      bewaar(); piep('goed'); toast('De overhoring staat klaar'); go('home');
    } catch (e) { meld.textContent = e.message; knop.disabled = false; }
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
    '<div class="rij" style="margin:10px 0"><button class="knop klein zacht" id="klalle">Alles aan</button><button class="knop klein zacht" id="klgeen">Alles uit</button><input class="invoer" id="klzoek" placeholder="Zoek een plek om toe te voegen" style="max-width:320px;font-size:16px"></div><div class="vinkjes" id="klvk"></div>' +
    '<div class="rij" style="margin-top:12px"><input class="invoer" id="klnaam" placeholder="Naam, bijv. Topo blok 3" maxlength="60" style="max-width:420px;font-size:16px"><label class="klein">Toetsdatum <input type="date" id="kldatum" class="invoer" style="width:auto;font-size:16px;padding:8px"></label><button class="knop" id="klmaak">Maak klascode</button></div>' +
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
  $('#klmaak').onclick = async () => {
    if (!gekozen.size) { toast('Kies eerst plekken'); return; }
    if (gekozen.size > KL_MAX) { toast('Kies hooguit ' + KL_MAX + ' plekken'); return; }
    const b = $('#klmaak'); b.disabled = true; uit.innerHTML = '<p class="klein">Even geduld…</p>';
    try {
      const r = await klPost({ actie: 'lijst_maken', lijst: { naam: $('#klnaam').value.trim() || 'Overhoring van school', datum: $('#kldatum').value || '', gebied: kg.value, items: [...gekozen] } });
      const tot = nlDatum(String(r.verloopt).slice(0, 10)), link = 'https://topoopniveau.nl/?klas=' + r.code;
      uit.innerHTML = '<div class="klcodeuit"><span class="klein">Klascode</span><b>' + esc(r.code) + '</b><span class="klein">Geldig tot ' + esc(tot) + ' · ' + gekozen.size + ' plekken</span></div>' +
        '<p class="klein" style="margin:10px 0 4px">Zet de code op het bord, of deel deze link:</p><div class="rij"><input class="invoer" readonly value="' + esc(link) + '" id="kllink" style="max-width:420px;font-size:15px"><button class="knop klein zacht" id="klkopie">Kopieer link</button></div>';
      $('#klkopie').onclick = () => { const l = $('#kllink'); l.select(); try { navigator.clipboard.writeText(l.value); toast('Link gekopieerd'); } catch (e) { document.execCommand('copy'); } };
    } catch (e) { uit.innerHTML = '<p class="klein fouttekst">' + esc(e.message) + '</p>'; }
    b.disabled = false;
  };
}
