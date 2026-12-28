#!/usr/bin/env python3
"""Builds the US places in cf-start.js: spots in the middle of where people really live, sorted by kind of place.
Source: U.S. Census Bureau, 2020 Centers of Population by block group, public domain.
  python3 tools/starts.py CenPop2020_Mean_BG.txt cf-start.js
"""
import csv, math, random, re, sys
from collections import defaultdict
P = []
for x in csv.DictReader(open(sys.argv[1], encoding='utf-8-sig')):
    if int(x['POPULATION']) >= 300:
        P.append((float(x['LATITUDE']), float(x['LONGITUDE']), int(x['POPULATION'])))
G = defaultdict(list); W = defaultdict(int)
for p in P:
    G[int(p[0] / .05), int(p[1] / .05)].append(p); W[int(p[0] / .1), int(p[1] / .1)] += p[2]
def near(a, b, km):
    kx = 111.32 * math.cos(math.radians(a)); i, j = int(a / .05), int(b / .05); s = 0
    for u in range(i - 1, i + 2):
        for v in range(j - 2, j + 3):
            for q in G.get((u, v), ()):
                if math.hypot((q[0] - a) * 111.32, (q[1] - b) * kx) < km: s += q[2]
    return s
def wide(a, b):
    i, j = int(a / .1), int(b / .1)
    return sum(W.get((u, v), 0) for u in range(i - 2, i + 3) for v in range(j - 3, j + 4))
random.seed(7); random.shuffle(P)
K = {'c': [], 's': [], 't': [], 'r': []}; N = 1500; seen = 0
for a, b, n in P:
    seen += 1; l = near(a, b, 3); w = wide(a, b)
    k = 'c' if l >= 80000 else 's' if l >= 8000 and w >= 350000 else 't' if 2500 <= l < 40000 and w < 200000 else 'r' if l < 1500 else ''
    if k and len(K[k]) < N: K[k].append((a, b))
    if all(len(v) >= N for v in K.values()): break
D = '0123456789abcdefghijklmnopqrstuvwxyz'
def e(n):
    s = ''
    for _ in range(4): s = D[n % 36] + s; n //= 36
    return s
f = sys.argv[2]; t = open(f, encoding='utf-8').read()
for k, v in K.items():
    s = ''.join(e(round(a * 1e4)) + e(round(-b * 1e4 - 6e5)) for a, b in v if b < 0)
    t, c = re.subn(r"\b%s:'[0-9a-z]*'/\*US\*/" % k, "%s:'%s'/*US*/" % (k, s), t); assert c == 1
open(f, 'w', encoding='utf-8').write(t); print(seen, {k: (len(v), [(round(a, 2), round(b, 2)) for a, b in v[:4]]) for k, v in K.items()})
