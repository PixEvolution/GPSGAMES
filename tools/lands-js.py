#!/usr/bin/env python3
"""Second half of tools/lands.py: puts data.json and the time zones into cf-land.js, between the marks that are already there.
Run: python3 -I tools/lands-js.py data.json cf-land.js [template]"""
import json, re, sys
d = json.load(open(sys.argv[1], encoding='utf8')); src = open(sys.argv[3] if len(sys.argv) > 3 else sys.argv[2], encoding='utf8').read()
def deg(s):
    m = re.match(r'([+-])(\d+)$', s); v = m[2]; n = 2 if len(v) in (4, 6) else 3
    return round((1 if m[1] == '+' else -1) * (int(v[:n]) + int(v[n:n + 2]) / 60), 1)
Z = {}
for l in open('/usr/share/zoneinfo/zone.tab', encoding='utf8'):
    if l[0] == '#': continue
    c, p, z = l.rstrip('\n').split('\t')[:3]; a, b = re.match(r'([+-]\d+)([+-]\d+)', p).groups(); Z.setdefault(c, []).append('%s|%g|%g' % (z, deg(a), deg(b)))
j = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
if '@CODES@' in src: src = src.replace('@CODES@', ' '.join(d['codes'])).replace('@C@', j(d['c'])).replace('@M@', d['map']).replace('@Z@', j({k: ' '.join(v) for k, v in Z.items()}))
else: src = re.sub(r"const CODES='.*\n", lambda m: "const CODES='%s'.split(' '),C=%s,M='%s'.split('/'),Z=%s;\n" % (' '.join(d['codes']), j(d['c']), d['map'], j({k: ' '.join(v) for k, v in Z.items()})), src, count=1)
open(sys.argv[2], 'w', encoding='utf8').write(src)
