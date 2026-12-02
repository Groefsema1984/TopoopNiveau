"""Gedeelde hulpjes voor de kaartbouw: projecties, vereenvoudigen en omzetten naar compacte arrays.
Bron van alle grenzen: Natural Earth (publiek domein), gedownload in de map uit TOPO_BRON (standaard tools/bron)."""
import json, math, os
from shapely.geometry import shape, mapping, box, Polygon, MultiPolygon, LineString, MultiLineString, Point
from shapely.ops import unary_union, transform

BRON = os.environ.get('TOPO_BRON', os.path.join(os.path.dirname(__file__), 'bron'))
_cache = {}


def laad(naam):
    if naam not in _cache:
        _cache[naam] = json.load(open(os.path.join(BRON, naam + '.geojson'), encoding='utf-8'))['features']
    return _cache[naam]


# ---------- projecties (lon, lat) -> (x, y), y naar beneden ----------
def proj_nl(lon, lat):
    # zelfde projectie als Topo-Tour Nederland, zodat de ingetekende streken en rivieren passen
    K = 300; C = math.cos(math.radians(52.2))
    return ((lon - 3) * K * C, (53.75 - lat) * K)


def maak_laea(lon0, lat0, schaal, dx, dy):
    l0 = math.radians(lon0); p0 = math.radians(lat0)

    def f(lon, lat):
        l = math.radians(lon); p = math.radians(lat)
        k = math.sqrt(2 / (1 + math.sin(p0) * math.sin(p) + math.cos(p0) * math.cos(p) * math.cos(l - l0)))
        x = k * math.cos(p) * math.sin(l - l0)
        y = k * (math.cos(p0) * math.sin(p) - math.sin(p0) * math.cos(p) * math.cos(l - l0))
        return (x * schaal + dx, -y * schaal + dy)
    return f


def equal_earth(lon, lat):
    A1, A2, A3, A4 = 1.340264, -0.081106, 0.000893, 0.003796
    M = math.sqrt(3) / 2
    p = math.radians(lat); l = math.radians(lon)
    th = math.asin(M * math.sin(p))
    t2 = th * th; t6 = t2 * t2 * t2
    x = l * math.cos(th) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)))
    y = th * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))
    S = 160
    return (x * S + 500, -y * S + 220)


def projecteer(geom, f):
    return transform(lambda xs, ys, zs=None: _tr(xs, ys, f), geom)


def _tr(xs, ys, f):
    pts = [f(x, y) for x, y in zip(xs, ys)]
    return [p[0] for p in pts], [p[1] for p in pts]


# ---------- naar compacte arrays ----------
def r1(v):
    return round(v, 1)


def ringen(geom, tol, minopp=0.0):
    """Polygoon(en) -> lijst ringen [x,y,x,y,...] (alleen buitenranden; gaten zijn voor topo niet nodig)."""
    uit = []
    if geom.is_empty:
        return uit
    g = geom.simplify(tol, preserve_topology=True)
    polys = [g] if isinstance(g, Polygon) else list(getattr(g, 'geoms', []))
    for p in polys:
        if not isinstance(p, Polygon) or p.area < minopp:
            continue
        cs = list(p.exterior.coords)[:-1]
        if len(cs) < 3:
            continue
        uit.append([r1(c) for xy in cs for c in xy])
    return uit


def lijnen(geom, tol):
    uit = []
    if geom.is_empty:
        return uit
    g = geom.simplify(tol)
    ls = [g] if isinstance(g, LineString) else list(getattr(g, 'geoms', []))
    for l in ls:
        if not isinstance(l, LineString):
            continue
        cs = list(l.coords)
        if len(cs) < 2:
            continue
        uit.append([r1(c) for xy in cs for c in xy])
    return uit


def pad_van_ringen(rs):
    d = []
    for r in rs:
        d.append('M' + 'L'.join('%s,%s' % (_s(r[i]), _s(r[i + 1])) for i in range(0, len(r), 2)) + 'Z')
    return ''.join(d)


def pad_van_lijnen(ls):
    d = []
    for r in ls:
        d.append('M' + 'L'.join('%s,%s' % (_s(r[i]), _s(r[i + 1])) for i in range(0, len(r), 2)))
    return ''.join(d)


def _s(v):
    s = ('%.1f' % v).rstrip('0').rstrip('.')
    return s if s != '-0' else '0'


def labelpunt(geom):
    try:
        p = geom.representative_point() if not isinstance(geom, (LineString, MultiLineString)) else geom.interpolate(0.5, normalized=True)
    except Exception:
        p = geom.centroid
    if isinstance(geom, MultiPolygon):
        grootste = max(geom.geoms, key=lambda q: q.area)
        p = grootste.representative_point()
    return [r1(p.x), r1(p.y)]


def kader(geoms, marge=0.08, minb=60):
    u = unary_union([g for g in geoms if not g.is_empty])
    x0, y0, x1, y1 = u.bounds
    w = max(x1 - x0, minb); h = max(y1 - y0, minb)
    cx = (x0 + x1) / 2; cy = (y0 + y1) / 2
    w *= 1 + 2 * marge; h *= 1 + 2 * marge
    return [r1(cx - w / 2), r1(cy - h / 2), r1(w), r1(h)]
