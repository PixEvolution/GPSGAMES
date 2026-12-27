"""CARPG: turn the official US pump prices into gas-prices.json.

Source: U.S. Energy Information Administration, Gasoline and Diesel Fuel Update.
Public domain, no key needed. Prices are weekly averages in cents, taxes included.
Runs every week from .github/workflows/gas-prices.yml.
If anything looks wrong it stops with an error and leaves the old file alone.

  curl -fO https://www.eia.gov/petroleum/gasdiesel/xls/pswrgvwall.xls
  curl -fO https://www.eia.gov/petroleum/gasdiesel/xls/psw18vwall.xls
  python tools/gas-prices.py pswrgvwall.xls psw18vwall.xls
"""
import datetime as dt, json, os, re, sys
import xlrd

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'gas-prices.json')
START = dt.date(1990, 8, 20)
AREAS = {'U.S.': 'US', 'New England (PADD 1A)': '1A', 'Central Atlantic (PADD 1B)': '1B', 'Lower Atlantic (PADD 1C)': '1C',
         'Midwest': '2', 'Gulf Coast': '3', 'Rocky Mountain': '4', 'West Coast': '5', 'West Coast (PADD 5) Except California': '5X',
         'California': 'CA', 'Colorado': 'CO', 'Florida': 'FL', 'Massachusetts': 'MA', 'Minnesota': 'MN', 'New York': 'NY',
         'Ohio': 'OH', 'Texas': 'TX', 'Washington': 'WA'}
KINDS = {'R': r'Weekly (.+?) Regular All Formulations Retail', 'P': r'Weekly (.+?) Premium All Formulations Retail', 'D': r'Weekly (.+?) No 2 Diesel Retail'}


def series(raw, kinds, out):
    book = xlrd.open_workbook(file_contents=raw)
    for sheet in book.sheets():
        if sheet.nrows < 4:
            continue
        for col in range(1, sheet.ncols):
            title = str(sheet.cell_value(2, col))
            for kind in kinds:
                m = re.match(KINDS[kind], title)
                if not m or m.group(1) not in AREAS:
                    continue
                weeks = {}
                for row in range(3, sheet.nrows):
                    day, price = sheet.cell_value(row, 0), sheet.cell_value(row, col)
                    if isinstance(day, float) and isinstance(price, float) and price > 0:
                        d = xlrd.xldate_as_datetime(day, book.datemode).date()
                        weeks[round((d - START).days / 7)] = round(price * 100)
                first, last, vals = min(weeks), max(weeks), []
                for w in range(first, last + 1):
                    vals.append(weeks.get(w, vals[-1] if vals else None))   # a missing week keeps the week before
                out[kind][AREAS[m.group(1)]] = {'o': first, 'v': vals}


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    out = {'R': {}, 'P': {}, 'D': {}}
    series(open(sys.argv[1], 'rb').read(), 'RP', out)
    series(open(sys.argv[2], 'rb').read(), 'D', out)
    ends = {s['o'] + len(s['v']) - 1 for k in out for s in out[k].values()}
    last = max(ends)
    problems = []
    if len(out['R']) != 17 or len(out['P']) != 17 or len(out['D']) != 10:
        problems.append('areas found: %s' % {k: len(v) for k, v in out.items()})
    if min(ends) < last - 3:
        problems.append('some areas stopped updating')
    if any(not 50 <= v <= 1500 for k in out for s in out[k].values() for v in s['v']):
        problems.append('a price is out of range')
    latest = START + dt.timedelta(weeks=last)
    if os.path.exists(OUT) and json.load(open(OUT))['latest'] > latest.isoformat():
        problems.append('older than the file we have')
    if problems:
        sys.exit('Not updating: ' + '; '.join(problems))
    data = {'source': 'U.S. Energy Information Administration, Gasoline and Diesel Fuel Update', 'start': START.isoformat(), 'latest': latest.isoformat(), **out}
    with open(OUT, 'w', newline='\n') as f:
        f.write(json.dumps(data, separators=(',', ':')) + '\n')
    print('gas-prices.json is current to', latest)


main()
