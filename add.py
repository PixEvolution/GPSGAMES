#!/usr/bin/env python3
"""Add development pictures, or rebuild the page of the Redline Studio site.

  python3 add.py SITE                                   rebuild the page only
  python3 add.py SITE "Chapter" "What it shows" a.png…  add pictures first
  (a chapter that exists gets the pictures added at its end)

SITE is a checkout of the redlinestudio repository. Needs Pillow.
Look at every picture first: no names, addresses, codes or photos of people.
"""
import sys, os, re, json, html, datetime
R = os.path.dirname(os.path.abspath(__file__))
SITE, A = sys.argv[1], sys.argv[2:]
RAW = 'https://raw.githubusercontent.com/PixEvolution/GPSGAMES/showcase/'
FIRST = 12
J = R + '/pictures.json'
L = json.load(open(J))
if A:
    from PIL import Image
    t, b, files = A[0], A[1], A[2:]
    c = next((c for c in L if c['t'] == t), None)
    if not c:
        s = re.sub('[^a-z0-9]+', '-', t.lower()).strip('-')
        c = dict(t=t, d=f'carpg/{len(L) + 1:02d}-{s}', p=[], day=datetime.date.today().isoformat())
        L.append(c)
    c['b'] = b or c.get('b', '')
    os.makedirs(R + '/' + c['d'], exist_ok=True)
    n = max(p[0] for x in L for p in x['p'])
    for f in files:
        n += 1
        m = Image.open(f).convert('RGB')
        m.thumbnail((2600, 2600), Image.LANCZOS)
        m.save(f"{R}/{c['d']}/{n:04d}.webp", quality=84, method=4)
        c['p'].append([n, *m.size])
        m.thumbnail((420, 420), Image.LANCZOS)
        m.save(f'{SITE}/img/carpg-dev/{n:04d}.webp', quality=66, method=4)
    json.dump(L, open(J, 'w'), separators=(',', ':'))
E = lambda s: html.escape(s, quote=True)
day = lambda s: datetime.date.fromisoformat(s).strftime('%B %-d, %Y')
o, nav = [], []
for i, c in enumerate(L):
    k = f'c{i + 1}'
    nav.append(f'<a href="#{k}">{E(c["t"])}</a>')
    o.append(f'    <section class="dev" id="{k}">\n      <h2><span>{i + 1}</span> {E(c["t"])}</h2>\n'
             f'      <p>{E(c["b"])}</p>\n      <p class="hint">{day(c["day"])} · {len(c["p"])} picture{"s" * (len(c["p"]) != 1)}</p>\n      <div class="dev-grid">')
    for q, (n, w, h) in enumerate(c['p']):
        o.append(f'        <a href="{RAW}{c["d"]}/{n:04d}.webp"{" class=more" if q >= FIRST else ""}><img loading="lazy" decoding="async" '
                 f'src="img/carpg-dev/{n:04d}.webp" alt="{E(c["t"])}, picture {q + 1}"></a>')
    o.append('      </div>')
    if len(c['p']) > FIRST:
        o.append(f'      <button class="btn btn-small btn-ghost dev-all" type="button">Show all {len(c["p"])}</button>')
    o.append('    </section>')
P = SITE + '/carpg-dev.html'
s = open(P).read()
def put(s, name, x):
    a, z = f'<!-- {name} -->', f'<!-- /{name} -->'
    return s[:s.index(a) + len(a)] + x + s[s.index(z):]
total = sum(len(c['p']) for c in L)
s = put(s, 'count', str(total))
s = put(s, 'chapters', '\n' + '\n'.join('        ' + x for x in nav) + '\n        ')
s = put(s, 'pictures', '\n' + '\n'.join(o) + '\n    ')
open(P, 'w').write(s)
print(len(L), 'chapters,', total, 'pictures')
