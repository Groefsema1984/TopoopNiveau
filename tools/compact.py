"""Maakt data/*.js lichter zonder zichtbaar verschil (ronde 4, voorstel 5).
- basis-paden (alleen getekend): absolute SVG-coördinaten -> relatieve stappen ("l" met verschillen), zelfde punten op 0,1 nauwkeurig.
- vormen van plekken (item.g, gebruikt voor tekenen en tikken): per ring het eerste punt in tienden, daarna verschillen in tienden.
  Het databestand pakt dat zelf weer uit (kleine functie vooraan), dus app, tests en tools zien precies dezelfde getallen als eerst.
Gebruik: python3 tools/compact.py data/wereld.js (of zonder argument: alle drie)."""
import json, os, re, sys

HIER = os.path.dirname(os.path.abspath(__file__))
KOP = 'TOPO_DATA('
UITPAK = ('(function(){function u(r){var o=[],x=0,y=0;for(var i=0;i<r.length;i+=2){x+=r[i];y+=r[i+1];o.push(x/10,y/10)}return o}'
          'var d=%s;for(var k in d.items){var t=d.items[k];if(t.gz){t.g=t.gz.map(u);delete t.gz}}TOPO_DATA(d)})();\n')
GETAL = re.compile(r'-?\d+(?:\.\d+)?')


def t10(v):
    return int(round(float(v) * 10))


def s1(n):   # tienden -> korte tekst: 25 -> 2.5, -2 -> -.2, 30 -> 3
    neg = n < 0; n = abs(n); a, b = divmod(n, 10)
    s = (str(a) if a else ('' if b else '0')) + ('.' + str(b) if b else '')
    return ('-' if neg else '') + s


def relpad(d):
    uit = []
    for sub in re.findall(r'M[^M]*', d):
        z = sub.rstrip().endswith('Z')
        pts = [tuple(t10(v) for v in p) for p in re.findall(r'(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)', sub)]
        if not pts: continue
        x, y = pts[0]; s = 'M' + s1(x) + ',' + s1(y)
        if len(pts) > 1:
            st = []
            for px, py in pts[1:]:
                st.append((px - x, py - y)); x, y = px, py
            t = 'l'
            for i, (dx, dy) in enumerate(st):
                a, b = s1(dx), s1(dy)
                t += ('' if i == 0 or a.startswith('-') else ' ') + a + ('' if b.startswith('-') else ',') + b
            s += t
        uit.append(s + ('z' if z else ''))
    return ''.join(uit)


def ring_gz(r):
    o, px, py = [], 0, 0
    for i in range(0, len(r), 2):
        x, y = t10(r[i]), t10(r[i + 1]); o += [x - px, y - py]; px, py = x, y
    return o


def compact(pad):
    js = open(pad, encoding='utf-8').read()
    if js.startswith('(function(){'):
        return print(pad, 'is al compact')
    assert js.startswith(KOP)
    d = json.loads(js[len(KOP):js.rstrip().rindex(')')])
    for b in d['basis']: b['d'] = relpad(b['d'])
    for it in d['items'].values():
        if 'g' in it: it['gz'] = [ring_gz(r) for r in it.pop('g')]
    uit = UITPAK % json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    open(pad, 'w', encoding='utf-8').write(uit)
    print(pad, len(js), '->', len(uit), 'tekens')


if __name__ == '__main__':
    for p in sys.argv[1:] or [os.path.join(HIER, '..', 'data', f + '.js') for f in ('nl', 'eu', 'wereld')]:
        compact(p)
