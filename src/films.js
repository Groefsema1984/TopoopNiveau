// ===== Uitlegfilmpjes (zoals Rekenen PR 179, thread 17) =====
// De filmpjes staan op op-niveau.nl/uitleg/films (één plek voor alle vakken). films.json geeft {id,vak,groep,titel},
// koppeling.json per vak: film-id -> lijst set-id's (in Topo is een set het leerdoel). Lukt het laden niet (offline,
// nog geen films), dan is er gewoon geen filmknop. Wat het kind bekeken heeft, blijft alleen op dit apparaat (localStorage).
// Adaptief: na 2 fouten in dezelfde set in één ronde een kaartje "Bekijk de uitleg" (nooit verplicht, hoogstens 1x per dag per set).
// Geen inline onclick (CSP): knoppen met data-film, één luisteraar op document.
const FILM_BASIS = 'https://op-niveau.nl/uitleg/films/', FILM_VAK = 'topo', FILM_SLEUTEL = 'opn-films-' + FILM_VAK, FILM_FOUTEN = 2;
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
