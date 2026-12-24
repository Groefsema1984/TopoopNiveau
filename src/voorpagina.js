/* ===== Voorpagina Topo op Niveau =====
   Vaste opbouw van elke vakpagina (zelfde in Rekenen, Taal en Topo; keuze Sander 2-12, "format A"):
   kop zoals op-niveau.nl · hero · filmpje · wat oefent uw kind · zo werkt het (4 vaste kaarten) · zo ziet het eruit (6)
   · voor wie en welke niveaus · aan de slag (alles via op-niveau.nl) · ook Op Niveau (de andere vakken) · voettekst.
   Aanmelden, prijzen, inloggen, scholen, contact en privacy staan op op-niveau.nl. */
const VP = {
  app: 'Topo op Niveau', vak: 'topo',
  basis: 'https://op-niveau.nl/',
  doelgroep: 'groep 4 tot en met de brugklas',
  kop: 'Topografie oefenen op een echte kaart',
  intro: 'Topo op Niveau groeit met uw kind mee, van groep 4 tot en met de brugklas. Uw kind oefent op een echte kaart van Nederland, Europa en de wereld, van grof naar fijn. Door slim herhalen onthoudt uw kind de plekken, ook na de toets. En u zet de overhoring van school met een paar klikken klaar.',
  usp: ['Op een echte kaart', 'Blijvend onthouden', 'De topo van school'],
  film: { src: 'media/uitleg-topo.mp4', poster: 'media/uitleg-topo-poster-v2.jpg', tekst: 'Zo werkt Topo op Niveau, in drie minuten (zonder geluid, met uitleg in beeld).' },
  onderdelen: [
    ['Nederland', 'Provincies, provinciehoofdsteden, grote plaatsen, plaatsen per provincie, wateren, zeeën, eilanden en gebieden.'],
    ['Europa', 'Landen en hoofdsteden per regio, grote steden, zeeën, rivieren, gebergtes, eilanden, de Duitse deelstaten en de Belgische provincies.'],
    ['De wereld', 'Werelddelen en oceanen, landen en hoofdsteden per werelddeel, wereldsteden, rivieren, woestijnen, gebergtes en de staten van Amerika.']
  ],
  werkt: [
    'De app kiest zelf de vragen. Een nieuwe plek begint makkelijk met kiezen, daarna aanwijzen op de kaart en tot slot de naam typen.',
    'Mis? Dan wordt de goede plek oranje op de kaart, met een geheugensteuntje erbij. Kleine spelfoutjes rekenen we goed, met de juiste schrijfwijze.',
    'Weet uw kind een plek twee keer achter elkaar, dan kent het die plek. Daarna komt de plek terug na 2 dagen, 1 week, 2 weken, 1 maand en 2 maanden. Zo kent uw kind de kaart ook na de toets nog.',
    'Per kaart ziet uw kind hoeveel plekken het al kent. Een toets zoals op school: nummers op de kaart, uw kind typt de namen. In de ouderhoek zet u de overhoring van school klaar.'
  ],
  schermen: [
    ['home', 'Kaarten die vollopen', 'Per kaart en per onderdeel ziet uw kind hoe ver het is. Bovenaan staat de overhoring van school, met de dagen tot de toets.'],
    ['aanwijzen', 'Aanwijzen op de kaart', 'Mis? Dan wordt de goede plek oranje, met een geheugensteuntje erbij.'],
    ['schrijven', 'Zelf de naam typen', 'Kleine spelfoutjes rekenen we goed, met de juiste schrijfwijze erbij.'],
    ['toets', 'Een toets zoals op school', 'Nummers op de kaart, uw kind typt de namen. Bij 80% goed volgt een stempel.'],
    ['ouders', 'De ouderhoek', 'Kies een onderdeel, vink aan wat op het werkblad staat en voeg zelf plekken toe.'],
    ['puzzel', 'Zeven spelvormen', 'Ook ontdekken, benoemen, een kaartpuzzel en een snelheidsrace van een minuut.']
  ],
  niveaus: 'Van grof naar fijn: eerst provincies, landen en werelddelen, daarna hoofdsteden en grote plaatsen, en tot slot plaatsen per provincie, rivieren, zeeën en gebergtes. Alles staat open. In de ouderhoek kunt u onderdelen dichtzetten die uw kind nog niet hoeft te leren.',
  ladder: ['Groep 4', 'Groep 5', 'Groep 6', 'Groep 7', 'Groep 8', 'Brugklas']
};
// Alle tien vakken, in dezelfde volgorde en met dezelfde tekst als op op-niveau.nl
const VP_VAKKEN = [
  ['rekenen', 'Rekenen op Niveau', 'Groep 3 tot en met 6 vwo', 'Getallen, verhoudingen, meten en meetkunde, verbanden.', 'https://rekenenopniveau.nl/'],
  ['taal', 'Taal op Niveau', 'Groep 3 tot en met 6 vwo', 'Lezen, woordenschat, spelling en grammatica, met voorleesknop.', 'https://taal-op-niveau.nl/'],
  ['topo', 'Topo op Niveau', 'Groep 4 tot en met de brugklas', 'Nederland, Europa en de wereld op een echte kaart.', 'https://topoopniveau.nl/'],
  ['engels', 'Engels op Niveau', 'Groep 3 tot en met 6 vwo', 'Woorden, grammatica, lezen en luisteren, met een Britse voorleesstem.', 'https://engelsopniveau.nl/'],
  ['lezen', 'Begrijpend Lezen op Niveau', 'Groep 3 tot en met 6 vwo', 'Teksten begrijpen met vaste leesstrategieën, stap voor stap.', 'https://op-niveau.nl/begrijpend-lezen/uitleg/'],
  ['natuur', 'Natuur & Techniek op Niveau', 'Groep 3 tot en met klas 3', 'Planten, dieren, het lichaam, techniek en proefjes om zelf te doen.', 'https://natuurentechniekopniveau.nl/uitleg/'],
  ['burgerschap', 'Burgerschap op Niveau', 'Groep 3 tot en met 6 vwo', 'Samenleven, democratie, rechten en mediawijsheid.', 'https://burgerschapopniveau.nl/uitleg/'],
  ['geschiedenis', 'Geschiedenis op Niveau', 'Groep 5 tot en met klas 3', 'De tien tijdvakken en de canon, met tijdlijnen en bronnen.', 'https://geschiedenisopniveau.nl/uitleg/'],
  ['verkeer', 'Verkeer op Niveau', 'Groep 3 tot en met klas 4', 'Borden, voorrang en veilig fietsen, tot verkeersexamen en brommertheorie.', 'https://verkeeropniveau.nl/uitleg/'],
  ['typen', 'Typen op Niveau', 'Groep 5 tot volwassen', 'Blind typen met tien vingers, tot het typdiploma.', 'https://typenopniveau.nl/']
];
// Vier vaste kaarten "Zo werkt het" (koppen en iconen zijn in elk vak gelijk)
const VP_WERKT = [
  ['Groeit met uw kind mee', '<path d="M4 18h4v-4h4v-4h4V6h4"/><path d="M16 6h4v4"/>'],
  ['Leren van fouten', '<path d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/><path d="M9.5 19h5M10.5 21.5h3"/>'],
  ['Blijvend onthouden', '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 3v5h5"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 21v-5h-5"/>'],
  ['Zelf zien dat je groeit', '<path d="M4 20h16"/><path d="M7 16v-3M12 16V9M17 16V5"/>']
];
const vpIcoon = d => '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
// Slimme Start: een kwartier oefenen dat de app zelf kiest, op het startscherm van Op Niveau (op-niveau.nl/app en de app)
function vpSlim() {
  const vak = VP.app.replace(' op Niveau', ''), typen = VP.vak === 'typen';
  return `<div class="kaart vpslim"><div class="vpslimkop"><span class="vpslimic" aria-hidden="true"><svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="22" r="14" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M20 22V14M20 22l6 4M15 4h10" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg></span>
     <div><span class="eyebrow vpslimey">Nieuw</span><h3>Slimme Start: de app kiest wat uw kind oefent</h3></div></div>
     <p>Met Slimme Start kiest de app zelf wat uw kind het beste kan oefenen. Uw kind oefent ${typen ? 'met de toetsen die nog lastig zijn' : 'met vragen die het bijna kan, en met vragen die het eerder fout had'}. Een klokje laat zien hoeveel minuten er nog over zijn.</p>
     <ul><li><b>Slimme Start bij ${esc(vak)}:</b> 15 minuten oefenen in dit vak.</li>
      <li><b>Slimme Start voor alle vakken:</b> 20 minuten. Eerst 10 minuten herhalen in het vak waar het meeste klaarstaat om te herhalen, daarna 10 minuten nieuwe stof in een ander vak.</li>
      <li><b>Niveau en voortgang:</b> op het startscherm ziet uw kind per vak het niveau (van 1 tot 12), hoeveel procent het al op weg is naar het volgende niveau, en per onderdeel een cirkel die zich vult.</li></ul>
     <p class="klein zacht">U vindt Slimme Start op het startscherm van Op Niveau: <a href="https://op-niveau.nl/app/">op-niveau.nl/app</a>.</p></div>`;
}

function vpNaar(id) { const d = $('#' + id); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

function schVoorpagina() {
  const b = VP.basis;
  band(esc(VP.app) + ' · ' + esc(VP.doelgroep), esc(VP.kop), esc(VP.intro),
    '<div class="rij vpknoppen"><a class="knop groot oranje" href="' + b + 'account.html?aanmelden=1">Probeer 7 dagen gratis</a><a class="knop groot turkoois" href="https://op-niveau.nl/demo/?vak=topo">Probeer een paar vragen</a><button class="knop groot paars" id="vpFilmknop" type="button">▶ Bekijk het filmpje</button></div>' +
    '<ul class="vpusp">' + VP.usp.map(u => '<li>' + esc(u) + '</li>').join('') + '</ul>');
  app().innerHTML = '<main class="vp">' +
    '<section class="vpblok" id="filmpje"><div class="vpin vpfilmblok"><span class="eyebrow">Het filmpje</span><h2>Zo werkt ' + esc(VP.app) + '</h2>' +
    '<figure class="vpfilm kaart"><video controls preload="metadata" playsinline poster="' + VP.film.poster + '" width="1600" height="900"><source src="' + VP.film.src + '" type="video/mp4"></video><figcaption>' + esc(VP.film.tekst) + '</figcaption></figure></div></section>' +
    '<section class="vpblok vpgrijs"><div class="vpin"><span class="eyebrow">Wat oefent uw kind?</span><h2>Drie kaarten, laag voor laag</h2>' +
    '<div class="vponderdelen">' + VP.onderdelen.map(([t, x]) => '<div class="kaart vponderdeel"><h3>' + esc(t) + '</h3><p>' + esc(x) + '</p></div>').join('') + '</div></div></section>' +
    '<section class="vpblok" id="zo-werkt-het"><div class="vpin"><span class="eyebrow">Zo werkt het</span><h2>Elke app werkt op dezelfde slimme manier</h2>' +
    '<div class="vpkenmerken">' + VP_WERKT.map(([t, ic], i) => '<div class="kaart vpkenmerk"><span class="vpicoon">' + vpIcoon(ic) + '</span><h3>' + esc(t) + '</h3><p>' + esc(VP.werkt[i]) + '</p></div>').join('') + '</div>' + vpSlim() + '</div></section>' +
    '<section class="vpblok vpgrijs" id="zo-ziet-het-eruit"><div class="vpin"><span class="eyebrow">Zo ziet het eruit</span><h2>Een kijkje in de app</h2>' +
    '<div class="vpschermen">' + VP.schermen.map(([f, t, x], i) => '<figure class="kaart"><img src="voorpagina/' + f + '.jpg" alt="' + esc(t) + '" loading="lazy" width="960" height="745"><figcaption><b>' + (i + 1) + '. ' + esc(t) + '</b>' + esc(x) + '</figcaption></figure>').join('') + '</div></div></section>' +
    '<section class="vpblok"><div class="vpin"><span class="eyebrow">Voor wie en welke niveaus?</span><h2>Van ' + esc(VP.doelgroep) + '</h2>' +
    '<p class="vplead">' + esc(VP.niveaus) + '</p><ol class="vpladder" aria-label="Voor wie">' + VP.ladder.map((g, i) => '<li><b>' + (i + 1) + '</b><span>' + esc(g) + '</span></li>').join('') + '</ol></div></section>' +
    '<section class="vpblok vpgrijs" id="aan-de-slag"><div class="vpin"><div class="kaart vpstartblok"><div><span class="eyebrow">Aan de slag</span><h2>Probeer 7 dagen gratis</h2>' +
    '<p>U regelt alles op op-niveau.nl: een ouderaccount maken, een of meer apps kiezen en uw kind toevoegen. De eerste 7 dagen zijn gratis. Alle prijzen vindt u op op-niveau.nl. Uw kind heeft geen e-mailadres of wachtwoord nodig: na het inloggen koppelt u het apparaat met een QR-code of link.</p>' +
    '<p class="klein">Bent u leerkracht? <a href="#docent" id="vpdocent">Maak een klascode</a> voor de plekken van uw overhoring. Daarvoor heeft u geen account nodig.</p></div>' +
    '<div class="rij vprij"><a class="knop oranje" href="' + b + 'account.html?aanmelden=1">Aanmelden</a><a class="knop zacht" href="' + b + 'prijzen.html">Prijzen</a><a class="knop zacht" href="' + b + 'account.html">Inloggen</a></div>' + (typeof winkelKnoppen === 'function' && winkelKnoppen() ? '<p class="klein" style="margin:14px 0 6px">Of download de gratis app Op Niveau:</p>' + winkelKnoppen() : '') + '</div></div></section>' +
    '<section class="vpblok"><div class="vpin"><span class="eyebrow">Ook Op Niveau</span><h2>Combineer met een andere app</h2>' +
    '<div class="vpzussen">' + VP_VAKKEN.filter(v => v[0] !== VP.vak).map(([k, n, g, x, u]) => '<a class="kaart vpzuskaart" data-vak="' + k + '" href="' + u + '"><span class="eyebrow">' + esc(g) + '</span><h3>' + esc(n) + '</h3><p>' + esc(x) + '</p><b>Meer over ' + esc(n.replace(' op Niveau', '')) + ' →</b></a>').join('') + '</div>' +
    '<div class="kaart vpstart"><div><h3>Al een account?</h3><p class="zacht">Log in op op-niveau.nl. Daar koppelt u ook de iPad of laptop van uw kind, met een QR-code of link.</p><p class="klein zacht">Heb je een koppelcode of een klascode van school? <a href="#" id="vpKoppel">Typ hem hier in</a>.</p></div><a class="knop oranje" href="' + b + 'account.html">Inloggen</a></div>' + installLink() +
    '</div></section></main>';
  $('#vpKoppel').onclick = e => { e.preventDefault(); go('gezinKoppel'); };
  $('#vpFilmknop').onclick = () => vpNaar('filmpje');
}
