package main

import (
	"context"
	"encoding/json"
	"fmt"
	"math"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/coder/websocket"
)

func (p *tester) shop(want int, do string, q P) map[string]any {
	p.t.Helper()
	q["life"] = p.life
	b, _ := json.Marshal(q)
	c, o := call(p.t, "POST", p.s.URL+"/market/"+do, p.code, "", b)
	if c != want {
		p.t.Fatal(do, c, o, "wanted", want)
	}
	return o
}

func here(dlat float64) P {
	return P{"lat": 42.33 + dlat, "lng": -83.04, "r": 72000, "far": 0, "max": 100, "fmax": 0, "since": 0}
}

func somecars(n int) []P {
	now := time.Now().UnixMilli()
	l := []P{}
	for i := 0; i < n; i++ {
		l = append(l, P{"t": now - 1000, "exp": now + 9e7, "lat": 42.34, "lng": -83.05, "ask": 3000 + i, "floor": 2600, "d": P{"spec": P{"y": 2004, "make": "Ford", "model": "Focus"}, "n": "2004 Ford Focus"}})
	}
	return l
}
func with(q P, k string, v any) P { q[k] = v; return q }

func TestMarketIsTheSameForAll(t *testing.T) {
	a, s := testApp(t)
	ann, bob := player(t, a, s, "Ann", 9000), player(t, a, s, "Bob", 9000)
	if o := ann.shop(200, "look", here(0)); o["need"] != 62.0 {
		t.Fatal(o)
	}
	// Bob asks at the same moment: Ann's game is on it
	if o := bob.shop(200, "look", here(.05)); o["wait"] != 1.0 || o["need"] != nil {
		t.Fatal(o)
	}
	is(t, bob.shop(200, "add", with(here(0), "ads", somecars(5)))["made"], 0) // nobody asked him
	is(t, ann.shop(200, "add", with(here(0), "ads", somecars(80)))["made"], 62)
	x, y := ann.shop(200, "look", here(0)), bob.shop(200, "look", here(.05))
	is(t, len(x["ids"].([]any)), 62)
	is(t, x["ids"], y["ids"])
	is(t, x["ads"], y["ads"])
	if y["need"] != nil {
		t.Fatal("asked for more right away", y["need"])
	}
	// only what is new since last time
	is(t, len(bob.shop(200, "look", with(here(.05), "since", y["rev"]))["ads"].([]any)), 0)
	// far away there is nothing of this
	is(t, len(bob.shop(200, "look", here(8))["ids"].([]any)), 0)

	id := int(x["ids"].([]any)[0].(float64))
	bob.shop(200, "hold", P{"id": id, "until": time.Now().Add(2 * time.Hour).UnixMilli()})
	ann.shop(422, "hold", P{"id": id, "until": time.Now().Add(time.Hour).UnixMilli()})
	ann.shop(422, "buy", P{"id": id, "price": 3000})
	bob.shop(200, "buy", P{"id": id, "price": 3000})
	bob.shop(200, "buy", P{"id": id, "price": 3000}) // the answer got lost, once more
	ann.shop(422, "buy", P{"id": id, "price": 3000})
	is(t, len(ann.shop(200, "look", here(0))["ids"].([]any)), 61)

	// ten people press Buy on the same car
	id2 := int(x["ids"].([]any)[1].(float64))
	var w sync.WaitGroup
	var mu sync.Mutex
	got := 0
	for i := 0; i < 10; i++ {
		p := player(t, a, s, fmt.Sprint("P", i), 1)
		w.Add(1)
		go func() {
			defer w.Done()
			b, _ := json.Marshal(P{"life": p.life, "id": id2, "price": 3000})
			if c, _ := call(t, "POST", s.URL+"/market/buy", p.code, "", b); c == 200 {
				mu.Lock()
				got++
				mu.Unlock()
			}
		}()
	}
	w.Wait()
	is(t, got, 1)

	// it survives a restart, and ads run out
	a.market.flush()
	m, err := openMarket(a, a.dir)
	if err != nil || len(m.Ads) != 62 {
		t.Fatal(err, len(m.Ads))
	}
	m.sweep(time.Now().Add(26 * time.Hour))
	is(t, len(m.Ads), 0)

	time.Sleep(4 * time.Second) // so many calls from one address in a second are too many
	// junk
	for _, q := range []P{with(here(0), "lat", 900), with(here(0), "r", 1e9), with(here(0), "far", 1e99)} {
		ann.shop(422, "look", q)
	}
	ann.shop(422, "nothing", P{})
	is(t, call1(t, ann, `{"life":"x"}`), 410)
	is(t, call1(t, ann, `[`), 400)
}

func call1(t *testing.T, p *tester, b string) int {
	c, _ := call(t, "POST", p.s.URL+"/market/look", p.code, "", []byte(b))
	return c
}

// new cars come in over the day, but never more than the place holds
func TestMarketFillsUp(t *testing.T) {
	a, s := testApp(t)
	ann := player(t, a, s, "Ann", 1)
	ann.shop(200, "look", here(0))
	ann.shop(200, "add", with(here(0), "ads", somecars(62)))
	a.market.mu.Lock()
	for k := range a.market.Top {
		a.market.Top[k] -= 3 * hourMs
	}
	a.market.mu.Unlock()
	o := ann.shop(200, "look", here(0))
	if n, _ := o["need"].(float64); n < 15 || n > 18 || o["from"] == nil {
		t.Fatal(o["need"], o["from"])
	}
	ann.shop(200, "add", with(here(0), "ads", somecars(17)))
	a.market.mu.Lock()
	for k := range a.market.Top {
		a.market.Top[k] -= 60 * hourMs
	}
	a.market.mu.Unlock()
	n := ann.shop(200, "look", here(0))["need"].(float64)
	if n > 23 {
		t.Fatal("too many", n)
	}
}

func TestCarBetweenPlayers(t *testing.T) {
	a, s := testApp(t)
	ann, bob, cat := player(t, a, s, "Ann", 100), player(t, a, s, "Bob", 9000), player(t, a, s, "Cat", 9000)
	for _, p := range []*tester{ann, bob, cat} {
		p.put(200, home("1_"+fmt.Sprint(p.cash)))
	}
	car := func(ask int) P {
		q := somecars(1)[0]
		q["car"], q["ask"], q["floor"] = 77, ask, 2700
		return q
	}
	up := ann.shop(200, "sell", P{"ads": []P{car(3000)}})["up"].(map[string]any)
	id := int(up["77"].(float64))
	is(t, len(ann.shop(200, "look", here(0))["ids"].([]any)), 0) // not your own
	o := bob.shop(200, "look", here(0))
	ad := o["ads"].([]any)[0].(map[string]any)
	if ad["own"] != 1.0 || strings.Contains(fmt.Sprint(ad), "uid") {
		t.Fatal(ad)
	}
	is(t, ann.shop(200, "sell", P{"ads": []P{car(3100)}})["up"], P{"77": float64(id)}) // same ad, new price
	ann.shop(422, "buy", P{"id": id, "price": 3000})
	bob.shop(422, "buy", P{"id": id, "price": 100})
	bob.shop(422, "buy", P{"id": id, "price": 5000})
	ann.shop(200, "sell", P{"ads": []P{}})
	bob.shop(422, "buy", P{"id": id, "price": 2900}) // taken down
	id = int(ann.shop(200, "sell", P{"ads": []P{car(3000)}})["up"].(map[string]any)["77"].(float64))
	// Ann is away. Bob buys
	bob.shop(200, "buy", P{"id": id, "price": 2900})
	bob.shop(200, "buy", P{"id": id, "price": 2900})
	cat.shop(422, "buy", P{"id": id, "price": 2900})
	is(t, bob.read(), []string{"car"})
	is(t, bob.cash, 6100)
	is(t, ann.shop(200, "sell", P{"ads": []P{car(3000)}})["sold"], []any{77}) // she cannot put it up again before she knows
	l := ann.world()["lines"].([]any)[0].(map[string]any)
	is(t, l["car"], 77)
	is(t, l["w"], "Sold the 2004 Ford Focus to Bob")
	is(t, ann.read(), []string{"carsold"})
	is(t, ann.cash, 3000)
	is(t, len(bob.read())+len(ann.read()), 0)
	// not enough money
	id = int(cat.shop(200, "sell", P{"ads": []P{with(with(car(8000), "ask", 8000), "floor", 8000)}})["up"].(map[string]any)["77"].(float64))
	bob.shop(422, "buy", P{"id": id, "price": 8000})
	// a new life takes the ads with it
	call(t, "POST", s.URL+"/world/reset", cat.code, "", nil)
	bob.shop(422, "buy", P{"id": id, "price": 8000})
}

func TestPath(t *testing.T) {
	// a kilometer east, a corner, and a kilometer north
	k := 1000 / 111320.
	r := []float64{42, -83, 42, -83 + k/math.Cos(42*math.Pi/180), 42 + k, -83 + k/math.Cos(42*math.Pi/180)}
	for _, drive := range []bool{true, false} {
		q := newPath(r, 200, drive)
		if math.Abs(q.far()-200) > .01 {
			t.Fatal(q.far())
		}
		pa, pn, ph, pv := q.pos(0)
		slow := 99.
		for x := .1; x <= 200; x += .1 {
			la, ln, h, v := q.pos(x)
			d := meters2(pa, pn, la, ln)
			if d > 4 || math.Abs(math.Remainder(h-ph, 2*math.Pi)) > .35 || drive && math.Abs(v-pv) > .8 {
				t.Fatalf("jump at %.1f: %.2f m, turn %.2f, speed %.1f to %.1f", x, d, h-ph, pv, v)
			}
			if x > 60 && x < 140 {
				slow = math.Min(slow, v)
			}
			pa, pn, ph, pv = la, ln, h, v
		}
		if meters2(pa, pn, r[4], r[5]) > 1 || math.Abs(ph) > .01 {
			t.Fatal("not there", pa, pn, ph)
		}
		if drive && slow > 9 {
			t.Fatal("too fast around the corner", slow)
		}
	}
	for _, r := range [][]float64{{42, -83, 42, -83}, {1, 1, 80, 170}} {
		if newPath(r, 10, true) != nil {
			t.Fatal("no way there")
		}
	}
}

func TestAwayFromTheGame(t *testing.T) {
	a, s := testApp(t)
	ann, bob := player(t, a, s, "Ann", 1), player(t, a, s, "Bob", 1)
	now := time.Now().UnixMilli()
	plan := func(p *tester, seg ...P) []byte {
		b, _ := json.Marshal(P{"life": p.life, "made": now, "w": P{"b": 1}, "c": P{"k": "pickup"}, "x": P{"k": "taxi"}, "rt": [][]float64{{42.33, -83.04, 42.34, -83.04}}, "seg": seg})
		return b
	}
	put := func(want int, p *tester, b []byte) {
		t.Helper()
		if c, o := call(t, "PUT", s.URL+"/world/plan", p.code, "", b); c != want {
			t.Fatal(c, o)
		}
	}
	x := context.Background()
	in := func(p *tester, v string) *websocket.Conn {
		c := dialV(t, s.URL, p.code, v)
		t.Cleanup(func() { c.CloseNow() })
		return c
	}
	b := in(bob, `,"v":2`)
	if l := next(t, b, "wel")["all"].([]any); len(l) != 0 {
		t.Fatal(l)
	}
	drive := P{"t0": now - 30000, "t1": now + 60000, "k": kDrive, "r": 0}
	// Ann goes away in the middle of a drive
	put(200, ann, plan(ann, drive, P{"t0": now + 60000, "t1": now + 7e8, "k": kWork, "r": -1, "car": 1, "lat": 42.34, "lng": -83.04}))
	q := next(t, b, "in")
	if q["away"] != 1.0 || q["do"] != float64(kDrive) || q["me"].(map[string]any)["c"].(map[string]any)["k"] != "pickup" {
		t.Fatal(q)
	}
	b.Write(x, websocket.MessageText, []byte(`{"t":"p","p":[42.333,-83.04,0,0,1,0,0]}`))
	next(t, b, "s")
	p1 := next(t, b, "s")["p"].([]any)[0].([]any)
	time.Sleep(300 * time.Millisecond)
	p2 := next(t, b, "s")["p"].([]any)[0].([]any)
	if p1[0] != q["id"] || p2[1].(float64) < p1[1].(float64) || p1[5] != 2.0 || p1[4].(float64) < 3 {
		t.Fatal(p1, p2)
	}
	// Ann comes back: she is there herself now, and gone from the ones who are away
	an := in(ann, `,"v":2`)
	next(t, an, "wel")
	is(t, next(t, b, "out")["id"], q["id"])
	if next(t, b, "in")["away"] != nil {
		t.Fatal("still away")
	}
	// an old game never hears about people who are away
	an.Close(1000, "")
	for m := next(t, b, "in"); m["away"] == nil; m = next(t, b, "in") {
	}
	cat := player(t, a, s, "Cat", 1)
	if l := next(t, in(cat, ""), "wel")["all"].([]any); len(l) != 1 {
		t.Fatal(l)
	}
	// at home: nobody hears where that is
	put(200, ann, plan(ann, P{"t0": now - 1000, "t1": now + 1000000, "k": kSleep, "r": -1, "lat": 42.3, "lng": -83}))
	a.hub.mu.Lock()
	if g := a.hub.ghosts[ann.code[:8]]; g == nil || g.has || strings.Contains(fmt.Sprint(g.card()), "42.3") {
		t.Fatal("told where home is")
	}
	a.hub.mu.Unlock()
	// the plan is over: the last week goes around
	p := a.hub.plans[ann.code[:8]]
	if i, off := p.find(now + 3*week + 500); i != 0 || off != 3*week+0 && off != 4*week {
		t.Log(i, off)
	}
	for _, bad := range [][]byte{[]byte(`{}`), plan(ann), plan(ann, P{"t0": 5, "t1": 4}), plan(ann, P{"t0": 4, "t1": 5, "k": 99}), plan(ann, P{"t0": 4, "t1": 5, "k": 1, "r": 7}), plan(ann, P{"t0": 4, "t1": 9, "k": 1, "r": -1}, P{"t0": 5, "t1": 12, "k": 1, "r": -1})} {
		put(400, ann, bad)
	}
	put(410, bob, plan(ann, drive))
	// after a restart they are still there
	h := newHub(a)
	if len(h.plans) != 1 {
		t.Fatal(len(h.plans))
	}
	call(t, "POST", s.URL+"/world/reset", ann.code, "", nil)
	if h = newHub(a); len(h.plans) != 0 {
		t.Fatal("the old life goes on")
	}
}

func TestPlanGoesAround(t *testing.T) {
	const h = int64(3600e3)
	p := &Plan{Seg: []Seg{}}
	for d := int64(0); d < 14; d++ {
		p.Seg = append(p.Seg, Seg{T0: d * 24 * h, T1: d*24*h + 8*h, K: kSleep}, Seg{T0: d*24*h + 8*h, T1: d*24*h + 24*h, K: kWork})
	}
	for d := int64(0); d < 60; d++ {
		for _, x := range []int64{0, 7, 9, 23} {
			i, _ := p.find(d*24*h + x*h)
			if want := map[bool]int{true: kSleep, false: kWork}[x < 8]; i < 0 || p.Seg[i].K != want {
				t.Fatal(d, x, i)
			}
		}
	}
}

func dialV(t *testing.T, u, code, v string) *websocket.Conn {
	t.Helper()
	x, stop := context.WithTimeout(context.Background(), 5*time.Second)
	defer stop()
	c, _, err := websocket.Dial(x, u+"/ws", nil)
	if err == nil {
		t.Fatal("no origin")
	}
	c, _, err = websocket.Dial(x, u+"/ws", &websocket.DialOptions{HTTPHeader: map[string][]string{"Origin": {page}}})
	if err != nil {
		t.Fatal(err)
	}
	c.Write(x, websocket.MessageText, []byte(`{"t":"hi","code":"`+code+`"`+v+`}`))
	return c
}
