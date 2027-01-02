"""Laatste stap van elke kaartbouw: andere goede schrijfwijzen (alt), een paar naamcorrecties (zonder het id te veranderen,
zodat opgebouwde voortgang blijft) en welke plekken elkaar overlappen (ov), zodat ze niet als 'fout' antwoord tegen elkaar uitgespeeld worden."""
from shapely.geometry import Polygon
from shapely.ops import unary_union

# id -> nieuwe naam (de Bosatlas-schrijfwijze); het id blijft hetzelfde
NAAM_ID = {
    'nl:biesbos': 'Biesbosch',
    'regio:be:provincie-antwerpen': 'Antwerpen (provincie)',
    'land:CHN': 'China',
}

# Lidwoord (lw) voor plekken die het in een zin nodig hebben: "Wijs de Donau aan", "Dit is het Bodenmeer".
# Alleen als de bouw zelf nog geen lidwoord gaf. Namen zonder lidwoord (Sicilië, Loch Ness, Vänern) staan er niet in.
_DE = """Noordzee; Waddenzee; Rijn; Maas; Oostzee; Middellandse Zee; Zwarte Zee; Kaspische Zee; Noorse Zee; Golf van Biskaje; Ierse Zee; Adriatische Zee; Egeïsche Zee;
Tyrreense Zee; Ionische Zee; Witte Zee; Botnische Golf; Finse Golf; Zee van Azov; Ligurische Zee; Straat van Gibraltar; Bosporus;
Atlantische Oceaan; Noordelijke IJszee; Stille Oceaan; Indische Oceaan; Zuidelijke Oceaan; Caribische Zee; Golf van Mexico; Rode Zee;
Perzische Golf; Arabische Zee; Golf van Bengalen; Zuid-Chinese Zee; Japanse Zee; Beringzee; Hudsonbaai; Golf van Guinee; Tasmanzee;
Koraalzee; Gele Zee; Oost-Chinese Zee; Grote Meren;
Schelde; Seine; Loire; Rhône; Garonne; Donau; Elbe; Oder; Weichsel; Theems; Po; Taag; Ebro; Douro; Dnjepr; Wolga; Don; Dnjestr; Moezel;
Main; Tiber; Weser; Shannon; Nijl; Amazone; Mississippi; Missouri; Jangtsekiang; Gele Rivier; Ganges; Indus; Kongo; Niger; Zambezi;
Mekong; Ob; Jenisej; Lena; Murray; Paraná; Orinoco; Sint-Laurensrivier; Colorado; Rio Grande; Eufraat; Tigris; Yukon; Amoer; Brahmaputra;
Alpen; Pyreneeën; Karpaten; Apennijnen; Oeral; Kaukasus; Dinarische Alpen; Ardennen; Vogezen; Jura; Harz; Schotse Hooglanden; Tatra;
Pindus; Himalaya; Andes; Rocky Mountains; Appalachen; Drakensbergen; Tiensjan; Hindoekoesj; Zuidelijke Alpen;
Sahara; Gobi; Kalahari; Namib; Arabische woestijn; Atacama; Grote Victoriawoestijn; Tharwoestijn; Sahel; Pampa; Great Plains; Poesta;
Donaudelta; Rivièra; Balkan; Krim; Peloponnesos; Hoorn van Afrika; Balearen; Faeröer; Shetlandeilanden; Orkney-eilanden; Hebriden;
Lofoten; Azoren; Cycladen; Hawaï-eilanden; Antillen;
Verenigde Staten; Filipijnen; Verenigde Arabische Emiraten; Centraal-Afrikaanse Republiek; Dominicaanse Republiek; Bahama's; Maldiven;
Seychellen; Comoren; Marshalleilanden; Salomonseilanden; Westelijke Sahara"""
_HET = """Kattegat; Skagerrak; Kanaal; Bodenmeer; Meer van Genève; Gardameer; Comomeer; Ladogameer; Onegameer; Balatonmeer; Peipusmeer;
Saimaameer; Victoriameer; Tanganyikameer; Malawimeer; Baikalmeer; Titicacameer; Tsjaadmeer; Aralmeer; Grote Berenmeer;
Scandinavisch Hoogland; Balkangebergte; Ertsgebergte; Centraal Massief; Cantabrisch Gebergte; Atlasgebergte;
Groot Australisch Scheidingsgebergte; Hoogland van Tibet; Ethiopisch Hoogland; Amazonegebied; Congobekken; Iberisch Schiereiland;
Scandinavisch Schiereiland; Arabisch Schiereiland; Verenigd Koninkrijk; Brussels Hoofdstedelijk Gewest"""
LW = {n.strip(): 'de' for n in _DE.split(';')}
LW.update({n.strip(): 'het' for n in _HET.split(';')})
# Meervoud: "De Alpen zijn oranje gemaakt", "Dit zijn de Waddeneilanden".
MV = set(n.strip() for n in """Waddeneilanden; Duinen; Hogere zandgronden; Grote Meren; Alpen; Pyreneeën; Karpaten; Apennijnen; Dinarische Alpen;
Ardennen; Vogezen; Schotse Hooglanden; Rocky Mountains; Appalachen; Drakensbergen; Zuidelijke Alpen; Great Plains; Balearen; Faeröer;
Shetlandeilanden; Orkney-eilanden; Hebriden; Lofoten; Azoren; Cycladen; Hawaï-eilanden; Antillen; Verenigde Staten; Filipijnen;
Verenigde Arabische Emiraten; Bahama's; Maldiven; Seychellen; Comoren; Marshalleilanden; Salomonseilanden""".split(';'))
# Hernoemen op naam (lidwoord uit de naam halen); de oude vorm blijft goed bij typen
NAAM_NAAM = {'Het Kanaal': 'Kanaal'}
# Landen en staten krijgen alleen een lidwoord als de naam het echt heeft (niet: de Niger, de Colorado; dat zijn rivieren)
LAND_LW = set(n.strip() for n in """Verenigde Staten; Filipijnen; Verenigde Arabische Emiraten; Centraal-Afrikaanse Republiek; Dominicaanse Republiek;
Bahama's; Maldiven; Seychellen; Comoren; Marshalleilanden; Salomonseilanden; Westelijke Sahara; Verenigd Koninkrijk; Brussels Hoofdstedelijk Gewest""".split(';'))
# Extra goede antwoorden alleen bij een koppelvraag (Van welk land is Londen de hoofdstad? Wat is de hoofdstad van Zuid-Afrika?)
KOPPEL_ALT = {'Verenigd Koninkrijk': ['Engeland', 'Groot-Brittannië'], 'Pretoria': ['Kaapstad', 'Bloemfontein']}

# Zeeën die een deel zijn van een grotere zee: de grote zee is dan geen 'fout' antwoord (Oostzee bij de Botnische Golf).
OV_NAAM = {'Balearen': ['Mallorca'], 'Randstad': ['Gooi'], 'Oostzee': ['Botnische Golf', 'Finse Golf'], 'Noordzee': ['Waddenzee'],
           'Middellandse Zee': ['Ligurische Zee', 'Tyrreense Zee', 'Adriatische Zee', 'Ionische Zee', 'Egeïsche Zee']}

# naam -> andere schrijfwijzen die ook goed zijn bij typen (hoofdletters, accenten, streepjes en spaties maken al niet uit,
# en een deel tussen haakjes mag je weglaten)
ALT = {
    # Nederland
    "'s-Hertogenbosch": ['Den Bosch'], 'Den Haag': ["'s-Gravenhage"], 'Friesland': ['Fryslân'], 'Biesbosch': ['Biesbos'],
    'Nederrijn': ['Neder-Rijn'], 'Amsterdam-Rijnkanaal': ['Amsterdam-Rijn-kanaal'], 'West-Friesland': ['Westfriesland'],
    'Zaandam': ['Zaanstad'], 'Den Burg': ['Den Burg (Texel)'],
    # landen
    'Belarus': ['Wit-Rusland'], 'Moldavië': ['Moldova'], 'Myanmar': ['Birma', 'Burma'], 'Eswatini': ['Swaziland'],
    'Noord-Macedonië': ['Macedonië'], 'Tsjechië': ['Tsjechische Republiek'], 'Verenigde Staten': ['VS', 'Verenigde Staten van Amerika', 'Amerika'],
    'Verenigd Koninkrijk': ['VK'], 'Congo-Kinshasa': ['Democratische Republiek Congo', 'DR Congo'], 'Congo-Brazzaville': ['Republiek Congo'],
    'Oost-Timor': ['Timor-Leste'], 'Kaapverdië': ['Cabo Verde'], 'Ivoorkust': ["Côte d'Ivoire"], 'China': ['Volksrepubliek China'],
    'Verenigde Arabische Emiraten': ['VAE', 'Emiraten'], 'Centraal-Afrikaanse Republiek': ['CAR'], 'Vaticaanstad': ['Vaticaan'],
    'Bosnië en Herzegovina': ['Bosnië-Herzegovina', 'Bosnië'], 'Kirgizië': ['Kirgizstan'], 'Bahama\'s': ['Bahama-eilanden', 'Bahamas'],
    'Sao Tomé en Principe': ['São Tomé en Príncipe'], 'Papoea-Nieuw-Guinea': ['Papua-Nieuw-Guinea'],
    # hoofdsteden en steden
    'Kyiv': ['Kiev'], 'Peking': ['Beijing'], 'Tokio': ['Tokyo'], 'Mexico-Stad': ['Mexico City', 'Mexico'], 'Guatemala-Stad': ['Guatemala'],
    'Panama-Stad': ['Panama'], 'Sao Tomé': ['São Tomé'], 'Brasilia': ['Brasília'], 'Bogota': ['Bogotá'], 'Reykjavik': ['Reykjavík'],
    'Chisinau': ['Chişinău', 'Kisjinev'], 'Seoel': ['Seoul'], 'Manilla': ['Manila'],
    'Caïro': ['Cairo'], 'Riyad': ['Riyadh', 'Riaad'], 'Teheran': ['Tehran'], 'Bagdad': ['Baghdad'], 'Beiroet': ['Beirut'],
    'Khartoem': ['Khartoum'], 'Addis Abeba': ['Addis Ababa'], 'Jeruzalem': ['Jerusalem'], 'Mogadishu': ['Mogadisju'],
    'Moskou': ['Moskva'], 'Lissabon': ['Lisboa'], 'Kopenhagen': ['København'], 'Wenen': ['Wien'], 'Praag': ['Praha'],
    'Warschau': ['Warszawa'], 'Boekarest': ['Bucureşti'], 'Athene': ['Athína'], 'Belgrado': ['Beograd'], 'Boedapest': ['Budapest'],
    'Brussel': ['Bruxelles'], 'Parijs': ['Paris'], 'Londen': ['London'], 'Berlijn': ['Berlin'], 'Rome': ['Roma'],
    'Mumbai': ['Bombay'], 'Kolkata': ['Calcutta'], 'Ho Chi Minhstad': ['Ho Chi Minh', 'Ho Chi Minh City', 'Saigon'], 'Sint-Petersburg': ['Sankt-Peterburg', 'Sint Petersburg'],
    'Mekka': ['Makkah'], 'Sjanghai': ['Shanghai'], 'Kaapstad': ['Cape Town'], 'Alexandrië': ['Alexandria'], 'Montreal': ['Montréal'],
    'Göteborg': ['Gotenburg'], 'Krakau': ['Kraków'], 'Gdańsk': ['Danzig'], 'Odesa': ['Odessa'], 'Keulen': ['Köln'], 'Aken': ['Aachen'],
    'Neurenberg': ['Nürnberg'], 'Rijsel': ['Lille'], 'Straatsburg': ['Strasbourg'], 'Luik': ['Liège'], 'Namen': ['Namur'], 'Aarlen': ['Arlon'],
    'Milaan': ['Milano'], 'Napels': ['Napoli'], 'Turijn': ['Torino'], 'Venetië': ['Venezia'], 'Genua': ['Genova'], 'Florence': ['Firenze'],
    'Sevilla': ['Seville'], 'Córdoba': ['Cordova'], 'Genève': ['Genf'], 'Sucre': ['La Paz'], 'El Aaiún': ['Laâyoune', 'Laayoune'],
    # water
    'Weichsel': ['Wisła', 'Wisla'], 'Theems': ['Thames'], 'Taag': ['Tajo', 'Tejo'], 'Douro': ['Duero'], 'Dnjepr': ['Dnipro'],
    'Dnjestr': ['Dnister'], 'Moezel': ['Mosel', 'Moselle'], 'Schelde': ['Escaut'], 'Maas': ['Meuse'], 'Rijn': ['Rhein'],
    'Jangtsekiang': ['Jangtse', 'Yangtze', 'Chang Jiang'], 'Gele Rivier': ['Huang He'], 'Kongo': ['Congo'], 'Amazone': ['Amazonas'],
    'Sint-Laurensrivier': ['Sint-Laurens', 'Saint Lawrence'], 'Eufraat': ['Euphraat'], 'Amoer': ['Amur'], 'Jenisej': ['Jenissej'],
    'Het Kanaal': ['Kanaal'], 'Golf van Biskaje': ['Golf van Gascogne'], 'Zee van Azov': ['Azovse Zee'], 'Noordelijke IJszee': ['Arctische Oceaan'],
    'Stille Oceaan': ['Grote Oceaan'], 'Egeïsche Zee': ['Egeische Zee'], 'Tyrreense Zee': ['Tyrrheense Zee'],
    'Bodenmeer': ['Bodensee'], 'Meer van Genève': ['Genèvemeer', 'Lac Léman', 'Lemanmeer'], 'Balatonmeer': ['Balaton'], 'Saimaameer': ['Saimaa'],
    'Vänern': ['Vänermeer'], 'Vättern': ['Vättermeer'], 'Comomeer': ['Meer van Como'], 'Gardameer': ['Lago di Garda'],
    'Grote Meren': ['Great Lakes'], 'Titicacameer': ['Titicaca'], 'Baikalmeer': ['Baikal'],
    # gebergtes en gebieden
    'Oeral': ['Oeralgebergte'], 'Himalaya': ['Himalaja'], 'Atlasgebergte': ['Atlas'], 'Rocky Mountains': ["Rocky's"],
    'Groot Australisch Scheidingsgebergte': ['Great Dividing Range'], 'Drakensbergen': ['Drakensberg'], 'Tiensjan': ['Tian Shan'],
    'Hindoekoesj': ['Hindu Kush'], 'Kaukasus': ['Kaukasusgebergte'], 'Karpaten': ['Karpatisch gebergte'], 'Centraal Massief': ['Massif Central'],
    'Scandinavisch Hoogland': ['Kjølen', 'Kjölen'], 'Ertsgebergte': ['Erzgebirge'], 'Pindus': ['Pindosgebergte'], 'Tatra': ['Hoge Tatra'],
    'Arabische woestijn': ['Rub al Khali'], 'Tharwoestijn': ['Thar'], 'Amazonegebied': ['Amazonebekken'], 'Great Plains': ['Grote Vlakten'],
    'Hawaï-eilanden': ['Hawaï'], 'Nova Zembla': ['Novaja Zemlja'], 'Faeröer': ['Faeröereilanden', 'Faroer'], 'Peloponnesos': ['Peloponnesus'],
    'Poesta': ['Alföld', 'Hongaarse Laagvlakte'], 'Rivièra': ['Côte d\'Azur', 'Franse Rivièra'], 'Shetlandeilanden': ['Shetland'], 'Orkney-eilanden': ['Orkney', 'Orkneyeilanden'],
    'Balearen': ['Balearische Eilanden'], 'Kola': ['Kola-schiereiland'], 'Krim': ['Krim-schiereiland'], 'Lapland': ['Sápmi'],
    'Antillen': ['Caribische eilanden'], 'Yucatán': ['Yucatan'],
    # deelstaten, provincies en VS
    'Brussels Hoofdstedelijk Gewest': ['Brussels Gewest'], 'Noordrijn-Westfalen': ['Nordrhein-Westfalen'], 'Beieren': ['Bayern'],
    'Nedersaksen': ['Niedersachsen'], 'Saksen': ['Sachsen'], 'Rijnland-Palts': ['Rheinland-Pfalz'], 'Sleeswijk-Holstein': ['Schleswig-Holstein'],
    'Henegouwen': ['Hainaut'],
    # nakijkronde 16, 27-12: gangbare namen uit atlas, nieuws en oudere methodes
    'Kaboel': ['Kabul'], 'Bakoe': ['Baku'], 'Doesjanbe': ['Dushanbe'], 'Santiago': ['Santiago de Chili', 'Santiago de Chile'],
    'Zuidelijke Oceaan': ['Zuidelijke IJszee'], 'Balkan': ['Balkanschiereiland'], 'Kanaal': ['Engels Kanaal', 'Engelse Kanaal'],
    'Anatolië': ['Klein-Azië'], 'Amazonegebied': ['Amazonewoud', 'Amazoneregenwoud'], 'Californië': ['California'], 'Hawaï': ['Hawaii'],
    # kwaliteitscontrole 1-1-2027: oudere schrijfwijzen en nieuwe namen
    'Ulaanbaatar': ['Oelan Bator', 'Ulan Bator'], 'Malabo': ['Ciudad de la Paz'], 'Nauru': ['Naoero'],
    'Colombo': ['Sri Jayawardenepura Kotte', 'Sri Jayewardenepura Kotte', 'Kotte'],
}

# per plek, als dezelfde naam ook bij een andere plek hoort (New York de stad, niet de staat)
ALT_ID = {'plaats:us:new-york': ['New York City'],
          # gewone namen die fout telden (controle 1-1-2027b)
          'eiland:caraiben': ['Caraïben', 'Cariben'], 'land:SAH': ['West-Sahara'], 'plaats:us:washington': ['Washington D.C.', 'Washington DC'],
          # officiële of gangbare volledige namen (controle 1-1-2027)
          'plaats:de:frankfurt': ['Frankfurt am Main'], 'plaats:gb:newcastle': ['Newcastle upon Tyne'], 'plaats:es:palma-de-mallorca': ['Palma'],
          'plaats:be:bergen': ['Mons'], 'land:USA': ['USA'], 'land:GBR': ['UK'], 'plaats:kw:koeweit': ['Koeweit-Stad', 'Koeweit City', 'Kuwait City'],
          'plaats:mm:naypyidaw': ['Nay Pyi Taw', 'Naypyitaw']}
# vormen die op de naam lijken maar een andere plek zijn: altijd fout, nooit 'bijna' (keuring 16, 27-12)
# plaatsen die op elkaar lijken maar andere plaatsen zijn: geen spelfout (controle 1-1-2027b)
NIET_PLAATS = {'Woerden': ['Wierden'], 'Wierden': ['Woerden'], 'Heusden': ['Leusden'], 'Leusden': ['Heusden'],
               'Manchester': ['Winchester'], 'Winchester': ['Manchester'], 'Zaragoza': ['Tarragona'], 'Tarragona': ['Zaragoza']}
NIET = {'Noordelijke IJszee': ['Zuidelijke IJszee', 'Zuidelijke Oceaan'], 'Zuidelijke Oceaan': ['Noordelijke IJszee', 'Noordelijke Oceaan', 'Zuidelijke', 'Noordelijke']}
NIET_ID = {'plaats:us:new-york': ['New York staat', 'staat New York', 'deelstaat New York'],
           'regio:us:washington': ['Washington D.C.', 'Washington DC']}   # de staat; D.C. is de hoofdstad aan de andere kant (controle 1-1-2027)


def afwerken(items, lagen):
    for i, n in NAAM_ID.items():
        if i in items:
            items[i]['n'] = n
    for it in items.values():
        if it['n'] in NAAM_NAAM:
            oud = it['n']
            it['n'] = NAAM_NAAM[oud]
            it['alt'] = [a for a in (it.get('alt') or []) if a != it['n']] + [oud]
        if it['n'] in KOPPEL_ALT:
            it['kalt'] = KOPPEL_ALT[it['n']]
        if not it.get('lw') and it['n'] in LW and it.get('c') not in ('plaats', 'hoofdstad') and (it.get('c') not in ('land', 'regio') or it['n'] in LAND_LW):
            it['lw'] = LW[it['n']]
        if it['n'] in MV:
            it['mv'] = 1
    # 'Hoofdstad van Maldiven.' -> 'Hoofdstad van de Maldiven.'
    for it in items.values():
        h = items.get(it.get('hv') or '')
        if it.get('c') == 'hoofdstad' and h and h.get('lw') and (it.get('tip') or '').startswith('Hoofdstad van ' + h['n'] + '.'):
            it['tip'] = 'Hoofdstad van ' + h['lw'] + ' ' + it['tip'][len('Hoofdstad van '):]
    for i, it in items.items():
        extra = [a for a in ALT.get(it['n'], []) + ALT_ID.get(i, []) if a not in (it.get('alt') or [])]
        if extra:
            it['alt'] = (it.get('alt') or []) + extra
        niet = NIET.get(it['n'], []) + NIET_ID.get(i, []) + (NIET_PLAATS.get(it['n'], []) if it.get('c') in ('plaats', 'hoofdstad') else [])
        if niet:
            it['niet'] = niet
    # overlap binnen een set (bv. Mallorca in de Balearen, Rijnmond in de Randstad)
    vorm = {}

    def poly(i):
        if i not in vorm:
            it = items[i]
            vorm[i] = unary_union([Polygon(list(zip(r[0::2], r[1::2]))).buffer(0) for r in it['g'] if len(r) >= 6]) if it['v'] == 'poly' else None
        return vorm[i]
    ov = {}
    for l in lagen:
        for s in l['sets']:
            ids = [i for i in s['items'] if items[i]['v'] == 'poly']
            # landen, provincies en staten overlappen in het echt niet (alleen omdat enclaves als Berlijn of Lesotho geen gat in de vorm krijgen)
            for a in range(len(ids)):
                for b in range(a + 1, len(ids)):
                    p, q = poly(ids[a]), poly(ids[b])
                    if items[ids[a]]['c'] == 'land' and items[ids[b]]['c'] == 'land':
                        continue
                    if p is None or q is None or p.is_empty or q.is_empty or not p.intersects(q):
                        continue
                    if p.intersection(q).area > 0.25 * min(p.area, q.area):
                        ov.setdefault(ids[a], set()).add(ids[b]); ov.setdefault(ids[b], set()).add(ids[a])
    op_naam = {}
    for i, it in items.items():
        op_naam.setdefault(it['n'], []).append(i)
    for groot, delen in OV_NAAM.items():
        for g in op_naam.get(groot, []):
            for d in delen:
                for i in op_naam.get(d, []):
                    if i != g:
                        ov.setdefault(g, set()).add(i); ov.setdefault(i, set()).add(g)
    for i, s in ov.items():
        items[i]['ov'] = sorted(set(items[i].get('ov') or []) | s)
    return ov
