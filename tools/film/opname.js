// Uitlegfilmpje voor ouders (zonder stem, met tekst in beeld), in de huisstijl Op Niveau.
// Links de uitleg, rechts de echte app. Gebruik: in de hoofdmap `python3 -m http.server 8765`, dan hier `node opname.js`.
// Schrijft opname.webm en tijden.json; daarna ffmpeg (zie README.md).
const { chromium } = require('playwright'); const fs = require('fs');
const BASIS = 'http://127.0.0.1:8765/';
const APP = BASIS + 'index.html';

const FONTS = `@font-face{font-family:M;font-weight:600 800;src:url(${BASIS}huisstijl/fonts/montserrat-latin.woff2)}@font-face{font-family:L;font-weight:300 700;src:url(${BASIS}huisstijl/fonts/lexend-latin.woff2)}`;
const RASTER = 'background-image:linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(150deg,#0C1D48 0%,#16307A 100%);background-size:44px 44px,44px 44px,auto';

// nepmuis met klikgolf (de echte cursor staat niet in een opname)
const MUIS = `(()=>{ if(document.getElementById('nepmuis')) return; const m=document.createElement('div'); m.id='nepmuis';
 m.innerHTML='<svg width="30" height="30" viewBox="0 0 24 24"><path d="M4 2l16 10-7 1.5L9.5 21z" fill="#0C1D48" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
 m.style.cssText='position:fixed;left:'+(window.__mx||900)+'px;top:'+(window.__my||450)+'px;z-index:2147483647;pointer-events:none;transform:translate(-4px,-2px);transition:transform .12s;display:'+(window.__mx?'block':'none');
 document.documentElement.appendChild(m);
 addEventListener('mousemove',e=>{m.style.display='block';window.__mx=e.clientX;window.__my=e.clientY;m.style.left=e.clientX+'px';m.style.top=e.clientY+'px'},true);
 addEventListener('mousedown',e=>{m.style.transform='translate(-4px,-2px) scale(.8)'; const r=document.createElement('div'); r.style.cssText='position:fixed;left:'+(e.clientX-22)+'px;top:'+(e.clientY-22)+'px;width:44px;height:44px;border-radius:50%;background:rgba(242,140,40,.45);z-index:2147483646;pointer-events:none;transition:all .45s ease-out'; document.documentElement.appendChild(r); requestAnimationFrame(()=>{r.style.transform='scale(1.8)';r.style.opacity='0'}); setTimeout(()=>r.remove(),600)},true);
 addEventListener('mouseup',()=>{m.style.transform='translate(-4px,-2px)'},true);
 const st=document.createElement('style'); st.textContent='*{cursor:none!important} .toast{display:none!important}'; document.documentElement.appendChild(st);
})()`;

// het uitlegpaneel links
const PANEEL = `(()=>{ if(document.getElementById('filmtekst')) return; const st=document.createElement('style'); st.textContent=\`${FONTS}
html{padding-left:440px!important} body{min-height:100vh}
#filmtekst{position:fixed;left:0;top:0;bottom:0;width:440px;z-index:2147483600;${RASTER};color:#fff;padding:40px 38px;font-family:L,sans-serif;display:flex;flex-direction:column;justify-content:center;overflow:hidden}
#filmtekst .wm{position:absolute;top:30px;left:38px;height:50px}
#filmtekst .golf{position:absolute;right:-60px;bottom:-40px;width:300px;opacity:.5}
#filmtekst .in{position:relative;transition:opacity .35s,transform .35s}#filmtekst.weg .in{opacity:0;transform:translateY(14px)}
#filmtekst .nr{font:800 14px M,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#F7C948}
#filmtekst h2{margin:10px 0 16px;font:800 32px/1.12 M,sans-serif}
#filmtekst p{margin:0;font-size:20px;line-height:1.55;color:#DCE3F5}
#filmtekst .stip{position:absolute;bottom:36px;left:38px;display:flex;gap:7px}#filmtekst .stip i{width:26px;height:5px;border-radius:3px;background:rgba(255,255,255,.18)}#filmtekst .stip i.aan{background:#F7C948}
.filmlicht{outline:4px solid #F28C28!important;outline-offset:4px;border-radius:12px}\`; document.documentElement.appendChild(st);
 const d=document.createElement('div'); d.id='filmtekst'; d.className='weg'; d.innerHTML='<img class="wm" src="${BASIS}huisstijl/logo/woordmerk-topo-licht.svg" alt=""><img class="golf" src="${BASIS}huisstijl/logo/golfpijl.svg" alt=""><div class="in"></div><div class="stip"></div>'; document.documentElement.appendChild(d);
 if(window.__film){ d.querySelector('.in').innerHTML=window.__film; d.querySelector('.stip').innerHTML=window.__stip||''; d.classList.remove('weg') } })()`;

// titel- en slotkaart
const kaart = (titel, sub, klein) => `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
html,body{margin:0;height:100%;color:#fff;font-family:L,sans-serif;overflow:hidden}
.w{height:100%;display:flex;flex-direction:column;justify-content:center;padding:0 140px;position:relative;${RASTER}}
.wm{height:78px;align-self:flex-start}.golf{position:absolute;right:-40px;bottom:-60px;width:620px;opacity:.95}
h1{font:800 76px/1.05 M,sans-serif;margin:40px 0 20px;max-width:1000px;letter-spacing:-.01em}p{font-size:30px;max-width:1000px;color:#DCE3F5;margin:0;line-height:1.45}
.k{margin-top:34px;font:700 22px M,sans-serif;color:#F7C948;letter-spacing:.12em;text-transform:uppercase}</style></head><body><div class="w">
<img class="wm" src="${BASIS}huisstijl/logo/woordmerk-topo-licht.svg" alt=""><img class="golf" src="${BASIS}huisstijl/logo/golfpijl.svg" alt="">
<h1>${titel}</h1><p>${sub}</p>${klein ? `<div class="k">${klein}</div>` : ''}</div></body></html>`;
const dekHtml = (html, zicht) => `<div id="filmdek" style="pointer-events:none;position:fixed;inset:0;z-index:2147483647;background:#0C1D48;transition:opacity .8s ease;opacity:${zicht ? 1 : 0}"><iframe style="pointer-events:none;border:0;width:100%;height:100%;display:block;transition:opacity .6s ease" srcdoc="${html.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"></iframe></div>`;

(async () => {
  const b = await chromium.launch({ args: ['--lang=nl-NL'], env: { ...process.env, LANGUAGE: 'nl', LANG: 'nl_NL.UTF-8' } });
  const c = await b.newContext({ viewport: { width: 1600, height: 900 }, locale: 'nl-NL', recordVideo: { dir: 'video', size: { width: 1600, height: 900 } } });
  await c.addInitScript(() => { try { window.speechSynthesis && (window.speechSynthesis.speak = () => { }); } catch (e) { } });
  const p = await c.newPage(); const T0 = Date.now();
  p.on('pageerror', e => console.log('FOUT', e.message));
  const w = ms => p.waitForTimeout(ms);
  const prep = async () => { await p.evaluate(MUIS); await p.evaluate(PANEEL); };
  const lees = t => Math.max(3800, 1600 + t.length * 50);   // leestijd: ±16 tekens per seconde + rust
  const STAPPEN = 7;
  const uitleg = async (nr, titel, tekst, extra = 0) => {
    await p.evaluate(([nr, titel, tekst, n]) => {
      const d = document.getElementById('filmtekst'); d.classList.add('weg');
      const k = (nr.match(/\d/) || [n])[0] * 1; const stip = Array.from({ length: n }, (_, i) => '<i class="' + (i < k ? 'aan' : '') + '"></i>').join('');
      setTimeout(() => { window.__film = (nr ? '<div class="nr">' + nr + '</div>' : '') + '<h2>' + titel + '</h2><p>' + tekst + '</p>'; window.__stip = stip; d.querySelector('.in').innerHTML = window.__film; d.querySelector('.stip').innerHTML = stip; d.classList.remove('weg'); }, 380);
    }, [nr, titel, tekst, STAPPEN]);
    await w(400); return lees(titel + tekst) + extra;
  };
  const weg = async () => { await p.evaluate(() => { document.getElementById('filmtekst').classList.add('weg'); window.__film = ''; }); await w(400); };
  const licht = (sel, aan = true) => p.evaluate(([s, a]) => { document.querySelectorAll('.filmlicht').forEach(e => e.classList.remove('filmlicht')); if (a) { const e = document.querySelector(s); if (e) e.classList.add('filmlicht'); } }, [sel, aan]);
  const naar = async (x, y, klik = true) => { await p.mouse.move(x, y, { steps: 26 }); await w(220); if (klik) { await p.mouse.down(); await w(90); await p.mouse.up(); } await w(260); };
  const muis = async (sel, klik = true) => { const el = p.locator(sel).first(); await el.scrollIntoViewIfNeeded(); const bx = await el.boundingBox(); await naar(bx.x + bx.width / 2, bx.y + bx.height / 2, klik); };
  const typ = async (sel, t, d = 200) => { await muis(sel); await p.locator(sel).fill(''); for (const ch of t) { await p.keyboard.type(ch); await w(d); } };
  const scroll = async (y, ms = 1000) => { await p.evaluate(([y, ms]) => new Promise(r => { const s = scrollY, t0 = performance.now(); const f = t => { const a = Math.min(1, (t - t0) / ms), e = a < .5 ? 2 * a * a : 1 - Math.pow(-2 * a + 2, 2) / 2; scrollTo(0, s + (y - s) * e); a < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }), [y, ms]); };
  const ga = async (...a) => { await p.evaluate(a => { go(...a); scrollTo(0, 0); }, a); await w(450); await prep(); };
  // schermpositie van een plek op de kaart
  const plek = id => p.evaluate(id => { const it = KAART.g.items[id], q = it.v === 'punt' ? it.p : it.lp, m = KAART.svg.getScreenCTM(); return { x: m.a * q[0] + m.c * q[1] + m.e, y: m.b * q[0] + m.d * q[1] + m.f }; }, id);
  const volgende = async () => { await muis('#pv .knop >> nth=-1'); await w(500); };
  const tijden = []; const merk = t => tijden.push([t, (Date.now() - T0) / 1000]);

  // 0. titel over de app heen, zodat het klaarzetten niet in beeld komt
  const begin = dekHtml(kaart('Zo werkt Topo op Niveau', 'Topografie oefenen op een echte kaart: Nederland, Europa en de wereld. Een korte uitleg voor ouders.', 'Van groep 4 tot de brugklas'), true);
  await p.addInitScript(h => { if (window.top !== window) return; const zet = () => { if (document.getElementById('filmdek') || !document.documentElement) return; const t = document.createElement('template'); t.innerHTML = h; document.documentElement.appendChild(t.content.firstChild); }; zet(); document.addEventListener('DOMContentLoaded', zet); }, begin);
  await p.addInitScript(() => { window.GEZIN_URL = ''; });
  await p.goto(APP); await w(500); merk('begin'); const tBegin = Date.now();
  await p.evaluate(() => { try { localStorage.clear(); } catch (e) { } });
  await p.reload(); await p.waitForSelector('#nm');
  await p.evaluate(() => {
    S.naam = 'Lotte'; S.pin = '2468';
    // een paar weken geoefend: provincies en hoofdsteden goed bekend, plaatsen half, Europa begonnen
    const zet = (id, st) => { const x = { g: st ? 3 : 1, f: st === 1 ? 1 : 0, r: st >= 2 ? 2 : 1, t: Date.now() - 3 * DAG }; if (st >= 2) { x.k = Date.now() - 6 * DAG; x.due = Date.now() + 4 * DAG; } if (st === 3) { x.b = true; x.h = 1; } S.w[id] = x; };
    const nl = DATA.nl, eu = DATA.eu;
    nl.sets['nl-1'].items.forEach((id, i) => zet(id, i < 9 ? 3 : 2));
    nl.sets['nl-2'].items.forEach((id, i) => zet(id, i < 6 ? 3 : i < 10 ? 2 : 1));
    nl.sets['nl-3a'].items.forEach((id, i) => { if (i < 18) zet(id, i < 8 ? 2 : 1); });
    nl.sets['nl-3b'].items.forEach(id => zet(id, 3));
    nl.sets['nl-3e'].items.forEach((id, i) => { if (i < 6) zet(id, i < 3 ? 2 : 1); });
    eu.sets['eu-1-buren'].items.forEach(id => zet(id, 2));
    eu.sets['eu-1-west-europa'].items.forEach((id, i) => { if (i < 5) zet(id, 2); });
    S.sterren = 6; S.pt = 640; S.meter = 40; S.stempel['nl-1'] = true;
    delete S.w['prov:utrecht']; delete S.w['prov:gelderland']; delete S.w['prov:friesland'];   // die oefenen we in beeld
    bewaar(); go('home');
  });
  await w(300); await prep();

  // 1. drie kaarten
  let t = await uitleg('Stap 1', 'Drie kaarten', 'Nederland, Europa en de wereld. Op elke kaart oefent uw kind van grof naar fijn: eerst provincies of landen, dan hoofdsteden, plaatsen, water en gebergtes.');
  await w(Math.max(0, 6000 - (Date.now() - tBegin)));
  await p.evaluate(() => { const d = document.getElementById('filmdek'); d.querySelector('iframe').style.opacity = 0; setTimeout(() => { d.style.opacity = 0; setTimeout(() => d.remove(), 900); }, 700); }); await w(1700);
  await licht('.werelden'); await w(t - 1200); await licht('', false);
  t = await uitleg('Stap 1', 'De kaart loopt vol', 'Wat uw kind kent, kleurt groen. Zo ziet het precies hoe ver het is, per kaart en per onderdeel: landen, hoofdsteden, plaatsen, rivieren, zeeën en gebergtes.');
  await muis('.cats', false); await w(t);

  // 2. gebied Nederland
  await muis('[data-g=nl]'); await w(200); await prep();
  t = await uitleg('Stap 2', 'Laag voor laag', 'Per kaart staan de onderdelen in lagen. De app raadt aan waar uw kind verder gaat, maar alles staat open.');
  await licht('.lagen .laag'); await w(2200); await licht('', false); await scroll(380, 1500); await w(Math.max(0, t - 3800)); await scroll(0, 700);
  t = await uitleg('Stap 2', 'Per onderdeel kijken', 'Met de knoppen boven de kaart bekijkt uw kind één onderdeel tegelijk, zoals de hoofdsteden of de rivieren.');
  await muis('[data-cat=hoofdstad]'); await w(1500); await muis('[data-cat=water]'); await w(Math.max(0, t - 3500)); await muis('[data-cat=land]');

  // 3. slim oefenen
  await muis('[data-set=nl-1]'); await w(300); await prep();
  t = await uitleg('Stap 3', 'Slim oefenen', 'Rondes van twaalf vragen. De app kiest zelf wat uw kind moet oefenen, met hooguit vier nieuwe plekken tegelijk.');
  await licht('.spel.hoofd'); await w(t - 600); await licht('', false);
  await muis('[data-spel=oef]'); await w(200); await prep();
  await p.evaluate(() => { vorm = id => ({ 'prov:utrecht': 'ben', 'prov:gelderland': 'aan', 'prov:friesland': 'schr' })[id] || 'ben'; R.qs = ['prov:utrecht', 'prov:gelderland', 'prov:friesland', 'prov:zeeland', 'prov:drenthe', 'prov:limburg']; R.i = 0; volgende(); });
  await w(400); await prep();
  t = await uitleg('Stap 3', 'Eerst kiezen', 'Een nieuwe plek begint makkelijk: de plek is oranje en uw kind kiest de naam uit vier.');
  await w(2200); await muis('[data-o] >> text=Utrecht'); await w(Math.max(1600, t - 4000)); await volgende();
  t = await uitleg('Stap 3', 'Dan aanwijzen', 'Kent uw kind de naam, dan moet het de plek zelf aanwijzen op de kaart. Mis? Dan wordt de goede plek oranje, met een geheugensteun.');
  await w(1800); { const q = await plek('prov:overijssel'); await naar(q.x, q.y); } await w(Math.max(2500, t - 4200)); await volgende();
  t = await uitleg('Stap 3', 'En zelf schrijven', 'Wie de plek goed kent, typt de naam. Kleine spelfoutjes rekenen we goed, met de juiste schrijfwijze erbij.');
  await w(1600); await typ('#inv', 'Frieslant', 230); await muis('#ok'); await w(Math.max(2500, t - 4000));

  // 4. herhalen
  await p.evaluate(() => { R.i = R.qs.length; rondeEinde(); }); await w(400);
  for (let k = 0; k < 3 && await p.$('#fv'); k++) { await p.click('#fv'); await w(200); }
  await prep();
  t = await uitleg('Stap 4', 'Herhalen op het juiste moment', 'Twee keer achter elkaar goed is gekend. Daarna komt de plek terug na 2 dagen, 5 dagen, 12 dagen en een maand. Nog steeds goed? Dan is hij beheerst.');
  await w(1200); await muis('#nog', false); await w(Math.max(2000, t - 2400));

  // 5. toets
  await ga('set', 'nl', 'nl-1');
  await muis('#toetsknop'); await w(300); await prep();
  t = await uitleg('Stap 5', 'Een toets zoals op school', 'Nummers op de kaart, uw kind typt de namen. Pas aan het eind ziet het wat goed is. Bij 80% goed krijgt het een stempel, en goed in de toets telt als beheerst.');
  await w(1500); await muis('#go'); await w(300);
  const namen = await p.evaluate(() => R.qs.map(id => R.g.items[id].n));
  for (let i = 0; i < namen.length; i++) {
    const n = i === 4 ? 'Gelderand' : i === 8 ? '' : namen[i];
    if (i < 3) { await typ('#inv', n, 150); await muis('#ok'); }
    else { await p.fill('#inv', n); await p.click('#ok'); await w(120); }
  }
  await w(600); for (let k = 0; k < 3 && await p.$('#fv'); k++) { await p.click('#fv'); await w(200); }
  await prep(); await w(Math.max(2500, t - 9000));

  // 6. ouderhoek: overhoring van school
  await ga('ouder');
  for (const k of '2468') { await muis('[data-p="' + k + '"]'); }
  await w(400); await prep();
  t = await uitleg('Stap 6', 'De overhoring van school', 'Krijgt uw kind topo op voor een overhoring? In de ouderhoek zet u die plekken klaar: kies een onderdeel en vink aan wat op het werkblad staat.');
  await p.selectOption('#os', 'nl-3a'); await p.evaluate(() => $('#os').dispatchEvent(new Event('change'))); await w(500);
  await muis('#alle'); await w(500);
  for (const n of ['Groningen', 'Amsterdam', 'Rotterdam']) { const c = p.locator('#vk label', { hasText: n }).first(); if (await c.count()) { await muis('#vk label:has-text("' + n + '") input'); } }
  await w(Math.max(1000, t - 6500));
  t = await uitleg('Stap 6', 'Zelf plekken toevoegen', 'Staat er iets op het werkblad dat niet in de lijst staat? Zoek het op in alle plekken van de kaart en vink het aan.');
  await typ('#zoek', 'Biesbos', 120); await w(700); await muis('#vk input'); await w(600);
  await typ('#zoek', 'Kinderd', 120); await w(700); await muis('#vk input'); await w(Math.max(800, t - 6000));
  t = await uitleg('Stap 6', 'Met een aftelling naar de toets', 'Geef de overhoring een naam en de datum van de toets. Uw kind ziet hem dan bovenaan, met hoeveel dagen het nog heeft.');
  await typ('#onaam', 'Topo blok 3 van juf Anouk', 70);
  const datum = await p.evaluate(() => { const d = new Date(Date.now() + 5 * DAG); return d.toISOString().slice(0, 10); });
  await muis('#odatum'); await p.fill('#odatum', datum); await w(500); await muis('#oopsl'); await w(400);
  await ga('home'); await licht('.overhoring'); await w(Math.max(2500, t - 6000)); await licht('', false);
  t = await uitleg('Stap 6', 'Onderdelen dichtzetten', 'In de ouderhoek kunt u ook onderdelen dichtzetten die uw kind nog niet hoeft te leren, en ziet u alle toetsresultaten.');
  await ga('ouder'); await prep(); const dz = await p.evaluate(() => { const h = [...document.querySelectorAll('.eyebrow')].find(x => /dichtzetten/i.test(x.textContent)); return h ? h.getBoundingClientRect().top + scrollY : 0; });
  await scroll(Math.max(0, dz - 180), 1400); await w(Math.max(1500, t - 1400)); await scroll(0, 600);

  // 7. Europa en de wereld
  await ga('gebied', 'eu'); await muis('[data-cat=land]', false);
  t = await uitleg('Stap 7', 'Europa en de wereld', 'Daarna volgen Europa en de wereld: landen en hoofdsteden per regio, zeeën, rivieren en gebergtes, tot de Duitse deelstaten en de staten van Amerika.');
  await w(Math.max(1500, t / 2 - 600)); await ga('gebied', 'wereld'); await w(Math.max(1500, t / 2 - 600));
  t = await uitleg('Stap 7', 'Zeven spelvormen', 'Naast slim oefenen: ontdekken, aanwijzen, benoemen, schrijven, een kaartpuzzel om namen te slepen en een snelheidsrace van een minuut.');
  await ga('set', 'eu', 'eu-1-buren'); await licht('.spellen'); await w(1800); await licht('', false); await muis('[data-spel=puz]'); await w(400); await prep();
  for (let k = 0; k < 2; k++) { const chip = p.locator('#pv [data-s]').first(); if (!(await chip.count())) break; const bx = await chip.boundingBox(); const id = await chip.getAttribute('data-s'); const q = await plek(id); await naar(bx.x + bx.width / 2, bx.y + bx.height / 2, false); await p.mouse.down(); await p.mouse.move(q.x, q.y, { steps: 45 }); await p.mouse.up(); await w(900); }
  await w(Math.max(1500, t - 3500));
  await weg(); merk('einde-app');

  // slot
  const slot = dekHtml(kaart('Topo op Niveau', 'Topografie leren op een echte kaart, op het eigen tempo. Thuis, naast de les op school.', 'Onderdeel van Op Niveau'), false);
  await p.evaluate(h => { const t = document.createElement('template'); t.innerHTML = h; const d = t.content.firstChild; document.documentElement.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => { d.style.opacity = 1; })); }, slot);
  await w(6500); merk('einde');
  const pad = await p.video().path(); await c.close(); await b.close();
  fs.writeFileSync('tijden.json', JSON.stringify(tijden)); fs.renameSync(pad, 'opname.webm'); console.log(tijden);
})();
