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
