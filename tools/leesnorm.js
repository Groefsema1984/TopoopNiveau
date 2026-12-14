// Leesnorm per zin (kwaliteitsronde 14-12, vaste lat van thread 16): groep 3-4 hooguit 8 woorden, groep 5-6 hooguit 12,
// groep 7-8 hooguit 15; brugklas en hoger 20. Telt alle teksten die een kind in Topo leest: tips/feitzinnen bij een plek,
// waarom- en kaart-lezen-vragen (vraag, keuzes, uitleg), "Zo onthoud je ze" en de uitleg bij een set.
// De groep van een set is de laagste groep van de richtlijn (motor.js GROEP_RICHTLIJN). Een plek in meerdere sets telt
// voor de jongste groep. Gebruik: node tools/leesnorm.js [--lijst]  (stopt met fout bij een te lange zin)
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const lees = f => { let uit = null; new Function('TOPO_DATA', fs.readFileSync(path.join(root, 'data', f), 'utf8'))(d => { uit = d; }); return uit; };
const motor = fs.readFileSync(path.join(root, 'src/motor.js'), 'utf8');
const RICHT = eval(motor.match(/const GROEP_RICHTLIJN = (\[[\s\S]*?\]\]);/)[1]);
const NORM = g => g <= 4 ? 8 : g <= 6 ? 12 : g <= 8 ? 15 : 20;
const groepNr = t => /brugklas/.test(t) ? 9 : +((t.match(/groep (\d+)/) || [0, 9])[1]);
const zinnen = t => String(t || '').replace(/\s+/g, ' ').split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý"“‘'(0-9])/).map(z => z.trim()).filter(Boolean);
const woorden = z => z.replace(/[“”"'‘’()]/g, '').split(/\s+/).filter(w => /[A-Za-zÀ-ÿ0-9]/.test(w)).length;

const fouten = [], tel = { zinnen: 0 };
for (const f of fs.readdirSync(path.join(root, 'data')).filter(f => /^(nl|eu|wereld)\.js$/.test(f))) {
  const G = lees(f), groepVanItem = {};
  for (const l of G.lagen) for (const s of l.sets) {
    const r = RICHT.find(([re]) => re.test(s.id)); const gr = r ? groepNr(r[1]) : 9;
    const toets = (tekst, waar) => { for (const z of zinnen(tekst)) { tel.zinnen++; const n = woorden(z); if (n > NORM(gr)) fouten.push({ set: s.id, groep: gr, norm: NORM(gr), n, waar, zin: z }); } };
    toets(s.uitleg, 'uitleg set');
    for (const w of s.waarom || []) { toets(w.v, 'vraag ' + w.id); toets(w.a, 'goed ' + w.id); (w.f || []).forEach(x => toets(x, 'fout ' + w.id)); toets(w.u, 'uitleg ' + w.id); }
    if (s.onthoud) toets(s.onthoud, 'onthoud');
    for (const id of s.items) groepVanItem[id] = Math.min(groepVanItem[id] || 99, gr);
  }
  for (const [id, gr] of Object.entries(groepVanItem)) { const it = G.items[id]; for (const z of zinnen(it.tip)) { tel.zinnen++; const n = woorden(z); if (n > NORM(gr)) fouten.push({ set: G.id, groep: gr, norm: NORM(gr), n, waar: 'tip ' + id, zin: z }); } }
}
const perGroep = {}; for (const f of fouten) perGroep['groep ' + f.groep] = (perGroep['groep ' + f.groep] || 0) + 1;
console.log('leesnorm: ' + tel.zinnen + ' zinnen, ' + fouten.length + ' te lang ' + JSON.stringify(perGroep));
if (process.argv.includes('--lijst')) for (const f of fouten) console.log(`${f.set}\tgroep ${f.groep}\t${f.n}/${f.norm}\t${f.waar}\t${f.zin}`);
if (process.argv.includes('--streng') && fouten.length) process.exit(1);
