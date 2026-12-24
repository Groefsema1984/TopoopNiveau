# Thematische kaarten van Europa (grote ronde 22-12, Topo Top 5 punt 5): hoogte, klimaat, temperatuur, neerslag, bevolking en landgebruik.
# Groep 7-8 (leesnorm max 15 woorden per zin). Vorm: eerst de plek aanwijzen, dan één vraag over de kaart.
# Regel: het goede antwoord is hooguit 4 van de 10 keer het langst (assert onderaan).
# Feiten (nagekeken 23-12-2026):
# - De Alpen zijn het hoogste gebergte van West-Europa (Mont Blanc ongeveer 4.800 m); Nederland ligt grotendeels laag (deels onder zeeniveau).
# - Zuid-Spanje heeft een mediterraan klimaat (middellandse-zeeklimaat): hete, droge zomers en zachte, natte winters.
# - Moskou heeft een landklimaat: ver van zee, in januari gemiddeld ongeveer -6 graden; Amsterdam ongeveer +4.
# - De Golfstroom (Noord-Atlantische Drift) brengt warm water langs de kust van Noorwegen; de havens in het noorden vriezen niet dicht.
# - IJsland: ongeveer 4 inwoners per km², de dunst bevolkte staat van Europa. België: ongeveer 380 inwoners per km².
# - West-Ierland krijgt veel regen door de westenwind vanaf de Atlantische Oceaan (meer dan 1.200 mm per jaar).
# - Finland is voor ongeveer driekwart bedekt met bos.
# - Nederland: veel grasland en melkvee.
# - Oekraïne heeft veel zwarte, vruchtbare grond (zwarte aarde) en veel graanakkers.
THEMA = [
    {'id': 'berg:alpen',
     'v': 'Op een hoogtekaart van Europa zijn de Alpen wit en donkerbruin. Wat betekenen die kleuren?',
     'a': 'Daar ligt het land heel hoog.', 'f': ['Daar is het land laag.', 'Daar wonen de meeste mensen.'],
     'u': 'Op een hoogtekaart is laag land groen en hoog land bruin. De hoogste toppen zijn wit.'},
    {'id': 'land:NLD',
     'v': 'Op een kaart van landgebruik van Europa is Nederland vooral lichtgroen. Lichtgroen is grasland. Welke dieren zie je daar veel?',
     'a': 'koeien', 'f': ['rendieren', 'ezels'],
     'u': 'Op het grasland in Nederland grazen veel koeien. Van hun melk wordt kaas en boter gemaakt.'},
    {'id': 'land:ESP',
     'v': 'Op een klimaatkaart is Zuid-Spanje oranje: hete, droge zomers en zachte winters. Hoe heet dat klimaat?',
     'a': 'het mediterrane klimaat', 'f': ['het poolklimaat', 'het tropische klimaat'],
     'u': 'Rond de Middellandse Zee zijn de zomers heet en droog. Dat heet het mediterrane klimaat.'},
    {'id': 'plaats:ru:moskou',
     'v': 'Op een temperatuurkaart van januari is Moskou veel kouder dan Amsterdam. Hoe komt dat?',
     'a': 'Moskou ligt ver van de zee.', 'f': ['Moskou ligt aan een warme zee.', 'Moskou ligt dichter bij de evenaar.'],
     'u': 'Zeewater houdt in de winter warmte vast. Ver van zee wordt het in de winter veel kouder. Dat heet een landklimaat.'},
    {'id': 'land:NOR',
     'v': 'Op een temperatuurkaart van januari is de kust van Noorwegen warmer dan het binnenland. Hoe komt dat?',
     'a': 'Er stroomt warm zeewater langs de kust.', 'f': ['Er staan veel fabrieken langs de kust.', 'De zon schijnt daar vaker.'],
     'u': 'De Golfstroom brengt warm water uit het zuiden mee. Daardoor vriezen de havens in het noorden niet dicht.'},
    {'id': 'land:IRL',
     'v': 'Op een neerslagkaart is het westen van Ierland donkerblauw. Wat betekent dat?',
     'a': 'Daar valt veel regen.', 'f': ['Daar is het water heel diep.', 'Daar ligt het hele jaar sneeuw.'],
     'u': 'De wind komt vaak uit het westen, van de oceaan. Die wind brengt wolken mee, en die regenen eerst in het westen uit.'},
    {'id': 'land:ISL',
     'v': 'Op een kaart van de bevolking is IJsland bijna wit. Wat betekent dat?',
     'a': 'Er wonen heel weinig mensen.', 'f': ['Er ligt overal ijs.', 'Het is het kleinste land van Europa.'],
     'u': 'Wit is: bijna niemand op een stukje land. In IJsland wonen ongeveer 4 mensen per vierkante kilometer.'},
    {'id': 'land:BEL',
     'v': 'Op een kaart van de bevolking is België heel donker. Hoeveel mensen wonen er ongeveer per vierkante kilometer?',
     'a': 'ongeveer 380', 'f': ['ongeveer 38', 'ongeveer 3.800'],
     'u': 'In België wonen ongeveer 380 mensen per vierkante kilometer. In Nederland zijn dat er nog meer.'},
    {'id': 'land:FIN',
     'v': 'Op een kaart van landgebruik is Finland vooral donkergroen. In de legenda staat: donkergroen is bos. Wat klopt?',
     'a': 'Een groot deel van Finland is bos.', 'f': ['Een groot deel van Finland is akkerland.', 'Een groot deel van Finland is stad.'],
     'u': 'Ongeveer driekwart van Finland is bos. Daartussen liggen duizenden meren.'},
    {'id': 'land:UKR',
     'v': 'Op een kaart van landgebruik is Oekraïne bijna helemaal geel. Geel is akkerland. Wat groeit daar veel?',
     'a': 'graan, zoals tarwe', 'f': ['rijst in natte velden', 'druiven en olijven'],
     'u': 'Oekraïne heeft zwarte, vruchtbare grond. Er groeit veel tarwe, maïs en zonnebloemen.'},
]
assert len(THEMA) == 10 and len({w['id'] for w in THEMA}) == 10
_langst = sum(len(w['a']) > max(len(f) for f in w['f']) for w in THEMA)
assert _langst <= 4, ('goed antwoord te vaak het langst', _langst)
