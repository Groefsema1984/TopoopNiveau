"""Bouwt data/wereld.js: werelddelen, oceanen, landen, hoofdsteden, wereldsteden, natuur en de Verenigde Staten."""
from shapely.geometry import shape, box
from shapely.ops import unary_union, linemerge
from shapely.strtree import STRtree
from shapely.geometry import LineString, MultiLineString
import geo, bouw
from bouw import Gebied, stad_id, landnaam
from plaatsen_nl import slug

LW_LAND = {"Bahama's": 'de', 'Centraal-Afrikaanse Republiek': 'de', 'Comoren': 'de', 'Dominicaanse Republiek': 'de', 'Filipijnen': 'de', 'Marshalleilanden': 'de', 'Salomonseilanden': 'de', 'Seychellen': 'de', 'Verenigd Koninkrijk': 'het', 'Verenigde Arabische Emiraten': 'de', 'Verenigde Staten': 'de'}

def met_lw(naam):
    return (LW_LAND[naam] + ' ' + naam) if naam in LW_LAND else naam


proj = geo.equal_earth
gb = Gebied('wereld', 'De wereld', proj, [60, 0, 880, 440])
TOL = 0.35

# ---------- landen (Natural Earth 1:50m) ----------
DEELNAAM = {'Europe': 'Europa', 'Asia': 'Azië', 'Africa': 'Afrika', 'North America': 'Noord-Amerika', 'South America': 'Zuid-Amerika', 'Oceania': 'Oceanië'}
ZEVENZEEEN = {'MDV': 'Asia', 'MUS': 'Africa', 'SYC': 'Africa'}
TYPES = ('Sovereign country', 'Country', 'Sovereignty', 'Disputed', 'Indeterminate')
OVERSLAAN = {'ATA', 'KAS', 'IOT', 'FLK', 'ATC', 'IOA', 'CYN', 'SOL', 'KOS_', 'ALD', 'HKG', 'MAC', 'GGY', 'JEY', 'IMN'}  # Åland, Hongkong, Macau, Kanaaleilanden en Man zijn geen landen
landen = {}
for f in geo.laad('ne_50m_admin_0_countries'):
    p = f['properties']; a3 = p['ADM0_A3']
    if a3 in OVERSLAAN or (p['TYPE'] not in TYPES and a3 != 'GRL'):
        continue
    cont = ZEVENZEEEN.get(a3, p['CONTINENT'])
    if cont not in DEELNAAM:
        continue
    landen[a3] = {'p': p, 'g': shape(f['geometry']).buffer(0), 'deel': cont}
# Noord-Cyprus en Somaliland horen bij Cyprus en Somalië
for f in geo.laad('ne_50m_admin_0_countries'):
    a3 = f['properties']['ADM0_A3']
    if a3 in ('CYN', 'SOL', 'ALD', 'HKG', 'MAC'):
        doel = {'CYN': 'CYP', 'SOL': 'SOM', 'ALD': 'FIN', 'HKG': 'CHN', 'MAC': 'CHN'}[a3]
        landen[doel]['g'] = landen[doel]['g'].union(shape(f['geometry']).buffer(0))

landen['RUS']['g'], landen['UKR']['g'] = bouw.krim_bij_oekraine(landen['RUS']['g'], landen['UKR']['g'])
if 'SAH' in landen: landen['MAR']['g'], landen['SAH']['g'] = bouw.sahara_bij_sah(landen['MAR']['g'], landen['SAH']['g'])
# hoofdsteden waarover discussie is: kort en neutraal uitleggen (checkronde 17-12)
HFD_UITLEG = {'ISR': 'Dat zegt Israël zelf. Veel landen, ook Nederland, hebben hun ambassade in Tel Aviv.',
              'ZAF': 'Zuid-Afrika heeft drie hoofdsteden: ook Kaapstad en Bloemfontein. In Topo vragen we Pretoria.',
              # kwaliteitscontrole 1-1-2027
              'GNQ': 'Ligt op een eiland. In 2026 wees het land Ciudad de la Paz op het vasteland aan als nieuwe hoofdstad. Die naam rekenen we ook goed.',
              'LKA': 'Het parlement zit in Kotte, vlak bij Colombo. Ook Kotte rekenen we goed.'}
from ligging_hfd import LIGGING as HFD_LIGGING
from feiten_eu import LAND as FEIT_LAND, HOOFDSTAD as FEIT_HFD   # Europese landen en hoofdsteden: zelfde zin als op de Europakaart
from feiten_wereld import LAND as FEIT_WERELD, STAAT as FEIT_STAAT
TIPS = {'RUS': 'Het grootste land ter wereld, in Europa én Azië.', 'CAN': 'Het op een na grootste land ter wereld.', 'CHN': 'Het land met de Chinese Muur.',
        'BRA': 'Het grootste land van Zuid-Amerika, met het Amazonegebied.', 'AUS': 'Het grootste land van Oceanië. Het is ook een heel continent.', 'EGY': 'Het land van de piramides en de Nijl.',
        'SUR': 'Hier spreken ze ook Nederlands.', 'IND': 'Een driehoek die in de Indische Oceaan steekt.', 'GRL': 'Het grootste eiland ter wereld, hoort bij Denemarken.',
        'ABW': 'Een land binnen het Koninkrijk der Nederlanden, net als Curaçao en Sint Maarten. Geen lid van de Verenigde Naties.',
        'CUW': 'Een land binnen het Koninkrijk der Nederlanden, net als Aruba en Sint Maarten. Geen lid van de Verenigde Naties.',
        'SXM': 'Een land binnen het Koninkrijk der Nederlanden. Het noordelijke deel van het eiland hoort bij Frankrijk.',
        'TUR': 'Een klein stukje ligt in Europa, de rest in Azië. Istanbul ligt op de grens.',
        'CYP': 'Een eiland in de Middellandse Zee. Het ligt bij Azië, maar hoort bij de Europese Unie.',
        'JPN': 'Een rij eilanden in de Stille Oceaan.', 'IDN': 'Het grootste eilandenrijk ter wereld.', 'ZAF': 'Helemaal in het zuiden van Afrika.'}
land_id = {}
for a3, d in sorted(landen.items()):
    land_id[a3] = gb.poly('land:' + a3, landnaam(d['p']), 'land', d['g'], TOL, punt_als_klein=2.5, tip=TIPS.get(a3) or FEIT_LAND.get(a3) or FEIT_WERELD.get(a3))
per_deel = {k: sorted([a for a in landen if landen[a]['deel'] == k], key=lambda a: gb.items[land_id[a]]['n']) for k in DEELNAAM}

# ---------- basiskaart ----------
wereldland = unary_union([shape(f['geometry']).buffer(0) for f in geo.laad('ne_50m_land')])
gb.basislaag('buur', wereldland, 0.6)
gb.basislaag('land', unary_union([d['g'] for d in landen.values()]), TOL)
gs = [landen[a]['g'] for a in sorted(landen)]
boom = STRtree(gs); gedeeld = []
for i, g in enumerate(gs):
    for j in boom.query(g):
        if j > i and g.intersects(gs[j]):
            x = g.boundary.intersection(gs[j].boundary)
            for y in getattr(x, 'geoms', [x]):
                if isinstance(y, (LineString, MultiLineString)):
                    gedeeld += list(getattr(y, 'geoms', [y]))
gb.basislaag('grens', linemerge(gedeeld), 0.3, lijn=True)
gb.basislaag('meer', unary_union([shape(f['geometry']).buffer(0) for f in geo.laad('ne_10m_lakes') if f['properties']['scalerank'] <= 1]), 0.3)

# ---------- werelddelen en oceanen ----------
rus = landen['RUS']['g']
europa_rus = rus.intersection(box(20, 40, 60, 82)); azie_rus = rus.difference(europa_rus)
deel_ids = []
DEELTIP = {'Europa': 'Hier woon jij!', 'Azië': 'Het grootste werelddeel, met de meeste mensen.', 'Afrika': 'Het werelddeel van de Sahara en de Nijl.',
           'Noord-Amerika': 'Van Canada tot Panama, met de eilanden in de Caribische Zee.', 'Zuid-Amerika': 'Met de Andes en het Amazonegebied.',
           'Oceanië': 'Australië, Nieuw-Zeeland en duizenden eilanden.', 'Antarctica': 'Het ijskoude werelddeel rond de zuidpool. Er woont bijna niemand.'}
for k, nl in DEELNAAM.items():
    g = unary_union([landen[a]['g'] for a in per_deel[k] if a != 'RUS'] + ([europa_rus] if k == 'Europe' else [azie_rus] if k == 'Asia' else []))
    deel_ids.append(gb.poly('deel:' + slug(nl), nl, 'deel', g, 0.8, tip=DEELTIP[nl]))
ant = [shape(f['geometry']).buffer(0) for f in geo.laad('ne_50m_admin_0_countries') if f['properties']['ADM0_A3'] == 'ATA']
deel_ids.append(gb.poly('deel:antarctica', 'Antarctica', 'deel', unary_union(ant).intersection(box(-180, -90, 180, -60)), 0.8, tip=DEELTIP['Antarctica']))
OCEANEN = [('atlantische-oceaan', 'Atlantische Oceaan', ['North Atlantic Ocean', 'South Atlantic Ocean', 'Sargasso Sea'], 'Tussen Amerika en Europa en Afrika.'),
           ('stille-oceaan', 'Stille Oceaan', ['North Pacific Ocean', 'South Pacific Ocean'], 'De grootste oceaan.'),
           ('indische-oceaan', 'Indische Oceaan', ['INDIAN OCEAN'], 'Tussen Afrika, Azië en Australië.'),
           ('noordelijke-ijszee', 'Noordelijke IJszee', ['Arctic Ocean'], 'Rond de noordpool.'),
           ('zuidelijke-oceaan', 'Zuidelijke Oceaan', ['SOUTHERN OCEAN'], 'Rond Antarctica.')]
oceaan_ids = []
for i, nl, eng, tip in OCEANEN:
    oceaan_ids.append(gb.poly('oceaan:' + i, nl, 'deel', bouw.zee_geom(eng), 0.8, tip=tip))

# ---------- hoofdsteden ----------
H = bouw.hoofdsteden()
hfd_id = {}
for a3 in landen:
    if a3 in H:
        nl, lon, lat, eng, _ = H[a3]
        hfd_id[a3] = gb.punt(stad_id(nl, a3), nl, 'hoofdstad', lon, lat, hv=land_id[a3], tip='Hoofdstad van ' + met_lw(gb.items[land_id[a3]]['n']) + '.' + (' Volgens de grondwet; de regering zit in La Paz. Ook La Paz rekenen we goed.' if a3 == 'BOL' else ' ' + HFD_UITLEG[a3] if a3 in HFD_UITLEG else ' ' + FEIT_HFD[a3] if a3 in FEIT_HFD else '') + (' ' + HFD_LIGGING[a3] if a3 in HFD_LIGGING else ''))

BEKEND = ['NLD', 'BEL', 'DEU', 'FRA', 'GBR', 'ESP', 'ITA', 'RUS', 'TUR', 'USA', 'CAN', 'MEX', 'BRA', 'ARG', 'SUR', 'CHN', 'IND', 'JPN', 'IDN', 'AUS',
          'NZL', 'EGY', 'MAR', 'ZAF', 'NGA', 'KEN', 'SAU', 'GRL', 'THA', 'PER']
BEKENDE_HFD = ['NLD', 'BEL', 'DEU', 'FRA', 'GBR', 'ESP', 'ITA', 'RUS', 'USA', 'CAN', 'MEX', 'BRA', 'ARG', 'SUR', 'CHN', 'IND', 'JPN', 'AUS', 'EGY', 'KEN',
               'THA', 'TUR', 'GRC', 'PER', 'KOR', 'IDN', 'ZAF', 'SAU', 'IRN', 'CUB']

# ---------- wereldsteden ----------
STEDEN = [('New York', 'USA'), ('Los Angeles', 'USA'), ('Chicago', 'USA'), ('San Francisco', 'USA'), ('Toronto', 'CAN'), ('Vancouver', 'CAN'), ('Montréal', 'CAN', 'Montreal'),
          ('Rio de Janeiro', 'BRA'), ('São Paulo', 'BRA'), ('Shanghai', 'CHN', 'Sjanghai'), ('Hong Kong', 'HKG', 'Hongkong'), ('Mumbai', 'IND'), ('Kolkata', 'IND'),
          ('Karachi', 'PAK'), ('Istanbul', 'TUR'), ('Dubai', 'ARE'), ('Lagos', 'NGA'), ('Cape Town', 'ZAF', 'Kaapstad'), ('Johannesburg', 'ZAF'), ('Sydney', 'AUS'),
          ('Melbourne', 'AUS'), ('Osaka', 'JPN'), ('Ho Chi Minh City', 'VNM', 'Ho Chi Minhstad'), ('St. Petersburg', 'RUS', 'Sint-Petersburg'), ('Casablanca', 'MAR'),
          ('Alexandria', 'EGY', 'Alexandrië'), ('Makkah', 'SAU', 'Mekka'), ('Miami', 'USA'), ('Houston', 'USA'), ('Barcelona', 'ESP')]
steden_ids = []
for t in STEDEN:
    p = bouw.zoek_stad(t[0], t[1])
    if not p:
        continue
    nl = t[2] if len(t) > 2 else bouw.STADNAAM.get(t[0], t[0])
    a3 = 'CHN' if t[1] == 'HKG' else t[1]
    steden_ids.append(gb.punt(stad_id(nl, a3), nl, 'plaats', p['LONGITUDE'], p['LATITUDE']))

# ---------- natuur ----------
def regio(id_, nl, eng, cat='gebied', tip=None, kader=None):
    try:
        g = bouw.regio_geom(eng if isinstance(eng, (list, tuple)) else [eng])
    except AssertionError:
        print('  ! gebied niet gevonden', eng); return None
    if kader is not None:
        g = g.intersection(kader)
    return gb.poly(id_, nl, cat, g, 0.4, punt_als_klein=1, tip=tip)

BERGEN = [('himalaya', 'Himalaya', 'HIMALAYAS', 'Het hoogste gebergte ter wereld, met de Mount Everest.'), ('andes', 'Andes', 'ANDES', 'Het langste gebergte ter wereld.'),
          ('rocky-mountains', 'Rocky Mountains', 'ROCKY MOUNTAINS'), ('alpen', 'Alpen', 'ALPS'), ('oeral', 'Oeral', 'URAL MOUNTAINS', 'De grens tussen Europa en Azië.'),
          ('atlas', 'Atlasgebergte', 'ATLAS MOUNTAINS'), ('appalachen', 'Appalachen', 'APPALACHIAN MTS.'), ('kaukasus', 'Kaukasus', 'CAUCASUS MTS.'),
          ('groot-australisch-scheidingsgebergte', 'Groot Australisch Scheidingsgebergte', 'GREAT DIVIDING RANGE'), ('drakensbergen', 'Drakensbergen', 'DRAKENSBERG'),
          ('tibet', 'Hoogland van Tibet', 'PLATEAU OF TIBET'), ('ethiopisch-hoogland', 'Ethiopisch Hoogland', 'ETHIOPIAN HIGHLANDS'), ('tiensjan', 'Tiensjan', 'TIAN SHAN'),
          ('hindoekoesj', 'Hindoekoesj', 'HINDU KUSH'), ('zuidelijke-alpen', 'Zuidelijke Alpen', 'SOUTHERN ALPS')]
berg_ids = [regio('berg:' + b[0], b[1], b[2], tip=b[3] if len(b) > 3 else None) for b in BERGEN]
WOEST = [('sahara', 'Sahara', 'SAHARA', 'De grootste hete woestijn ter wereld.'), ('gobi', 'Gobi', 'GOBI DESERT'), ('kalahari', 'Kalahari', 'KALAHARI DESERT'),
         ('namib', 'Namib', 'NAMIB DESERT'), ('arabische-woestijn', 'Arabische woestijn', 'RUB’ AL KHALI'), ('atacama', 'Atacama', 'DESIERTO DE ATACAMA', 'Een van de droogste plekken op aarde.'),
         ('grote-victoriawoestijn', 'Grote Victoriawoestijn', 'GREAT VICTORIA DESERT'), ('thar', 'Tharwoestijn', 'THAR DESERT'), ('sahel', 'Sahel', 'SAHEL', 'De droge strook ten zuiden van de Sahara.'),
         ('amazonegebied', 'Amazonegebied', 'AMAZON BASIN', 'Het grootste regenwoud ter wereld.'), ('congobekken', 'Congobekken', 'CONGO BASIN'), ('siberie', 'Siberië', 'SIBERIA'),
         ('pampa', 'Pampa', 'PAMPAS'), ('great-plains', 'Great Plains', 'GREAT PLAINS'), ('patagonie', 'Patagonië', 'PATAGONIA')]
woest_ids = [regio('gebied:' + w[0], w[1], w[2], tip=w[3] if len(w) > 3 else None) for w in WOEST]
EIL = [('groenland-eiland', 'Groenland (eiland)', 'GREENLAND'), ('madagaskar', 'Madagaskar', 'MADAGASCAR'), ('borneo', 'Borneo', 'BORNEO'), ('nieuw-guinea', 'Nieuw-Guinea', 'NEW GUINEA'),
       ('sumatra', 'Sumatra', 'SUMATRA'), ('java', 'Java', 'JAVA'), ('sri-lanka-eiland', 'Sri Lanka (eiland)', 'SRI LANKA'), ('tasmanie', 'Tasmanië', 'TASMANIA'),
       ('hawaii', 'Hawaï-eilanden', 'HAWAIIAN ISLANDS'), ('caraiben', 'Antillen', ['GREATER ANTILLES', 'LESSER ANTILLES']), ('vuurland', 'Vuurland', 'TIERRA DEL FUEGO'),
       ('baffineiland', 'Baffineiland', 'BAFFIN ISLAND'), ('arabisch-schiereiland', 'Arabisch Schiereiland', 'ARABIAN PENINSULA'), ('kamtsjatka', 'Kamtsjatka', 'KAMCHATKA PENINSULA'),
       ('indochina', 'Indochina', 'INDOCHINA PENINSULA'), ('florida', 'Florida (schiereiland)', 'FLORIDA'), ('yucatan', 'Yucatán', 'PEN. DE YUCATÁN'), ('alaska-gebied', 'Alaska (gebied)', 'ALASKA'),
       ('hoorn-van-afrika', 'Hoorn van Afrika', 'SOMALI PENINSULA')]
eil_ids = [regio('eiland:' + e[0], e[1], e[2]) for e in EIL]

RIV = [('nijl', 'Nijl', ['Nile', 'White Nile', 'Albert Nile', 'Victoria Nile', 'Mountain Nile'], 'De langste rivier ter wereld.', None),
       ('amazone', 'Amazone', ['Amazonas'], 'De rivier met het meeste water.', None), ('mississippi', 'Mississippi', ['Mississippi'], None, None),
       ('missouri', 'Missouri', ['Missouri'], None, None), ('jangtsekiang', 'Jangtsekiang', ['Yangtze', 'Chang Jiang', 'Jinsha'], 'De langste rivier van Azië.', None),
       ('gele-rivier', 'Gele Rivier', ['Huang', 'Yellow'], None, box(90, 30, 125, 45)), ('ganges', 'Ganges', ['Ganges'], 'Een heilige rivier in India.', None),
       ('indus', 'Indus', ['Indus'], None, None), ('congo', 'Kongo', ['Congo', 'Lualaba'], None, None), ('niger', 'Niger', ['Niger'], None, box(-15, 0, 15, 20)),
       ('zambezi', 'Zambezi', ['Zambezi'], 'Hier liggen de Victoriawatervallen.', None), ('mekong', 'Mekong', ['Mekong', 'Lancang'], None, None),
       ('ob', 'Ob', ['Ob'], None, box(60, 45, 90, 70)), ('jenisej', 'Jenisej', ['Yenisey'], None, None), ('lena', 'Lena', ['Lena'], None, box(100, 50, 135, 75)),
       ('murray', 'Murray', ['Murray'], None, box(135, -40, 155, -25)), ('parana', 'Paraná', ['Paraná'], None, None), ('orinoco', 'Orinoco', ['Orinoco'], None, None),
       ('sint-laurens', 'Sint-Laurensrivier', ['St. Lawrence'], None, None), ('colorado', 'Colorado', ['Colorado'], 'Stroomt door de Grand Canyon.', box(-120, 30, -100, 45)),
       ('rio-grande', 'Rio Grande', ['Rio Grande'], 'Vormt een deel van de grens tussen de Verenigde Staten en Mexico.', box(-110, 24, -95, 40)), ('eufraat', 'Eufraat', ['Euphrates'], None, None),
       ('tigris', 'Tigris', ['Tigris'], None, None), ('donau', 'Donau', ['Danube', 'Donau'], None, None), ('wolga', 'Wolga', ['Volga'], None, None), ('rijn', 'Rijn', ['Rhine', 'Rhein', 'Rhin'], None, None),
       ('yukon', 'Yukon', ['Yukon'], None, None), ('amoer', 'Amoer', ['Amur', 'Heilong Jiang'], None, None), ('brahmaputra', 'Brahmaputra', ['Brahmaputra', 'Yarlung'], None, None)]
riv_ids = []
for i, nl, eng, tip, kad in RIV:
    try:
        g = bouw.rivier_geom(eng, kad, bronnen=('ne_10m_rivers_lake_centerlines',))
    except AssertionError:
        print('  ! rivier niet gevonden', nl); continue
    riv_ids.append(gb.lijn('rivier:' + i, nl, 'water', g, 0.25, tip=tip))
gb.basislaag('rivier', unary_union([bouw.rivier_geom(r[2], r[4], bronnen=('ne_10m_rivers_lake_centerlines',)) for r in RIV if r[0] in ('nijl', 'amazone', 'mississippi', 'jangtsekiang', 'congo', 'niger', 'ganges', 'ob', 'jenisej', 'lena', 'parana', 'mekong', 'wolga', 'zambezi')]), 0.4, lijn=True)

MIDDELLANDSE = ['Mediterranean Sea', 'Balearic Sea', 'Alboran Sea', 'Golfe du Lion', 'Ligurian Sea', 'Tyrrhenian Sea', 'Adriatic Sea', 'Ionian Sea', 'Aegean Sea', 'Sea of Crete', 'Gulf of Gabès', 'Gulf of Sidra']   # zelfde deelzeeën als in eu.py (controle 1-1-2027)
ZEE = [('middellandse-zee', 'Middellandse Zee', MIDDELLANDSE), ('caribische-zee', 'Caribische Zee', ['Caribbean Sea']), ('golf-van-mexico', 'Golf van Mexico', ['Gulf of Mexico', 'Bahía de Campeche']),
       ('rode-zee', 'Rode Zee', ['Red Sea']), ('perzische-golf', 'Perzische Golf', ['Persian Gulf']), ('arabische-zee', 'Arabische Zee', ['Arabian Sea']),
       ('golf-van-bengalen', 'Golf van Bengalen', ['Bay of Bengal']), ('zuid-chinese-zee', 'Zuid-Chinese Zee', ['South China Sea']), ('japanse-zee', 'Japanse Zee', ['Sea of Japan']),
       ('beringzee', 'Beringzee', ['Bering Sea']), ('kaspische-zee', 'Kaspische Zee', ['Caspian Sea']), ('zwarte-zee', 'Zwarte Zee', ['Black Sea']), ('noordzee', 'Noordzee', ['North Sea']),
       ('oostzee', 'Oostzee', ['Baltic Sea']), ('hudsonbaai', 'Hudsonbaai', ['Hudson Bay']), ('golf-van-guinee', 'Golf van Guinee', ['Gulf of Guinea']), ('tasmanzee', 'Tasmanzee', ['Tasman Sea']),
       ('koraalzee', 'Koraalzee', ['Coral Sea'], 'Hier ligt het Groot Barrièrerif.'), ('gele-zee', 'Gele Zee', ['Yellow Sea']), ('oost-chinese-zee', 'Oost-Chinese Zee', ['East China Sea'])]
zee_ids = [gb.poly('zee:' + z[0], z[1], 'zee', bouw.zee_geom(z[2]), 0.4, tip=z[3] if len(z) > 3 else None) for z in ZEE]
MEER = [('grote-meren', 'Grote Meren', ['Lake Superior', 'Lake Michigan', 'Lake Huron', 'Lake Erie', 'Lake Ontario'], 'Vijf grote meren tussen de VS en Canada. Vier liggen op de grens.'),
        ('victoriameer', 'Victoriameer', ['Lake Victoria'], 'Het grootste meer van Afrika.'), ('tanganyikameer', 'Tanganyikameer', ['Lake Tanganyika']), ('malawimeer', 'Malawimeer', ['Lake Malawi']),
        ('baikalmeer', 'Baikalmeer', ['Lake Baikal'], 'Het diepste meer ter wereld.'), ('titicacameer', 'Titicacameer', ['Lago Titicaca']), ('tsjaadmeer', 'Tsjaadmeer', ['Lake Chad']),
        ('aralmeer', 'Aralmeer', ['North Aral Sea', 'South Aral Sea'], 'Een meer dat steeds kleiner wordt.'), ('grote-berenmeer', 'Grote Berenmeer', ['Great Bear Lake'])]
meer_ids = [gb.poly('meer:' + m[0], m[1], 'zee', bouw.meer_geom(m[2]), 0.25, punt_als_klein=0.5, tip=m[3] if len(m) > 3 else None) for m in MEER]

# ---------- Verenigde Staten ----------
STAAT_NL = {'California': 'Californië', 'Hawaii': 'Hawaï', 'North Carolina': 'North Carolina', 'Pennsylvania': 'Pennsylvania'}
staat_ids = []
for f in geo.laad('ne_10m_admin_1_states_provinces'):
    p = f['properties']
    if p['adm0_a3'] == 'USA' and p['type_en'] == 'State':
        n = STAAT_NL.get(p['name'], p['name'])
        staat_ids.append(gb.poly('regio:us:' + slug(n), n, 'land', shape(f['geometry']).buffer(0), 0.2 if p['name'] == 'Alaska' else 0.06, punt_als_klein=0.15,
                                 tip={'Texas': 'De grootste staat na Alaska.', 'Alaska': 'De grootste staat, ver in het noorden.', 'Florida': 'Het schiereiland in het zuidoosten.',
                                      'California': 'Aan de Stille Oceaan, met Los Angeles en San Francisco.',
                                      'Washington': 'De staat in het noordwesten, met Seattle. De hoofdstad Washington D.C. ligt aan de andere kant, in het oosten.',
                                      'New York': 'De staat in het noordoosten; de stad New York ligt helemaal in het zuiden ervan.'}.get(p['name']) or FEIT_STAAT.get(n)))
staat_ids.sort(key=lambda i: gb.items[i]['n'])
zonder = [gb.items[i]['n'] for i in list(land_id.values()) + staat_ids if not gb.items[i].get('tip')]
assert not zonder, 'geen feitzin voor: ' + ', '.join(zonder)   # elk land en elke staat heeft een feitzin
VS_STEDEN = ['Washington, D.C.', 'New York', 'Los Angeles', 'Chicago', 'Houston', 'Miami', 'San Francisco', 'Seattle', 'Boston', 'Las Vegas', 'New Orleans', 'Denver',
             'Philadelphia', 'Detroit', 'Atlanta', 'Dallas', 'Phoenix', 'Anchorage', 'Honolulu', 'Orlando', 'Salt Lake City']
vs_ids = []
for eng in VS_STEDEN:
    if eng.startswith('Washington'):
        vs_ids.append(hfd_id['USA']); continue
    p = bouw.zoek_stad(eng, 'USA')
    if p:
        i = stad_id(eng, 'USA')
        if i not in gb.items:
            gb.punt(i, eng, 'plaats', p['LONGITUDE'], p['LATITUDE'])
        vs_ids.append(i)
vs_kader = gb.kader([i for i in staat_ids if gb.items[i]['n'] not in ('Alaska', 'Hawaï')], 0.06)

from waarom_wereld import WAAROM as WAAROM_W   # dubbelcheck 14-12
from gradennet_wereld import GRADENNET   # grote ronde 22-12: gradennet en tijdzones (brugklas)
# ---------- lagen ----------
VB = gb.vb
# Cyprus en Turkije liggen (grotendeels) in Azië, maar horen op school ook bij Europa: ze staan in beide lijsten
per_deel['Europe'] = sorted(per_deel['Europe'] + ['CYP', 'TUR'], key=lambda a: gb.items[land_id[a]]['n'])
# Vast kader voor de landen van Europa en van Noord- en Midden-Amerika (kwaliteitscontrole 1-1-2027): het berekende kader nam ook
# verre stukken land mee (Frans-Guyana, Groenland, Hawaï), waardoor de kaart met de hele wereld in beeld opende.
KADER_DEEL = {'Europe': [460, 26, 200, 92], 'North America': [225, 15, 215, 185]}
DEELSET = [('Europe', 'Europa'), ('Asia', 'Azië'), ('Africa', 'Afrika'), ('North America', 'Noord- en Midden-Amerika'), ('South America', 'Zuid-Amerika'), ('Oceania', 'Oceanië')]
gb.lagen = [
    {'nr': 1, 'naam': 'Werelddelen en oceanen', 'sets': [
        gb.set_('w-1-delen', 'De werelddelen', deel_ids, 'Europa, Azië, Afrika, Noord-Amerika, Zuid-Amerika, Oceanië en Antarctica.', VB),
        gb.set_('w-1-oceanen', 'De oceanen', oceaan_ids, 'De vijf oceanen van de wereld.', VB),
        dict(gb.set_('w-1-gradennet', 'Gradennet en tijdzones', [w['id'] for w in GRADENNET], 'Evenaar, breedte- en lengtegraden, halfronden en de tijd op andere plekken.', VB),
             waarom=GRADENNET, vraagsoort='kaart')]},
    {'nr': 2, 'naam': 'Landen', 'sets': [gb.set_('w-2-bekend', 'Bekende landen', [land_id[a] for a in BEKEND], 'Dertig landen die je overal tegenkomt.', VB)] +
        [gb.set_('w-2-' + slug(nl), 'Landen van ' + nl, [land_id[a] for a in per_deel[k]], 'Alle landen van ' + nl + '.', KADER_DEEL.get(k)) for k, nl in DEELSET]},
    {'nr': 3, 'naam': 'Hoofdsteden en wereldsteden', 'sets': [gb.set_('w-3-bekend', 'Bekende hoofdsteden', [hfd_id[a] for a in BEKENDE_HFD if a in hfd_id], 'Dertig hoofdsteden om mee te beginnen.', VB),
        gb.set_('w-3-steden', 'Wereldsteden', steden_ids, 'Grote steden die geen hoofdstad zijn.', VB)] +
        [gb.set_('w-3-' + slug(nl), 'Hoofdsteden van ' + nl, [hfd_id[a] for a in per_deel[k] if a in hfd_id], 'Alle hoofdsteden van ' + nl + '.') for k, nl in DEELSET]},
    {'nr': 4, 'naam': 'Natuur', 'sets': [
        gb.set_('w-4-rivieren', 'Rivieren', riv_ids, 'De grote rivieren van de wereld.', VB),
        gb.set_('w-4-zeeen', 'Zeeën en golven', zee_ids, 'Zeeën, golven en baaien.', VB),
        gb.set_('w-4-meren', 'Meren', meer_ids, 'De grote meren van de wereld.', VB),
        gb.set_('w-4-bergen', 'Gebergtes', [i for i in berg_ids if i], 'De grote gebergtes en hooglanden.', VB),
        gb.set_('w-4-gebieden', 'Woestijnen en landschappen', [i for i in woest_ids if i], 'Woestijnen, regenwouden en vlaktes.', VB),
        gb.set_('w-4-eilanden', 'Eilanden en schiereilanden', [i for i in eil_ids if i], 'Grote eilanden en schiereilanden.', VB),
        dict(gb.set_('w-4-waarom', 'Waarom ligt het daar?', [w['id'] for w in WAAROM_W], 'Waarom regent het niet in de Sahara? En waarom beeft de aarde in Japan?', VB), waarom=WAAROM_W)]},
    {'nr': 5, 'naam': 'Verenigde Staten', 'sets': [
        gb.set_('w-5-staten', 'De 50 staten', staat_ids, 'Alle staten van de Verenigde Staten.', vs_kader),
        gb.set_('w-5-steden', 'Steden in de VS', vs_ids, 'De bekende steden van de Verenigde Staten.', vs_kader)]},
]
from waarom_lagen import voeg_toe   # grote ronde 23-12: waaromvragen in elke laag
voeg_toe(gb.lagen, 'w', lambda sid, n, ids, u: gb.set_(sid, n, ids, u))
gb.schrijf()
