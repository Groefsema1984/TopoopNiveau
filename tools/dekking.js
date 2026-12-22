// Maakt DEKKING.md: welke onderdelen er zijn, voor welke groep, met hoeveel plekken of vragen, en welk kerndoel.
// Draaien na het bouwen van data/*.js en kerndoelen/koppeling.json: node tools/dekking.js   (--check: stopt als DEKKING.md achterloopt)
const fs = require('fs'), path = require('path');
const HIER = path.join(__dirname, '..');
const KD = JSON.parse(fs.readFileSync(path.join(HIER, 'kerndoelen', 'koppeling.json'), 'utf8'));
const motor = fs.readFileSync(path.join(HIER, 'src', 'motor.js'), 'utf8');
const HERHAAL = JSON.parse(motor.match(/const HERHAAL = (\[[^\]]*\])/)[1]);
const dagen = d => d === 7 ? '1 week' : d === 14 ? '2 weken' : d === 30 ? '1 maand' : d === 60 ? '2 maanden' : d + ' dagen';
const rijen = [], tel = { plekken: 0, sets: 0, vragen: 0 }, inSet = new Set();
for (const f of ['nl', 'eu', 'wereld']) {
  let d; global.TOPO_DATA = x => { d = x; }; delete require.cache[require.resolve(path.join(HIER, 'data', f + '.js'))]; require(path.join(HIER, 'data', f + '.js'));
  for (const l of d.lagen) for (const s of l.sets) {
    const k = KD.leerdoelen[s.id]; if (!k) throw new Error('geen kerndoel voor ' + s.id);
    const vr = s.waarom ? s.waarom.length : 0; tel.sets++; tel.vragen += vr; if (!vr) for (const i of s.items) inSet.add(f + ':' + i);
    const wat = vr ? vr + ' vragen' : s.items.length + ' plekken';
    const extra = s.id === 'nl-0a' ? ' (' + s.items.map(i => d.items[i].n).join(', ') + ')' : s.id === 'nl-3g' || s.id === 'nl-3f' ? ' (' + s.items.map(i => d.items[i].n).join(', ') + ')' : '';
    rijen.push('| ' + d.naam + ' | ' + l.naam + ': ' + s.naam + extra + ' | ' + wat + ' | ' + k.groep + ' | ' + k.kd.join(', ') + ' |');
  }
}
tel.plekken = inSet.size;
const kd = Object.entries(KD.kerndoelen).map(([c, t]) => '- **' + c + '**: ' + t).join('\n');
const md = `# Dekking Topo op Niveau

Gemaakt met \`node tools/dekking.js\` uit de kaartdata en kerndoelen/koppeling.json. Niet met de hand bewerken.

Welke plekken en vragen in welke groep. De groep is een richtlijn in een gangbare volgorde: Nederland in groep 4 tot en met 6, Europa in groep 7, de wereld in groep 8, verdieping in de brugklas. Elke school volgt haar eigen methode; met de overhoring van school (Ouderhoek of klascode van de leerkracht) oefent het kind precies wat de school vraagt. De richtlijn staat in \`src/motor.js\` (GROEP_RICHTLIJN) en verschijnt in de app bij elk onderdeel.

## Kerndoelen

Topografie hoort bij het leergebied mens en maatschappij (aardrijkskunde). Bron: ${KD.bron} (conceptkerndoelen, versie ${KD.versie}). ${KD.toelichting}

${kd}

## Onderdelen

In totaal ${tel.plekken} plekken om te oefenen, ${tel.sets} onderdelen en ${tel.vragen} vragen bij "Waarom ligt het daar?" en "Kaart lezen".

| Gebied | Onderdeel | Omvang | Richtlijn | Kerndoel |
|---|---|---|---|---|
${rijen.join('\n')}

## Didactiek

- **Instaptoets** per gebied: drie plekken per laag (benoemen). De eerste laag met minder dan 2 van de 3 goed is het startpunt; "Aanbevolen" slaat de lagen daarvoor over.
- **Slim oefenen**: hooguit 4 nieuwe plekken tegelijk; de vraagvorm groeit mee (eerst benoemen uit 4 namen, dan aanwijzen, dan zelf schrijven), nooit meer dan 2 keer meerkeuze achter elkaar. Gekende plekken komen terug na ${HERHAAL.map(dagen).join(', ')}.
- **Waarom ligt het daar?** en **Kaart lezen**: eerst de plek aanwijzen, dan één meerkeuzevraag met uitleg bij elke keuze.
- **Toets** per onderdeel: nummers op de kaart, het kind typt de namen; bij 80% goed een stempel.
- **Klopt deze vraag niet?** onder elke uitkomst: komt in het maandrapport (KWALITEIT.md, punt 5).
`;
const doel = path.join(HIER, 'DEKKING.md');
if (process.argv.includes('--check')) {
  if (!fs.existsSync(doel) || fs.readFileSync(doel, 'utf8') !== md) { console.error('DEKKING.md loopt achter: draai node tools/dekking.js'); process.exit(1); }
  console.log('dekking: DEKKING.md is bij'); process.exit(0);
}
fs.writeFileSync(doel, md);
console.log('dekking: ' + tel.sets + ' onderdelen, ' + tel.plekken + ' plekken, ' + tel.vragen + ' vragen');
