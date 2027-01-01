"""Bouwt data/eu.js: Europa met landen, hoofdsteden, steden, zeeën, meren, rivieren, gebergtes, eilanden en dieper per land."""
import math
from shapely.geometry import box, Polygon
from shapely.ops import unary_union
import geo, bouw
from bouw import Gebied, stad_id, landnaam
from plaatsen_nl import slug

LW_LAND = {"Bahama's": 'de', 'Centraal-Afrikaanse Republiek': 'de', 'Comoren': 'de', 'Dominicaanse Republiek': 'de', 'Filipijnen': 'de', 'Marshalleilanden': 'de', 'Salomonseilanden': 'de', 'Seychellen': 'de', 'Verenigd Koninkrijk': 'het', 'Verenigde Arabische Emiraten': 'de', 'Verenigde Staten': 'de'}

def met_lw(naam):
    return (LW_LAND[naam] + ' ' + naam) if naam in LW_LAND else naam


# ---------- projectie: Lambert (gelijk oppervlak) rond 10°O 52°N, ongeveer 1000 breed ----------
LON0, LAT0 = 10, 52
RAND = (-25, 34, 45, 71.5)  # lon/lat die zeker in beeld moeten
f1 = geo.maak_laea(LON0, LAT0, 1, 0, 0)
pts = [f1(RAND[0] + (RAND[2] - RAND[0]) * i / 40, lat) for i in range(41) for lat in (RAND[1], RAND[3])] + \
      [f1(lon, RAND[1] + (RAND[3] - RAND[1]) * i / 40) for i in range(41) for lon in (RAND[0], RAND[2])]
minx = min(p[0] for p in pts); maxx = max(p[0] for p in pts); miny = min(p[1] for p in pts); maxy = max(p[1] for p in pts)
S = 1000 / (maxx - minx)
proj = geo.maak_laea(LON0, LAT0, S, -minx * S, -miny * S)
VB = [0, 0, 1000, round((maxy - miny) * S)]
KLIP = box(-32, 27, 75, 82)  # lon/lat-kader waarbinnen we alles knippen
gb = Gebied('eu', 'Europa', proj, VB)
TOL = 0.9

# ---------- landen ----------
REGIO = {
    'West-Europa': ['NLD', 'BEL', 'LUX', 'FRA', 'GBR', 'IRL', 'DEU', 'MCO'],
    'Noord-Europa': ['NOR', 'SWE', 'FIN', 'DNK', 'ISL', 'EST', 'LVA', 'LTU'],
    'Midden-Europa': ['DEU', 'POL', 'CZE', 'SVK', 'AUT', 'CHE', 'LIE', 'HUN', 'SVN'],
    'Zuid-Europa': ['PRT', 'ESP', 'AND', 'ITA', 'SMR', 'VAT', 'MLT', 'GRC', 'CYP'],
    'Zuidoost-Europa': ['HRV', 'BIH', 'SRB', 'MNE', 'KOS', 'MKD', 'ALB', 'BGR', 'ROU', 'MDA', 'TUR'],
    'Oost-Europa': ['RUS', 'BLR', 'UKR', 'MDA', 'EST', 'LVA', 'LTU', 'GEO', 'ARM', 'AZE'],
}
BUURLANDEN = ['NLD', 'BEL', 'DEU', 'LUX', 'FRA', 'GBR', 'DNK']
SAMEN = {'CYN': 'CYP', 'ALD': 'FIN'}
alle = sorted({a for v in REGIO.values() for a in v})
geoms = {}
for f in geo.laad('ne_10m_admin_0_countries'):
    p = f['properties']; a3 = SAMEN.get(p['ADM0_A3'], p['ADM0_A3'])
    if a3 in alle:
        from shapely.geometry import shape
        g = shape(f['geometry']).buffer(0).intersection(KLIP)
        geoms[a3] = geoms[a3].union(g) if a3 in geoms else g
        if p['ADM0_A3'] == a3:
            geoms.setdefault('_p_' + a3, p)
geoms['RUS'], geoms['UKR'] = bouw.krim_bij_oekraine(geoms['RUS'], geoms['UKR'])
TIPS = {
    'ITA': 'Italië heeft de vorm van een laars.', 'NOR': 'Een lang land langs de kust, vol fjorden.', 'CHE': 'Midden in de Alpen, zonder zee.',
    'GBR': 'Engeland, Schotland, Wales en Noord-Ierland samen.', 'RUS': 'Het grootste land ter wereld; je ziet hier alleen het Europese deel.',
    'TUR': 'Een klein stukje ligt in Europa, de rest in Azië. Istanbul ligt op de grens.', 'DNK': 'Jutland en een heleboel eilanden.',
    'LUX': 'Klein land tussen België, Duitsland en Frankrijk.', 'VAT': 'Het kleinste land ter wereld, midden in Rome.',
    'ISL': 'Eiland met vulkanen en gletsjers.', 'GRC': 'Vasteland met heel veel eilanden.', 'ESP': 'Samen met Portugal het Iberisch Schiereiland.',
}
from feiten_eu import LAND as FEIT_LAND, HOOFDSTAD as FEIT_HFD
ontbreekt = [a for a in alle if not TIPS.get(a) and a not in FEIT_LAND]
assert not ontbreekt, 'geen feitzin voor land: ' + ', '.join(ontbreekt)
TIPS = {**FEIT_LAND, **TIPS}
land_id = {}
for a3 in alle:
    p = geoms['_p_' + a3]
    land_id[a3] = gb.poly('land:' + a3, landnaam(p), 'land', geoms[a3], TOL, punt_als_klein=45, tip=TIPS.get(a3))

# ---------- basiskaart ----------
def linemerge_veilig(g):
    from shapely.geometry import MultiLineString, LineString
    from shapely.ops import linemerge
    ls = [x for x in getattr(g, 'geoms', [g]) if isinstance(x, (LineString, MultiLineString))]
    flat = []
    for x in ls:
        flat += list(getattr(x, 'geoms', [x]))
    return linemerge(flat) if flat else g

landen_samen = unary_union([geoms[a] for a in alle])
from shapely.geometry import shape
wereldland = unary_union([shape(f['geometry']).buffer(0) for f in geo.laad('ne_50m_land')]).intersection(box(-45, 5, 95, 85))
gb.basislaag('buur', wereldland.difference(landen_samen.buffer(0.02)), 1.2)
gb.basislaag('land', landen_samen, TOL)
gedeeld = []
for i, a in enumerate(alle):
    for b in alle[i + 1:]:
        if geoms[a].intersects(geoms[b]):
            x = geoms[a].boundary.intersection(geoms[b].boundary)
            if not x.is_empty:
                gedeeld.append(x)
grenzen = linemerge_veilig(unary_union(gedeeld))
gb.basislaag('grens', grenzen, 0.8, lijn=True)
meren_basis = unary_union([shape(f['geometry']).buffer(0) for f in geo.laad('ne_10m_lakes') if f['properties']['scalerank'] <= 4]).intersection(KLIP)
gb.basislaag('meer', meren_basis, 0.8)

# ---------- hoofdsteden ----------
H = bouw.hoofdsteden()
hfd_id = {}
for a3 in alle:
    if a3 in H:
        nl, lon, lat, eng, _ = H[a3]
        hfd_id[a3] = gb.punt(stad_id(nl, a3), nl, 'hoofdstad', lon, lat, hv=land_id[a3], tip='Hoofdstad van ' + met_lw(gb.items[land_id[a3]]['n']) + '.' + (' ' + FEIT_HFD[a3] if a3 in FEIT_HFD else ''))

# ---------- grote steden (geen hoofdstad) ----------
HANDMATIG = {'Aachen': (6.08, 50.78), 'Kortrijk': (3.27, 50.83), 'Leuven': (4.70, 50.88), 'Mechelen': (4.48, 51.03), 'Oostende': (2.92, 51.23), 'Hasselt': (5.338, 50.930)}   # Hasselt: Natural Earth ligt 11 km naast de stad (controle 1-1-2027)


def stad(eng, a3, nl=None, cat='plaats', tip=None):
    p = bouw.zoek_stad(eng, a3) if eng not in HANDMATIG else {'LONGITUDE': HANDMATIG[eng][0], 'LATITUDE': HANDMATIG[eng][1]}
    if not p:
        return None
    nl = nl or bouw.STADNAAM.get(eng) or eng
    i = stad_id(nl, a3)
    if i in gb.items:
        return i
    return gb.punt(i, nl, cat, p['LONGITUDE'], p['LATITUDE'], tip=tip)

GROTE = [('Barcelona', 'ESP'), ('Milan', 'ITA', 'Milaan'), ('Munich', 'DEU', 'München'), ('Hamburg', 'DEU'), ('Frankfurt', 'DEU'),
         ('Cologne', 'DEU', 'Keulen'), ('Manchester', 'GBR'), ('Liverpool', 'GBR'), ('Glasgow', 'GBR'), ('Edinburgh', 'GBR'),
         ('Marseille', 'FRA'), ('Lyon', 'FRA'), ('Naples', 'ITA', 'Napels'), ('Venice', 'ITA', 'Venetië'), ('Florence', 'ITA'),
         ('Turin', 'ITA', 'Turijn'), ('Porto', 'PRT'), ('Seville', 'ESP', 'Sevilla'), ('Valencia', 'ESP'), ('Antwerpen', 'BEL', 'Antwerpen'),
         ('Istanbul', 'TUR'), ('St. Petersburg', 'RUS', 'Sint-Petersburg'), ('Göteborg', 'SWE', 'Göteborg'), ('Bergen', 'NOR'),
         ('Kraków', 'POL', 'Krakau'), ('Gdansk', 'POL', 'Gdańsk'), ('Zürich', 'CHE', 'Zürich'), ('Geneva', 'CHE', 'Genève'),
         ('Salzburg', 'AUT'), ('Thessaloniki', 'GRC'), ('Odesa', 'UKR', 'Odesa'), ('Birmingham', 'GBR'), ('Nice', 'FRA', 'Nice'),
         ('Bordeaux', 'FRA'), ('Málaga', 'ESP', 'Málaga'), ('Düsseldorf', 'DEU', 'Düsseldorf')]
grote_ids = []
for t in GROTE:
    i = stad(t[0], t[1], t[2] if len(t) > 2 else None)
    if i:
        grote_ids.append(i)

# ---------- zeeën, oceanen, zeestraten ----------
def zee(id_, nl, eng, kader=None, tip=None):
    try:
        g = bouw.zee_geom(eng if isinstance(eng, (list, tuple)) else [eng], kader)
    except AssertionError:
        print('  ! zee niet gevonden:', eng); return None
    return gb.poly('zee:' + id_, nl, 'zee', g.intersection(KLIP), TOL, punt_als_klein=4, tip=tip)

# De Middellandse Zee met al haar deelzeeën: een tik in de Adriatische of de Balearische Zee is ook de Middellandse Zee (controle 1-1-2027).
# Zo overlappen ze met de losse zeeën, en telt een tik daar als goed bij de Middellandse Zee (veld ov).
MIDDELLANDSE = ['Mediterranean Sea', 'Balearic Sea', 'Alboran Sea', 'Golfe du Lion', 'Ligurian Sea', 'Tyrrhenian Sea', 'Adriatic Sea', 'Ionian Sea', 'Aegean Sea', 'Sea of Crete', 'Gulf of Gabès', 'Gulf of Sidra']
ZEEEN = [
    ('noordzee', 'Noordzee', ['North Sea']), ('oostzee', 'Oostzee', ['Baltic Sea']), ('middellandse-zee', 'Middellandse Zee', MIDDELLANDSE),
    ('zwarte-zee', 'Zwarte Zee', ['Black Sea']), ('kaspische-zee', 'Kaspische Zee', ['Caspian Sea'], 'Het grootste meer ter wereld, al heet het een zee.'),
    ('noorse-zee', 'Noorse Zee', ['Norwegian Sea']), ('golf-van-biskaje', 'Golf van Biskaje', ['Bay of Biscay']), ('het-kanaal', 'Het Kanaal', ['English Channel'], 'Tussen Engeland en Frankrijk.'),
    ('ierse-zee', 'Ierse Zee', ['Irish Sea']), ('adriatische-zee', 'Adriatische Zee', ['Adriatic Sea']), ('egeische-zee', 'Egeïsche Zee', ['Aegean Sea']),
    ('tyrreense-zee', 'Tyrreense Zee', ['Tyrrhenian Sea']), ('ionische-zee', 'Ionische Zee', ['Ionian Sea']), ('witte-zee', 'Witte Zee', ['White Sea']),
    ('botnische-golf', 'Botnische Golf', ['Gulf of Bothnia']), ('finse-golf', 'Finse Golf', ['Gulf of Finland']), ('skagerrak', 'Skagerrak', ['Skagerrak']),
    ('kattegat', 'Kattegat', ['Kattegat']), ('zee-van-azov', 'Zee van Azov', ['Sea of Azov']), ('ligurische-zee', 'Ligurische Zee', ['Ligurian Sea']),
    ('straat-van-gibraltar', 'Straat van Gibraltar', ['Strait of Gibraltar'], 'Tussen Europa en Afrika.'), ('bosporus', 'Bosporus', ['Bosporus'], 'Bij Istanbul, tussen Europa en Azië.'),
    ('waddenzee', 'Waddenzee', ['Waddenzee']),
]
zee_ids = []
for z in ZEEEN:
    i = zee(z[0], z[1], z[2], tip=z[3] if len(z) > 3 else None)
    if i:
        zee_ids.append(i)
oceaan = []
i = zee('atlantische-oceaan', 'Atlantische Oceaan', ['North Atlantic Ocean'], kader=box(-32, 30, 5, 66)); oceaan.append(i)
i = zee('noordelijke-ijszee', 'Noordelijke IJszee', ['Arctic Ocean', 'Barents Sea'], kader=box(-32, 66, 75, 82)); oceaan.append(i)
zee_ids = [i for i in oceaan if i] + zee_ids

# ---------- meren ----------
MEREN = [('bodenmeer', 'Bodenmeer', ['Bodensee']), ('meer-van-geneve', 'Meer van Genève', ['Lake Geneva']), ('gardameer', 'Gardameer', ['Lago di Garda']),
         ('comomeer', 'Comomeer', ['Lago di Como']), ('ladogameer', 'Ladogameer', ['Lake Ladoga'], 'Het grootste meer van Europa.'), ('onegameer', 'Onegameer', ['Lake Onega']),
         ('vanern', 'Vänern', ['Vänern']), ('vattern', 'Vättern', ['Vättern']), ('balatonmeer', 'Balatonmeer', ['Lake Balaton']), ('loch-ness', 'Loch Ness', ['Loch Ness']),
         ('peipusmeer', 'Peipusmeer', ['Lake Peipus']), ('saimaa', 'Saimaameer', ['Lake Saimaa'])]
meer_ids = []
for m in MEREN:
    try:
        g = bouw.meer_geom(m[2])
    except AssertionError:
        print('  ! meer niet gevonden', m); continue
    meer_ids.append(gb.poly('meer:' + m[0], m[1], 'zee', g, 0.4, punt_als_klein=3, tip=m[3] if len(m) > 3 else None))

# ---------- rivieren ----------
RIVIEREN = [('rijn', 'Rijn', ['Rhine', 'Rhein', 'Rhin'], 'Van Zwitserland via Duitsland naar Nederland.'), ('maas', 'Maas', ['Maas', 'Meuse']), ('schelde', 'Schelde', ['Schelde', 'Escaut']),
            ('seine', 'Seine', ['Seine'], 'Stroomt door Parijs.'), ('loire', 'Loire', ['Loire']), ('rhone', 'Rhône', ['Rhône', 'Rhne']), ('garonne', 'Garonne', ['Garonne']),
            ('donau', 'Donau', ['Danube', 'Donau'], 'Stroomt door vier hoofdsteden: Wenen, Bratislava, Boedapest en Belgrado.'), ('elbe', 'Elbe', ['Elbe']), ('oder', 'Oder', ['Oder']),
            ('weichsel', 'Weichsel', ['Vistula']), ('theems', 'Theems', ['Thames'], 'Stroomt door Londen.'), ('po', 'Po', ['Po']), ('taag', 'Taag', ['Tejo', 'Tajo', 'Tagus']),
            ('ebro', 'Ebro', ['Ebro']), ('douro', 'Douro', ['Duero', 'Douro']), ('dnjepr', 'Dnjepr', ['Dnipro', 'Dnepre', 'Dnieper']), ('wolga', 'Wolga', ['Volga'], 'De langste rivier van Europa.'),
            ('don', 'Don', ['Don']), ('dnjestr', 'Dnjestr', ['Dniester']), ('moezel', 'Moezel', ['Mosel', 'Moselle']), ('main', 'Main', ['Main']), ('tiber', 'Tiber', ['Tiber', 'Tevere'], 'Stroomt door Rome.'),
            ('weser', 'Weser', ['Weser']), ('shannon', 'Shannon', ['Shannon'])]
riv_ids = []
for r in RIVIEREN:
    try:
        g = bouw.rivier_geom(r[2], KLIP)
    except AssertionError:
        print('  ! rivier niet gevonden', r); continue
    riv_ids.append(gb.lijn('rivier:' + r[0], r[1], 'water', g, 0.6, tip=r[3] if len(r) > 3 else None))
gb.basislaag('rivier', unary_union([bouw.rivier_geom(r[2], KLIP) for r in RIVIEREN if r[0] in ('rijn', 'donau', 'wolga', 'dnjepr', 'elbe', 'po', 'rhone', 'seine', 'loire', 'weichsel', 'maas', 'oder')]), 0.8, lijn=True)

# ---------- gebergtes en gebieden ----------
def regio(id_, nl, eng, cat='gebied', tip=None):
    try:
        g = eng if hasattr(eng, 'geom_type') else bouw.regio_geom(eng if isinstance(eng, (list, tuple)) else [eng])
    except AssertionError:
        print('  ! gebied niet gevonden', eng); return None
    return gb.poly(id_, nl, cat, g.intersection(KLIP), 0.6, punt_als_klein=2, tip=tip)

# Schotse Hooglanden: Natural Earth kent alleen de Grampians (een smalle strook). In de atlas is het heel Schotland ten noorden van de lijn
# Helensburgh-Stonehaven (de Highland Boundary Fault), alleen het vasteland (controle 1-1-2027).
_gb_vast = max(getattr(geoms['GBR'], 'geoms', [geoms['GBR']]), key=lambda x: x.area)
HOOG_SCHOTLAND = _gb_vast.intersection(Polygon([(-4.75, 55.98), (-2.2, 56.96), (-1.6, 57.7), (-3.0, 58.75), (-6.5, 58.75), (-7.0, 56.6), (-5.9, 55.7)])).buffer(0)
BERGEN = [('alpen', 'Alpen', 'ALPS', 'Het hoogste gebergte van West-Europa, met de Mont Blanc.'), ('pyreneeen', 'Pyreneeën', 'PYRENEES', 'Grens tussen Spanje en Frankrijk.'),
          ('karpaten', 'Karpaten', 'CARPATHIAN MOUNTAINS'), ('apennijnen', 'Apennijnen', 'APPENNINI', 'De ruggengraat van Italië.'), ('scandinavisch-hoogland', 'Scandinavisch Hoogland', 'KJØLEN MOUNTAINS'),
          ('oeral', 'Oeral', 'URAL MOUNTAINS', 'De oostgrens van Europa.'), ('kaukasus', 'Kaukasus', 'CAUCASUS MTS.'), ('balkangebergte', 'Balkangebergte', 'Balkan Mts.'),
          ('dinarische-alpen', 'Dinarische Alpen', 'Dinaric Alps'), ('ardennen', 'Ardennen', 'Ardennes'), ('vogezen', 'Vogezen', 'Vosges'), ('jura', 'Jura', 'Jura'),
          ('harz', 'Harz', 'Harz'), ('ertsgebergte', 'Ertsgebergte', 'Erzgebirge'), ('massif-central', 'Centraal Massief', 'Massif Central'), ('schotse-hooglanden', 'Schotse Hooglanden', HOOG_SCHOTLAND),
          ('cantabrisch-gebergte', 'Cantabrisch Gebergte', 'Cord. Cantábrica'), ('tatra', 'Tatra', 'Tatra Mts.'), ('pindus', 'Pindus', 'Pindus Mts.')]
berg_ids = [regio('berg:' + b[0], b[1], b[2], tip=b[3] if len(b) > 3 else None) for b in BERGEN]
EILANDEN = [('groot-brittannie', 'Groot-Brittannië', 'GREAT BRITAIN'), ('ierland-eiland', 'Ierland (eiland)', 'IRELAND'), ('sicilie', 'Sicilië', 'Sicilia'), ('sardinie', 'Sardinië', 'Sardegna'),
            ('corsica', 'Corsica', 'Corse'), ('kreta', 'Kreta', 'Crete'), ('mallorca', 'Mallorca', 'Mallorca'), ('balearen', 'Balearen', 'Balearic Islands'), ('faeroer', 'Faeröer', 'Føroyar'),
            ('shetland', 'Shetlandeilanden', 'Shetland Is.'), ('orkney', 'Orkney-eilanden', 'Orkney Is.'), ('hebriden', 'Hebriden', 'Outer Hebrides'), ('gotland', 'Gotland', 'Gotland'),
            ('lofoten', 'Lofoten', 'Lofoten'), ('azoren', 'Azoren', 'AÇORES'), ('madeira', 'Madeira', 'Madeira'), ('cycladen', 'Cycladen', 'Cyclades'), ('rhodos', 'Rhodos', 'Rhodes'),
            ('nova-zembla', 'Nova Zembla', 'NOVAYA ZEMLYA', 'Hier overwinterden Willem Barentsz en zijn mannen in 1596.'), ('seeland', 'Seeland', 'Zealand')]
eiland_ids = [regio('eiland:' + e[0], e[1], e[2], tip=e[3] if len(e) > 3 else None) for e in EILANDEN]
SCHIER = [('iberisch-schiereiland', 'Iberisch Schiereiland', 'PENÍNSULA IBÉRICA'), ('scandinavie', 'Scandinavisch Schiereiland', 'SCANDINAVIA'), ('balkan', 'Balkan', 'BALKAN PEN.'),
          ('jutland', 'Jutland', 'JUTLAND'), ('krim', 'Krim', 'CRIMEA'), ('kola', 'Kola', 'KOLA PENINSULA'), ('peloponnesos', 'Peloponnesos', 'Pelopónnisos'), ('bretagne', 'Bretagne', 'Bretagne'),
          ('normandie', 'Normandië', 'Normandie'), ('lapland', 'Lapland', 'LAPLAND'), ('anatolie', 'Anatolië', 'ANATOLIA'), ('riviera', 'Rivièra', 'Riviera'), ('dalmatie', 'Dalmatië', 'Dalmatia'),
          ('poesta', 'Poesta', 'Alföld', 'De grote vlakte van Hongarije.'), ('donaudelta', 'Donaudelta', 'Danube Delta')]
schier_ids = [regio('gebied:' + s[0], s[1], s[2], tip=s[3] if len(s) > 3 else None) for s in SCHIER]

# ---------- dieper per land ----------
DIEPER = {
    'DEU': ['Berlin', 'Hamburg', 'Munich', 'Cologne', 'Frankfurt', 'Stuttgart', 'Düsseldorf', 'Dortmund', 'Essen', 'Leipzig', 'Bremen', 'Dresden', 'Hannover', 'Nuremberg', 'Aachen', 'Münster', 'Kiel', 'Rostock', 'Bonn', 'Duisburg'],
    'BEL': ['Brussels', 'Antwerpen', 'Gent', 'Brugge', 'Liège', 'Charleroi', 'Leuven', 'Namur', 'Mons', 'Hasselt', 'Oostende', 'Mechelen', 'Kortrijk', 'Arlon'],
    'FRA': ['Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice', 'Nantes', 'Strasbourg', 'Bordeaux', 'Lille', 'Rennes', 'Le Havre', 'Brest', 'Calais', 'Dijon', 'Grenoble', 'Montpellier', 'Reims'],
    'GBR': ['London', 'Birmingham', 'Manchester', 'Liverpool', 'Leeds', 'Newcastle', 'Glasgow', 'Edinburgh', 'Cardiff', 'Belfast', 'Bristol', 'Dover', 'Southampton', 'Aberdeen', 'Plymouth', 'Cambridge', 'Oxford'],
    'ESP': ['Madrid', 'Barcelona', 'Valencia', 'Seville', 'Bilbao', 'Málaga', 'Zaragoza', 'Granada', 'Palma', 'Alicante', 'Santiago de Compostela', 'Cordoba'],
    'ITA': ['Rome', 'Milan', 'Naples', 'Turin', 'Venice', 'Florence', 'Genoa', 'Bologna', 'Palermo', 'Pisa', 'Bari', 'Verona'],
}
NLNAAM = {'Munich': 'München', 'Cologne': 'Keulen', 'Nuremberg': 'Neurenberg', 'Liège': 'Luik', 'Namur': 'Namen', 'Mons': 'Bergen', 'Strasbourg': 'Straatsburg', 'Lille': 'Rijsel',
          'London': 'Londen', 'Seville': 'Sevilla', 'Milan': 'Milaan', 'Naples': 'Napels', 'Turin': 'Turijn', 'Venice': 'Venetië', 'Genoa': 'Genua', 'Hannover': 'Hannover',
          'Aachen': 'Aken', 'Cordoba': 'Córdoba', 'Palma': 'Palma de Mallorca', 'Florence': 'Florence', 'Dover': 'Dover', 'Brugge': 'Brugge', 'Gent': 'Gent', 'Arlon': 'Aarlen'}
dieper = {}
for a3, lijst in DIEPER.items():
    ids = []
    for eng in lijst:
        hid = hfd_id.get(a3)
        if hid and eng not in HANDMATIG and bouw.zoek_stad(eng, a3) and bouw.zoek_stad(eng, a3)['FEATURECLA'].startswith('Admin-0 capital'):
            ids.append(hid); continue
        i = stad(eng, a3, NLNAAM.get(eng) or bouw.STADNAAM.get(eng))
        if i:
            ids.append(i)
    dieper[a3] = ids

# Duitse deelstaten en Belgische provincies
deel = {'DEU': [], 'BEL': []}
NLDEEL = {'Bayern': 'Beieren', 'Nordrhein-Westfalen': 'Noordrijn-Westfalen', 'Niedersachsen': 'Nedersaksen', 'Hessen': 'Hessen', 'Sachsen': 'Saksen',
          'Sachsen-Anhalt': 'Saksen-Anhalt', 'Thüringen': 'Thüringen', 'Rheinland-Pfalz': 'Rijnland-Palts', 'Saarland': 'Saarland', 'Baden-Württemberg': 'Baden-Württemberg',
          'Schleswig-Holstein': 'Sleeswijk-Holstein', 'Mecklenburg-Vorpommern': 'Mecklenburg-Voor-Pommeren', 'Brandenburg': 'Brandenburg', 'Berlin': 'Berlijn (deelstaat)',
          'Hamburg': 'Hamburg (deelstaat)', 'Bremen': 'Bremen (deelstaat)',
          'Antwerpen': 'Antwerpen (provincie)', 'Limburg': 'Limburg (België)', 'Oost-Vlaanderen': 'Oost-Vlaanderen', 'West-Vlaanderen': 'West-Vlaanderen', 'Vlaams Brabant': 'Vlaams-Brabant',
          'Brabant Wallon': 'Waals-Brabant', 'Hainaut': 'Henegouwen', 'Liège': 'Luik (provincie)', 'Luxembourg': 'Luxemburg (België)', 'Namur': 'Namen (provincie)', 'Bruxelles': 'Brussels Gewest'}
for f in geo.laad('ne_10m_admin_1_states_provinces'):
    p = f['properties']; a3 = p['adm0_a3']
    if a3 in deel:
        n = p['name']; nl = NLDEEL.get(n) or NLDEEL.get(p.get('name_nl') or '') or p.get('name_nl') or n
        nl = {'Luik': 'Luik (provincie)', 'Namen': 'Namen (provincie)'}.get(nl, nl)
        deel[a3].append(gb.poly('regio:%s:%s' % (bouw.iso2(a3), slug(nl)), nl, 'land', shape(f['geometry']).buffer(0), 0.3, punt_als_klein=1.5))

from waarom_eu import WAAROM as WAAROM_EU   # ronde 5
from waarom_eu_water import WAAROM as WAAROM_EU3   # grote ronde 22-12: waarom bij steden en water
from kaartlezen_eu import KAARTLEZEN_EU   # grote ronde 22-12: kaartvaardighedenlijn groep 7-8
from thema_eu import THEMA as THEMA_EU   # grote ronde 23-12: thematische kaarten
# ---------- lagen ----------
vb = VB
land_regio = lambda r: [land_id[a] for a in REGIO[r]]
lagen = [
    {'nr': 1, 'naam': 'Landen', 'sets': [gb.set_('eu-1-buren', 'Nederland en de buren', [land_id[a] for a in BUURLANDEN], 'Begin dichtbij: Nederland en de landen eromheen.')] +
        [gb.set_('eu-1-' + slug(r), r, land_regio(r), 'De landen van ' + r + '.') for r in REGIO] +
        [gb.set_('eu-1-alle', 'Alle landen van Europa', [land_id[a] for a in alle], 'Alle landen door elkaar.', vb)]},
    {'nr': 2, 'naam': 'Hoofdsteden', 'sets': [gb.set_('eu-2-buren', 'Hoofdsteden dichtbij', [hfd_id[a] for a in BUURLANDEN if a in hfd_id], 'Amsterdam, Brussel, Berlijn, Parijs, Londen en meer.')] +
        [gb.set_('eu-2-' + slug(r), 'Hoofdsteden ' + r, [hfd_id[a] for a in REGIO[r] if a in hfd_id], 'De hoofdsteden van ' + r + '.') for r in REGIO] +
        [gb.set_('eu-2-alle', 'Alle hoofdsteden van Europa', [hfd_id[a] for a in alle if a in hfd_id], 'Alle hoofdsteden door elkaar.', vb)]},
    {'nr': 3, 'naam': 'Steden en water', 'sets': [
        gb.set_('eu-3-steden', 'Grote steden', grote_ids, 'Bekende steden die geen hoofdstad van een land zijn.'),
        gb.set_('eu-3-zeeen', 'Zeeën en oceanen', zee_ids, 'Oceanen, zeeën, golven en zeestraten rond Europa.', vb),
        gb.set_('eu-3-meren', 'Meren', meer_ids, 'De bekendste meren van Europa.'),
        gb.set_('eu-3-rivieren', 'Rivieren', riv_ids, 'De grote rivieren van Europa.'),
        dict(gb.set_('eu-3-waarom', 'Waarom is het zo?', [w['id'] for w in WAAROM_EU3], 'Waarom is Antwerpen een haven? En waarom heeft Sint-Petersburg zoveel bruggen?', vb), waarom=WAAROM_EU3)]},
    {'nr': 4, 'naam': 'Gebergtes en gebieden', 'sets': [
        gb.set_('eu-4-bergen', 'Gebergtes', [i for i in berg_ids if i], 'Van de Alpen tot de Oeral.'),
        gb.set_('eu-4-eilanden', 'Eilanden', [i for i in eiland_ids if i], 'Grote en bekende eilanden.'),
        gb.set_('eu-4-gebieden', 'Schiereilanden en streken', [i for i in schier_ids if i], 'Schiereilanden, vlaktes en streken.'),
        dict(gb.set_('eu-4-waarom', 'Waarom ligt het daar?', [w['id'] for w in WAAROM_EU], 'Waarom heeft Noorwegen fjorden? En waarom ligt Venetië in het water?', vb), waarom=WAAROM_EU),
        dict(gb.set_('eu-4-kaart', 'Kaart lezen in Europa', [w['id'] for w in KAARTLEZEN_EU], 'Windrichting, schaal, legenda, soorten kaarten en het register van de atlas.', vb),
             waarom=[{k: w[k] for k in ('id', 'v', 'a', 'f', 'u', 'van') if k in w} for w in KAARTLEZEN_EU], vraagsoort='kaart'),
        dict(gb.set_('eu-4-thema', 'Thematische kaarten van Europa', [w['id'] for w in THEMA_EU], 'Hoogte, klimaat, regen, bevolking en landgebruik in Europa.', vb),
             waarom=[{k: w[k] for k in ('id', 'v', 'a', 'f', 'u')} for w in THEMA_EU], vraagsoort='kaart')]},
    {'nr': 5, 'naam': 'Dieper per land', 'sets': [
        gb.set_('eu-5-de-staten', 'Duitsland: deelstaten', deel['DEU'], 'De 16 deelstaten van Duitsland.'),
        gb.set_('eu-5-de', 'Duitsland: steden', dieper['DEU'], 'De bekende steden van Duitsland.'),
        gb.set_('eu-5-be-prov', 'België: provincies en Brussel', deel['BEL'], 'De provincies van België en het Brussels Gewest.'),
        gb.set_('eu-5-be', 'België: steden', dieper['BEL'], 'De bekende steden van België.'),
        gb.set_('eu-5-fr', 'Frankrijk: steden', dieper['FRA'], 'De bekende steden van Frankrijk.'),
        gb.set_('eu-5-gb', 'Verenigd Koninkrijk: steden', dieper['GBR'], 'Steden in Engeland, Schotland, Wales en Noord-Ierland.'),
        gb.set_('eu-5-es', 'Spanje: steden', dieper['ESP'], 'De bekende steden van Spanje.'),
        gb.set_('eu-5-it', 'Italië: steden', dieper['ITA'], 'De bekende steden van Italië.')]},
]
from waarom_lagen import voeg_toe   # grote ronde 23-12: waaromvragen in elke laag
voeg_toe(lagen, 'eu', lambda sid, n, ids, u: gb.set_(sid, n, ids, u, vb))
gb.lagen = lagen
gb.schrijf()
