"""Bouwt data/nl.js: de kaart van Nederland met alle lagen en plekken."""
import json, os, re
from shapely.geometry import shape, Polygon, LineString, Point, box
from shapely.ops import unary_union
import geo
from plaatsen_nl import PROVINCIES, HOOFDSTEDEN, PLAATSEN, GROTE_PLAATSEN, slug
from feiten_nl import FEIT

HIER = os.path.dirname(__file__)
TT = json.load(open(os.path.join(HIER, 'topotour-geo.json')))
TTI = json.load(open(os.path.join(HIER, 'topotour-items.json')))
P = geo.proj_nl
VB = [-20, -20, 830, 960]


def ontleed(d):
    """Relatief SVG-pad (M x,y l dx,dy ...) uit Topo-Tour -> lijst subpaden met absolute punten."""
    subs = []; cur = None
    for m in re.finditer(r'([Mlz])(?:(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?))?', d):
        if m.group(1) == 'M':
            cur = [(float(m.group(2)), float(m.group(3)))]; subs.append(cur)
        elif m.group(1) == 'l':
            x, y = cur[-1]; cur.append((x + float(m.group(2)), y + float(m.group(3))))
    return subs


def pl(ll):
    return [P(lo, la) for lo, la in ll]


items = {}


def poly_item(id_, naam, cat, geom, tol=0.6, **kw):
    it = {'n': naam, 'c': cat, 'v': 'poly', 'g': geo.ringen(geom, tol, 0.5), 'lp': geo.labelpunt(geom)}
    it.update({k: v for k, v in kw.items() if v})
    items[id_] = it; return geom


def lijn_item(id_, naam, cat, geom, **kw):
    it = {'n': naam, 'c': cat, 'v': 'lijn', 'g': geo.lijnen(geom, 0.4), 'lp': geo.labelpunt(geom)}
    it.update({k: v for k, v in kw.items() if v})
    items[id_] = it; return geom


def punt_item(id_, naam, cat, lat, lon, **kw):
    x, y = P(lon, lat)
    it = {'n': naam, 'c': cat, 'v': 'punt', 'p': [geo.r1(x), geo.r1(y)], 'lp': [geo.r1(x), geo.r1(y)]}
    it.update({('in' if k == 'inn' else k): v for k, v in kw.items() if v})
    items[id_] = it; return Point(x, y)


# ---------- basiskaart ----------
basis = []
kader = box(1.5, 50.4, 8.0, 54.0)
buur = []
buurland = {}
for f in geo.laad('ne_10m_admin_0_countries'):
    if f['properties']['ADM0_A3'] in ('BEL', 'DEU', 'FRA', 'LUX'):
        g = shape(f['geometry']).intersection(kader)
        if not g.is_empty:
            buur.append(geo.projecteer(g, P))
            buurland[f['properties']['ADM0_A3']] = buur[-1]
basis.append({'k': 'buur', 'd': geo.pad_van_ringen(geo.ringen(unary_union(buur), 0.6))})

prov_geom = {}
for f in geo.laad('ne_10m_admin_1_states_provinces'):
    p = f['properties']
    if p['admin'] == 'Netherlands' and p['name'] in PROVINCIES:
        prov_geom[p['name']] = geo.projecteer(shape(f['geometry']), P)
# Vijfheerenlanden (Leerdam, Vianen) hoort sinds 2019 bij Utrecht; Natural Earth tekent nog de oude grens (feitencheck 14-12)
vhl = unary_union([geo.projecteer(shape(f['geometry']), P) for f in geo.laad('vijfheerenlanden')])
prov_geom['Utrecht'] = unary_union([prov_geom['Utrecht'], vhl.intersection(prov_geom['Zuid-Holland'])]).buffer(0)
prov_geom['Zuid-Holland'] = prov_geom['Zuid-Holland'].difference(vhl).buffer(0)
land = unary_union(list(prov_geom.values()))
basis.append({'k': 'land', 'd': geo.pad_van_ringen(geo.ringen(land, 0.5, 1))})
# meren uit Topo-Tour (IJsselmeer, Markermeer, Friese meren, Lauwersmeer)
meren = [Polygon(ontleed(m['d'])[0]) for m in TT['meer']]
flevo = Polygon(pl([[5.43, 52.535], [5.52, 52.58], [5.62, 52.60], [5.74, 52.60], [5.80, 52.57], [5.86, 52.53], [5.82, 52.47], [5.75, 52.42], [5.67, 52.38], [5.60, 52.35], [5.55, 52.33], [5.45, 52.30], [5.35, 52.29], [5.25, 52.30], [5.17, 52.33], [5.10, 52.36], [5.09, 52.41], [5.14, 52.44], [5.25, 52.47], [5.36, 52.50]]))
water = unary_union(meren).difference(flevo.buffer(0))
basis.append({'k': 'water', 'd': geo.pad_van_ringen(geo.ringen(water, 0.3))})
grens = unary_union([g.boundary for g in prov_geom.values()])
basis.append({'k': 'grens', 'd': geo.pad_van_lijnen(geo.lijnen(grens, 0.5))})
riv = []
for k, d in TT['riv'].items():
    for dd in (d if isinstance(d, list) else [d]):
        for s in ontleed(dd):
            riv.append(s)
basis.append({'k': 'rivier', 'd': ''.join('M' + 'L'.join('%.1f,%.1f' % xy for xy in s) for s in riv)})

# ---------- laag 1: provincies ----------
for naam in PROVINCIES:
    poly_item('prov:' + slug(naam), naam, 'land', prov_geom[naam], tip=PROVINCIES[naam])

# ---------- laag 2: hoofdsteden ----------
for naam, (lat, lon, prov) in HOOFDSTEDEN.items():
    punt_item('plaats:nl:' + slug(naam), naam, 'hoofdstad', lat, lon, inn='prov:' + slug(prov), hv=None if naam == 'Amsterdam' else 'prov:' + slug(prov),
              tip=('De hoofdstad van Nederland.' if naam == 'Amsterdam' else 'Hoofdstad van ' + prov + '.') +
              (' Hier zitten de regering en het parlement.' if naam == 'Den Haag' else ''))

# ---------- laag 3: basistopo groep 8 (bron: Topo-Tour) ----------
CAT = {1: 'gebied', 2: 'gebied', 3: 'zee', 4: 'water', 5: 'water', 6: 'gebied'}
NOORDZEE = Polygon(pl([[2.2, 51.35], [3.35, 51.38], [3.55, 51.62], [4.0, 51.98], [4.5, 52.45], [4.7, 52.95], [5.0, 53.25], [5.6, 53.5], [6.4, 53.55], [7.3, 53.72], [7.6, 54.2], [2.2, 54.2]]))
cito = {}
GEOM = {}
for it in TTI:
    g = it['g']; naam = it['naam']; cat = CAT[it['b']]
    if it['id'] in ('o', 'p'):
        cat = 'zee'
    if it['id'] == 'c':
        cat = 'gebied'
    id_ = 'nl:' + slug(naam)
    alt = it.get('alt')
    kw = dict(tip=it.get('tip'), alt=alt, lw=it.get('lw'))
    if g['t'] == 'ring':
        geom = Polygon(ontleed(TT['nl'][g['i']]['d'])[0])
        poly_item(id_, naam, cat, geom, **kw)
    elif g['t'] in ('poly', 'zpoly'):
        poly_item(id_, naam, cat, Polygon(pl(g['ll'])).buffer(0), **kw)
    elif g['t'] == 'meer':
        geom = Polygon(pl(g['ll'])).buffer(0).intersection(water)
        if id_ == 'nl:ijsselmeer' and hasattr(geom, 'geoms'):   # alleen het meer zelf, niet de losse Friese meren die in het vlak vallen (controle 1-1-2027)
            geom = max((q for q in geom.geoms if q.geom_type == 'Polygon'), key=lambda q: q.area)
        poly_item(id_, naam, cat, geom, **kw)
    elif g['t'] == 'noordzee':
        poly_item(id_, naam, cat, NOORDZEE.difference(land.buffer(2)), tol=1.5, **kw)
    elif g['t'] == 'line':
        if g.get('riv'):
            segs = ontleed(TT['riv'][g['riv']])
            if g.get('extra') == 'lekgat':
                segs.append([(318, 566), (293, 556)])
            from shapely.geometry import MultiLineString
            geom = MultiLineString([LineString(s) for s in segs])
        else:
            geom = LineString(pl(g['ll']))
        lijn_item(id_, naam, cat, geom, **kw)
    items[id_]['blok'] = it['b']
    cito.setdefault(it['b'], []).append(id_)
    GEOM[id_] = geom if g['t'] != 'noordzee' else None

# ---------- laag 3: bekende namen die nog ontbraken (grote ronde 22-12, punt 2) ----------
# Streken en wateren uit veel lijsten van groep 6-8. Vormen: Betuwe = tussen Waal en Nederrijn/Lek, van het
# Pannerdensch Kanaal tot de Diefdijk; Zuid-Limburg = Limburg onder Sittard-Geleen (COROP-gebied); Gooi en Peel
# naar de gemeenten die erbij horen; wateren naar de oevers op de topografische kaart (Kadaster BRT, PDOK).
def _wad(ll):
    return Polygon(pl(ll)).buffer(0)
_riv = unary_union([GEOM[i] for i in ('nl:waal', 'nl:nederrijn', 'nl:lek', 'nl:rijn') if GEOM.get(i) is not None])
_bet_kader = _wad([[5.14, 51.78], [6.07, 51.78], [6.07, 52.03], [5.14, 52.03]])
_bet_rest = _bet_kader.difference(_riv.buffer(0.6))
_bet = [p for p in getattr(_bet_rest, 'geoms', [_bet_rest]) if p.contains(Point(*P(5.60, 51.915)))]
assert _bet, 'Betuwe: rivieren snijden het kader niet in stukken'
EXTRA_NL = [
    # id, naam, categorie, vorm, lidwoord, blok (2 = streek, 3 = water, 4 = rivier), tip
    ('nl:betuwe', 'Betuwe', 'gebied', _bet[0], 'de', 2, 'Tussen de Waal en de Nederrijn, in Gelderland. Bekend om de fruitbomen.'),
    ('nl:gooi', 'Gooi', 'gebied', _wad([[5.06, 52.29], [5.12, 52.31], [5.20, 52.32], [5.28, 52.30], [5.29, 52.25], [5.24, 52.20], [5.18, 52.18], [5.12, 52.19], [5.08, 52.24]]).intersection(prov_geom['Noord-Holland']),
     'het', 2, 'Een bosrijke streek rond Hilversum, in het zuidoosten van Noord-Holland.'),
    ('nl:peel', 'Peel', 'gebied', _wad([[5.62, 51.62], [5.85, 51.62], [6.00, 51.53], [5.97, 51.38], [5.86, 51.30], [5.70, 51.33], [5.62, 51.45]]).intersection(land),
     'de', 2, 'Vroeger was het een groot veengebied. Het ligt in Noord-Brabant en Limburg.'),
    ('nl:zuid-limburg', 'Zuid-Limburg', 'gebied', prov_geom['Limburg'].intersection(_wad([[5.5, 50.70], [6.3, 50.70], [6.3, 51.06], [5.5, 51.06]])),
     None, 2, 'Het heuvelachtige zuiden van Limburg, rond Maastricht en Heerlen.'),
    ('nl:haringvliet', 'Haringvliet', 'zee', _wad([[4.04, 51.845], [4.13, 51.84], [4.25, 51.805], [4.35, 51.765], [4.43, 51.735], [4.43, 51.705], [4.30, 51.718], [4.18, 51.757], [4.08, 51.80], [4.03, 51.82]]),
     'het', 3, 'Een breed water tussen Voorne-Putten en Goeree-Overflakkee, met een grote dam.'),
    ('nl:hollands-diep', 'Hollands Diep', 'zee', _wad([[4.43, 51.735], [4.55, 51.728], [4.65, 51.722], [4.73, 51.72], [4.73, 51.703], [4.62, 51.695], [4.50, 51.69], [4.43, 51.705]]),
     'het', 3, 'Het water bij Moerdijk, tussen Zuid-Holland en Noord-Brabant.'),
    ('nl:grevelingen', 'Grevelingen', 'zee', _wad([[3.84, 51.775], [3.95, 51.77], [4.05, 51.75], [4.12, 51.725], [4.17, 51.695], [4.13, 51.672], [4.03, 51.69], [3.93, 51.71], [3.84, 51.735]]),
     'de', 3, 'Een zoutwatermeer tussen Goeree-Overflakkee en Schouwen-Duiveland.'),
    ('nl:veluwemeer', 'Veluwemeer', 'zee', LineString(pl([[5.655, 52.365], [5.70, 52.39], [5.75, 52.415], [5.80, 52.44], [5.835, 52.46]])).buffer(2.2),
     'het', 3, 'Een smal meer tussen Flevoland en de Veluwe, bij Elburg.'),
]
for id_, naam, cat, geom, lw, blok, tip in EXTRA_NL:
    poly_item(id_, naam, cat, geom, tip=tip, lw=lw)
    items[id_]['blok'] = blok
    cito.setdefault(blok, []).append(id_)
# de Overijsselse Vecht (Natural Earth): door Overijssel naar het Zwarte Water
_ne = json.load(open(os.path.join(HIER, 'bron', 'ne_10m_rivers_europe.geojson')))
_vecht = [shape(f['geometry']).intersection(box(6.13, 52.3, 7.5, 52.8)) for f in _ne['features'] if f['properties'].get('name') == 'Vecht' and shape(f['geometry']).bounds[2] > 6]   # tot de samenvloeiing met het Zwarte Water, ten noorden van Zwolle
assert _vecht, 'Vecht niet gevonden in Natural Earth'
from shapely.ops import transform as _tf
_vg = _tf(lambda x, y, z=None: P(x, y), unary_union(_vecht)).intersection(land.buffer(1))
lijn_item('nl:vecht', 'Vecht', 'water', _vg, tip='De Vecht stroomt uit Duitsland door Overijssel naar het Zwarte Water. Utrecht heeft ook een Vecht.', lw='de', alt=['Overijsselse Vecht'])
items['nl:vecht']['blok'] = 4
cito.setdefault(4, []).append('nl:vecht')

# ---------- laag 3 en 4: plaatsen ----------
alle_plaatsen = {}


def plaatstip(prov, feit):
    # "Ligt in Utrecht, aan de Vecht." in plaats van twee keer "Ligt"
    if not feit:
        return 'Ligt in ' + prov + '.'
    return 'Ligt in ' + prov + ', ' + feit[5:] if feit.startswith('Ligt ') else 'Ligt in ' + prov + '. ' + feit


for prov, lijst in PLAATSEN.items():
    for naam, lat, lon in lijst:
        id_ = 'plaats:nl:' + slug(naam)
        if id_ not in items:
            punt_item(id_, naam, 'plaats', lat, lon, tip=plaatstip(prov, FEIT.get(naam)), inn='prov:' + slug(prov))
        alle_plaatsen.setdefault(prov, []).append(id_)
for naam in HOOFDSTEDEN:   # de hoofdsteden hebben al een tip: het feit komt erachter
    if naam in FEIT:
        items['plaats:nl:' + slug(naam)]['tip'] += ' ' + FEIT[naam]
ontbreekt = [n for l in PLAATSEN.values() for n, _, _ in l if n not in FEIT and n not in HOOFDSTEDEN]
assert not ontbreekt, 'geen feitzin voor: ' + ', '.join(ontbreekt)
for naam in GROTE_PLAATSEN:
    assert 'plaats:nl:' + slug(naam) in items, naam


# ---------- laag 0: mijn eerste kaart (groep 4) ----------
# Nederland en de buren, en noord, oost, zuid en west op de kaart. Ids beginnen met 'eerste:', zodat de app ze
# niet als achtergrond gebruikt en de foute antwoorden uit dezelfde kleine groep komen.
poly_item('eerste:belgie', 'België', 'land', buurland['BEL'], tol=1.0, tip='Het land onder Nederland, in het zuiden.')
poly_item('eerste:duitsland', 'Duitsland', 'land', buurland['DEU'], tol=1.0, tip='Het grote land naast Nederland, in het oosten.')
# Frankrijk zit in geen onderdeel: het is alleen een fout antwoord bij de buurlanden (anders kies je uit twee)
poly_item('eerste:frankrijk', 'Frankrijk', 'land', buurland['FRA'], tol=1.0, tip='Het grote land onder België.')
RICHTING = {
    'noorden': (['Groningen', 'Friesland', 'Drenthe'], 'Boven op de kaart is het noorden. Daar liggen Groningen, Friesland en Drenthe.'),
    'oosten': (['Overijssel', 'Gelderland'], 'Rechts op de kaart is het oosten. Daar liggen Overijssel en Gelderland.'),
    'zuiden': (['Zeeland', 'Noord-Brabant', 'Limburg'], 'Onder op de kaart is het zuiden. Daar liggen Zeeland, Noord-Brabant en Limburg.'),
    'westen': (['Noord-Holland', 'Zuid-Holland'], 'Links op de kaart is het westen. Daar liggen Noord-Holland en Zuid-Holland.'),
}
for r, (provs, tip) in RICHTING.items():
    poly_item('eerste:' + r, r, 'gebied', unary_union([prov_geom[p] for p in provs]), tip=tip, lw='het', alt=['het ' + r], kort=[r[:-2], r[0].upper()])   # noorden: ook 'noord' en 'N' goed (controle 16, 25-12); kort telt alleen bij deze vraag, nooit als twijfel bij een andere plek


def geoms(ids):
    out = []
    for i in ids:
        it = items[i]
        if it['v'] == 'punt':
            out.append(Point(*it['p']))
        else:
            for r in it['g']:
                pts = list(zip(r[0::2], r[1::2]))
                out.append(Polygon(pts) if it['v'] == 'poly' and len(pts) > 2 else LineString(pts))
    return out


from waarom_nl import WAAROM
from kaartlezen_nl import KAARTLEZEN   # ronde 7
from thema_nl import THEMA as THEMA_NL   # grote ronde 23-12: thematische kaarten


def set_(id_, naam, ids, kader=None, uitleg=''):
    return {'id': id_, 'naam': naam, 'items': ids, 'vb': kader or geo.kader(geoms(ids), 0.1, 120), 'uitleg': uitleg}


wad = unary_union([g for g in geoms(cito[1]) if g.geom_type == 'Polygon'])
poly_item('eerste:waddeneilanden', 'Waddeneilanden', 'gebied', wad, tip='Vijf eilanden in een rij, in het noorden.', lw='de')

# ---------- het Koninkrijk der Nederlanden (Caribisch deel) ----------
# De eilanden liggen ver weg, dus net als in de atlas in twee kaartjes. Die staan ver onder Nederland,
# zodat ze op de gewone kaart nooit in beeld komen; de set zoomt er zelf naar toe.
import math
from shapely.geometry import MultiPolygon


def inzet(lon0, lon1, lat0, lat1, schaal, x0, y0):
    c = math.cos(math.radians((lat0 + lat1) / 2)) * 111
    f = lambda lon, lat: (x0 + (lon - lon0) * c * schaal, y0 + (lat1 - lat) * 111 * schaal)
    return f, box(lon0, lat0, lon1, lat1), Polygon([f(lon0, lat0), f(lon1, lat0), f(lon1, lat1), f(lon0, lat1)])


ABC = inzet(-70.4, -67.9, 11.4, 12.7, 3.0, 0, 2400)
SSS = inzet(-63.35, -62.85, 17.35, 18.15, 5.5, 860, 2400)
kon_geo = {}
kon_buur = []
for f in geo.laad('ne_10m_admin_0_countries'):
    a = f['properties']['ADM0_A3']; g = shape(f['geometry'])
    for (proj, bb, _) in (ABC, SSS):
        d = g.intersection(bb)
        if d.is_empty:
            continue
        d = geo.projecteer(d, proj)
        if a in ('ABW', 'CUW', 'SXM'):
            kon_geo[a] = d
        elif a == 'NLD':
            for q in (d.geoms if hasattr(d, 'geoms') else [d]):
                kon_geo.setdefault('NLD', []).append(q)
        else:
            kon_buur.append(d)
bes = {}
for q in kon_geo.pop('NLD'):
    c = q.centroid
    naam = 'Bonaire' if c.x < 860 else ('Saba' if c.y < 2400 + (18.15 - 17.56) * 111 * 5.5 else 'Sint Eustatius')
    bes.setdefault(naam, []).append(q)
basis.append({'k': 'buur', 'd': geo.pad_van_ringen(geo.ringen(unary_union(kon_buur), 0.6))})
basis.append({'k': 'kader', 'd': geo.pad_van_ringen([[geo.r1(v) for xy in list(r[2].exterior.coords)[:-1] for v in xy] for r in (ABC, SSS)])})
KON_LAND = 'Een eiland in de Caribische Zee. Het is een eigen land in het Koninkrijk der Nederlanden'
KON_GEM = 'Een eiland in de Caribische Zee. Het hoort bij Nederland als bijzondere gemeente'
poly_item('kon:aruba', 'Aruba', 'land', kon_geo['ABW'], tol=0.3, tip=KON_LAND + '. Curaçao en Sint Maarten zijn dat ook.')
poly_item('kon:curacao', 'Curaçao', 'land', kon_geo['CUW'], tol=0.3, tip=KON_LAND + '. Aruba en Sint Maarten zijn dat ook. Hoofdstad: Willemstad.', alt=['Curacao'])
poly_item('kon:sint-maarten', 'Sint Maarten', 'land', kon_geo['SXM'], tol=0.3, tip=KON_LAND + '. De andere helft van het eiland is Frans.')
poly_item('kon:bonaire', 'Bonaire', 'land', MultiPolygon(bes['Bonaire']), tol=0.3, tip=KON_GEM + '. Sint Eustatius en Saba zijn dat ook.', bg=1)
poly_item('kon:sint-eustatius', 'Sint Eustatius', 'land', MultiPolygon(bes['Sint Eustatius']), tol=0.3, tip=KON_GEM + '. Bonaire en Saba zijn dat ook. Ook wel Statia genoemd.', alt=['Statia'], bg=1)
poly_item('kon:saba', 'Saba', 'land', MultiPolygon(bes['Saba']), tol=0.3, tip=KON_GEM + '. Bonaire en Sint Eustatius zijn dat ook. Het kleinste eiland.', bg=1)
kon_ids = ['kon:aruba', 'kon:curacao', 'kon:sint-maarten', 'kon:bonaire', 'kon:sint-eustatius', 'kon:saba']
kon_kader = geo.kader([ABC[2], SSS[2]], 0.03, 120)
# ---------- landschappen van Nederland (Fysisch Geografische Regio's, RVO via PDOK, publiek domein) ----------
LANDSCHAP = [
    ('Duinen', 'duinen', 'Duinen', 'de', [], 'Zandheuvels langs de zee. Ze beschermen het land achter de duinen tegen het water.'),
    ('Zeekleigebied', 'zeeklei', 'Zeekleigebied', 'het', ['Kleigebied'], 'Vlak land van klei die de zee heeft achtergelaten. Hier liggen veel polders en akkers.'),
    ('Laagveengebied', 'laagveen', 'Laagveengebied', 'het', ['Veengebied'], 'Laag en nat land met weilanden, sloten en plassen.'),
    ('Rivierengebied', 'rivieren', 'Rivierengebied', 'het', [], 'Land langs de grote rivieren, met dijken en uiterwaarden.'),
    ('Hogere Zandgronden', 'zand', 'Hogere zandgronden', 'de', ['Zandgronden'], 'Hoger en droger land van zand, met bossen en heide.'),
    ('Heuvelland', 'heuvelland', 'Heuvelland', 'het', [], 'Het hoogste deel van Europees Nederland, in het zuiden van Limburg.'),
]
fgr = {}
for f in geo.laad('fgr'):
    fgr.setdefault(f['properties']['fgr'], []).append(shape(f['geometry']).buffer(0))
landschap_ids = []
for bron, kort, naam, lw, alt, tip in LANDSCHAP:
    g = geo.projecteer(unary_union(fgr[bron]).buffer(0.004).buffer(-0.004), P)
    delen = [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.area >= 12]   # snippers weg, zodat de kaart rustig blijft
    poly_item('landschap:' + kort, naam, 'landschap', unary_union(delen), tol=1.2, tip=tip, lw=lw, alt=alt)
    landschap_ids.append('landschap:' + kort)

heel = [geo.r1(v) for v in VB]
prov_ids = ['prov:' + slug(n) for n in PROVINCIES]
hfd_ids = ['plaats:nl:' + slug(n) for n in HOOFDSTEDEN]
lagen = [
    {'nr': 0, 'naam': 'Mijn eerste kaart', 'sets': [
        set_('nl-0a', 'Nederland en de buren', ['nl:noordzee', 'eerste:belgie', 'eerste:duitsland', 'eerste:waddeneilanden', 'plaats:nl:amsterdam', 'plaats:nl:den-haag'], heel,
             'Zee, buurlanden, eilanden en twee grote steden.'),
        set_('nl-0b', 'Noord, oost, zuid en west', ['eerste:noorden', 'eerste:oosten', 'eerste:zuiden', 'eerste:westen'], heel,
             'Boven is noord en onder is zuid. Rechts is oost en links is west.'),
    ]},
    {'nr': 1, 'naam': 'Provincies', 'sets': [set_('nl-1', 'De 12 provincies', prov_ids, heel, 'Waar ligt welke provincie?')]},
    {'nr': 2, 'naam': 'Hoofdsteden', 'sets': [set_('nl-2', 'Provinciehoofdsteden', hfd_ids, heel, 'De hoofdstad van elke provincie, en Amsterdam als hoofdstad van Nederland.')]},
    {'nr': 3, 'naam': 'Basistopo groep 8', 'sets': [
        set_('nl-3a', 'Grote plaatsen', ['plaats:nl:' + slug(n) for n in GROTE_PLAATSEN], heel, 'De grootste steden van Nederland.'),
        set_('nl-3b', 'Waddeneilanden', cito[1], None, 'Van west naar oost: Texel, Vlieland, Terschelling, Ameland, Schiermonnikoog.'),
        set_('nl-3c', 'Streken', cito[2] + cito[6], heel, 'Gebieden met een eigen naam.'),
        set_('nl-3d', 'Zeeën, meren en zeearmen', cito[3], heel, 'Zee, meer, zeearm en de Afsluitdijk.'),
        set_('nl-3e', 'Rivieren en kanalen', cito[4] + cito[5], heel, 'Rijn, Maas en hun takken, en de grote kanalen.'),
        set_('nl-3g', 'Landschappen van Nederland', landschap_ids, heel, 'Duinen, klei, veen, rivieren, zand en heuvels: zo ziet Nederland eruit.'),
        dict(set_('nl-3h', 'Waarom ligt het daar?', [w['id'] for w in WAAROM], heel,
                  'Waarom ligt de haven in Rotterdam? En waarom staan er duinen aan de kust?'), waarom=WAAROM),
        dict(set_('nl-3k', 'Kaart lezen', [w['id'] for w in KAARTLEZEN], heel,
                  'Windrichting, schaal en legenda, bij echte plekken in Nederland.'),
             waarom=[dict({k: w[k] for k in ('id', 'v', 'a', 'f', 'u')}, **({'van': 'plaats:nl:' + w['van']} if 'van' in w else {})) for w in KAARTLEZEN], vraagsoort='kaart'),
        dict(set_('nl-3l', 'Thematische kaarten', [w['id'] for w in THEMA_NL], heel,
                  'Hoogte, bevolking, landgebruik, bodem en klimaat: wat vertelt een kaart over een thema?'),
             waarom=[{k: w[k] for k in ('id', 'v', 'a', 'f', 'u')} for w in THEMA_NL], vraagsoort='kaart'),
        set_('nl-3f', 'Het Koninkrijk der Nederlanden', kon_ids, kon_kader,
             'Vier landen: Nederland, Aruba, Curaçao en Sint Maarten. Bonaire, Sint Eustatius en Saba horen bij Nederland.'),
    ]},
    {'nr': 4, 'naam': 'Plaatsen per provincie', 'sets': [
        set_('nl-4-' + slug(p), p, alle_plaatsen[p], None, 'De bekende plaatsen in ' + p + '.') for p in PLAATSEN]},
]
from waarom_lagen import voeg_toe   # grote ronde 23-12: waaromvragen in elke laag
voeg_toe(lagen, 'nl', lambda sid, n, ids, u: set_(sid, n, ids, heel, u))
from waarom_omgeving import voeg_omgeving_toe   # kerndoelen-advies 24-12, punt 6: mijn schoolomgeving per provincie
voeg_omgeving_toe(lagen, lambda sid, n, ids, u: set_(sid, n, ids, None, u))

import namen
namen.afwerken(items, lagen)
_tips = {}
for _i, _it in items.items():
    _tips.setdefault(_it.get('tip'), []).append(_i)
_dubbel = [' en '.join(v) for t, v in _tips.items() if t and len(v) > 1]
assert not _dubbel, 'dezelfde feitzin bij: ' + '; '.join(_dubbel)   # ronde 5: elke plek een eigen kenmerk
from onthoud_nl import ONTHOUD
for l in lagen:
    for st in l['sets']:
        assert st['id'] in ONTHOUD, 'geen "Zo onthoud je ze" voor ' + st['id']
        st['onthoud'] = ONTHOUD[st['id']]
# de Waddeneilanden als groep en de losse eilanden zijn nooit elkaars foute antwoord
items['eerste:waddeneilanden']['ov'] = sorted(set((items['eerste:waddeneilanden'].get('ov') or []) + cito[1]))
for i in cito[1]:
    items[i]['ov'] = sorted(set((items[i].get('ov') or []) + ['eerste:waddeneilanden']))
# andere gangbare namen die ook goed tellen (nakijkronde 16, 27-12)
EXTRA_ALT = {'nl:ijssel': ['Gelderse IJssel'], 'nl:grevelingen': ['Grevelingenmeer'], 'landschap:heuvelland': ['Limburgs Heuvelland', 'Zuid-Limburgs Heuvelland'],
             'landschap:duinen': ['Duingebied', 'Duinlandschap', 'Duin'], 'landschap:zeeklei': ['Zeeklei'], 'landschap:laagveen': ['Laagveen'],
             'landschap:rivieren': ['Rivierenland'], 'landschap:zand': ['Zandgebied'],
             # officiële en Friese namen (controle 1-1-2027)
             'plaats:nl:leeuwarden': ['Ljouwert'], 'plaats:nl:sneek': ['Snits'], 'plaats:nl:valkenburg': ['Valkenburg aan de Geul'], 'plaats:nl:bunschoten': ['Bunschoten-Spakenburg']}
# Goed, maar alleen precies zo geschreven en met de tip dat de hele naam langer is (controle 1-1-2027b). Alleen op de kaart
# van Nederland (in België bestaan Vlaams- en Waals-Brabant). De landschappen: de korte woorden uit de uitleg van de set.
# Geen spelfouten: bij zulke korte woorden zou een tikfout in Venlo of Emmen anders als "bijna" tellen.
HEEL = {'prov:noord-brabant': ['Brabant'], 'landschap:zeeklei': ['Klei'], 'landschap:laagveen': ['Veen'], 'landschap:rivieren': ['Rivieren'],
        'landschap:zand': ['Zand'], 'landschap:heuvelland': ['Heuvels'], 'eerste:waddeneilanden': ['Wadden']}
for i, kort in HEEL.items():
    items[i]['heel'] = kort
for i, extra in EXTRA_ALT.items():
    items[i]['alt'] = (items[i].get('alt') or []) + [a for a in extra if a not in (items[i].get('alt') or [])]
uit = {'id': 'nl', 'naam': 'Nederland', 'vb': heel, 'basis': basis, 'lagen': lagen, 'items': items}
os.makedirs(os.path.join(HIER, '..', 'data'), exist_ok=True)
js = 'TOPO_DATA(' + json.dumps(uit, ensure_ascii=False, separators=(',', ':')) + ');\n'
open(os.path.join(HIER, '..', 'data', 'nl.js'), 'w', encoding='utf-8').write(js)
import compact; compact.compact(os.path.join(HIER, '..', 'data', 'nl.js'))   # lichter bestand, zelfde punten
print('nl.js', len(js), 'tekens,', len(items), 'plekken')
