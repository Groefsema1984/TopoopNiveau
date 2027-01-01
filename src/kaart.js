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
