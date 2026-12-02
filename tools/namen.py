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

# naam -> andere schrijfwijzen die ook goed zijn bij typen (hoofdletters, accenten, streepjes en spaties maken al niet uit,
# en een deel tussen haakjes mag je weglaten)
ALT = {
    # Nederland
    "'s-Hertogenbosch": ['Den Bosch'], 'Den Haag': ["'s-Gravenhage"], 'Friesland': ['Fryslân'], 'Biesbosch': ['Biesbos'],
    'Neder-Rijn': ['Nederrijn'], 'Amsterdam-Rijnkanaal': ['Amsterdam-Rijn-kanaal'], 'West-Friesland': ['Westfriesland'],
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
    'Kyiv': ['Kiev'], 'Peking': ['Beijing'], 'Tokio': ['Tokyo'], 'Mexico-Stad': ['Mexico City'], 'Guatemala-Stad': ['Guatemala'],
    'Panama-Stad': ['Panama'], 'Sao Tomé': ['São Tomé'], 'Brasilia': ['Brasília'], 'Bogota': ['Bogotá'], 'Reykjavik': ['Reykjavík'],
    'Chisinau': ['Chişinău', 'Kisjinev'], 'Washington': ['Washington D.C.', 'Washington DC'], 'Seoel': ['Seoul'], 'Manilla': ['Manila'],
    'Caïro': ['Cairo'], 'Riyad': ['Riyadh', 'Riaad'], 'Teheran': ['Tehran'], 'Bagdad': ['Baghdad'], 'Beiroet': ['Beirut'],
    'Khartoem': ['Khartoum'], 'Addis Abeba': ['Addis Ababa'], 'Jeruzalem': ['Jerusalem'], 'Mogadishu': ['Mogadisju'],
    'Moskou': ['Moskva'], 'Lissabon': ['Lisboa'], 'Kopenhagen': ['København'], 'Wenen': ['Wien'], 'Praag': ['Praha'],
    'Warschau': ['Warszawa'], 'Boekarest': ['Bucureşti'], 'Athene': ['Athína'], 'Belgrado': ['Beograd'], 'Boedapest': ['Budapest'],
    'Brussel': ['Bruxelles'], 'Parijs': ['Paris'], 'Londen': ['London'], 'Berlijn': ['Berlin'], 'Rome': ['Roma'],
    'Mumbai': ['Bombay'], 'Kolkata': ['Calcutta'], 'Ho Chi Minhstad': ['Ho Chi Minh', 'Saigon'], 'Sint-Petersburg': ['Sankt-Peterburg', 'Sint Petersburg'],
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
    'Poesta': ['Alföld', 'Hongaarse Laagvlakte'], 'Rivièra': ['Côte d\'Azur'], 'Shetlandeilanden': ['Shetland'], 'Orkney-eilanden': ['Orkney', 'Orkneyeilanden'],
    'Balearen': ['Balearische Eilanden'], 'Kola': ['Kola-schiereiland'], 'Krim': ['Krim-schiereiland'], 'Lapland': ['Sápmi'],
    'Antillen': ['Caribische eilanden'], 'Yucatán': ['Yucatan'],
    # deelstaten, provincies en VS
    'Brussels Hoofdstedelijk Gewest': ['Brussels Gewest'], 'Noordrijn-Westfalen': ['Nordrhein-Westfalen'], 'Beieren': ['Bayern'],
    'Nedersaksen': ['Niedersachsen'], 'Saksen': ['Sachsen'], 'Rijnland-Palts': ['Rheinland-Pfalz'], 'Sleeswijk-Holstein': ['Schleswig-Holstein'],
    'Henegouwen': ['Hainaut'], 'Californië': ['California'], 'Hawaï': ['Hawaii'],
}


def afwerken(items, lagen):
    for i, n in NAAM_ID.items():
        if i in items:
            items[i]['n'] = n
    for it in items.values():
        extra = [a for a in ALT.get(it['n'], []) if a not in (it.get('alt') or [])]
        if extra:
            it['alt'] = (it.get('alt') or []) + extra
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
    for i, s in ov.items():
        items[i]['ov'] = sorted(s)
    return ov
