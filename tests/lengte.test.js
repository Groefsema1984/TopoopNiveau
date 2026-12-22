// Lengtecheck (vaste regel Onderwijskwaliteit, 11-12): bij meerkeuze mag het goede antwoord per leerdoel (set) hooguit 40% van de keren
// opvallend het langste zijn. Maat van thread 16: alleen keuzes van 12 tekens of meer tellen; "opvallend" = het goede antwoord is als enige
// minstens 25% langer dan de langste foute keuze. Topo heeft twee soorten meerkeuze:
// 1. Waarom- en kaartvragen: vaste zinnen, hier exact gemeten. Strenger sinds 22-12 (keuring 16): het goede antwoord mag ook
//    hooguit 40% van de keren gewoon het langst zijn, niet alleen opvallend het langst.
// 2. Benoemen: drie foute plaatsnamen van dezelfde soort. Gemeten met 400 trekkingen per set uit de set zelf (schatting).
const path = require('path');
const GRENS = 0.40, ZIN = 12, MARGE = 1.25;
let fout = 0;
const cue = (goed, fouten) => goed.length >= ZIN && fouten.every(f => f.length >= ZIN) && goed.length >= MARGE * Math.max(...fouten.map(f => f.length));
for (const f of ['nl', 'eu', 'wereld']) {
  let d; global.TOPO_DATA = x => { d = x; }; require(path.join(__dirname, '..', 'data', f + '.js'));
  for (const l of d.lagen) for (const s of l.sets) {
    if (s.waarom) {
      const n = s.waarom.length, c = s.waarom.filter(w => cue(w.a, w.f)).length, lang = s.waarom.filter(w => w.f.every(x => w.a.length > x.length)).length;
      const ok = c / n <= GRENS && lang / n <= GRENS; if (!ok) fout++;
      console.log((ok ? 'goed ' : 'FOUT ') + s.id + ' waarom: opvallend langst ' + c + '/' + n + ', gewoon langst ' + lang + '/' + n);
    }
    const namen = s.items.map(i => d.items[i] && d.items[i].n).filter(Boolean);
    if (namen.length >= 4) {
      let c = 0; const N = 400;
      for (let k = 0; k < N; k++) { const sch = namen.slice().sort(() => Math.random() - .5); if (cue(sch[0], sch.slice(1, 4))) c++; }
      if (c / N > GRENS) { fout++; console.log('FOUT ' + s.id + ' benoemen: opvallend langst ' + Math.round(100 * c / N) + '%'); }
    }
  }
}
console.log(fout ? fout + ' sets boven de grens van 40%' : 'lengtecheck: alle sets onder de grens van 40%');
process.exit(fout ? 1 : 0);
