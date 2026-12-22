# "Kaart lezen in Europa" (grote ronde 22-12, kaartvaardighedenlijn, groep 7-8)
# Windrichting, schaal, legenda, kaartsoorten en het atlasregister, bij echte plekken in Europa.
# Zelfde vorm als "Kaart lezen" in Nederland: eerst de plek aanwijzen, dan één vraag (v = vraag, a = goed, f = fout, u = uitleg).
# De windrichtingen zijn nagerekend met de echte coördinaten (controleer() onderaan): hooguit 4 graden van het midden
# van de richting, dus geen twijfel tussen twee richtingen. De afstanden zijn nagerekend in een rechte lijn (haversine).
import math

KAARTLEZEN_EU = [
    # ---- windrichting (de foute keuzes: de tegenovergestelde richting en een kwartslag ernaast) ----
    {'id': 'plaats:dk:kopenhagen', 'van': 'plaats:it:rome', 'r': 'noorden',
     'v': 'Je staat in Rome. In welke richting ligt Kopenhagen?',
     'a': 'naar het noorden', 'f': ['naar het zuiden', 'naar het oosten'],
     'u': 'Kopenhagen ligt recht boven Rome op de kaart. Boven is noord.'},
    {'id': 'plaats:cz:praag', 'van': 'plaats:es:madrid', 'r': 'noordoosten',
     'v': 'Je staat in Madrid. In welke richting ligt Praag?',
     'a': 'naar het noordoosten', 'f': ['naar het zuidwesten', 'naar het noordwesten'],
     'u': 'Praag ligt boven en rechts van Madrid. Boven is noord, rechts is oost: samen noordoost.'},
    {'id': 'plaats:it:rome', 'van': 'plaats:gb:londen', 'r': 'zuidoosten',
     'v': 'Je staat in Londen. In welke richting ligt Rome?',
     'a': 'naar het zuidoosten', 'f': ['naar het noordwesten', 'naar het zuidwesten'],
     'u': 'Rome ligt onder en rechts van Londen. Onder is zuid, rechts is oost: samen zuidoost.'},
    {'id': 'plaats:pt:lissabon', 'van': 'plaats:fr:parijs', 'r': 'zuidwesten',
     'v': 'Je staat in Parijs. In welke richting ligt Lissabon?',
     'a': 'naar het zuidwesten', 'f': ['naar het noordoosten', 'naar het zuidoosten'],
     'u': 'Lissabon ligt onder en links van Parijs, aan de Atlantische Oceaan. Onder is zuid, links is west.'},
    {'id': 'plaats:gb:londen', 'van': 'plaats:ch:bern', 'r': 'noordwesten',
     'v': 'Je staat in Bern, in Zwitserland. In welke richting ligt Londen?',
     'a': 'naar het noordwesten', 'f': ['naar het zuidoosten', 'naar het noordoosten'],
     'u': 'Londen ligt boven en links van Bern. Boven is noord, links is west: samen noordwest.'},
    # ---- schaal ----
    {'id': 'plaats:be:brussel',
     'v': 'Op deze kaart is 1 centimeter 100 kilometer. Van Parijs naar Brussel meet je 2,6 centimeter. Hoe ver is dat?',
     'a': 'ongeveer 260 kilometer', 'f': ['ongeveer 26 kilometer', 'ongeveer 2.600 kilometer'],
     'u': 'Elke centimeter is 100 kilometer. 2,6 keer 100 is 260. In het echt is het ongeveer 264 kilometer.'},
    {'id': 'plaats:de:berlijn',
     'v': 'Op deze kaart is 1 centimeter 50 kilometer. Berlijn en München liggen 500 kilometer uit elkaar. Hoeveel centimeter is dat?',
     'a': '10 centimeter', 'f': ['5 centimeter', '25 centimeter'],
     'u': 'Deel 500 door 50: dat is 10. Op de kaart meet je dus 10 centimeter.'},
    # ---- legenda ----
    {'id': 'plaats:de:hamburg',
     'v': 'Volgens de legenda is een groot rondje een stad met meer dan 1 miljoen inwoners. Hamburg heeft een groot rondje. Wat weet je nu?',
     'a': 'Er wonen meer dan 1 miljoen mensen.', 'f': ['Het is de hoofdstad van Duitsland.', 'De stad ligt hoger dan 1.000 meter.'],
     'u': 'De legenda vertelt wat een teken betekent. Hier gaat het rondje over het aantal inwoners. Hamburg heeft er bijna 2 miljoen.'},
    {'id': 'gebied:poesta',
     'v': 'Op een natuurkundige kaart is de Poesta in Hongarije groen. Wat laat dat groen zien?',
     'a': 'Het land ligt laag.', 'f': ['Er groeit veel bos.', 'Er wonen veel mensen.'],
     'u': 'Op een natuurkundige kaart laat de kleur de hoogte zien. Groen is laag land, bruin is hoog.'},
    # ---- kaartsoorten ----
    {'id': 'berg:alpen',
     'v': 'Je wilt zien hoe hoog de Alpen zijn. Welke kaart pak je?',
     'a': 'een natuurkundige kaart', 'f': ['een staatkundige kaart', 'een kaart met tijdzones'],
     'u': 'Een natuurkundige kaart laat bergen, laagland en rivieren zien. Met kleuren zie je hoe hoog het is.'},
    {'id': 'land:FRA',
     'v': 'Op een staatkundige kaart heeft Frankrijk een eigen kleur. Wat laat die kaart vooral zien?',
     'a': 'de landen en hun grenzen', 'f': ['hoe hoog het land ligt', 'hoeveel regen er valt'],
     'u': 'Staatkundig gaat over landen. Elk land krijgt een eigen kleur, zodat je de grenzen goed ziet.'},
    {'id': 'plaats:fr:parijs',
     'v': 'Een kaart laat zien hoeveel mensen er rond Parijs wonen. Wat voor kaart is dat?',
     'a': 'een thematische kaart', 'f': ['een natuurkundige kaart', 'een staatkundige kaart'],
     'u': 'Een thematische kaart gaat over één onderwerp, zoals bevolking, klimaat of landbouw.'},
    # ---- atlasregister ----
    {'id': 'plaats:fr:lyon',
     'v': 'In het register van de atlas staat: Lyon 42 C3. Wat betekent 42?',
     'a': 'de bladzijde', 'f': ['het aantal inwoners', 'de afstand tot Parijs'],
     'u': 'Het register is een lijst van alle namen. Het eerste getal is de bladzijde waar de kaart staat.'},
    {'id': 'plaats:pl:krakau',
     'v': 'Krakau staat op de kaart in vak E2. Hoe vind je dat vak?',
     'a': 'Zoek de letter E en het cijfer 2 aan de rand.', 'f': ['Zoek de letter E in de legenda.', 'Ga twee bladzijden verder in de atlas.'],
     'u': 'Langs de rand van de kaart staan letters en cijfers. Waar kolom E en rij 2 elkaar raken, ligt het vak.'},
    {'id': 'plaats:de:munchen',
     'v': 'Je wilt weten op welke bladzijde München staat. Waar zoek je dat op?',
     'a': 'in het register achter in de atlas', 'f': ['in de legenda bij de kaart', 'bij de schaalstok op de kaart'],
     'u': 'Achter in de atlas staat het register. Daar staan alle namen op volgorde van het alfabet.'},
]

COORD = {'plaats:it:rome': (41.903, 12.496), 'plaats:dk:kopenhagen': (55.676, 12.568), 'plaats:es:madrid': (40.417, -3.704),
         'plaats:cz:praag': (50.075, 14.438), 'plaats:gb:londen': (51.507, -0.128), 'plaats:fr:parijs': (48.857, 2.352),
         'plaats:pt:lissabon': (38.722, -9.139), 'plaats:ch:bern': (46.948, 7.447), 'plaats:be:brussel': (50.847, 4.357),
         'plaats:de:berlijn': (52.520, 13.405), 'plaats:de:munchen': (48.137, 11.575)}
RICHTING = ['noorden', 'noordoosten', 'oosten', 'zuidoosten', 'zuiden', 'zuidwesten', 'westen', 'noordwesten']


def _km(a, b):
    (a1, o1), (a2, o2) = [(math.radians(x), math.radians(y)) for x, y in (COORD[a], COORD[b])]
    h = math.sin((a2 - a1) / 2) ** 2 + math.cos(a1) * math.cos(a2) * math.sin((o2 - o1) / 2) ** 2
    return 2 * 6371 * math.asin(math.sqrt(h))


def controleer():
    for k in KAARTLEZEN_EU:
        if 'van' not in k: continue
        (a1, o1), (a2, o2) = [(math.radians(x), math.radians(y)) for x, y in (COORD[k['van']], COORD[k['id']])]
        b = (math.degrees(math.atan2(math.sin(o2 - o1) * math.cos(a2), math.cos(a1) * math.sin(a2) - math.sin(a1) * math.cos(a2) * math.cos(o2 - o1))) + 360) % 360
        i = round(b / 45) % 8; afwijking = abs((b - i * 45 + 180) % 360 - 180)
        assert RICHTING[i] == k['r'] and k['a'] == 'naar het ' + k['r'], (k['id'], b)
        assert afwijking <= 4, ('twijfel tussen twee richtingen', k['id'], round(b, 1))
        assert all(f[len('naar het '):] not in (RICHTING[(i + 1) % 8], RICHTING[(i - 1) % 8]) for f in k['f']), ('foute richting ligt ernaast', k['id'])
    assert 255 <= _km('plaats:fr:parijs', 'plaats:be:brussel') <= 270   # "ongeveer 260 kilometer"
    assert 490 <= _km('plaats:de:berlijn', 'plaats:de:munchen') <= 520   # "500 kilometer uit elkaar"
    assert len({k['id'] for k in KAARTLEZEN_EU}) == len(KAARTLEZEN_EU), 'elke plek maar één keer'


controleer()
