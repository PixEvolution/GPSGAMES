#!/usr/bin/env python3
"""Builds rents.bin for CARPG: the median rent around every ZIP code area in the US, by number of bedrooms.

Source: U.S. Census Bureau, public domain.
  * American Community Survey 5-year table B25031, median gross rent by bedrooms (rent plus utilities)
  * Gazetteer file of ZIP code areas (where they are and how big)
  * 2020 relationship file, ZIP code areas to counties

Run once a year when the new survey is out (December or January):
  python3 tools/rents.py b25031.dat zcta.txt zcta_county.txt counties.txt YEAR rents.bin
Small areas have few renters, so their numbers are blended with the county, and the county with the state.

rents.bin: one JSON line {y, n, c:[county names]}, then n rows of 13 bytes, little endian:
  u16 lat (15 + x*60/65535), u16 lng (-180 + x*120/65535), u8 size (km*4), u16 county,
  5 x u8 rent for 0 to 4 bedrooms (150*exp(x/75)), u8 spare
"""
import csv, json, math, struct, sys

b25, zcta, rel, cnty, year, out = sys.argv[1:7]

def cell(e, m):
    """log rent and its error, or None when the survey has no number"""
    e, m = float(e or -1), float(m or -1)
    if e <= 0:
        return None
    se = m / 1.645 / e if m > 0 else .25      # no error given, for example at the $3,500 limit: do not trust it much
    return math.log(e), max(se, .01)

tab = {}
with open(b25) as f:
    r = csv.reader(f, delimiter='|'); next(r)
    for x in r:
        g = x[0]
        if g.startswith(('0100000US', '0400000US')):
            tab[g.split('US')[1] if g[:2] != '01' else 'US'] = [cell(x[1 + 2 * k], x[2 + 2 * k]) for k in range(1, 6)]

def fit(own, base, sd_all, sd_bed):
    """base moved toward this area's own numbers, as far as they can be trusted"""
    if not own:
        return base
    d = [(o[0] - b, o[1]) if o else None for o, b in zip(own, base)]
    w = [1 / (x[1] ** 2 + sd_bed ** 2) if x else 0 for x in d]
    lev = sum(a * x[0] for a, x in zip(w, d) if x) / (sum(w) + 1 / sd_all ** 2)
    return [b + lev + ((x[0] - lev) * sd_bed ** 2 / (sd_bed ** 2 + x[1] ** 2) if x else 0) for b, x in zip(base, d)]

us = [c[0] for c in tab['US']]
state = {k: fit(v, us, .5, .3) for k, v in tab.items() if len(k) == 2 and k != 'US'}
county, zips = {}, {}
with open(b25) as f:
    r = csv.reader(f, delimiter='|'); next(r)
    for x in r:
        c = [cell(x[1 + 2 * k], x[2 + 2 * k]) for k in range(1, 6)] if x[0].startswith(('0500000US', '860Z200US')) else None
        if x[0].startswith('0500000US'):
            k = x[0][9:]; county[k] = fit(c, state[k[:2]], .4, .2)
        elif c:
            zips[x[0][9:]] = c

st, names = {}, {}
for x in csv.DictReader(open(cnty, encoding='utf-8-sig'), delimiter='|'):
    st[x['GEOID'][:2]] = x['USPS'].strip(); names[x['GEOID']] = x['NAME'].strip()
best = {}
for x in csv.DictReader(open(rel, encoding='utf-8-sig'), delimiter='|'):
    z, a = x['GEOID_ZCTA5_20'], int(x['AREALAND_PART'] or 0)
    if z and a >= best.get(z, (-1,))[0]:
        best[z] = (a, x['GEOID_COUNTY_20']); names.setdefault(x['GEOID_COUNTY_20'], x['NAMELSAD_COUNTY_20'].strip())

rows, cid, cl = [], {}, []
for x in csv.DictReader((l.replace(' ', '') for l in open(zcta, encoding='utf-8-sig')), delimiter='|'):
    z = x['GEOID']; g = best.get(z, (0, ''))[1]; lat, lng = float(x['INTPTLAT']), float(x['INTPTLONG'].strip())
    if g[:2] not in state or not -180 <= lng <= -60:
        continue
    v = fit(zips.get(z), county.get(g, state[g[:2]]), .3, .12)
    v[1] = max(v[1], v[0] - .05)          # studios are often newer, so they can cost a little more than one bedroom
    for k in (2, 3, 4):
        v[k] = max(v[k], v[k - 1] + .02)      # one more bedroom never costs less
    v = [min(a, math.log(3500)) for a in v]   # the survey stops counting at $3,500
    if g not in cid:
        cid[g] = len(cl); cl.append(names[g] + ', ' + st.get(g[:2], ''))
    km = math.sqrt(float(x['ALAND']) / 1e6 / math.pi)
    rows.append((lat, lng, km, cid[g], v, z))
rows.sort()
head = json.dumps({'y': int(year), 'n': len(rows), 'c': cl}, ensure_ascii=False, separators=(',', ':')).encode()
with open(out, 'wb') as f:
    f.write(head + b'\n')
    for lat, lng, km, c, v, z in rows:
        f.write(struct.pack('<HHBH5BB', round((lat - 15) / 60 * 65535), round((lng + 180) / 120 * 65535), min(255, max(1, round(km * 4))), c,
                            *[min(255, max(0, round((a - math.log(150)) * 75))) for a in v], 0))
print(len(rows), 'areas', len(cl), 'counties')
for z in ('62704', '60614', '60621', '10025', '94110', '90011', '78702', '36785', '99501', '00901', '82801', '06511'):
    for r in rows:
        if r[5] == z:
            print(z, cl[r[3]], [round(math.exp(a)) for a in r[4]], 'survey', [round(math.exp(c[0])) if c else None for c in zips.get(z, [])])
