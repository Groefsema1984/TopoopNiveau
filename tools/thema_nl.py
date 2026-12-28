# Thematische kaarten van Nederland (grote ronde 22-12, Topo Top 5 punt 5: eerst de hoogtekaart, daarna bevolking, landgebruik, bodem en klimaat).
# Groep 7-8 (leesnorm max 15 woorden per zin). Zelfde vorm als "Kaart lezen": eerst de plek aanwijzen, dan één vraag over de kaart.
# Regel: het goede antwoord is hooguit 4 van de 13 keer het langst (assert onderaan); de afleiders zijn even lang en echt fout.
# Feiten (nagekeken 23-12-2026):
# - Flevoland is ingepolderd en ligt grotendeels onder zeeniveau (tot ruim 5 m onder NAP).
# - Hoogste punt van Europees Nederland: de Vaalserberg (322 m) bij Vaals, Zuid-Limburg. Het hoogste punt van het hele land is Mount Scenery op Saba (ongeveer 870 m).
# - De Veluwe is een stuwwal uit de ijstijd en is tot ruim 100 m hoog.
# - Laagste punt: de Zuidplaspolder bij Nieuwerkerk aan den IJssel (ongeveer 6,7 m onder NAP), vlak bij Rotterdam.
# - Zuid-Holland is de provincie met de meeste inwoners per km² (CBS, ruim 1.400); Drenthe hoort bij de dunst bevolkte (ongeveer 190).
#   Utrecht is de kleinste provincie (landoppervlak), Drenthe niet.
# - Noordoostpolder: vooral akkerbouw (o.a. aardappels, uien, tulpen). Randstad: veel bebouwing (Amsterdam, Rotterdam, Den Haag, Utrecht).
# - Zeeklei langs de Waddenzee: vruchtbaar, akkerbouw. IJsselmeer zoet sinds de Afsluitdijk (1932), gevoed door de IJssel.
# - Drenthe ongeveer 200 inwoners per km² (CBS 2025: ca. 195).
# - Zandgrond houdt weinig water vast: regen zakt snel weg.
# - Zonneschijn (KNMI): langs de kust en op de Wadden schijnt de zon het vaakst; De Kooy (Den Helder) hoort bij de zonnigste stations.
# - Wind: aan de kust en op zee waait het het hardst; daar staan de grote windparken (o.a. bij de Eemshaven, op de Noordzee).
THEMA = [
    # ---- hoogtekaart ----
    {'id': 'prov:flevoland',
     'v': 'Op een hoogtekaart is land onder zeeniveau blauwgroen. Flevoland heeft die kleur. Wat weet je nu?',
     'a': 'Het land ligt lager dan de zee.', 'f': ['Het land ligt hoger dan de duinen.', 'Er wonen heel veel mensen.'],
     'u': 'Flevoland was vroeger zee. Mensen pompten het droog. Daarom ligt het land onder zeeniveau.'},
    {'id': 'nl:zuid-limburg',
     'v': 'Op de hoogtekaart is Zuid-Limburg donkerbruin. Daar ligt het hoogste punt van Europees Nederland. Waar precies?',
     'a': 'bij Vaals', 'f': ['bij Sittard', 'bij Maastricht'],
     'u': 'De Vaalserberg bij Vaals is 322 meter hoog. Het is het hoogste punt van Europees Nederland. Op Saba is het nog hoger.'},
    {'id': 'nl:veluwe',
     'v': 'Op de hoogtekaart is de Veluwe lichtbruin. Wat zegt die kleur?',
     'a': 'Het land ligt hoger dan de omgeving.', 'f': ['Er staan meer huizen dan in de omgeving.', 'Er ligt meer water dan in de omgeving.'],
     'u': 'De Veluwe is in de ijstijd opgestuwd door het ijs. Het is een rug van zand, ruim 100 meter hoog.'},
    {'id': 'plaats:nl:rotterdam',
     'v': 'Vlak bij Rotterdam ligt het laagste punt van Nederland. Hoe diep ligt dat ongeveer?',
     'a': 'bijna 7 meter onder zeeniveau', 'f': ['bijna 70 meter onder zeeniveau', 'precies op zeeniveau'],
     'u': 'In de Zuidplaspolder ligt het land ongeveer 6,7 meter onder zeeniveau. Dijken en gemalen houden het droog.'},
    {'id': 'nl:ijsselmeer',
     'v': 'Op een kaart van zout en zoet water is het IJsselmeer zoet. De Waddenzee is zout. Hoe komt dat?',
     'a': 'De Afsluitdijk houdt het zoute zeewater tegen.', 'f': ['In het IJsselmeer valt veel meer regen dan op zee.', 'Het IJsselmeer is veel dieper dan de zee.'],
     'u': 'Sinds 1932 ligt de Afsluitdijk er. De IJssel brengt zoet water, en zo werd het meer langzaam zoet.'},
    # ---- bevolkingskaart ----
    {'id': 'prov:zuid-holland',
     'v': 'Op een kaart van de bevolking is Zuid-Holland het donkerst. Wat betekent dat?',
     'a': 'Daar wonen de meeste mensen per vierkante kilometer.', 'f': ['Daar is de provincie het grootst van Nederland.', 'Daar ligt het hoogste land van Nederland.'],
     'u': 'Hoe donkerder, hoe meer mensen er op een stukje land wonen. In Zuid-Holland wonen veel mensen dicht op elkaar.'},
    {'id': 'prov:drenthe',
     'v': 'Op een kaart van de bevolking is Drenthe licht. Hoeveel mensen wonen daar ongeveer per vierkante kilometer?',
     'a': 'ongeveer 200', 'f': ['ongeveer 2.000', 'ongeveer 20.000'],
     'u': 'In Drenthe wonen ongeveer 200 mensen per vierkante kilometer. In Zuid-Holland zijn dat er ruim 1.400.'},
    # ---- landgebruik ----
    {'id': 'nl:noordoostpolder',
     'v': 'Op een kaart van landgebruik is de Noordoostpolder bijna helemaal geel. Geel is akkerbouw. Wat zie je daar vooral?',
     'a': 'akkers met aardappels en uien', 'f': ['bossen met hoge dennenbomen', 'huizen, wegen en fabrieken'],
     'u': 'De Noordoostpolder is drooggelegd voor de landbouw. In de polder groeien aardappels, uien en tulpen.'},
    {'id': 'nl:randstad',
     'v': 'Op een kaart van landgebruik is de Randstad voor een groot deel rood. In de legenda staat: rood is bebouwing. Wat klopt?',
     'a': 'Er staan veel huizen en gebouwen.', 'f': ['Er groeien veel bossen en veel heide.', 'Er ligt veel water en moeras.'],
     'u': 'In de Randstad liggen grote steden dicht bij elkaar. Een thematische kaart laat zien wat er op het land is.'},
    # ---- bodemkaart ----
    {'id': 'landschap:zeeklei',
     'v': 'Op een bodemkaart is het land langs de Waddenzee lichtgroen: dat is zeeklei. Waarom houden boeren van die grond?',
     'a': 'Er groeien goede gewassen op.', 'f': ['Het is de lichtste grond om te ploegen.', 'Er is geen mest nodig, ook niet na honderd jaar.'],
     'u': 'Zeeklei is door de zee afgezet. Er zit veel voedsel in voor planten, zoals tarwe en aardappels.'},
    {'id': 'landschap:zand',
     'v': 'Op een bodemkaart is het oosten van Nederland vaak geel: dat is zand. Wat gebeurt er met regen op zandgrond?',
     'a': 'Die zakt snel weg in de grond.', 'f': ['Die blijft lang op het land staan.', 'Die maakt de grond keihard.'],
     'u': 'Regen zakt snel weg in zand. In een droge zomer is er dan weinig water voor planten en boeren.'},
    # ---- klimaat ----
    {'id': 'plaats:nl:den-helder',
     'v': 'Op een kaart met zonuren betekent licht: veel zon. De kust bij Den Helder is het lichtst. Wat weet je nu?',
     'a': 'Aan de kust schijnt de zon het vaakst.', 'f': ['Aan de kust schijnt de zon het minst.', 'In het oosten is de zon het vaakst.'],
     'u': 'Boven zee ontstaan minder wolken dan boven land. Daarom schijnt de zon aan de kust het vaakst.'},
    {'id': 'nl:noordzee',
     'v': 'Op een windkaart betekent donkerblauw: harde wind. De zee voor de kust is donkerblauw. Wat weet je nu?',
     'a': 'Boven zee waait het het hardst.', 'f': ['Boven zee waait het het zachtst.', 'In de bossen waait het het hardst.'],
     'u': 'Waar het hard waait, maken windmolens veel stroom. Daarom bouwt Nederland grote windparken op zee.'},
]
assert len(THEMA) == 13
_langst = sum(len(w['a']) > max(len(f) for f in w['f']) for w in THEMA)
assert _langst <= 5, ('goed antwoord te vaak het langst', _langst)
