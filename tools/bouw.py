"""Gedeelde bouwstenen voor de gebieden Europa en Wereld: landen, hoofdsteden, steden, zeeën, rivieren, gebergtes."""
import json, os, math, re
from shapely.geometry import shape, Point, Polygon, MultiPolygon, LineString, MultiLineString, box
from shapely.ops import unary_union, linemerge
import geo
from plaatsen_nl import slug

HIER = os.path.dirname(__file__)

# id blijft gelijk als de naam verandert (voortgang, meldingen en klaslijsten gebruiken de id)
ID_VAST = {'Kaboel': 'kabul'}

# Nederlandse namen die we zelf vastleggen (Natural Earth heeft soms een rare of verouderde naam)
LANDNAAM = {
    'GBR': 'Verenigd Koninkrijk', 'CZE': 'Tsjechië', 'MKD': 'Noord-Macedonië', 'BIH': 'Bosnië en Herzegovina', 'BLR': 'Belarus',
    'MDA': 'Moldavië', 'RUS': 'Rusland', 'CHN': 'China', 'VAT': 'Vaticaanstad', 'KOS': 'Kosovo', 'IRL': 'Ierland', 'ISL': 'IJsland',
    'USA': 'Verenigde Staten', 'COD': 'Congo-Kinshasa', 'COG': 'Congo-Brazzaville', 'CIV': 'Ivoorkust', 'CAF': 'Centraal-Afrikaanse Republiek',
    'PRK': 'Noord-Korea', 'KOR': 'Zuid-Korea', 'TLS': 'Oost-Timor', 'SWZ': 'Eswatini', 'CPV': 'Kaapverdië', 'GNQ': 'Equatoriaal-Guinea',
    'SSD': 'Zuid-Soedan', 'SDN': 'Soedan', 'DOM': 'Dominicaanse Republiek', 'ARE': 'Verenigde Arabische Emiraten', 'SAU': 'Saoedi-Arabië',
    'MMR': 'Myanmar', 'PNG': 'Papoea-Nieuw-Guinea', 'SLB': 'Salomonseilanden', 'NZL': 'Nieuw-Zeeland', 'TTO': 'Trinidad en Tobago',
    'KNA': 'Saint Kitts en Nevis', 'VCT': 'Saint Vincent en de Grenadines', 'ATG': 'Antigua en Barbuda', 'STP': 'Sao Tomé en Principe',
    'GRL': 'Groenland', 'TWN': 'Taiwan', 'PSE': 'Palestina', 'ESH': 'Westelijke Sahara', 'SOL': 'Somaliland', 'CYN': 'Noord-Cyprus',
    'FSM': 'Micronesië', 'MHL': 'Marshalleilanden', 'TUR': 'Turkije', 'NLD': 'Nederland', 'BEL': 'België', 'DEU': 'Duitsland', 'FRA': 'Frankrijk',
}
HOOFDSTAD = {  # waar Natural Earth meer dan één hoofdstad kent, of een andere naam gebruikt dan op school
    'NLD': ('Amsterdam', 'Amsterdam'), 'TZA': ('Dodoma', 'Dodoma'), 'BEN': ('Porto-Novo', 'Porto-Novo'), 'ZAF': ('Pretoria', 'Pretoria'),
    'CIV': ('Yamoussoukro', 'Yamoussoukro'), 'BOL': ('Sucre', 'Sucre'), 'MMR': ('Naypyidaw', 'Naypyidaw'), 'LKA': ('Colombo', 'Colombo'),
    'MYS': ('Kuala Lumpur', 'Kuala Lumpur'), 'PHL': ('Manila', 'Manilla'), 'MAR': ('Rabat', 'Rabat'), 'JPN': ('Tokyo', 'Tokio'),
    'NGA': ('Abuja', 'Abuja'), 'CHL': ('Santiago', 'Santiago'), 'ISR': ('Jerusalem', 'Jeruzalem'), 'SWZ': ('Mbabane', 'Mbabane'),
}
STADNAAM = {  # Nederlandse schrijfwijze die op school gebruikt wordt
    'Brussels': 'Brussel', 'Paris': 'Parijs', 'London': 'Londen', 'Lisbon': 'Lissabon', 'Copenhagen': 'Kopenhagen', 'Vienna': 'Wenen',
    'Prague': 'Praag', 'Warsaw': 'Warschau', 'Bucharest': 'Boekarest', 'Athens': 'Athene', 'Moscow': 'Moskou', 'Kiev': 'Kyiv', 'Kyiv': 'Kyiv',
    'Belgrade': 'Belgrado', 'Budapest': 'Boedapest', 'Rome': 'Rome', 'Luxembourg': 'Luxemburg', 'Bern': 'Bern', 'Vaduz': 'Vaduz',
    'Vatican City': 'Vaticaanstad', 'Valletta': 'Valletta', 'Nicosia': 'Nicosia', 'Tallinn': 'Tallinn', 'Riga': 'Riga', 'Vilnius': 'Vilnius',
    'Minsk': 'Minsk', 'Chisinau': 'Chisinau', 'Sofia': 'Sofia', 'Skopje': 'Skopje', 'Tirana': 'Tirana', 'Podgorica': 'Podgorica',
    'Sarajevo': 'Sarajevo', 'Zagreb': 'Zagreb', 'Ljubljana': 'Ljubljana', 'Bratislava': 'Bratislava', 'Berlin': 'Berlijn', 'Oslo': 'Oslo',
    'Stockholm': 'Stockholm', 'Helsinki': 'Helsinki', 'Reykjavík': 'Reykjavik', 'Dublin': 'Dublin', 'Madrid': 'Madrid', 'Andorra': 'Andorra la Vella',
    'Monaco': 'Monaco', 'San Marino': 'San Marino', 'Ankara': 'Ankara', 'Pristina': 'Pristina', 'Mexico City': 'Mexico-Stad', 'Washington, D.C.': 'Washington',
    'Beijing': 'Peking', 'New Delhi': 'New Delhi', 'Cairo': 'Caïro', 'Tokyo': 'Tokio', 'Moskva': 'Moskou', 'Algiers': 'Algiers', 'Tunis': 'Tunis',
    'Tripoli': 'Tripoli', 'Kuwait': 'Koeweit', 'Riyadh': 'Riyad', 'Tehran': 'Teheran', 'Baghdad': 'Bagdad', 'Damascus': 'Damascus', 'Beirut': 'Beiroet',
    'Amman': 'Amman', 'Kabul': 'Kaboel', 'Bangkok': 'Bangkok', 'Hanoi': 'Hanoi', 'Seoul': 'Seoel', 'Pyongyang': 'Pyongyang', 'Jakarta': 'Jakarta',
    'Canberra': 'Canberra', 'Wellington': 'Wellington', 'Ottawa': 'Ottawa', 'Havana': 'Havana', 'Brasília': 'Brasilia', 'Buenos Aires': 'Buenos Aires',
    'Lima': 'Lima', 'Bogota': 'Bogota', 'Bogotá': 'Bogota', 'Caracas': 'Caracas', 'Quito': 'Quito', 'Montevideo': 'Montevideo', 'Asunción': 'Asunción',
    'Paramaribo': 'Paramaribo', 'Georgetown': 'Georgetown', 'Nairobi': 'Nairobi', 'Addis Ababa': 'Addis Abeba', 'Kinshasa': 'Kinshasa', 'Khartoum': 'Khartoem',
    'Dakar': 'Dakar', 'Accra': 'Accra', 'Lusaka': 'Lusaka', 'Harare': 'Harare', 'Luanda': 'Luanda', 'Maputo': 'Maputo', 'Antananarivo': 'Antananarivo',
    'Mogadishu': 'Mogadishu', 'Kampala': 'Kampala', 'Kigali': 'Kigali', 'Windhoek': 'Windhoek', 'Gaborone': 'Gaborone', 'Islamabad': 'Islamabad',
    'Dhaka': 'Dhaka', 'Kathmandu': 'Kathmandu', 'Thimphu': 'Thimphu', 'Ulaanbaatar': 'Ulaanbaatar', 'Taipei': 'Taipei', 'Singapore': 'Singapore',
    'Phnom Penh': 'Phnom Penh', 'Vientiane': 'Vientiane', 'Manila': 'Manilla', 'Doha': 'Doha', 'Abu Dhabi': 'Abu Dhabi', 'Muscat': 'Muscat',
    "Sanaa": 'Sanaa', 'Tbilisi': 'Tbilisi', 'Yerevan': 'Jerevan', 'Baku': 'Bakoe', 'Astana': 'Astana', 'Tashkent': 'Tasjkent', 'Bishkek': 'Bisjkek',
    'Dushanbe': 'Doesjanbe', 'Ashgabat': 'Asjchabad', 'Jerusalem': 'Jeruzalem', 'Naypyidaw': 'Naypyidaw', 'Lomé': 'Lomé', 'Ouagadougou': 'Ouagadougou',
    'Bamako': 'Bamako', 'Niamey': 'Niamey', "N'Djamena": "N'Djamena", 'Nouakchott': 'Nouakchott', 'Freetown': 'Freetown', 'Monrovia': 'Monrovia',
    'Conakry': 'Conakry', 'Bissau': 'Bissau', 'Banjul': 'Banjul', 'Yaounde': 'Yaoundé', 'Yaoundé': 'Yaoundé', 'Libreville': 'Libreville', 'Malabo': 'Malabo',
    'Bangui': 'Bangui', 'Brazzaville': 'Brazzaville', 'Juba': 'Juba', 'Asmara': 'Asmara', 'Djibouti': 'Djibouti', 'Lilongwe': 'Lilongwe', 'Bujumbura': 'Gitega',
    'Gitega': 'Gitega', 'Maseru': 'Maseru', 'Port Louis': 'Port Louis', 'Victoria': 'Victoria', 'Moroni': 'Moroni', 'Praia': 'Praia', 'São Tomé': 'Sao Tomé',
    'Male': 'Malé', 'Dili': 'Dili', 'Port Moresby': 'Port Moresby', 'Suva': 'Suva', 'Honiara': 'Honiara', 'Port Vila': 'Port Vila', 'Apia': 'Apia',
    "Nuku'alofa": "Nuku'alofa", 'Tarawa': 'Tarawa', 'Majuro': 'Majuro', 'Palikir': 'Palikir', 'Melekeok': 'Ngerulmud', 'Funafuti': 'Funafuti', 'Yaren': 'Yaren',
    'Guatemala': 'Guatemala-Stad', 'San Salvador': 'San Salvador', 'Tegucigalpa': 'Tegucigalpa', 'Managua': 'Managua', 'San José': 'San José',
    'Panama City': 'Panama-Stad', 'Kingston': 'Kingston', 'Port-au-Prince': 'Port-au-Prince', 'Santo Domingo': 'Santo Domingo', 'Nassau': 'Nassau',
    'Belmopan': 'Belmopan', 'Port of Spain': 'Port of Spain', 'Bridgetown': 'Bridgetown', 'Castries': 'Castries', 'Roseau': 'Roseau',
    "St. George's": "Saint George's", 'Kingstown': 'Kingstown', 'Basseterre': 'Basseterre', "Saint John's": "Saint John's",
    'Kuala Lumpur': 'Kuala Lumpur', 'Bandar Seri Begawan': 'Bandar Seri Begawan', 'Colombo': 'Colombo', 'Manama': 'Manama', 'Rabat': 'Rabat',
    'Abuja': 'Abuja', 'Santiago': 'Santiago', 'La Paz': 'La Paz', 'Sucre': 'Sucre', 'Dodoma': 'Dodoma', 'Porto-Novo': 'Porto-Novo', 'Pretoria': 'Pretoria',
    'Yamoussoukro': 'Yamoussoukro', 'Mbabane': 'Mbabane', 'Hargeysa': 'Hargeisa', 'Laayoune': 'El Aaiún', 'Ramallah': 'Ramallah',
}


STIP_BIJ = {'land:KIR': (172.98, 1.42)}


def krim_bij_oekraine(rus, ukr):
    """Natural Earth tekent de Krim bij Rusland (de feitelijke situatie). Op school en internationaal hoort hij bij Oekraïne."""
    krim = rus.intersection(box(32.0, 44.2, 36.65, 46.25))
    return rus.difference(krim), ukr.union(krim).buffer(0)


def sahara_bij_sah(mar, sah):
    """Natural Earth tekent het door Marokko bestuurde deel van de Westelijke Sahara bij Marokko. In de atlas hoort alles ten zuiden
    van de grens op 27 graden 40 minuten noord bij de Westelijke Sahara, ook El Aaiún en Dakhla (controle 1-1-2027)."""
    zuid = mar.intersection(box(-18.5, 20.5, -8.66, 27.667))
    return mar.difference(zuid).buffer(0), sah.union(zuid).buffer(0)


def lees_landen(naam_bron, filter_):
    uit = {}
    for f in geo.laad(naam_bron):
        p = f['properties']; a3 = p['ADM0_A3']
        if not filter_(p):
            continue
        uit[a3] = {'p': p, 'geom': shape(f['geometry']).buffer(0)}
    return uit


def landnaam(p):
    a3 = p['ADM0_A3']
    if a3 in LANDNAAM:
        return LANDNAAM[a3]
    n = p.get('NAME_NL') or p['NAME']
    return re.sub(r'\s+whoop.*$', '', n)


def hoofdsteden():
    """ADM0_A3 -> (Nederlandse naam, lengte, breedte, engelse naam)"""
    per = {}
    for f in geo.laad('ne_10m_populated_places'):
        p = f['properties']
        if not p['FEATURECLA'].startswith('Admin-0 capital'):
            continue
        per.setdefault(p['ADM0_A3'], []).append(p)
    uit = {}
    for a3, lijst in per.items():
        if a3 in HOOFDSTAD:
            eng, nl = HOOFDSTAD[a3]; p = next((x for x in lijst if x['NAME'] == eng or x['NAMEASCII'] == eng), None)
            if not p:
                continue
        else:
            hoofd = [x for x in lijst if x['FEATURECLA'] == 'Admin-0 capital'] or lijst
            p = max(hoofd, key=lambda x: x['POP_MAX'])
            nl = STADNAAM.get(p['NAME']) or STADNAAM.get(p['NAMEASCII']) or (p.get('NAME_NL') or p['NAME'])
        uit[a3] = (nl, p['LONGITUDE'], p['LATITUDE'], p['NAME'], iso2(a3))
    # Westelijke Sahara: Natural Earth noemt Bir Lehlou; in de atlas staat El Aaiún (Laâyoune)
    for f in geo.laad('ne_10m_populated_places'):
        p = f['properties']
        if p['NAME'] == 'Laayoune':
            uit['SAH'] = ('El Aaiún', p['LONGITUDE'], p['LATITUDE'], p['NAME'], iso2('SAH'))
    # Burundi: Natural Earth zet de hoofdstad nog in Bujumbura (aan het meer); Gitega ligt midden in het land (controle 1-1-2027)
    if 'BDI' in uit:
        uit['BDI'] = ('Gitega', 29.93, -3.43, 'Gitega', iso2('BDI'))
    return uit


_ISO = {}


def iso2(a3):
    """ADM0_A3 -> kleine letters iso2 (voor ids die Europa en Wereld delen)"""
    if not _ISO:
        for f in geo.laad('ne_10m_admin_0_countries'):
            q = f['properties']; v = q['ISO_A2_EH'] if q['ISO_A2_EH'] != '-99' else q['ADM0_A3'][:2]
            _ISO[q['ADM0_A3']] = v.lower()
        _ISO['CYN'] = 'cy'; _ISO['SOL'] = 'so'
    return _ISO.get(a3, a3.lower())


def stad_id(nl, a3):
    return 'plaats:%s:%s' % (iso2(a3), ID_VAST.get(nl, slug(nl)))


def zoek_stad(eng, a3):
    best = None
    for f in geo.laad('ne_10m_populated_places'):
        p = f['properties']
        if p['ADM0_A3'] == a3 and (p['NAME'] == eng or p['NAMEASCII'] == eng or p['NAMEALT'] == eng):
            if not best or p['POP_MAX'] > best['POP_MAX']:
                best = p
    if not best:
        print('  ! stad niet gevonden:', eng, a3)
    return best


def zee_geom(engnamen, kader=None):
    gs = []
    for f in geo.laad('ne_10m_geography_marine_polys'):
        if f['properties']['name'] in engnamen:
            gs.append(shape(f['geometry']).buffer(0))
    assert gs, engnamen
    g = unary_union(gs)
    return g.intersection(kader) if kader is not None else g


# In ne_10m_lakes heet het Lago Maggiore ten onrechte 'Lago di Como'; het echte Comomeer staat alleen in lakes_europe (controle 1-1-2027b)
MEER_BRON = {'Lago di Como': 'ne_10m_lakes_europe'}


def meer_geom(engnamen):
    gs = [shape(f['geometry']).buffer(0) for n in engnamen for f in geo.laad(MEER_BRON.get(n, 'ne_10m_lakes')) if f['properties'].get('name') == n]
    assert gs, engnamen
    return unary_union(gs)


def rivier_geom(engnamen, kader=None, bronnen=('ne_10m_rivers_lake_centerlines', 'ne_10m_rivers_europe')):
    gs = []
    for b in bronnen:
        for f in geo.laad(b):
            p = f['properties']; n = p.get('name') or ''
            if n in engnamen or (p.get('name_en') or '') in engnamen:
                gs.append(shape(f['geometry']))
    assert gs, engnamen
    g = unary_union(gs)
    if kader is not None:
        g = g.intersection(kader)
    return g


def regio_geom(engnamen, nl_of_eng='NAME', regio=None):
    gs = []
    for f in geo.laad('ne_10m_geography_regions_polys'):
        p = f['properties']
        if (p['NAME'] in engnamen or (p.get('NAME_EN') or '') in engnamen) and (regio is None or p['REGION'] == regio):
            gs.append(shape(f['geometry']).buffer(0))
    assert gs, engnamen
    return unary_union(gs)


class Gebied:
    def __init__(self, id_, naam, proj, vb):
        self.id = id_; self.naam = naam; self.proj = proj; self.vb = [geo.r1(v) for v in vb]
        self.items = {}; self.basis = []; self.lagen = []

    def p(self, g):
        return geo.projecteer(g, self.proj)

    def poly(self, id_, naam, cat, geom, tol, punt_als_klein=0, **kw):
        g = self.p(geom)
        if punt_als_klein and g.area < punt_als_klein:
            c = g.representative_point() if not isinstance(g, MultiPolygon) else max(g.geoms, key=lambda q: q.area).representative_point()
            if id_ in STIP_BIJ:   # atlassen zetten de naam bij de hoofdstad, niet bij het grootste eiland (Kiribati: Tarawa, controle 1-1-2027)
                x, y = self.proj(*STIP_BIJ[id_]); c = Point(x, y)
            it = {'n': naam, 'c': cat, 'v': 'punt', 'p': [geo.r1(c.x), geo.r1(c.y)], 'lp': [geo.r1(c.x), geo.r1(c.y)]}
        else:
            rs = geo.ringen(g, tol, tol * tol * 0.5)
            if not rs:
                rs = geo.ringen(g, tol / 4, 0)
            it = {'n': naam, 'c': cat, 'v': 'poly', 'g': rs, 'lp': geo.labelpunt(g)}
        it.update({k: v for k, v in kw.items() if v}); self.items[id_] = it; return id_

    def lijn(self, id_, naam, cat, geom, tol, **kw):
        g = self.p(geom)
        if isinstance(g, MultiLineString):
            g = linemerge(g)
        it = {'n': naam, 'c': cat, 'v': 'lijn', 'g': geo.lijnen(g, tol), 'lp': geo.labelpunt(g)}
        it.update({k: v for k, v in kw.items() if v}); self.items[id_] = it; return id_

    def punt(self, id_, naam, cat, lon, lat, **kw):
        x, y = self.proj(lon, lat)
        it = {'n': naam, 'c': cat, 'v': 'punt', 'p': [geo.r1(x), geo.r1(y)], 'lp': [geo.r1(x), geo.r1(y)]}
        it.update({k: v for k, v in kw.items() if v}); self.items[id_] = it; return id_

    def basislaag(self, k, geom, tol, lijn=False):
        g = self.p(geom)
        d = geo.pad_van_lijnen(geo.lijnen(g, tol)) if lijn else geo.pad_van_ringen(geo.ringen(g, tol, tol * tol))
        self.basis.append({'k': k, 'd': d})

    def kader(self, ids, marge=0.1, minb=60):
        gs = []
        for i in ids:
            it = self.items[i]
            if it['v'] == 'punt':
                gs.append(Point(*it['p']))
            else:
                for r in it['g']:
                    pts = list(zip(r[0::2], r[1::2]))
                    gs.append(LineString(pts) if len(pts) > 1 else Point(*pts[0]))
        return geo.kader(gs, marge, minb)

    def set_(self, id_, naam, ids, uitleg='', kader=None):
        ids = [i for i in ids if i in self.items]
        return {'id': id_, 'naam': naam, 'items': ids, 'vb': kader or self.kader(ids), 'uitleg': uitleg}

    def schrijf(self):
        import namen
        from feiten_plekken import FEIT   # feitzin bij elke plek op de Europa- en wereldkaart
        for i, it in self.items.items():
            if not it.get('tip') and i in FEIT: it['tip'] = FEIT[i]
        zonder = [it['n'] for i, it in self.items.items() if not it.get('tip')]
        assert not zonder, 'geen feitzin voor: ' + ', '.join(zonder)
        gezien = {}
        for i, it in self.items.items():
            gezien.setdefault(it['tip'], []).append(i)
        dubbel = [' en '.join(v) for v in gezien.values() if len(v) > 1]
        assert not dubbel, 'dezelfde feitzin bij: ' + '; '.join(dubbel)   # ronde 5: elke plek een eigen kenmerk
        namen.afwerken(self.items, self.lagen)
        from onthoud_wereld import ONTHOUD   # Zo onthoud je ze (ronde 5)
        for l in self.lagen:
            for st in l['sets']:
                assert st['id'] in ONTHOUD, 'geen "Zo onthoud je ze" voor ' + st['id']
                st['onthoud'] = ONTHOUD[st['id']]
        uit = {'id': self.id, 'naam': self.naam, 'vb': self.vb, 'basis': self.basis, 'lagen': self.lagen, 'items': self.items}
        js = 'TOPO_DATA(' + json.dumps(uit, ensure_ascii=False, separators=(',', ':')) + ');\n'
        pad = os.path.join(HIER, '..', 'data', self.id + '.js')
        open(pad, 'w', encoding='utf-8').write(js)
        import compact; compact.compact(pad)   # lichter bestand, zelfde punten
        print(self.id + '.js', len(js), 'tekens,', len(self.items), 'plekken')
