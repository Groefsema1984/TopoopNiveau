// Zoekpagina's voor ouders van Topo op Niveau. Bouwen: node tools/zoekpaginas/bouw.mjs
// Elke pagina beantwoordt één zoekvraag van ouders. Feiten volgen DEKKING.md en src/voorpagina.js.
// Geen prijzen (vaste regel), ouder = "u", schrijf "onthouden" (vaste regel 7-12).
const B = 'https://op-niveau.nl/';
export const SITE = {
  vak: 'topo', app: 'Topo op Niveau', kort: 'Topo',
  url: 'https://topoopniveau.nl/', datum: '2026-12-07',
  kleur: '#8A5F00', licht: '#F7C948',
  woordmerk: 'woordmerk-topo-licht.svg',
  ogAfbeelding: 'https://topoopniveau.nl/huisstijl/logo/png/og-topo.png',
  demo: B + 'demo/?vak=topo',
  knoppen: (p, onder) => `<a class="knop oranje" href="${B}account.html?aanmelden=1">Probeer 7 dagen gratis</a><a class="knop demo" href="${B}demo/?vak=topo">Probeer een paar vragen</a>${onder ? '' : '<a class="knop rand" href="../#filmpje">Bekijk het filmpje</a>'}`,
  helptKop: 'Zo helpt Topo op Niveau',
  helpt: [
    ['Op een echte kaart', 'Uw kind oefent op een echte kaart, van grof naar fijn: eerst kiezen, dan aanwijzen en tot slot de naam zelf typen.'],
    ['Leren van fouten', 'Mis? Dan wordt de goede plek oranje op de kaart, met een geheugensteuntje erbij. Kleine spelfoutjes rekenen we goed, met de juiste schrijfwijze.'],
    ['Blijvend onthouden', 'Een plek die uw kind kent, komt terug na 2 dagen, 1 week, 2 weken, 1 maand en 2 maanden. Zo kent het de kaart ook na de toets nog.'],
    ['De topo van school', 'In de ouderhoek zet u de overhoring van school klaar. Uw kind oefent dan precies wat op het werkblad staat.']
  ],
  ctaKop: 'Laat uw kind het zelf proberen',
  ctaTekst: 'Probeer eerst zonder account een paar vragen op de kaart. Bevalt het? Dan oefent uw kind 7 dagen gratis met de hele app, van groep 4 tot en met de brugklas. U regelt alles op op-niveau.nl.'
};

export const PAGINAS = [
  {
    slug: 'provincies-en-hoofdsteden-oefenen', kruimel: 'Provincies en hoofdsteden oefenen', kort: 'Groep 4 en 5: de 12 provincies en hun hoofdsteden',
    titel: 'Provincies en hoofdsteden oefenen op de kaart',
    omschrijving: 'De 12 provincies van Nederland en hun hoofdsteden oefenen op een echte kaart. Kiezen, aanwijzen en zelf typen, met slim herhalen. Voor groep 4 en 5. Probeer het gratis.',
    eyebrow: 'Topografie Nederland · groep 4 en 5',
    kop: 'De 12 provincies en hun hoofdsteden, stap voor stap',
    intro: 'De provincies zijn meestal het eerste wat kinderen bij topografie leren, vaak in groep 4 of 5. Daarna volgen de provinciehoofdsteden. Wie ze goed op de kaart kent, heeft een stevige basis voor alles wat daarna komt.',
    blokken: [
      {
        kop: 'De provincies en hun hoofdsteden',
        tekst: ['Nederland heeft 12 provincies. Elke provincie heeft een hoofdstad, waar het provinciebestuur zit:'],
        kaarten: [
          ['Noorden', 'Groningen (Groningen), Friesland (Leeuwarden), Drenthe (Assen)'],
          ['Oosten', 'Overijssel (Zwolle), Gelderland (Arnhem), Flevoland (Lelystad)'],
          ['Westen', 'Noord-Holland (Haarlem), Zuid-Holland (Den Haag), Utrecht (Utrecht)'],
          ['Zuiden', 'Zeeland (Middelburg), Noord-Brabant (\'s-Hertogenbosch), Limburg (Maastricht)']
        ],
        na: 'Let op: de hoofdstad van Noord-Holland is Haarlem, niet Amsterdam. Amsterdam is wel de hoofdstad van Nederland. Daar gaat het vaak mis.'
      },
      {
        kop: 'Zo leert uw kind de kaart, van makkelijk naar moeilijk',
        lijst: [
          '**Kiezen:** een plek licht op, en uw kind kiest de goede naam uit een paar namen.',
          '**Aanwijzen:** uw kind leest een naam en wijst de plek aan op de kaart.',
          '**Zelf typen:** een plek licht op, en uw kind typt de naam. Kleine spelfoutjes rekenen we goed, met de juiste schrijfwijze erbij.'
        ],
        na: 'Heeft uw kind een plek twee keer achter elkaar goed, dan kent het die plek. Die plek komt daarna nog een paar keer terug, verspreid over twee maanden.'
      }
    ],
    voorbeeldNa: 2,
    voorbeelden: {
      kop: 'Test uzelf',
      tekst: 'In de app beantwoordt uw kind deze vragen op de kaart. Hier kunt u het alvast zelf proberen.',
      lijst: [
        ['Groep 4', 'Welke provincie ligt het meest in het zuidwesten, en bestaat voor een groot deel uit eilanden en schiereilanden?', '**Zeeland.**'],
        ['Groep 5', 'Wat is de hoofdstad van Drenthe?', '**Assen.**'],
        ['Groep 5', 'Wat is de hoofdstad van Noord-Brabant?', '**\'s-Hertogenbosch**, ook wel Den Bosch genoemd.']
      ]
    },
    vragen: [
      ['Hoeveel provincies heeft Nederland?', 'Nederland heeft 12 provincies. Flevoland is de jongste: die werd in 1986 een provincie.'],
      ['In welke groep leren kinderen de provincies?', 'Meestal in groep 4 of 5, en de provinciehoofdsteden in groep 5. Elke school volgt haar eigen methode. In de ouderhoek kunt u precies klaarzetten wat de school vraagt.'],
      ['Hoe onthoudt mijn kind de provincies?', 'Door ze vaak op de kaart te zien, niet alleen als rijtje. Bij een fout geeft Topo op Niveau een geheugensteuntje, en de plek komt later terug tot uw kind hem zeker weet.']
    ]
  },
  {
    slug: 'topografie-nederland-oefenen', kruimel: 'Topografie Nederland oefenen', kort: 'Groep 6 tot en met 8: plaatsen, water en eilanden',
    titel: 'Topografie Nederland oefenen, groep 6 tot en met 8',
    omschrijving: 'Topografie van Nederland oefenen op een echte kaart: grote plaatsen, plaatsen per provincie, rivieren, zeeën en de Waddeneilanden. Voor groep 6 tot en met 8. Probeer het gratis.',
    eyebrow: 'Topografie Nederland · groep 6 tot en met 8',
    kop: 'Topografie van Nederland: plaatsen, water en eilanden',
    intro: 'Na de provincies wordt de kaart van Nederland steeds voller. Grote plaatsen, rivieren, zeeën, de Waddeneilanden en de plaatsen per provincie. Met de juiste volgorde en genoeg herhaling houdt uw kind het overzicht.',
    blokken: [
      {
        kop: 'Wat oefent uw kind bij Nederland?',
        kaarten: [
          ['Grote plaatsen', 'De grootste steden van Nederland, als kapstok voor de rest van de kaart.'],
          ['Water', 'Zeeën, meren en zeearmen, en de grote rivieren en kanalen, zoals de Rijn, de Maas en de IJssel.'],
          ['Eilanden en streken', 'De Waddeneilanden en streken zoals de Veluwe en de Achterhoek.'],
          ['Plaatsen per provincie', 'Per provincie de belangrijkste plaatsen. Dit komt meestal in groep 7 en 8.']
        ],
        na: 'Samen vormen ze de basistopografie van Nederland die bij groep 8 hoort.'
      },
      {
        kop: 'Tips om thuis topografie te oefenen',
        lijst: [
          '**Van grof naar fijn.** Eerst de provincies, dan de grote plaatsen, dan de rest. Zo heeft elke plek een plek.',
          '**Koppel plekken aan iets bekends.** Waar woont opa? Waar gingen we op vakantie? Waar speelt die voetbalclub?',
          '**Kort en vaak.** Vijf minuten per dag werkt beter dan een uur de avond voor de toets.',
          '**Blijf herhalen na de toets.** Zo is de kaart er nog als er in groep 8 alles samen terugkomt.'
        ]
      }
    ],
    voorbeeldNa: 2,
    voorbeelden: {
      kop: 'Test uzelf',
      lijst: [
        ['Groep 6', 'Welke Waddeneilanden zijn er? Noem ze van west naar oost.', '**Texel, Vlieland, Terschelling, Ameland en Schiermonnikoog.** Ezelsbruggetje: TV TAS.'],
        ['Groep 6', 'Welk meer ligt tussen Noord-Holland, Friesland en Flevoland?', '**Het IJsselmeer.**'],
        ['Groep 7', 'Aan welke rivier ligt Nijmegen?', '**De Waal.**']
      ]
    },
    vragen: [
      ['Wat is basistopo voor groep 8?', 'Dat is de topografie die een kind aan het eind van de basisschool zou moeten kennen. Voor Nederland zijn dat onder andere de provincies, de grote plaatsen, de Waddeneilanden, de streken en het belangrijkste water. In Topo op Niveau staat dit in de set "Basistopo groep 8".'],
      ['Kan mijn kind precies de plaatsen oefenen van het werkblad van school?', 'Ja. In de ouderhoek kiest u een onderdeel en vinkt u aan wat op het werkblad staat. Ontbreekt er een plek, dan voegt u die zelf toe.'],
      ['Wat als mijn kind een plaatsnaam verkeerd spelt?', 'Kleine spelfoutjes rekenen we goed. Uw kind ziet dan wel meteen hoe de naam goed geschreven wordt.']
    ]
  },
  {
    slug: 'topografie-europa-oefenen', kruimel: 'Topografie Europa oefenen', kort: 'Groep 7: landen en hoofdsteden van Europa',
    titel: 'Topografie Europa oefenen: landen en hoofdsteden',
    omschrijving: 'Topografie van Europa oefenen op een echte kaart: landen en hoofdsteden per regio, grote steden, rivieren, zeeën en gebergtes. Voor groep 7 en 8. Probeer het gratis.',
    eyebrow: 'Topografie Europa · groep 7 en 8',
    kop: 'Topografie van Europa: landen en hoofdsteden per regio',
    intro: 'In groep 7 gaat de kaart over de grens. Europa heeft veel landen, en elk land heeft een hoofdstad. Dat lijkt veel, maar per regio is het goed te doen. Begin bij de buren en werk zo naar buiten.',
    blokken: [
      {
        kop: 'Wat oefent uw kind bij Europa?',
        kaarten: [
          ['Landen per regio', 'Eerst Nederland en de buren, daarna West-, Noord-, Midden-, Zuid-, Zuidoost- en Oost-Europa. Tot slot alle landen door elkaar.'],
          ['Hoofdsteden', 'Per regio de hoofdsteden, zoals Brussel, Berlijn, Kopenhagen en Rome.'],
          ['Steden en water', 'Grote steden, zeeën en oceanen, meren en rivieren zoals de Rijn en de Donau.'],
          ['Gebergtes en gebieden', 'De Alpen, de Pyreneeën, eilanden en schiereilanden. Voor de brugklas ook de Duitse deelstaten en de Belgische provincies.']
        ]
      },
      {
        kop: 'Waarom per regio werken zo goed werkt',
        tekst: [
          'Een kind dat in één keer alle landen van Europa moet leren, raakt het overzicht kwijt. Per regio zijn het er telkens een stuk of acht tot elf. Die kan uw kind goed overzien.',
          'In Topo op Niveau kiest uw kind eerst de goede naam uit een paar namen. Gaat dat goed, dan wijst uw kind het land aan, en daarna typt het de naam zelf. Pas als een regio goed gaat, komt de volgende.'
        ]
      }
    ],
    voorbeeldNa: 2,
    voorbeelden: {
      kop: 'Test uzelf',
      lijst: [
        ['Groep 7', 'Wat is de hoofdstad van Hongarije?', '**Boedapest.**'],
        ['Groep 7', 'Welk land ligt tussen Frankrijk en Spanje, in de Pyreneeën?', '**Andorra.**'],
        ['Groep 8', 'Door welke hoofdsteden stroomt de Donau? Noem er één.', '**Wenen, Bratislava, Boedapest of Belgrado.**']
      ]
    },
    vragen: [
      ['Hoeveel landen heeft Europa?', 'Dat hangt af van hoe u telt, bijvoorbeeld of u Rusland en Turkije meetelt. In Topo op Niveau staan 50 landen in het onderdeel "Alle landen van Europa", met hun hoofdsteden.'],
      ['In welke groep leren kinderen Europa?', 'Meestal in groep 7. In groep 8 komen er steden, water en gebergtes bij. Elke school volgt haar eigen methode; in de ouderhoek zet u klaar wat de school vraagt.'],
      ['Kan mijn kind oefenen met een toets zoals op school?', 'Ja. Bij de toets staan nummers op de kaart, en uw kind typt de namen. Bij 80% goed volgt een stempel.']
    ]
  },
  {
    slug: 'topografie-wereld-oefenen', kruimel: 'Topografie wereld oefenen', kort: 'Groep 8 en brugklas: werelddelen, landen en hoofdsteden',
    titel: 'Topografie wereld oefenen: werelddelen en landen',
    omschrijving: 'Topografie van de wereld oefenen op een echte kaart: werelddelen en oceanen, landen en hoofdsteden per werelddeel, wereldsteden en rivieren. Voor groep 8 en de brugklas.',
    eyebrow: 'Topografie wereld · groep 8 en brugklas',
    kop: 'Topografie van de wereld: van werelddelen tot hoofdsteden',
    intro: 'In groep 8 en de brugklas wordt de kaart wereldwijd. Eerst de werelddelen en oceanen, daarna landen en hoofdsteden per werelddeel. Zo bouwt uw kind een kaart van de wereld in het hoofd, die het ook bij geschiedenis, aardrijkskunde en het nieuws gebruikt.',
    blokken: [
      {
        kop: 'Wat oefent uw kind bij de wereld?',
        kaarten: [
          ['Werelddelen en oceanen', 'De grote lijnen: waar ligt welk werelddeel, en welke oceaan ligt ertussen?'],
          ['Landen en hoofdsteden', 'Per werelddeel de belangrijkste landen en hun hoofdsteden.'],
          ['Wereldsteden en rivieren', 'Steden als New York, Tokio en Kaapstad, en rivieren als de Nijl, de Amazone en de Mississippi.'],
          ['Woestijnen en gebergtes', 'De Sahara, de Himalaya, de Andes, en in de brugklas ook de staten van Amerika.']
        ]
      },
      {
        kop: 'Waarom een echte kaart beter werkt dan een rijtje',
        tekst: [
          'Een rijtje landen en hoofdsteden uit het hoofd leren lukt wel voor één toets. Maar zonder kaart weet uw kind niet waar die landen liggen, en is het rijtje na een paar weken weer weg.',
          'Op een echte kaart ziet uw kind hoe landen naast elkaar liggen en hoe groot ze zijn. Door slim herhalen komt elke plek terug na 2 dagen, 1 week, 2 weken, 1 maand en 2 maanden. Zo onthoudt uw kind de kaart blijvend.'
        ]
      }
    ],
    voorbeeldNa: 2,
    voorbeelden: {
      kop: 'Test uzelf',
      lijst: [
        ['Groep 8', 'Wat is de hoofdstad van Australië?', '**Canberra**, niet Sydney. Daar gaat het vaak mis.'],
        ['Groep 8', 'Welke oceaan ligt tussen Europa en Noord-Amerika?', '**De Atlantische Oceaan.**'],
        ['Brugklas', 'Wat is de hoofdstad van Canada?', '**Ottawa**, niet Toronto of Vancouver.']
      ]
    },
    vragen: [
      ['In welke groep leren kinderen de wereld?', 'Meestal in groep 8, met verdieping in de brugklas. Elke school volgt haar eigen methode. In de ouderhoek kunt u onderdelen dichtzetten die uw kind nog niet hoeft te leren.'],
      ['Mijn kind leert voor een toets in de brugklas. Kan dat ook?', 'Ja. Topo op Niveau loopt tot en met de brugklas. Zet de overhoring van school klaar in de ouderhoek, met de datum van de toets.'],
      ['Zijn er ook spelletjes?', 'Ja. Naast het gewone oefenen zijn er zeven spelvormen, zoals een kaartpuzzel en een snelheidsrace van een minuut.']
    ]
  },
  {
    slug: 'topo-toets-oefenen', kruimel: 'Topo-overhoring oefenen', kort: 'Zet de topo-overhoring van school klaar',
    titel: 'Topo-overhoring van school oefenen: zo zet u hem klaar',
    omschrijving: 'Oefen precies de topo-overhoring van school: vink aan wat op het werkblad staat, voeg plekken toe en kies de toetsdatum. Uw kind oefent op een echte kaart. Probeer het gratis.',
    eyebrow: 'Topotoets · groep 4 tot en met de brugklas',
    kop: 'Topotoets op school? Oefen precies wat er op het werkblad staat',
    intro: 'Uw kind komt thuis met een werkblad: volgende week topo. Welke plekken? Precies die van het blaadje. In Topo op Niveau zet u die overhoring in een paar klikken klaar, en oefent uw kind elke dag een beetje tot de toets.',
    blokken: [
      {
        kop: 'Zo zet u de overhoring klaar',
        lijst: [
          '**Open de ouderhoek** in de app van uw kind.',
          '**Kies het onderdeel** dat bij het werkblad past, bijvoorbeeld "Provinciehoofdsteden" of "Landen van Zuid-Europa".',
          '**Vink aan wat op het werkblad staat.** Staat er een plek op die er niet bij zit? Voeg die zelf toe.',
          '**Vul de datum van de toets in.** Uw kind ziet bovenaan hoeveel dagen het nog heeft.'
        ],
        na: 'Daarna kiest de app zelf de vragen. Plekken die uw kind al kent, komen minder vaak. Plekken die nog misgaan, komen vaker.'
      },
      {
        kop: 'Waarom elke dag een beetje beter werkt',
        tekst: [
          'De avond voor de toets alles in één keer stampen voelt efficiënt, maar wat zo is geleerd, is snel weer weg. Wie een week lang elke dag een paar minuten oefent, kent de plekken op de toets beter, en ook daarna nog.',
          'Een tip: laat uw kind de dag voor de toets een proeftoets doen. Bij de toets in de app staan nummers op de kaart, net als op school, en typt uw kind de namen.'
        ]
      }
    ],
    voorbeeldNa: 2,
    voorbeelden: {
      kop: 'Zo oefent uw kind in de app', knop: 'Hoe werkt het?',
      lijst: [
        ['Kiezen', 'Een plek licht op op de kaart. Welke naam hoort erbij? Uw kind kiest uit een paar namen.', 'Goed? Dan komt de plek later terug bij aanwijzen. Fout? Dan wordt de goede plek oranje, met een geheugensteuntje.'],
        ['Aanwijzen', 'Uw kind leest een naam en tikt de plek aan op de kaart.', 'Zo leert uw kind niet alleen de naam, maar ook waar de plek ligt.'],
        ['Toets', 'Nummers op de kaart, net als op school. Uw kind typt bij elk nummer de naam.', 'Bij 80% goed volgt een stempel. Kleine spelfoutjes rekenen we goed, met de juiste schrijfwijze erbij.']
      ]
    },
    vragen: [
      ['Welke onderdelen staan in de app?', 'Nederland, Europa en de wereld: van provincies en hoofdsteden tot rivieren, gebergtes en de staten van Amerika. Staat er iets op het werkblad dat ontbreekt, dan voegt u die plek zelf toe.'],
      ['Hoeveel tijd kost oefenen per dag?', 'Een paar minuten per dag is genoeg, verspreid over een week. De app houdt bij welke plekken nog extra oefening nodig hebben.'],
      ['Werkt het ook op de iPad of Chromebook?', 'Ja. Topo op Niveau werkt in de browser op een computer, laptop, tablet of Chromebook. U kunt het ook als app op het beginscherm zetten.']
    ]
  }
];
