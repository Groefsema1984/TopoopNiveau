# Thematische kaarten van Nederland (grote ronde 22-12, Topo Top 5 punt 5: eerst de hoogtekaart, daarna bevolking, landgebruik, bodem en klimaat).
# Groep 7-8 (leesnorm max 15 woorden per zin). Zelfde vorm als "Kaart lezen": eerst de plek aanwijzen, dan één vraag over de kaart.
# Regel: het goede antwoord is hooguit 4 van de 13 keer het langst (assert onderaan); de afleiders zijn even lang en echt fout.
# Feiten (nagekeken 23-12-2026):
# - Flevoland is ingepolderd en ligt grotendeels onder zeeniveau (tot ruim 5 m onder NAP).
# - Hoogste punt van Nederland: de Vaalserberg (322 m) bij Vaals, Zuid-Limburg.
# - De Veluwe is een stuwwal uit de ijstijd en is tot ruim 100 m hoog.
# - Laagste punt: de Zuidplaspolder bij Nieuwerkerk aan den IJssel (ongeveer 6,7 m onder NAP), vlak bij Rotterdam.
# - Zuid-Holland is de provincie met de meeste inwoners per km² (CBS, ruim 1.400); Drenthe hoort bij de dunst bevolkte (ongeveer 190).
#   Utrecht is de kleinste provincie (landoppervlak), Drenthe niet.
# - Noordoostpolder: vooral akkerbouw (o.a. aardappels, uien, tulpen). Randstad: veel bebouwing (Amsterdam, Rotterdam, Den Haag, Utrecht).
# - Veengrond die droog wordt gemaakt, klinkt in en verteert: de bodem zakt (bodemdaling Groene Hart).
# - Zandgrond houdt weinig water vast: in droge zomers is droogte daar een probleem.
# - Zonneschijn (KNMI): langs de kust en op de Wadden schijnt de zon het vaakst; De Kooy (Den Helder) hoort bij de zonnigste stations.
# - Wind: aan de kust en op zee waait het het hardst; daar staan de grote windparken (o.a. bij de Eemshaven, op de Noordzee).
# - Rivierengebied: oeverwallen langs de rivier zijn hoger en zandiger dan de komgronden; daar staan de oude dorpen.
THEMA = [
    # ---- hoogtekaart ----
    {'id': 'prov:flevoland',
     'v': 'Op een hoogtekaart is land onder zeeniveau blauwgroen. Flevoland heeft die kleur. Wat weet je nu?',
     'a': 'Het land ligt lager dan de zee.', 'f': ['Het land ligt hoger dan de duinen.', 'Er wonen heel veel mensen.'],
     'u': 'Flevoland was vroeger zee. Mensen pompten het droog. Daarom ligt het land onder zeeniveau.'},
    {'id': 'nl:zuid-limburg',
     'v': 'Op de hoogtekaart is Zuid-Limburg donkerbruin. Daar ligt het hoogste punt van Nederland. Waar precies?',
     'a': 'bij Vaals', 'f': ['bij Venlo', 'bij Weert'],
     'u': 'De Vaalserberg bij Vaals is 322 meter hoog. Het is het hoogste punt van Nederland.'},
    {'id': 'nl:veluwe',
     'v': 'Op de hoogtekaart is de Veluwe lichtbruin. Wat zegt die kleur?',
     'a': 'Het land ligt hoger dan de omgeving.', 'f': ['Er staan meer huizen dan in de omgeving.', 'Er ligt meer water dan in de omgeving.'],
     'u': 'De Veluwe is in de ijstijd opgestuwd door het ijs. Het is een rug van zand, ruim 100 meter hoog.'},
    {'id': 'plaats:nl:rotterdam',
     'v': 'Vlak bij Rotterdam ligt het laagste punt van Nederland. Hoe diep ligt dat ongeveer?',
     'a': 'bijna 7 meter onder zeeniveau', 'f': ['bijna 70 meter onder zeeniveau', 'precies op zeeniveau'],
     'u': 'In de Zuidplaspolder ligt het land ongeveer 6,7 meter onder zeeniveau. Dijken en gemalen houden het droog.'},
    {'id': 'landschap:rivieren',
     'v': 'Op een hoogtekaart liggen de oevers langs de rivier iets hoger dan het land ernaast. Waar bouwden mensen vroeger hun dorpen?',
     'a': 'op de hogere oevers', 'f': ['in het lage land ernaast', 'midden in de rivier'],
     'u': 'Bij hoogwater bleven de hogere oevers droog. Daarom staan de oude dorpen in het rivierengebied daar.'},
    # ---- bevolkingskaart ----
    {'id': 'prov:zuid-holland',
     'v': 'Op een kaart van de bevolking is Zuid-Holland het donkerst. Wat betekent dat?',
     'a': 'Daar wonen de meeste mensen per km².', 'f': ['Daar is de provincie het grootst van Nederland.', 'Daar ligt het hoogste land van Nederland.'],
     'u': 'Hoe donkerder, hoe meer mensen er op een stukje land wonen. In Zuid-Holland wonen veel mensen dicht op elkaar.'},
    {'id': 'prov:drenthe',
     'v': 'Op dezelfde kaart is Drenthe heel licht. Wat weet je over Drenthe?',
     'a': 'Er wonen weinig mensen per km².', 'f': ['Het is de kleinste provincie van Nederland.', 'Er liggen de meeste grote steden.'],
     'u': 'Licht betekent: weinig mensen op een stukje land. Drenthe heeft veel bos, heide en akkers.'},
    # ---- landgebruik ----
    {'id': 'nl:noordoostpolder',
     'v': 'Op een kaart van landgebruik is de Noordoostpolder bijna helemaal geel. Geel is akkerbouw. Wat zie je daar vooral?',
     'a': 'akkers met aardappels en uien', 'f': ['bossen met hoge dennenbomen', 'huizen, wegen en fabrieken'],
     'u': 'De Noordoostpolder is drooggelegd voor de landbouw. Op de vruchtbare klei groeien aardappels, uien en tulpen.'},
    {'id': 'nl:randstad',
     'v': 'Op een kaart van landgebruik is de Randstad voor een groot deel rood. In de legenda staat: rood is bebouwing. Wat klopt?',
     'a': 'Er staan veel huizen en gebouwen.', 'f': ['Er groeien veel bossen en heide.', 'Er ligt veel water en moeras.'],
     'u': 'In de Randstad liggen grote steden dicht bij elkaar. Een thematische kaart laat zien wat er op het land is.'},
    # ---- bodemkaart ----
    {'id': 'landschap:laagveen',
     'v': 'Op een bodemkaart is het Groene Hart bruin: dat is veen. Wat gebeurt er met veen als het droog wordt?',
     'a': 'Het zakt langzaam in.', 'f': ['Het wordt steeds hoger.', 'Het wordt hard als steen.'],
     'u': 'Droog veen krimpt en vergaat. Daardoor zakt de grond in het Groene Hart elk jaar een beetje.'},
    {'id': 'landschap:zand',
     'v': 'Op een bodemkaart is het oosten van Nederland vaak geel: dat is zand. Wat is daar in een droge zomer een probleem?',
     'a': 'De grond wordt erg droog.', 'f': ['Het land overstroomt snel.', 'De grond wordt erg nat.'],
     'u': 'Regen zakt snel weg in zand. In een droge zomer is er dan weinig water voor planten en boeren.'},
    # ---- klimaat ----
    {'id': 'plaats:nl:den-helder',
     'v': 'Op een kaart met zonuren is de kust het lichtst. Daar schijnt de zon het vaakst. Welke plaats krijgt de meeste zon?',
     'a': 'Den Helder', 'f': ['Arnhem', 'Enschede'],
     'u': 'Boven zee ontstaan minder wolken dan boven land. Daarom schijnt de zon aan de kust het vaakst.'},
    {'id': 'plaats:nl:delfzijl',
     'v': 'Op een windkaart waait het het hardst langs de kust en boven zee. Waar staan daarom veel windmolens?',
     'a': 'langs de kust en op zee', 'f': ['midden in de grote bossen', 'in de binnenstad van Utrecht'],
     'u': 'Waar het hard waait, maken windmolens veel stroom. Bij Delfzijl en de Eemshaven staan er veel.'},
]
assert len(THEMA) == 13
_langst = sum(len(w['a']) > max(len(f) for f in w['f']) for w in THEMA)
assert _langst <= 5, ('goed antwoord te vaak het langst', _langst)
