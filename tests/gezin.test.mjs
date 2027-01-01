// Browsertest ouderomgeving: Topo op Niveau koppelt met een koppelcode, bewaart de voortgang en pauzeert als het abonnement stopt.
// De app praat met de echte serverlogica (appHandler uit RekenenopNiveau/platform) op een echte Postgres (PGlite).
// Gebruik: PLATFORM=/pad/naar/RekenenopNiveau/platform node tests/gezin.test.mjs   (standaard ../RekenenopNiveau/platform naast deze repo)
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import path from 'node:path'; import fs from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const hier = path.dirname(new URL(import.meta.url).pathname), root = path.join(hier, '..');
const PLATFORM = process.env.PLATFORM || ['../RekenenopNiveau/platform', '../rekenenopniveau/platform'].map(p => path.join(root, p)).find(p => fs.existsSync(p));
if (!PLATFORM || !fs.existsSync(PLATFORM)) { console.log('RekenenopNiveau/platform niet gevonden: test overgeslagen'); process.exit(0); }
const { maakDb } = await import(path.join(PLATFORM, 'tests/testdb.mjs'));
const { appHandler, ouderHandler } = await import(path.join(PLATFORM, 'supabase/functions/_shared/handlers.js'));
const { sha256 } = await import(path.join(PLATFORM, 'supabase/functions/_shared/regels.js'));

let fouten = 0, goed = 0;
const ok = (v, t) => { if (v) { goed++; console.log('✓ ' + t); } else { fouten++; console.log('✗ ' + t); } };
const APP_POORT = +process.env.APP_POORT || 8797, API_POORT = +process.env.API_POORT || 8798;   // in de controle draait 8798 al (meldknop): daar 8786/8787

const { q, db } = await maakDb();
const ouder = (await q("insert into auth.users(email) values ('ouder@voorbeeld.nl') returning id"))[0].id;
const kind = (await q("insert into public.kinderen(ouder_id, bijnaam, groep) values ($1, 'Mila', 'groep 6') returning id", [ouder]))[0].id;
await q("insert into public.abonnementen(ouder_id, pakket, extra, plan, status, proef_eind, betaald_tot) values ($1, 'taal', array['topo'], 'maand', 'proef', now() + interval '7 days', now() + interval '7 days')", [ouder]);
await q("insert into prive.koppelcodes(hash, kind_id, app, verloopt) values ($1, $2, 'topo', now() + interval '15 minutes')", [await sha256('ABCDEFGH'), kind]);

const handler = appHandler({ db, nu: () => new Date(), cfg: { origins: ['http://127.0.0.1:' + APP_POORT] } });
const api = createServer(async (req, res) => {
  const delen = []; for await (const d of req) delen.push(d);
  const r = await handler(new Request('http://127.0.0.1:' + API_POORT + req.url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(delen) }));
  res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()));
}).listen(API_POORT, '127.0.0.1');
const web = spawn('python3', ['-m', 'http.server', String(APP_POORT), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));

const browser = await chromium.launch();
try {
  // ouderomgeving uitgezet (alleen voor tests): niets van te zien
  let page = await browser.newPage(); await page.addInitScript(() => { window.GEZIN_URL = ''; });
  await page.goto('http://127.0.0.1:' + APP_POORT + '/?koppel=ABCD-EFGH'); await page.waitForSelector('[data-wgroep]');
  ok(!(await page.$('#gzCode')) && !(await page.$('#gzWelkom')), 'ouderomgeving uit: koppel-link doet niets');
  await page.close();

  // met ouderomgeving
  const ctx = await browser.newContext({ bypassCSP: true });
  await ctx.addInitScript(p => { window.GEZIN_URL = 'http://127.0.0.1:' + p; }, API_POORT);
  page = await ctx.newPage();
  page.on('pageerror', e => { fouten++; console.log('✗ fout in de pagina: ' + e.message); });
  await page.goto('http://127.0.0.1:' + APP_POORT + '/'); await page.waitForSelector('.vp');
  ok(await page.evaluate(() => document.body.dataset.scherm) === 'voorpagina', 'zonder koppeling: voorpagina');
  await page.evaluate(() => go('gebied', 'nl'));
  ok(await page.evaluate(() => document.body.dataset.scherm) === 'voorpagina', 'zonder koppeling: oefenen zit dicht');
  // iPad in Safari: de link koppelt nog niet, maar zegt "Zet op beginscherm"; de app op het beginscherm koppelt zichzelf
  await q("insert into prive.koppelcodes(hash, kind_id, app, verloopt) values ($1, $2, 'topo', now() + interval '7 days')", [await sha256('QRSTUVWX'), kind]);
  const ios = await browser.newContext({ userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1', hasTouch: true, bypassCSP: true });
  await ios.addInitScript(p => { window.GEZIN_URL = 'http://127.0.0.1:' + p; }, API_POORT);
  let ip = await ios.newPage();
  await ip.goto('http://127.0.0.1:' + APP_POORT + '/?koppel=QRST-UVWX'); await ip.waitForSelector('#gzIos'); await ip.waitForTimeout(400);
  ok((await ip.textContent('#gzIos')).includes('vanzelf') && !(await ip.$('link[rel="manifest"]')), 'iPad in Safari: uitleg beginscherm, geen manifest');
  ok((await q('select gebruikt from prive.koppelcodes where hash = $1', [await sha256('QRSTUVWX')]))[0].gebruikt === null, 'iPad in Safari: code nog niet verbruikt');
  await ip.close();
  await ios.addInitScript(() => { Object.defineProperty(navigator, 'standalone', { get: () => true }); });
  ip = await ios.newPage();
  await ip.goto('http://127.0.0.1:' + APP_POORT + '/?koppel=QRST-UVWX');
  await ip.waitForFunction(() => document.body.dataset.scherm === 'home');
  ok(await ip.evaluate(() => !!(S.gezin && S.naam === 'Mila')), 'beginscherm-app: vanzelf gekoppeld, zonder typen');
  await ip.goto('http://127.0.0.1:' + APP_POORT + '/?koppel=QRST-UVWX');
  await ip.waitForFunction(() => document.body.dataset.scherm === 'home');
  ok(await ip.evaluate(() => !!S.gezin), 'beginscherm-app later weer geopend: blijft gekoppeld');
  await ios.close();
  await q('delete from public.apparaten where kind_id = $1', [kind]);

  // laptop: een verkeerde link geeft een nette melding; een goede link koppelt meteen
  await page.goto('http://127.0.0.1:' + APP_POORT + '/?koppel=ABCD-EFGX'); await page.waitForSelector('#gzMelding .melding');
  ok(await page.inputValue('#gzCode') === 'ABCD-EFGX', 'code uit de link ingevuld');
  ok((await page.textContent('#gzMelding')).includes('klopt niet'), 'verkeerde code: nette melding');
  await page.fill('#gzCode', 'abcd efgh'); await page.click('#gzStart');
  await page.waitForFunction(() => document.body.dataset.scherm === 'home');
  const S1 = await page.evaluate(() => S);
  ok(S1.gezin && S1.gezin.id && S1.gezin.code && S1.naam === 'Mila', 'gekoppeld: naam van de ouder');
  ok(!new URL(page.url()).search, 'koppelcode weg uit de adresbalk');

  // oefenen en opslaan
  await page.evaluate(() => { noteer('prov:drenthe', true); noteer('prov:drenthe', true); noteer('prov:zeeland', false); punten(40); S.pin = '1234'; bewaar(); return sync(); });
  const v = (await q("select staat from public.voortgang where kind_id = $1 and app = 'topo'", [kind]))[0];
  ok(v && v.staat.w['prov:drenthe'].r === 2 && v.staat.pt === 40, 'voortgang opgeslagen in de ouderomgeving');
  ok(v && !v.staat.pin && !v.staat.gezin && !v.staat.code && !v.staat.toegang, 'pincode en sleutel blijven op het apparaat');
  ok((await q('select count(*)::int n from public.leer_events where kind_id = $1', [kind]))[0].n === 4, 'antwoorden opgeslagen (3 antwoorden en 1 foutevent)');
  const fe = await q("select data from public.leer_events where kind_id = $1 and data->>'t' = 'fout'", [kind]);
  ok(fe.length === 1 && fe[0].data.domein === 'N' && fe[0].data.type === 'Provincies' && !JSON.stringify(fe[0].data).includes('zeeland'), 'foutevent op de server: domein en type, geen plek');
  ok(await page.evaluate(() => outbox().length) === 0, 'outbox leeg na opslaan');

  // tweede apparaat krijgt de voortgang
  await q("insert into prive.koppelcodes(hash, kind_id, app, verloopt) values ($1, $2, 'topo', now() + interval '15 minutes')", [await sha256('JKLMNPQR'), kind]);
  const ctx2 = await browser.newContext({ bypassCSP: true }); await ctx2.addInitScript(p => { window.GEZIN_URL = 'http://127.0.0.1:' + p; }, API_POORT);
  const p2 = await ctx2.newPage();
  await p2.goto('http://127.0.0.1:' + APP_POORT + '/?koppel=JKLM-NPQR'); 
  await p2.waitForFunction(() => document.body.dataset.scherm === 'home');
  ok(await p2.evaluate(() => stap('prov:drenthe') === 2 && S.pt === 40 && !S.pin), 'tweede apparaat: zelfde voortgang (zonder pincode)');
  await p2.evaluate(() => { noteer('prov:groningen', true); bewaar(); return sync(); });
  await page.evaluate(() => sync());
  ok(await page.evaluate(() => stap('prov:groningen') === 1 && stap('prov:drenthe') === 2 && S.pin === '1234'), 'eerste apparaat haalt de nieuwe voortgang op');
  await ctx2.close();

  // de ouder zet in het portaal op op-niveau.nl een overhoring van school klaar
  const ouderF = ouderHandler({ db, nu: () => new Date(), wie: async () => ({ id: ouder }), cfg: { origins: [] } });
  const portaal = async body => (await ouderF(new Request('http://x/functions/v1/ouder', { method: 'POST', headers: { authorization: 'Bearer t', 'content-type': 'application/json' }, body: JSON.stringify(body) }))).json();
  let pr = await portaal({ actie: 'overhoring', kind, overhoring: { naam: 'Topo blok 3', datum: '2030-01-20', gebied: 'nl', items: ['prov:groningen', 'prov:friesland', 'plaats:nl:assen'] } });
  ok(pr.ok && pr.overhoringen.length === 1, 'portaal: overhoring klaargezet');
  await page.evaluate(() => { noteer('prov:zeeland', true); bewaar(); });   // het kind oefent intussen verder
  await page.evaluate(() => sync()); await page.waitForTimeout(300);
  ok(await page.evaluate(() => SCHERM === 'home' && document.querySelector('.overhoring') && document.querySelector('.overhoring').textContent.includes('Topo blok 3') && document.querySelector('.overhoring').textContent.includes('3 plekken')), 'app: overhoring uit het portaal staat bovenaan het startscherm');
  ok(await page.evaluate(() => stap('prov:zeeland') >= 1), 'app: wat het kind intussen oefende, blijft bewaard');
  await page.click('[data-ov]'); ok(await page.evaluate(() => SCHERM === 'set' && document.body.textContent.includes('Overhoring van school')), 'app: overhoring openen en oefenen');
  pr = await portaal({ actie: 'overhoring', kind, wis: pr.overhoringen[0].id });
  await page.evaluate(() => { bewaar(); go('home'); return sync(); }); await page.waitForTimeout(300);
  ok(await page.evaluate(() => !document.querySelector('.overhoring')), 'portaal haalt de overhoring weg: ook weg in de app');
  await page.evaluate(() => { bewaar(); return sync(); });
  ok(await page.evaluate(() => !document.querySelector('.overhoring') && S.overhoringen.every(o => o.weg)), 'weggehaald blijft weg na nog een keer opslaan');

  // abonnement stopt
  const nVoor = (await q('select count(*)::int n from public.leer_events where kind_id = $1', [kind]))[0].n;
  await q("update public.abonnementen set status = 'opgezegd', betaald_tot = now() - interval '1 hour' where ouder_id = $1", [ouder]);
  await page.evaluate(() => { noteer('prov:utrecht', true); bewaar(); return sync(); });
  await page.waitForFunction(() => document.body.dataset.scherm === 'gezinGesloten');
  ok(true, 'abonnement gestopt: pauzescherm');
  ok(await page.evaluate(() => outbox().length) === 1, 'antwoord blijft op het apparaat bewaard');
  await page.evaluate(() => go('gebied', 'nl'));
  ok(await page.evaluate(() => document.body.dataset.scherm) === 'gezinGesloten', 'oefenen geblokkeerd');
  await page.reload(); await page.waitForFunction(() => document.body.dataset.scherm === 'gezinGesloten');
  ok(true, 'ook na herladen geblokkeerd');

  // weer betaald
  await q("update public.abonnementen set status = 'actief', betaald_tot = now() + interval '1 month' where ouder_id = $1", [ouder]);
  await page.click('#gzOpnieuw'); await page.waitForFunction(() => document.body.dataset.scherm === 'home');
  ok(true, 'abonnement weer actief: verder oefenen');
  ok((await q('select count(*)::int n from public.leer_events where kind_id = $1', [kind]))[0].n === nVoor + 1, 'bewaard antwoord alsnog verstuurd');

  // ouderhoek toont de koppeling
  await page.click('[data-kop=ouder]'); for (const k of '1234') await page.click('[data-p="' + k + '"]');
  ok((await page.textContent('#app')).includes('Gekoppeld als'), 'ouderhoek toont het ouderaccount');

  // ontkoppeld door de ouder
  await q('update public.apparaten set ingetrokken = now()');
  await page.evaluate(() => { bewaar(); return sync(); });
  ok(await page.evaluate(() => S.toegang && S.toegang.status === 'ontkoppeld' && SCHERM === 'gezinGesloten'), 'ingetrokken apparaat: oefenen stopt meteen');
  ok((await page.textContent('#app')).includes('niet meer gekoppeld'), 'kind ziet dat het apparaat niet meer gekoppeld is');
  // een nieuwe koppellink werkt daarna weer
  await q("insert into prive.koppelcodes(hash, kind_id, app, verloopt) values ($1, $2, 'topo', now() + interval '1 day')", [await sha256('STUVWXYZ'), kind]);
  await page.click('#gzNieuw'); await page.fill('#gzCode', 'STUV-WXYZ'); await page.click('#gzStart'); await page.waitForTimeout(800);
  ok(await page.evaluate(() => gezinToegang() && SCHERM === 'home'), 'nieuwe code: weer gekoppeld en oefenen kan weer');
} finally { await browser.close(); api.close(); web.kill(); }
console.log(`\nOuderomgeving in Topo op Niveau: ${goed} goed, ${fouten} fout.`);
process.exit(fouten ? 1 : 0);
