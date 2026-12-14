// Kijkboek Topo (kwaliteitsronde 14-12): alle onderdelen, plekken, tips en vragen op een rij, per groep.
// Gebruik: node tools/kijkboek.js > kijkboek-topo.md
const fs = require('fs'), path = require('path');
const lees = f => { let d; new Function('TOPO_DATA', fs.readFileSync(path.join(__dirname, '..', 'data', f + '.js'), 'utf8'))(x => d = x); return d; };
const motor = fs.readFileSync(path.join(__dirname, '..', 'src', 'motor.js'), 'utf8');
const RICHT = eval(motor.match(/const GROEP_RICHTLIJN = (\[[\s\S]*?\]\]);/)[1]);
const richtlijn = id => (RICHT.find(([re]) => re.test(id)) || [0, 'brugklas'])[1];
const laagste = t => { const m = t.match(/\d+/); return m ? +m[0] : 9; };
const SOORT = { hoofdstad: 'hoofdstad', land: 'gebied', water: 'water', gebied: 'gebied', plaats: 'plaats', landschap: 'landschap', berg: 'gebergte' };
const sets = [];
for (const f of ['nl', 'eu', 'wereld']) { const d = lees(f); for (const l of d.lagen) for (const s of l.sets) sets.push({ d, l, s, r: richtlijn(s.id) }); }
sets.sort((a, b) => laagste(a.r) - laagste(b.r));
const uit = ['# Kijkboek Topo op Niveau', '', 'Alle onderdelen per groep: wat het kind leert, welke plekken erin zitten, de tip bij elke plek en de vragen. ' +
  'Bij elke plek krijgt het kind wisselend: aanwijzen ("Wijs ... aan."), benoemen ("Hoe heet de oranje plek?", drie foute keuzes van dezelfde soort), ' +
  'schrijven (naam typen), zet de plek (lege kaart) en soms een koppelvraag ("In welke provincie ligt ...?"). Na elk antwoord staat de tip in beeld.', ''];
let groep = '';
for (const { d, s, r } of sets) {
  const g = laagste(r) <= 8 ? 'Groep ' + laagste(r) : 'Brugklas';
  if (g !== groep) { groep = g; uit.push('', '## ' + g, ''); }
  uit.push('### ' + d.naam + ': ' + s.naam + ' (' + r + ', ' + s.items.length + ' plekken)', '');
  if (s.uitleg) uit.push('_' + s.uitleg + '_', '');
  if (s.onthoud) uit.push('**Zo onthoud je ze:** ' + s.onthoud, '');
  if (s.waarom) {
    uit.push('**Vragen (' + (s.vraagsoort === 'kaart' ? 'Kaart lezen' : 'Waarom ligt het daar?') + '):**', '');
    s.waarom.forEach((w, i) => uit.push((i + 1) + '. ' + w.v + '  ', '   Goed: ' + w.a + '  ', '   Fout: ' + w.f.join(' / ') + '  ', '   Uitleg: ' + w.u));
    uit.push('');
  }
  uit.push('| Plek | Soort | Tip |', '|---|---|---|');
  for (const id of s.items) { const it = d.items[id]; if (it) uit.push('| ' + it.n + (it.alt ? ' (ook: ' + it.alt.join(', ') + ')' : '') + ' | ' + (SOORT[it.c] || it.c) + ' | ' + (it.tip || '').replace(/\|/g, '/') + ' |'); }
  uit.push('');
}
console.log(uit.join('\n'));
