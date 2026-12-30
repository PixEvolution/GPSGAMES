#!/usr/bin/env python3
"""Builds the table in cf-border.js: which side of a border a spot is on, for the squares of cf-land.js a border runs through.
Inputs, one folder: ne.json (Natural Earth ne_10m_admin_0_countries), pp.json (ne_10m_populated_places_simple), both public domain,
st.zip (US Census TIGER/Line states, public domain: it follows the real line in the middle of the rivers).
A square is .1 degree. The US gets 20 by 20 dots in each, other borders 10 by 10, and those only near a town.
Run: python3 -I tools/borders.py <folder> <cf-land.js> <cf-border.js>   (needs shapely, pyshp, numpy)"""
import io, json, math, os, re, sys, zipfile
import numpy as np, shapefile, shapely
from shapely.geometry import shape
from shapely.ops import unary_union
D, LAND, OUT = sys.argv[1:4]
rd = lambda n: json.load(open(os.path.join(D, n), encoding='utf8'))
geo = {}
for f in rd('ne.json')['features']:
    p = f['properties']; c = p['ISO_A2_EH']
    if c in ('-99', '-1', None): c = {'N. Cyprus': 'CY', 'Kosovo': 'XK', 'Somaliland': 'SO'}.get(p['NAME'], '')
    if len(c or '') == 2 and c != 'AQ': geo.setdefault(c, []).append(shapely.make_valid(shape(f['geometry'])))
geo = {c: unary_union(g) if len(g) > 1 else g[0] for c, g in geo.items()}
z = zipfile.ZipFile(os.path.join(D, 'st.zip')); n = 'tl_2023_us_state'
r = shapefile.Reader(shp=io.BytesIO(z.read(n + '.shp')), dbf=io.BytesIO(z.read(n + '.dbf')), shx=io.BytesIO(z.read(n + '.shx')))
US = unary_union([shapely.make_valid(shape(s.shape.__geo_interface__)) for s in r.iterShapeRecords() if s.record['STUSPS'] not in ('PR', 'VI', 'GU', 'AS', 'MP', 'HI')])
src = open(LAND, encoding='utf8').read(); CODES = re.search(r"const CODES='([^']*)'", src)[1].split()
rows = []
for s in re.search(r"M='([^']*)'", src)[1].split('/'):
    if s == '=': rows.append(rows[-1]); continue
    o = []
    for q in s.split(','): o += [int(q[:2], 36)] * (int(q[2:], 36) if len(q) > 2 else 3600)
    rows.append(o)
old = lambda x, y: CODES[rows[y][x % 3600] - 1] if 0 <= y < len(rows) and rows[y][x % 3600] else ''
# squares every country's outline runs through
own = {}
def trace(c, g):
    g = shapely.segmentize(g, .02); P = shapely.get_coordinates(g)
    for dx in (-.012, 0, .012):
        for dy in (-.012, 0, .012):
            for x, y in {(a, b) for a, b in zip(np.floor((P[:, 0] + dx + 180) * 10 + 1e-9).astype(int).tolist(), np.floor((84 - P[:, 1] - dy) * 10 + 1e-9).astype(int).tolist())}: own.setdefault((x, y), set()).add(c)
for c, g in geo.items(): trace(c, g)
trace('US', US)
mixed = {k for k, v in own.items() if len(v) > 1 and 0 <= k[1] < len(rows)}
todo = {(x + a, y + b) for x, y in mixed for a in (-1, 0, 1) for b in (-1, 0, 1) if 0 <= y + b < len(rows) and 0 <= x + a < 3600}
town = set()
for f in rd('pp.json')['features']:
    a, b = f['geometry']['coordinates']; x, y = int((a + 180) * 10), int((84 - b) * 10)
    town |= {(x + i, y + j) for i in range(-3, 4) for j in range(-3, 4)}
shapely.prepare(US); names = list(geo); tree = shapely.STRtree([geo[c] for c in names])
for c in names: shapely.prepare(geo[c])
cells = {}
for x, y in todo:
    near = {c for a in (-1, 0, 1) for b in (-1, 0, 1) for c in own.get((x + a, y + b), ())}
    if 'US' not in near and (x, y) not in town: continue
    N = 20 if 'US' in near else 10; w, t = x / 10 - 180, 84 - y / 10
    box = shapely.box(w - .1, t - .2, w + .2, t + .1); cand = [names[i] for i in tree.query(box) if names[i] != 'US' and geo[names[i]].intersects(box)]
    if not cand: continue
    g = (np.arange(N) + .5) / N / 10; X, Y = np.meshgrid(w + g, t - g); X = X.ravel(); Y = Y.ravel(); P = shapely.points(X, Y)
    v = np.full(N * N, '', dtype=object); us = shapely.contains_xy(US, X, Y) if 'US' in near else np.zeros(N * N, bool)
    dist = np.array([shapely.distance(shapely.intersection(geo[c], box), P) for c in cand]); k = dist.argmin(0)
    ok = dist.min(0) < .06
    for i in range(N * N): v[i] = 'US' if us[i] else cand[k[i]] if ok[i] else ''
    if 'US' in near:  # open sea off the coast of the US, away from everybody else, stays as it is
        for i in range(N * N):
            if not v[i]: v[i] = old(x, y)
    kinds = sorted(set(v.tolist()) - {''}, key=lambda c: -np.sum(v == c))
    if not kinds: continue
    v[v == ''] = kinds[0]
    if len(kinds) == 1 and kinds[0] == old(x, y): continue
    cells[(y, x)] = (N, kinds, v.reshape(N, N))
A = 'abcdefghijklmnopqrstu'
def enc(N, kinds, v):
    s = ''.join('%02s' % c for c in kinds)
    if len(kinds) == 1: return s
    o = []
    for row in v:
        q = str(kinds.index(row[0]))
        for i in range(1, N):
            if row[i] != row[i - 1]: q += A[i] + ('' if len(kinds) == 2 else str(kinds.index(row[i])))
        o.append(q)
    # the same row again is a dot
    return s + ':' + ''.join('.' if i and q == o[i - 1] else q for i, q in enumerate(o)) + ('!' if N == 20 else '')
b36 = lambda n: np.base_repr(n, 36).lower()
out = []; last = 0
for (y, x) in sorted(cells):
    k = y * 3600 + x; out.append(b36(k - last) + ' ' + enc(*cells[(y, x)])); last = k
t = ','.join(out); print(len(cells), 'squares,', len(t) // 1024, 'KB; US', sum(1 for c in cells.values() if c[0] == 20))
s = open(OUT, encoding='utf8').read(); s = re.sub(r"const T='[^']*'", lambda m: "const T='" + t + "'", s, count=1); open(OUT, 'w', encoding='utf8').write(s)
