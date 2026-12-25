// Slimme Start-blok van 10 minuten (Sander 25-12): is een ronde klaar en loopt de tijd nog, dan gaat het kind verder in
// hetzelfde gebied (aanbevolen set, nieuwe plekken). Is de tijd om, dan één knop naar deel 2 (verder=1) of na het laatste deel
// terug met slimklaar=1 (weekvinkje). Zonder Slimme Start verandert er niets. Draai: node tools/slimbloktest.js (poort 8765)
const {chromium}=require('playwright');
const POORT=process.env.POORT||8765, URL=`http://127.0.0.1:${POORT}/index.html?schil=1&groep=6&slim=10&deel=herhaal&volgend=Rekenen`;
let fouten=0; const ok=(c,t)=>{ console.log((c?'✓ ':'✗ ')+t); if(!c) fouten++ };
(async()=>{
  const b=await chromium.launch(); const c=await b.newContext({viewport:{width:390,height:844}});
  await c.addInitScript(()=>{ if(!localStorage.getItem('topoopniveau-v1')) localStorage.setItem('topoopniveau-v1',JSON.stringify({v:1,naam:'Test',groep:6,pt:20,gestart:1,gezin:{code:'TEST'},w:{},best:{},rec:{},toetsen:[],stempel:{},dag:{},tijd:{},missie:{},dicht:{},overhoringen:[],ovher:{},park:{},start:{nl:1},upd:Date.now()})) });
  await c.route(/unsplash|op-niveau\.nl/,r=>r.abort());
  await c.route(/unsplash|script\.google|supabase|pdok/,r=>r.abort());
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(1500);
  const ronde=()=>p.evaluate(()=>{ if(typeof R==='undefined'||!R) OPN_VAK.slim(); R.res=[true,false,true]; rondeEinde();
    const k=document.getElementById('opnSlimVerder'), a=k&&k.querySelector('a');
    return { knop:!!k, tekst:k?k.textContent:'', href:a?a.getAttribute('href'):'', anders:[...document.querySelectorAll('#pv #nog,#pv #kies')].filter(x=>x.offsetParent).length, set:R&&R.set&&R.set.id }; });
  await p.evaluate(()=>OPN_VAK.slim());
  let r=await ronde();
  ok(r.knop&&/Verder oefenen/.test(r.tekst),'ronde klaar, tijd over: knop "Verder oefenen"');
  ok(r.anders===0,'tijdens het blok geen "Nog een ronde" of "Ander spel"');
  ok(await p.evaluate(()=>{ const b=[...document.querySelectorAll('#opnSlimVerder button')].find(x=>x.textContent==='Stoppen'); return !!b&&!!b.offsetParent }),'kleine knop Stoppen staat erbij');
  await p.evaluate(()=>{ R.mcRij=2 });
  await p.evaluate(()=>document.querySelector('#opnSlimVerder button').click()); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>R.mcRij!==3&&R.vorm!=='ben'||R.kop),'na twee keer meerkeuze in de vorige ronde is de eerste vraag geen meerkeuze');
  ok(await p.evaluate(()=>!!R&&R.i===0&&!document.getElementById('opnSlimVerder')),'verder: een nieuwe ronde in hetzelfde gebied');
  ok(await p.evaluate(()=>{ R.slimTot=Date.now()-1; R.i++; volgende(); const z=!!document.getElementById('opnSlimVerder'); startSpel(R.g,R.set,'oef'); return z; }),'tijd om midden in een ronde: de ronde stopt na de vraag van nu');
  await p.evaluate(()=>sessionStorage.setItem('opn-slim-tot',String(Date.now()-1000)));
  r=await ronde();
  ok(r.knop&&/deel 2: Rekenen/.test(r.tekst)&&/verder=1/.test(r.href),'tijd om: grote knop door naar deel 2');
  await p.evaluate(()=>sessionStorage.removeItem('opn-slim-volgend'));
  r=await ronde();
  ok(r.knop&&/slimklaar=1/.test(r.href),'laatste deel klaar: terug met slimklaar=1 (weekvinkje)');
  await p.evaluate(()=>['opn-slim-tot','opn-slim-deel','opn-slim-volgend'].forEach(k=>sessionStorage.removeItem(k)));
  r=await ronde();
  ok(!r.knop&&r.anders===2,'zonder Slimme Start: einde van de ronde zoals altijd');
  ok(await p.evaluate(()=>{ const v=OPN_VAK.voortgang&&OPN_VAK.voortgang(); return !v||v.h===OPN_VAK.dueSets().length }),'te herhalen telt kaartsets, geen losse plekken');
  ok(!errs.length,'geen scriptfouten'+(errs.length?': '+errs.slice(0,2).join(' | '):''));
  await b.close(); console.log(fouten?fouten+' fout(en)':'Slimme Start-blok: doorgaan tot de tijd om is'); process.exit(fouten?1:0);
})();
