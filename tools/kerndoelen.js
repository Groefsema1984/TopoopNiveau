// Maakt kerndoelen/koppeling.json en src/kerndoelen-topo.js: per set de kerndoelen mens en maatschappij (aardrijkskunde).
// Bron: Kerndoelen en toelichting mens en maatschappij (SLO, aangeboden aan de Kamer 21-11-2025). Zelfde formaat als Rekenen, Taal en N&T.
// po (groep 4-8): kerndoel 26 "De leerling verkent geografische verschijnselen", A wereldbeeld, B de aarde als leefomgeving.
// onderbouw vo (brugklas): kerndoel 25 "De leerling onderzoekt geografische verschijnselen", A wereldbeeld, B de aarde als leefomgeving.
// Draaien: node tools/kerndoelen.js (na het bouwen van data/*.js). De bouw stopt als een set geen kerndoel heeft.
const fs = require('fs'), path = require('path');
const HIER = path.join(__dirname, '..');
const KD = {
  'PO-26A': 'Wereldbeeld: plekken, landen, werelddelen en landschappen op de kaart',
  'PO-26B': 'De aarde als leefomgeving: hoe mens en natuur elkaar beïnvloeden',
  'VO-25A': 'Wereldbeeld: ruimtelijke patronen herkennen met kaarten en plaatsnamen',
  'VO-25B': 'De aarde als leefomgeving: water, bodem, klimaat en grondstoffen',
  'PO-25C': 'De eigen schoolomgeving verkennen vanuit meerdere invalshoeken',
};
// zelfde indeling als GROEP_RICHTLIJN in src/motor.js
const GROEP = [[/^nl-0/, 'groep 4'], [/^nl-1/, 'groep 4-5'], [/^nl-2/, 'groep 5'], [/^nl-3k$/, 'groep 5-6'], [/^nl-3h$/, 'groep 7-8'], [/^nl-3l$/, 'groep 7-8'], [/^nl-3/, 'groep 6-8'], [/^nl-4/, 'groep 7-8'], [/^eu-[12]/, 'groep 7'], [/^eu-4-waarom$/, 'groep 8'], [/^w-4-waarom$/, 'groep 8'], [/^eu-[34]/, 'groep 7-8'], [/^eu-5/, 'brugklas'],
  [/^w-1-gradennet$/, 'brugklas'], [/^w-1/, 'groep 6'], [/^w-[23]-(bekend|steden)$/, 'groep 8'], [/^w-4/, 'groep 8'], [/^w-[235]/, 'brugklas']];
const LEEFOMGEVING = new Set(['nl-3g', 'nl-3h', 'eu-3-waarom', 'eu-4-waarom', 'w-4-waarom', 'w-1-gradennet', 'nl-3l', 'eu-4-thema', 'nl-1-waarom', 'nl-2-waarom', 'nl-4-waarom', 'eu-1-waarom', 'eu-2-waarom', 'eu-5-waarom', 'w-2-waarom', 'w-3-waarom', 'w-5-waarom']);   // landschappen en "Waarom ligt het daar?": ook B
const out = { versie: '2025', vak: 'mens en maatschappij (aardrijkskunde, topografie)', bron: 'https://www.eerstekamer.nl/nonav/overig/20251121/kerndoelen_en_toelichting_mens_en_2/document',
  toelichting: 'Per set. Groep 4-8: po-kerndoel 26 (A wereldbeeld, B de aarde als leefomgeving). Brugklas: onderbouw-vo-kerndoel 25 (A, B). Mijn schoolomgeving (nl-4-omgeving-*): ook po 25C; ook bruikbaar als herhaling in de brugklas (geen vo-dekking). Topografie heeft geen referentieniveaus.', leerdoelen: {}, kerndoelen: KD };
const mis = [];
for (const f of ['nl', 'eu', 'wereld']) {
  let d; global.TOPO_DATA = x => { d = x; }; delete require.cache[require.resolve(path.join(HIER, 'data', f + '.js'))]; require(path.join(HIER, 'data', f + '.js'));
  for (const l of d.lagen) for (const s of l.sets) {
    const g = (GROEP.find(([r]) => r.test(s.id)) || [0, ''])[1]; if (!g) { mis.push(s.id); continue; }
    const pre = g === 'brugklas' ? 'VO-25' : 'PO-26';
    const omgeving = /^nl-4-omgeving-/.test(s.id);   // mijn schoolomgeving (punt 6 kerndoelen-advies 24-12): ook po 25C (geen vo 24C: dat is onderzoeken, dit is verkennen)
    out.leerdoelen[s.id] = { kd: [pre + 'A'].concat(LEEFOMGEVING.has(s.id) || omgeving ? [pre + 'B'] : [], omgeving ? ['PO-25C'] : []), ref: '', groep: g, naam: d.naam + ': ' + s.naam };
  }
}
fs.mkdirSync(path.join(HIER, 'kerndoelen'), { recursive: true });
fs.writeFileSync(path.join(HIER, 'kerndoelen', 'koppeling.json'), JSON.stringify(out, null, 1) + '\n');
const kort = {}; for (const [k, v] of Object.entries(out.leerdoelen)) kort[k] = [v.kd, v.naam, v.groep];
fs.writeFileSync(path.join(HIER, 'src', 'kerndoelen-topo.js'), '// Gemaakt met tools/kerndoelen.js uit dezelfde koppeling als kerndoelen/koppeling.json. Niet met de hand bewerken.\nconst KD_TOPO=' + JSON.stringify({ bron: out.bron, kerndoelen: KD, sets: kort }) + ';\n');
console.log(Object.keys(out.leerdoelen).length + ' sets gekoppeld, zonder kerndoel: ' + mis.length + (mis.length ? ' ' + mis.join(' ') : ''));
if (mis.length) process.exit(1);
