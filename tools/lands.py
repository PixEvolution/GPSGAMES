#!/usr/bin/env python3
"""Builds cf-land.js data: which country a spot is in, and what a driver needs to know there.
Inputs, one folder: ne_10m_admin_0_countries.geojson (Natural Earth, public domain), ppp-gdp.csv (World Bank, CC BY 4.0),
usd.json (fawazahmed0/currency-api, CC0), sales_tax_rates.json (sales-tax, MIT), wc.json (mledoze/countries, ODbL).
Speed limits, pump price differences, inspection and road salt are typical values written down by hand below.
Run: python3 -I tools/lands.py <folder> > data.json"""
import json, csv, sys, os
from PIL import Image, ImageDraw
D = sys.argv[1]; rd = lambda n: json.load(open(os.path.join(D, n), encoding='utf8'))
NE = rd('ne_10m_admin_0_countries.geojson')['features']; TAX = rd('sales_tax_rates.json'); USD = rd('usd.json')['usd']
WC = {c['cca2']: c for c in rd('wc.json')}
# town, country road, motorway (0 = no general limit), in km/h, or in mph after an m. Then dollars a liter over the US pump price
H = '''GB m30 60 70 .95|IE 50 80 120 1.05|FR 50 80 130 1.05|DE 50 100 0 1.05|NL 50 80 100 1.3|BE 50 70 120 .95|CH 50 80 120 1.1|AT 50 100 130 .85|CZ 50 90 130 .7|PL 50 90 140 .7
HU 50 90 130 .75|DK 50 80 130 1.25|SE 50 80 110 .75|NO 50 80 110 1.15|FI 50 80 120 1.05|ES 50 90 120 .8|PT 50 90 120 1|IT 50 90 130 1.05|GR 50 90 130 1.05|TR 50 90 120 .35
RO 50 90 130 .7|BG 50 90 140 .5|HR 50 90 130 .75|RS 50 80 130 .85|UA 50 90 130 .45|RU 60 90 110 -.1|SK 50 90 130 .8|SI 50 90 130 .8|LT 50 90 130 .75|LV 50 90 110 .85
EE 50 90 110 .9|IS 50 90 90 1.3|LU 50 90 130 .7|AL 40 80 110 1|BA 50 80 130 .5|MK 50 80 120 .5|ME 50 80 100 .75|MD 50 90 110 .55|BY 60 90 110 -.05|CY 50 80 100 .65|MT 50 80 80 .6
CA 50 80 100 .2|MX 50 80 110 .4|GT 50 80 90 .15|BZ m25 55 55 .7|HN 50 80 80 .2|SV 50 90 90 .1|NI 45 60 100 .4|CR 50 80 100 .5|PA 50 80 100 .1|CU 50 90 100 .4
DO 60 80 120 .4|JM 50 80 110 .4|PR m25 45 65 .05|BR 50 80 110 .2|AR 60 110 130 .25|CL 50 100 120 .4|CO 50 80 120 .05|PE 50 90 100 .3|VE 40 80 120 -.85|EC 50 90 100 -.1
UY 45 90 110 1|BO 40 80 100 0|PY 50 80 110 .05|JP 40 60 100 .25|KR 50 80 110 .3|KP 40 60 100 .3|CN 50 70 120 .2|TW 50 70 100 .05|HK 50 70 100 2.8|MO 50 60 80 .8|SG 50 70 90 1.35
MY 50 90 110 -.4|TH 80 90 120 .4|VN 50 80 120 -.05|PH 40 80 100 .15|ID 50 80 100 -.1|IN 50 80 120 .25|PK 50 80 120 0|BD 40 60 80 .1|LK 50 70 100 .1|NP 40 80 80 .3
MM m30 50 60 .3|KH 40 80 100 .2|LA 40 90 100 .4|MN 60 80 100 .2|KZ 60 90 140 -.4|UZ 60 100 110 .1|KG 60 90 110 -.1|TJ 60 90 110 .1|TM 60 90 120 -.5|AZ 60 90 110 -.25|GE 60 90 110 .25|AM 60 90 110 .3
AE 60 100 120 -.15|SA 50 90 120 -.25|QA 60 100 120 -.35|KW 45 80 120 -.55|OM 40 90 120 -.25|BH 60 80 100 -.35|IL 50 80 110 1.15|PS 50 80 110 1.1|JO 50 80 110 .55|LB 50 70 100 .1|SY 50 80 110 .2|IQ 50 90 120 -.25|IR 50 85 120 -.85|YE 50 80 100 .2|AF 40 80 90 .1
EG 60 90 120 -.45|MA 60 100 120 .5|DZ 50 80 120 -.55|TN 50 90 110 0|LY 50 85 100 -.87|ZA 60 100 120 .35|KE 50 80 110 .5|TZ 50 80 100 .3|UG 50 80 100 .5|RW 40 60 80 .5|ET 50 80 120 .1|NG 50 80 100 -.25|GH 50 80 100 .3|SN 50 90 110 .75|CI 50 90 120 .5
ZM 50 80 100 .5|ZW 60 100 120 .65|BW 60 120 120 .25|NA 60 120 120 .3|MZ 60 90 120 .45|AO 60 90 120 -.55|MG 50 80 90 .25|MU 50 80 110 .4|SD 50 80 90 0|CD 50 80 90 .5|CM 50 80 100 .5
AU 50 100 110 .2|NZ 50 100 110 .6|FJ 50 80 80 .3|PG 60 75 75 .3'''
hand = {}
for r in H.replace('\n', '|').split('|'):
    a = r.split(); m = a[1][0] == 'm'; hand[a[0]] = [int(a[1].lstrip('m')), int(a[2]), int(a[3]), float(a[4]), 1 if m else 0]
sets = lambda s: set(s.split())
YEL = sets('US CA MX GT BZ HN SV NI CR PA CU DO PR HT JM CO VE EC PE BO PY UY AR BR CL KR KP CN TW TH LA KH VN MM PH NO SA GL VI GU')
STOP = dict([(c, 'PARE') for c in 'CO VE EC PE BO PY UY AR BR CL CU DO PR'.split()] + [(c, 'ALTO') for c in 'MX GT HN SV NI CR PA'.split()] + [('TR', 'DUR'), ('CN', '停'), ('TW', '停'), ('KR', '정지'), ('JP', '止まれ'), ('IR', 'ایست'), ('TH', 'หยุด'), ('MY', 'BERHENTI')]
            + [(c, 'قف') for c in 'SA AE QA KW OM BH JO SY IQ YE EG LY DZ MA TN SD PS'.split()])
SIG = {}  # 0 far side on long arms, 1 poles where you stop, 2 poles on both sides of the crossing, 3 lying down on long arms
for c in 'US CA MX CN TW PH PR GT HN SV NI CR PA CO VE EC DO CL SA AE QA KW'.split(): SIG[c] = 0
for c in 'GB IE AU NZ HK SG MY ZA IN PK BD LK BW NA ZW ZM KE'.split(): SIG[c] = 2
for c in 'JP KR'.split(): SIG[c] = 3
# houses: 0 American, 1 brick rows, 2 plaster and tile roofs, 3 Japanese and Korean, 4 flat concrete roofs
HSE = {}
for c in 'US CA PR AU NZ'.split(): HSE[c] = 0
for c in 'GB IE NL BE DK'.split(): HSE[c] = 1
for c in 'JP KR TW'.split(): HSE[c] = 3
for c in 'IN PK BD NP EG SA AE QA KW OM BH JO SY IQ YE LY DZ MA TN SD PS LB IL IR AF MX GT HN SV NI DO CU PE BO KE UG TZ RW ET NG GH SN CI ML NE TD MR BF SO DJ ER CD CM AO'.split(): HSE[c] = 4
INSP = sets('GB IE FR DE NL BE CH AT CZ PL HU DK SE NO FI ES PT IT GR TR RO BG HR RS SK SI LT LV EE IS LU MT CY AL BA MK ME MD UA BY JP KR CN TW HK MO SG NZ PH IN TH VN IL JO KZ GE AM MX CR CL UY AR BR CO PE EC BO CU MA DZ TN EG TZ RW MU ZW SA AE QA BH KW')
SALT = dict([(c, 2) for c in 'SE NO FI EE LV LT PL CZ SK AT CH DE DK CA RU BY UA IS SI LU MN KZ'.split()] + [(c, 1) for c in 'GB IE FR NL BE HU RO BG HR RS BA MK ME MD IT KR JP CN TR KG TJ UZ GE AM IR LB'.split()])
DEF = {'Europe': [50, 90, 120, .8, 0], 'Asia': [50, 80, 100, .1, 0], 'Africa': [50, 80, 100, .3, 0], 'North America': [50, 80, 100, .4, 0], 'South America': [50, 80, 100, .3, 0], 'Oceania': [50, 80, 100, .4, 0]}
ppp = {}
for r in csv.DictReader(open(os.path.join(D, 'ppp-gdp.csv'), encoding='utf8')):
    y = int(r['Year'])
    if r['PPP'] and (r['Country ID'] not in ppp or ppp[r['Country ID']][0] < y): ppp[r['Country ID']] = (y, float(r['PPP']))
info = {}; shapes = []
for f in NE:
    p = f['properties']; c = p['ISO_A2_EH']
    if c in ('-99', '-1', None): c = {'N. Cyprus': 'CY', 'Kosovo': 'XK', 'Somaliland': 'SO'}.get(p['NAME'], '')
    if len(c or '') != 2 or c == 'AQ': continue
    shapes.append((c, f['geometry'])); 
    q = info.setdefault(c, [0, 0, p['CONTINENT'], p['NAME_EN'] or p['NAME']]); q[0] += p['GDP_MD'] or 0; q[1] += p['POP_EST'] or 0
    if p['TYPE'] in ('Country', 'Sovereign country'): q[2] = p['CONTINENT']; q[3] = p['NAME_EN'] or p['NAME']
info['US'][3] = 'the United States'; usgdp = info['US'][0] / info['US'][1]
codes = sorted(info); out = {}
for c in codes:
    g, n, cont, name = info[c]; h = hand.get(c) or DEF.get(cont, DEF['Oceania'])
    cur = sorted((WC.get(c) or {}).get('currencies') or {}) if c != 'XK' else ['EUR']
    cur = {'CH': 'CHF', 'CU': 'CUP', 'PA': 'USD', 'BG': 'EUR', 'HR': 'EUR', 'PS': 'ILS', 'ZW': 'USD', 'SV': 'USD', 'LS': 'ZAR', 'NA': 'NAD', 'UY': 'UYU', 'BT': 'BTN'}.get(c) or (cur[0] if cur else 'USD')
    rate = USD.get(cur.lower()) or 1; k = ppp.get(c)
    # how far a dollar goes, from the World Bank's purchasing power numbers. They are not from this year, so keep them in a sane range
    old = {'TR', 'AR', 'VE', 'SD', 'LB', 'IR', 'ZW', 'NG', 'EG', 'SY', 'ET', 'MM', 'LY', 'YE', 'SS'}
    pl = k[1] / rate if k and c not in old and cur != 'USD' or k and cur == 'USD' else .38
    pay = (g / n / usgdp) ** .6 if g > 0 and n > 0 else .4
    t = TAX.get(c) or {}; vat = round((t.get('rate') or 0) * 100, 2)
    out[c] = [name, cur, float('%.5g' % rate), round(max(.2, min(1.5, pl)), 2), round(max(.12, min(1.35, pay)), 2), vat, h[0], h[1], h[2], h[3], h[4], 1 if c in YEL else 0, STOP.get(c, ''), SIG.get(c, 1), HSE.get(c, 2), 1 if c in INSP else 0, SALT.get(c, 0)]
W, HT, S = 3600, 1460, 10; im = Image.new('I', (W, HT), 0); dr = ImageDraw.Draw(im)  # rows from 84 north to 62 south... stored south first
X = lambda a: ((a[0] + 180) * S - .5, (84 - a[1]) * S - .5)
for c, g in sorted(shapes, key=lambda s: -(info[s[0]][1])):
    i = codes.index(c) + 1
    for poly in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
        m = Image.new('1', (W, HT), 0) if len(poly) > 1 else None
        if m:
            q = ImageDraw.Draw(m); q.polygon([X(a) for a in poly[0]], fill=1, outline=1)
            for h in poly[1:]: q.polygon([X(a) for a in h], fill=0)
            im.paste(i, mask=m)
        else: dr.polygon([X(a) for a in poly[0]], fill=i, outline=i)
px = [list(im.crop((0, y, W, y + 1)).getdata()) for y in range(HT)]
for _ in range(3):  # a bit out over the water, so a harbor still counts
    o = [r[:] for r in px]
    for y in range(HT):
        for x in range(W):
            if not o[y][x]: px[y][x] = o[y][x - 1] or o[y][(x + 1) % W] or (y and o[y - 1][x]) or (y < HT - 1 and o[y + 1][x]) or 0
B = '0123456789abcdefghijklmnopqrstuvwxyz'
def b36(n):
    s = ''
    while True:
        s = B[n % 36] + s; n //= 36
        if not n: return s
rows = []
for r in px:
    t = []; i = 0
    while i < W:
        j = i
        while j < W and r[j] == r[i]: j += 1
        t.append(b36(r[i]).rjust(2, '0') + (b36(j - i) if j < W else '')); i = j
    rows.append(','.join(t))
o = []; last = None
for r in rows: o.append('=' if r == last else r); last = r
json.dump({'codes': codes, 'c': out, 'map': '/'.join(o)}, sys.stdout, ensure_ascii=False, separators=(',', ':'))
