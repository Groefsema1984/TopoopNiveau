/* ===== Voorpagina: wat is Topo op Niveau, voor wie, hoe ziet het eruit =====
   Wie nog niet gekoppeld is, ziet deze pagina. Oefenen kan alleen met een ouderaccount (koppelcode uit het ouderportaal).
   Prijzen staan niet hier, alleen een link naar de prijzenpagina van de basissite. */
const VP = {
  basis: 'https://taalenrekenenopniveau.nl/',
  kenmerken: [
    ['🗺️', 'Op een echte kaart', 'Geen losse lijstjes: uw kind oefent op een echte kaart van Nederland, Europa en de wereld. Wat het kent, kleurt groen. Zo loopt de kaart vanzelf vol.'],
    ['🎯', 'Slim oefenen', 'De app kiest zelf de vragen. Een nieuwe plek begint makkelijk met kiezen, daarna aanwijzen op de kaart en tot slot de naam typen.'],
    ['🔁', 'Herhalen op het juiste moment', 'Twee keer achter elkaar goed is gekend. Daarna komt de plek terug na een paar dagen, een week en een maand, tot hij echt beheerst is.'],
    ['📝', 'De overhoring van school', 'Krijgt uw kind topo op? Zet in de ouderhoek precies de plekken van het werkblad klaar, met een aftelling naar de toetsdatum.']
  ],
  lagen: [
    ['Nederland', 'Provincies, provinciehoofdsteden, grote plaatsen, plaatsen per provincie, wateren, zeeën, eilanden en gebieden.'],
    ['Europa', 'Landen en hoofdsteden per regio, grote steden, zeeën, rivieren, gebergtes, eilanden, de Duitse deelstaten en de Belgische provincies.'],
    ['De wereld', 'Werelddelen en oceanen, landen en hoofdsteden per werelddeel, wereldsteden, rivieren, woestijnen, gebergtes en de staten van Amerika.']
  ],
  schermen: [
    ['home', 'Kaarten die vollopen', 'Per kaart en per onderdeel ziet uw kind hoe ver het is. Bovenaan staat de overhoring van school, met de dagen tot de toets.'],
    ['aanwijzen', 'Aanwijzen op de kaart', 'Mis? Dan wordt de goede plek oranje, met een geheugensteuntje erbij.'],
    ['schrijven', 'Zelf de naam typen', 'Kleine spelfoutjes rekenen we goed, met de juiste schrijfwijze erbij.'],
    ['toets', 'Een toets zoals op school', 'Nummers op de kaart, uw kind typt de namen. Bij 80% goed volgt een stempel.'],
    ['ouders', 'De ouderhoek', 'Kies een onderdeel, vink aan wat op het werkblad staat en voeg zelf plekken toe.'],
    ['puzzel', 'Zeven spelvormen', 'Ook ontdekken, benoemen, een kaartpuzzel en een snelheidsrace van een minuut.']
  ]
};

function schVoorpagina() {
  band('Groep 4 tot en met de brugklas', 'Topografie oefenen op een echte kaart', 'Nederland, Europa en de wereld. Slim herhalen, toetsen zoals op school, en de kaart kleurt groen als je het kent.');
  const b = VP.basis;
  app().innerHTML = '<main class="vp">' +
    '<section class="vpblok"><div class="vpin vpheld">' +
    '<div><span class="eyebrow">Topo op Niveau</span><h2>Leer Nederland, Europa en de wereld kennen</h2>' +
    '<p class="vplead">Topo op Niveau is een online oefenprogramma voor topografie, van groep 4 tot en met de brugklas. Uw kind oefent op een echte kaart, op het eigen tempo, en u zet de overhoring van school met een paar klikken klaar.</p>' +
    '<div class="rij vpknoppen"><a class="knop groot" href="' + b + 'account.html?aanmelden=1">Aanmelden</a><button class="knop groot zacht" id="vpInloggen" type="button">Inloggen</button><a class="vplink" href="' + b + 'prijzen.html">Prijzen</a></div>' +
    '<ul class="vpusp"><li>Op een echte kaart</li><li>Slim herhalen</li><li>De topo van school</li></ul></div>' +
    '<figure class="vpfilm kaart"><video controls preload="none" playsinline poster="media/uitleg-topo-poster.jpg" width="1600" height="900"><source src="media/uitleg-topo.mp4" type="video/mp4"></video><figcaption>Zo werkt Topo op Niveau, in drie minuten (zonder geluid).</figcaption></figure>' +
    '</div></section>' +
    '<section class="vpblok vpgrijs"><div class="vpin"><span class="eyebrow">Hoe het werkt</span><h2>Van grof naar fijn, tot het echt vastzit</h2>' +
    '<div class="vpkenmerken">' + VP.kenmerken.map(([i, t, x]) => '<div class="kaart vpkenmerk"><span class="vpicoon" aria-hidden="true">' + i + '</span><h3>' + esc(t) + '</h3><p>' + esc(x) + '</p></div>').join('') + '</div></div></section>' +
    '<section class="vpblok"><div class="vpin"><span class="eyebrow">Wat leert uw kind?</span><h2>Drie kaarten, laag voor laag</h2>' +
    '<div class="vpdrie">' + VP.lagen.map(([t, x], i) => '<div class="kaart vplaag"><span class="nr">' + (i + 1) + '</span><h3>' + esc(t) + '</h3><p>' + esc(x) + '</p></div>').join('') + '</div>' +
    '<p class="zacht">Alles staat open. In de ouderhoek kunt u onderdelen dichtzetten die uw kind nog niet hoeft te leren.</p></div></section>' +
    '<section class="vpblok vpgrijs" id="zo-ziet-het-eruit"><div class="vpin"><span class="eyebrow">Zo ziet het eruit</span><h2>Een kijkje in de app</h2>' +
    '<div class="vpschermen">' + VP.schermen.map(([f, t, x]) => '<figure class="kaart"><img src="voorpagina/' + f + '.jpg" alt="' + esc(t) + '" loading="lazy" width="960" height="745"><figcaption><b>' + esc(t) + '</b>' + esc(x) + '</figcaption></figure>').join('') + '</div></div></section>' +
    '<section class="vpblok"><div class="vpin"><div class="vptwee">' +
    '<div class="kaart vpdoel"><span class="eyebrow">Voor ouders</span><h3>Zo begint u</h3><ol class="vpstappen"><li>Maak een ouderaccount aan. De eerste 7 dagen zijn gratis.</li><li>Maak in het ouderportaal een koppelcode voor uw kind.</li><li>Kies hier Inloggen en typ de code. Uw kind heeft geen e-mailadres of wachtwoord nodig.</li></ol>' +
    '<div class="rij"><a class="knop" href="' + b + 'account.html?aanmelden=1">Aanmelden</a><a class="knop zacht" href="' + b + 'account.html">Naar het ouderportaal</a><a class="vplink" href="' + b + 'prijzen.html">Prijzen</a></div></div>' +
    '<div class="kaart vpdoel"><span class="eyebrow">Veilig</span><h3>Zonder reclame, zonder gedoe</h3><ul class="vpstappen"><li>Geen reclame en geen aankopen in de app.</li><li>De voortgang staat veilig in de ouderomgeving in Europa, ook op andere apparaten.</li><li>Uw kind heeft alleen een voornaam nodig.</li><li>Opzeggen kan altijd in het ouderportaal.</li></ul></div>' +
    '</div></div></section></main>';
  $('#vpInloggen').onclick = () => go('gezinKoppel');
}
