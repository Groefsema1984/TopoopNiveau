// Lijst van alle zinnen die Topo naar de stem Aoede kan sturen (zeg/zegNu -> aoedeLees -> aoedeUrl, per zin).
// Het inleesscript (Rekenen tools/stem-inlezen.mjs) haalt deze lijst op via https://topoopniveau.nl/stem-zinnen.json
// en leest de zinnen in, laagste groep eerst. Alleen tekst uit de app, niets over kinderen.
//   node tools/stem-zinnen.js          -> schrijft stem-zinnen.json
//   node tools/stem-zinnen.js --check  -> faalt als stem-zinnen.json niet meer bij de app past (in de controle)
// De zinnen worden gemaakt met dezelfde functies als in de app (metLw, soortWoord, vraagNaam uit src/), zodat ze letterlijk gelijk zijn.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const bron = ['motor.js', 'spel.js'].map(f => fs.readFileSync(path.join(root, 'src', f), 'utf8')).join('\n');
const pak = naam => {   // function naam(...) { ... } of const NAAM = ...; uit de app-bron halen
  let i = bron.indexOf('function ' + naam + '('); if (i < 0) { const m = bron.match(new RegExp('^const ' + naam + ' = .*$', 'm')); if (!m) throw new Error('niet gevonden: ' + naam); return m[0]; }
  let d = 0, j = bron.indexOf('{', i); for (; j < bron.length; j++) { if (bron[j] === '{') d++; else if (bron[j] === '}' && --d === 0) break; }
  return bron.slice(i, j + 1);
};
const CATS = eval(bron.match(/const CATS = (\[[\s\S]*?\n\]);/)[1]);
const F = new Function('CATS', ['const CATNAAM = Object.fromEntries(CATS);', ...['SOORT_EILAND', 'SOORT_SCHIER', 'SOORT_BERG', 'SOORT_WOESTIJN', 'UITSPRAAK', 'uitspraak', 'metLw', 'ww', 'soortVan', 'soortWoord', 'HET_WOORD', 'vraagNaam', 'keuzeZin'].map(pak),
  'return { uitspraak, metLw, ww, soortWoord, vraagNaam, keuzeZin };'].join('\n'))(CATS);
const motor = fs.readFileSync(path.join(root, 'src', 'motor.js'), 'utf8');
const RICHT = eval(motor.match(/const GROEP_RICHTLIJN = (\[[\s\S]*?\]\]);/)[1]);
const groepVan = id => { const r = (RICHT.find(([re]) => re.test(id)) || [0, 'brugklas'])[1], m = r.match(/\d+/); return m ? +m[0] : 9; };
const lees = f => { let d; new Function('TOPO_DATA', fs.readFileSync(path.join(root, 'data', f + '.js'), 'utf8'))(x => d = x); return d; };
// zelfde splitsing als aoedeZinnen in src/aoede.js; aoedeUrl slaat zinnen over van meer dan 300 tekens of zonder letter/cijfer
const zinnen = t => String(t).replace(/([.!?])\s+/g, '$1\n').split('\n').map(z => z.trim()).filter(z => z && z.length <= 300 && /[A-Za-zÀ-ÿ0-9]/.test(z));
const tel = new Map();
const voeg = (t, groep) => zinnen(F.uitspraak(t)).forEach(z => { const o = tel.get(z); if (o) { o.n++; o.groep = Math.min(o.groep, groep); } else tel.set(z, { n: 1, groep }); });
let laagsteGroep = 9;
for (const f of ['nl', 'eu', 'wereld']) {
  const d = lees(f), I = d.items, groepItem = {};
  for (const [id, it] of Object.entries(I)) it.id = id;
  const g = { items: I };
  for (const l of d.lagen) {
    for (const s of l.sets) {
      const gr = groepVan(s.id); laagsteGroep = Math.min(laagsteGroep, gr);
      for (const id of s.items) groepItem[id] = Math.min(groepItem[id] || 99, gr);
      if (s.onthoud) { voeg('Zo onthoud je ze. ' + s.onthoud, gr); voeg(s.onthoud, gr); }
      for (const w of s.waarom || []) {
        voeg(w.v, gr); voeg(w.u, gr);
        for (const k of [w.a].concat(w.f)) { const o = /[.!?]$/.test(k) ? k : k + '.'; voeg(o, gr); const [eerste] = zinnen(o); if (eerste) voeg('Of: ' + eerste, gr); }
      }
    }
    voeg('Begin bij ' + l.naam + '.', groepVan(l.sets[0] ? l.sets[0].id : ''));
  }
  for (const [id, it] of Object.entries(I)) {
    const gr = groepItem[id]; if (!gr) continue;
    const vn = F.vraagNaam(it, g), lw = F.metLw(it), LW = F.metLw(it, true), tip = it.tip || '';
    voeg(it.n, gr); voeg(it.n + '.', gr); voeg(LW, gr); voeg(LW + '.', gr); voeg(tip, gr);           // ontdekken, puzzel, spelling, antwoord + feitzin
    voeg(F.ww(it, 'Dit is ', 'Dit zijn ') + lw + '.', gr); voeg(F.ww(it, 'Dat is ', 'Dat zijn ') + lw + '.', gr); voeg(LW + F.ww(it, ' is', ' zijn') + ' oranje gemaakt.', gr);
    voeg('Wijs ' + vn + ' aan.', gr); voeg(F.ww(it, 'Waar ligt ', 'Waar liggen ') + vn + '?', gr); voeg(F.keuzeZin(it), gr);
    if (it.hv && I[it.hv]) {   // koppelvragen hoofdstad <-> provincie of land
      const h = F.vraagNaam(I[it.hv], g), wat = F.soortWoord(I[it.hv]) === 'provincie' ? 'provincie' : 'land';
      voeg('Wijs de hoofdstad van ' + h + ' aan.', gr); voeg('Wat is de hoofdstad van ' + h + '?', gr);
      voeg('Van welk' + (wat === 'land' ? ' ' : 'e ') + wat + ' is ' + vn + ' de hoofdstad?', gr);
    }
    if (it.in && I[it.in]) voeg('In welke provincie ligt ' + vn + '?', gr);
  }
}
const G = laagsteGroep;
for (const z of ['De toets is geweest. Goed geoefend! Wil je verder oefenen? Vraag thuis om hulp.', 'De klascode is nu dicht. Goed geoefend! Wil je verder oefenen? Vraag thuis om hulp.', 'Hoe heet de oranje plek?', 'Welke windrichting is oranje?', 'Typ de naam van de oranje plek.', 'Typ de windrichting die oranje is.', 'Tik op de kaart.', 'Goed!', 'Super gedaan!', 'Goed geoefend!', 'Nieuwe topo-ster!', 'Let nog even op de spelling.']) voeg(z, G);
for (let n = 1; n <= 30; n++) for (let goed = 0; goed <= n; goed++) {   // toets (max 30 plekken) en instaptoets: "Je hebt 7 van de 10 goed. Een 7 komma 3."
  const cijfer = Math.round((1 + 9 * goed / n) * 10) / 10;
  voeg('Je hebt ' + goed + ' van de ' + n + ' goed.', G); voeg('Een ' + String(cijfer).replace('.', ' komma ') + '.', G);
}
const lijst = [...tel].map(([z, o]) => ({ z, niv: o.groep, n: o.n, groep: o.groep })).sort((a, b) => a.groep - b.groep || b.n - a.n || (a.z < b.z ? -1 : 1));
const uit = JSON.stringify({ vak: 'Topo', taal: 'nl', zinnen: lijst }) + '\n';
const pad = path.join(root, 'stem-zinnen.json');
const som = lijst.length + ' zinnen, ' + lijst.reduce((s, x) => s + x.z.length, 0) + ' tekens';
if (process.argv.includes('--check')) {
  if (!fs.existsSync(pad) || fs.readFileSync(pad, 'utf8') !== uit) { console.error('stem-zinnen.json is niet bijgewerkt: draai node tools/stem-zinnen.js'); process.exit(1); }
  console.log('stem-zinnen: ' + som + ', lijst bijgewerkt');
} else { fs.writeFileSync(pad, uit); console.log('stem-zinnen.json: ' + som); }
