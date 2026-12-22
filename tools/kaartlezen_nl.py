# "Kaart lezen" (ronde 7, V3, groep 5 en 6)
# Kaartvaardigheden bij echte plekken: eerst de plek aanwijzen, daarna één vraag over windrichting, schaal of legenda.
# Zelfde vorm als "Waarom ligt het daar?" (v = vraag, a = goed antwoord, f = foute antwoorden, u = uitleg).
# De windrichtingen zijn uitgerekend met de echte coördinaten (zie controleer() onderaan) en liggen
# hooguit 8 graden van het midden van de richting af: er is geen twijfel tussen twee richtingen.
# De foute windrichtingen zijn de tegenovergestelde richting en een richting een kwartslag ernaast.
import math

KAARTLEZEN = [
    # ---- windrichting ----
    {'id': 'plaats:nl:groningen', 'van': 'utrecht', 'r': 'noordoosten',
     'v': 'Je staat in Utrecht. In welke richting ligt Groningen?',
     'a': 'naar het noordoosten', 'f': ['naar het zuidwesten', 'naar het noordwesten'],
     'u': 'Groningen ligt boven en rechts van Utrecht. Boven is noord, rechts is oost: samen noordoost.'},
    {'id': 'plaats:nl:enschede', 'van': 'amsterdam', 'r': 'oosten',
     'v': 'Je staat in Amsterdam. In welke richting ligt Enschede?',
     'a': 'naar het oosten', 'f': ['naar het westen', 'naar het zuiden'],
     'u': 'Enschede ligt bijna recht rechts van Amsterdam, tegen de grens met Duitsland. Rechts op de kaart is oost.'},
    {'id': 'plaats:nl:vlissingen', 'van': 'rotterdam', 'r': 'zuidwesten',
     'v': 'Je staat in Rotterdam. In welke richting ligt Vlissingen?',
     'a': 'naar het zuidwesten', 'f': ['naar het noordoosten', 'naar het zuidoosten'],
     'u': 'Vlissingen ligt onder en links van Rotterdam, in Zeeland. Onder is zuid, links is west: samen zuidwest.'},
    {'id': 'plaats:nl:breda', 'van': 'haarlem', 'r': 'zuiden',
     'v': 'Je staat in Haarlem. In welke richting ligt Breda?',
     'a': 'naar het zuiden', 'f': ['naar het noorden', 'naar het westen'],
     'u': 'Breda ligt bijna recht onder Haarlem op de kaart. Onder is zuid.'},
    {'id': 'plaats:nl:alkmaar', 'van': 'arnhem', 'r': 'noordwesten',
     'v': 'Je staat in Arnhem. In welke richting ligt Alkmaar?',
     'a': 'naar het noordwesten', 'f': ['naar het zuidoosten', 'naar het noordoosten'],
     'u': 'Alkmaar ligt boven en links van Arnhem. Boven is noord, links is west: samen noordwest.'},
    {'id': 'plaats:nl:middelburg', 'van': 'breda', 'r': 'westen',
     'v': 'Je staat in Breda. In welke richting ligt Middelburg?',
     'a': 'naar het westen', 'f': ['naar het oosten', 'naar het noorden'],
     'u': 'Middelburg ligt bijna recht links van Breda, in Zeeland. Links op de kaart is west.'},
    {'id': 'plaats:nl:den-helder', 'van': 'alkmaar', 'r': 'noorden',
     'v': 'Je staat in Alkmaar. In welke richting ligt Den Helder?',
     'a': 'naar het noorden', 'f': ['naar het zuiden', 'naar het oosten'],
     'u': 'Den Helder ligt recht boven Alkmaar, in de kop van Noord-Holland. Boven op de kaart is noord.'},
    {'id': 'plaats:nl:venlo', 'van': 'utrecht', 'r': 'zuidoosten',
     'v': 'Je staat in Utrecht. In welke richting ligt Venlo?',
     'a': 'naar het zuidoosten', 'f': ['naar het noordwesten', 'naar het zuidwesten'],
     'u': 'Venlo ligt onder en rechts van Utrecht, in Limburg. Onder is zuid, rechts is oost: samen zuidoost.'},
    # ---- schaal ----
    {'id': 'plaats:nl:den-haag',
     'v': 'Op een kaart is 1 centimeter in het echt 10 kilometer. Den Haag en Rotterdam liggen 20 kilometer uit elkaar. Hoeveel centimeter is dat op de kaart?',
     'a': '2 centimeter', 'f': ['20 centimeter', '200 centimeter'],
     'u': '20 kilometer is 2 keer 10 kilometer. Op de kaart is dat dus 2 keer 1 centimeter: 2 centimeter.'},
    {'id': 'plaats:nl:utrecht',
     'v': 'Tussen Amsterdam en Utrecht meet je op de kaart 7 centimeter. Op deze kaart is 1 centimeter in het echt 5 kilometer. Hoe ver is het in het echt?',
     'a': '35 kilometer', 'f': ['12 kilometer', '75 kilometer'],
     'u': 'Elke centimeter is 5 kilometer. 7 keer 5 kilometer is 35 kilometer. Niet optellen, maar keer doen.'},
    {'id': 'plaats:nl:maastricht',
     'v': 'Hoe ver is het van Groningen naar Maastricht, in een rechte lijn?',
     'a': 'ongeveer 270 kilometer', 'f': ['ongeveer 27 kilometer', 'ongeveer 2.700 kilometer'],
     'u': 'Nederland is van boven naar onder ongeveer 300 kilometer lang. Groningen ligt bijna bovenaan en Maastricht helemaal onderaan.'},
    {'id': 'plaats:nl:haarlem',
     'v': 'Je wilt weten in welke straat het station van Haarlem ligt. Welke kaart pak je?',
     'a': 'een plattegrond van Haarlem', 'f': ['een kaart van Europa', 'een kaart van de wereld'],
     'u': 'Een kaart van een klein stuk laat veel details zien. Op een plattegrond van één stad staan zelfs de straten.'},
    # ---- legenda ----
    {'id': 'nl:ijssel',
     'v': 'Op de kaart is de IJssel een blauwe lijn. Waar zoek je op wat een blauwe lijn betekent?',
     'a': 'in de legenda', 'f': ['in de titel', 'bij de schaal'],
     'u': 'De legenda is de uitleg van de kaart. Daar staat wat elke kleur, lijn en teken betekent.'},
    {'id': 'plaats:nl:amsterdam',
     'v': 'Bij Amsterdam staat op de kaart een groter rondje dan bij Alkmaar. Wat betekent dat meestal?',
     'a': 'Amsterdam is een grotere stad', 'f': ['Amsterdam ligt hoger', 'Amsterdam ligt aan zee'],
     'u': 'Hoe groter het rondje, hoe meer mensen er wonen. In de legenda zie je welke grootte bij welke stad hoort.'},
    {'id': 'landschap:heuvelland',
     'v': 'Op een hoogtekaart is Zuid-Limburg bruin en het westen van Nederland groen. Wat laat die kleur zien?',
     'a': 'hoe hoog het land ligt', 'f': ['hoeveel mensen er wonen', 'hoe warm het er is'],
     'u': 'Op een hoogtekaart is laag land groen. Hoog land is geel en bruin. In Zuid-Limburg liggen de heuvels.'},
    # ---- grote ronde 22-12: meer legenda en schaal (groep 5-6) ----
    {'id': 'prov:gelderland',
     'v': 'Op een kaart staat tussen de provincies Utrecht en Gelderland een stippellijn. Wat is dat?',
     'a': 'een grens', 'f': ['een weg', 'een rivier'],
     'u': 'Een grens is op de kaart vaak een stippellijn. Een rivier is blauw. In de legenda zie je het.'},
    {'id': 'nl:ijsselmeer',
     'v': 'Het IJsselmeer is blauw op de kaart. Wat betekent blauw bijna altijd?',
     'a': 'water', 'f': ['bos', 'een stad'],
     'u': 'Zee, meren en rivieren zijn blauw op bijna elke kaart. Bos is meestal groen.'},
    {'id': 'plaats:nl:leeuwarden',
     'v': 'Op de kaart is 1 centimeter 10 kilometer. Van Leeuwarden naar Groningen meet je 5 centimeter. Hoe ver is dat?',
     'a': 'ongeveer 50 kilometer', 'f': ['ongeveer 15 kilometer', 'ongeveer 500 kilometer'],
     'u': 'Elke centimeter is 10 kilometer. 5 keer 10 is 50. Niet 5 plus 10 doen.'},
    {'id': 'plaats:nl:zwolle',
     'v': 'Op de kaart staat een pijl met een N erbij. Waar wijst die pijl naar?',
     'a': 'naar het noorden', 'f': ['naar het zuiden', 'naar de grootste stad'],
     'u': 'De N staat voor noord. Zo weet je hoe de kaart ligt. Meestal wijst de pijl naar boven.'},
]

# echte coördinaten (breedte, lengte) om de windrichtingen na te rekenen
COORD = {'utrecht': (52.091, 5.122), 'groningen': (53.219, 6.567), 'amsterdam': (52.373, 4.892), 'enschede': (52.221, 6.894),
         'rotterdam': (51.922, 4.479), 'vlissingen': (51.443, 3.573), 'haarlem': (52.381, 4.637), 'breda': (51.589, 4.776),
         'arnhem': (51.985, 5.899), 'alkmaar': (52.632, 4.748), 'middelburg': (51.499, 3.614), 'den-helder': (52.959, 4.760),
         'venlo': (51.370, 6.172)}
RICHTING = ['noorden', 'noordoosten', 'oosten', 'zuidoosten', 'zuiden', 'zuidwesten', 'westen', 'noordwesten']


def controleer():
    for k in KAARTLEZEN:
        if 'van' not in k: continue
        doel = k['id'].split(':')[-1]
        (a1, o1), (a2, o2) = [(math.radians(x), math.radians(y)) for x, y in (COORD[k['van']], COORD[doel])]
        b = (math.degrees(math.atan2(math.sin(o2 - o1) * math.cos(a2), math.cos(a1) * math.sin(a2) - math.sin(a1) * math.cos(a2) * math.cos(o2 - o1))) + 360) % 360
        i = round(b / 45) % 8; afwijking = abs((b - i * 45 + 180) % 360 - 180)
        assert RICHTING[i] == k['r'] and k['a'] == 'naar het ' + k['r'], (k['id'], b)
        assert afwijking <= 8, ('twijfel tussen twee richtingen', k['id'], round(b, 1))
        assert all(f[len('naar het '):] not in (RICHTING[(i + 1) % 8], RICHTING[(i - 1) % 8]) for f in k['f']), ('foute richting ligt ernaast', k['id'])


controleer()
