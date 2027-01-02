package main

import (
	"bytes"
	"compress/gzip"
	"context"
	"crypto"
	"crypto/rand"
	"crypto/rsa"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"reflect"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/coder/websocket"
)

func testApp(t *testing.T) (*App, *httptest.Server) {
	t.Helper()
	a, err := newApp(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	a.hub.start()
	s := httptest.NewServer(a.gameHandler())
	t.Cleanup(func() { a.hub.stop(); s.Close() })
	return a, s
}

func call(t *testing.T, m, u, code, origin string, body []byte, h ...string) (int, map[string]any) {
	t.Helper()
	r, _ := http.NewRequest(m, u, bytes.NewReader(body))
	if code != "" {
		r.Header.Set("Authorization", "Bearer "+code)
	}
	if origin != "" {
		r.Header.Set("Origin", origin)
	}
	for i := 0; i+1 < len(h); i += 2 {
		r.Header.Set(h[i], h[i+1])
	}
	q, err := http.DefaultClient.Do(r)
	if err != nil {
		t.Fatal(err)
	}
	defer q.Body.Close()
	b, _ := io.ReadAll(q.Body)
	o := map[string]any{}
	json.Unmarshal(b, &o)
	return q.StatusCode, o
}

func join(t *testing.T, a *App, s *httptest.Server, name string) string {
	t.Helper()
	_, code, _, err := a.store.redline("uid of "+name, name, "")
	if err != nil {
		t.Fatal(err)
	}
	return code
}

type P map[string]any

// what the game sends: a save with this much money, the lines it knows and what it owns
func save(life string, cash, in int, props ...P) []byte {
	if props == nil {
		props = []P{}
	}
	b, _ := json.Marshal(P{"game": "CARPG", "save": P{"v": 1, "name": "Save <b>1", "easy": 0, "hard": 0, "skew": 0, "cash": cash, "cars": []P{{}, {}}, "listings": []P{}, "me": nil, "props": props, "mp": P{"life": life, "in": in}}})
	return b
}

func home(cell string) P {
	return P{"home": 1, "rent": 900, "price": 0, "cell": cell, "kind": "room", "type": "house", "indoor": 0, "outdoor": 1}
}
func acre(cell string, price int) P {
	return P{"home": 0, "price": price, "cell": cell, "type": "house", "town": "in Berwick", "lat": 41.05, "lng": -76.2, "indoor": 2, "outdoor": 4}
}

type tester struct {
	t         *testing.T
	s         *httptest.Server
	code      string
	life      string
	rev, cash int
	in        int
}

func (p *tester) world() map[string]any {
	p.t.Helper()
	c, o := call(p.t, "GET", p.s.URL+"/world", p.code, "", nil)
	if c != 200 {
		p.t.Fatal("world", c, o)
	}
	p.life = o["life"].(string)
	return o
}
func (p *tester) put(want int, props ...P) map[string]any {
	p.t.Helper()
	c, o := call(p.t, "PUT", fmt.Sprintf("%s/world/save?base=%d", p.s.URL, p.rev), p.code, "", save(p.life, p.cash, p.in, props...))
	if c != want {
		p.t.Fatal("put", c, o)
	}
	if c == 200 {
		p.rev = int(o["rev"].(float64))
	}
	return o
}

// work off the new lines, like the game does
func (p *tester) read() (l []string) {
	p.t.Helper()
	for _, x := range p.world()["lines"].([]any) {
		q := x.(map[string]any)
		if n := int(q["n"].(float64)); n > p.in {
			p.in = n
			if a, ok := q["a"].(float64); ok {
				p.cash += int(a)
			}
			l = append(l, q["k"].(string))
		}
	}
	return
}
func (p *tester) deed(want int, do string, q P) map[string]any {
	p.t.Helper()
	q["life"] = p.life
	b, _ := json.Marshal(q)
	c, o := call(p.t, "POST", p.s.URL+"/deed/"+do, p.code, "", b)
	if c != want {
		p.t.Fatal(do, q, c, o)
	}
	return o
}
func player(t *testing.T, a *App, s *httptest.Server, name string, cash int) *tester {
	p := &tester{t: t, s: s, code: join(t, a, s, name), cash: cash}
	p.world()
	return p
}
func is(t *testing.T, got, want any) {
	t.Helper()
	if fmt.Sprint(got) != fmt.Sprint(want) {
		t.Fatalf("got %v, want %v", got, want)
	}
}

func TestOneLife(t *testing.T) {
	a, s := testApp(t)
	p := player(t, a, s, "Bob <script>", 100)
	other := player(t, a, s, "Ann", 5)
	code := p.code
	if c, _ := call(t, "GET", s.URL+"/world", code[:len(code)-1]+"2X", "", nil); c != 401 {
		t.Fatal("a wrong code got in", c)
	}
	if c, o := call(t, "GET", s.URL+"/world", strings.ToLower(strings.ReplaceAll(code, "-", " ")), "", nil); c != 200 || o["name"] != "Bob script" || o["has"] != false {
		t.Fatal("a code typed by hand", c, o)
	}
	if c, _ := call(t, "GET", s.URL+"/world/save", code, "", nil); c != 404 {
		t.Fatal("a save out of nothing", c)
	}
	p.put(200, home("1_1"))
	p.cash = 200
	var z bytes.Buffer
	g := gzip.NewWriter(&z)
	g.Write(save(p.life, 200, 0, home("1_1")))
	g.Close()
	if c, o := call(t, "PUT", s.URL+"/world/save?base=1", code, "", z.Bytes(), "X-Pack", "gzip"); c != 200 {
		t.Fatal(c, o)
	}
	// another device that still thinks version 1 is the newest
	p.put(409, home("1_1"))
	p.rev = 2
	if c, o := call(t, "GET", s.URL+"/world/save", code, "", nil); c != 200 || o["save"].(map[string]any)["cash"] != 200.0 {
		t.Fatal(c, o)
	}
	if c, _ := call(t, "GET", s.URL+"/world/save", other.code, "", nil); c != 404 {
		t.Fatal("somebody else's save", c)
	}
	// only real time counts here, and nobody comes back from the future
	for _, bad := range []P{{"easy": 1}, {"hard": 1}, {"skew": 90 * 3600e3}, {"skew": 1234567}, {"me": P{"t": time.Now().Add(time.Hour).UnixMilli()}}, {"mp": P{"life": p.life, "in": 9}}, {"cash": 1e15}} {
		q := P{}
		json.Unmarshal(save(p.life, 200, 0), &q)
		for k, v := range bad {
			q["save"].(map[string]any)[k] = v
		}
		b, _ := json.Marshal(q)
		if c, o := call(t, "PUT", s.URL+"/world/save?base=2", code, "", b); c != 422 {
			t.Fatal("took", bad, c, o)
		}
	}
	q := P{}
	json.Unmarshal(save(p.life, 200, 0, home("1_1")), &q)
	q["save"].(map[string]any)["skew"] = -3 * 3600e3 // lives three time zones to the west
	q["save"].(map[string]any)["me"] = P{"t": time.Now().UnixMilli() - 3*3600e3}
	raw, _ := json.Marshal(q)
	if c, o := call(t, "PUT", s.URL+"/world/save?base=2", code, "", raw); c != 200 {
		t.Fatal(c, o)
	}
	p.rev = 3
	// everything is still there after a restart
	a.world.stop()
	b, err := newApp(a.dir)
	if err != nil {
		t.Fatal(err)
	}
	if _, err = b.store.auth(code); err != nil || !reflect.DeepEqual(b.config(), a.config()) || b.world.L[code[:8]] == nil || b.world.L[code[:8]].Cash != 200 {
		t.Fatal("lost after a restart")
	}
	if raw, _ := os.ReadFile(filepath.Join(a.dir, "players.json")); strings.Contains(string(raw), code[9:]) {
		t.Fatal("the code itself is on disk")
	}
	// start over: the old life is gone, on every device
	old := p.life
	if c, _ := call(t, "POST", s.URL+"/world/reset", code, "", nil); c != 200 {
		t.Fatal("reset", c)
	}
	p.put(410, home("1_1"))
	if o := p.world(); o["has"] != false || p.life == old {
		t.Fatal("still the old life", o)
	}
	if c, _ := call(t, "GET", s.URL+"/world/save", code, "", nil); c != 404 {
		t.Fatal("the old life came back")
	}
	p.put(200, home("1_2"))
	for i, want := range []int{200, 200, 422} {
		if c, _ := call(t, "POST", s.URL+"/world/reset", code, "", nil); c != want {
			t.Fatal("reset", i, c)
		}
	}
	a.store.block(code[:8], true)
	if c, _ := call(t, "GET", s.URL+"/world", code, "", nil); c != 403 {
		t.Fatal("blocked and still in")
	}
}

func TestSaleBetweenPlayers(t *testing.T) {
	a, s := testApp(t)
	bob, ann := player(t, a, s, "Bob", 300000), player(t, a, s, "Ann", 100000)
	bob.put(200, home("1_1"))
	ann.put(200, home("2_2"))
	land := P{"cell": "5_-7", "price": 80000, "type": "house", "lat": 41.05, "lng": -76.2}
	bob.deed(200, "claim", land)
	ann.deed(422, "claim", land)
	ann.deed(422, "claim", P{"cell": "1_1", "price": 80000, "type": "house"}) // Bob lives there
	bob.cash -= 80000
	bob.put(200, home("1_1"), acre("5_-7", 80000))
	ann.deed(422, "offer", P{"cell": "5_-7", "sale": 1})
	ann.deed(422, "buy", P{"cell": "5_-7", "sale": 0})
	bob.deed(422, "offer", P{"cell": "5_-7", "sale": 80000000})
	bob.deed(200, "offer", P{"cell": "5_-7", "sale": 99000})
	if o := ann.deed(200, "look", P{"cell": "5_-7"}); o["owner"] != "Bob" || o["sale"] != 99000.0 {
		t.Fatal(o)
	}
	ann.deed(422, "buy", P{"cell": "5_-7", "sale": 99000}) // 101970 with closing costs
	bob.deed(200, "offer", P{"cell": "5_-7", "sale": 90000})
	ann.deed(422, "buy", P{"cell": "5_-7", "sale": 99000}) // the old price
	ann.deed(200, "buy", P{"cell": "5_-7", "sale": 90000})
	ann.deed(422, "buy", P{"cell": "5_-7", "sale": 90000}) // twice
	// Ann's phone died before she saved: her old save must neither lose the acre nor keep the money
	ann.put(200, home("2_2"))
	is(t, a.world.D["5_-7"].Owner, ann.code[:8])
	// and she cannot spend the same money again
	bob.deed(200, "claim", P{"cell": "6_6", "price": 50000, "type": "none"})
	bob.put(200, home("1_1"), acre("5_-7", 80000), acre("6_6", 50000))
	is(t, a.world.D["5_-7"].Owner, ann.code[:8]) // Bob's save is behind too. That gives him nothing back
	bob.deed(200, "offer", P{"cell": "6_6", "sale": 50000})
	ann.deed(422, "buy", P{"cell": "6_6", "sale": 50000})
	is(t, ann.read(), "[got]")
	is(t, ann.cash, 100000-92700)
	ann.put(200, home("2_2"), acre("5_-7", 90000))
	is(t, ann.read(), "[]")
	is(t, bob.read(), "[sold]")
	is(t, bob.cash, 220000+90000)
	bob.put(200, home("1_1"), acre("6_6", 50000))
	is(t, bob.read(), "[]")
	// the bank takes it: it is free again
	ann.put(200, home("2_2"))
	if a.world.D["5_-7"] != nil {
		t.Fatal("still owned")
	}
	// starting over gives everything back
	call(t, "POST", s.URL+"/world/reset", bob.code, "", nil)
	is(t, len(a.world.D), 0)
}

func TestRentWhileNobodyIsThere(t *testing.T) {
	a, s := testApp(t)
	bob, ann := player(t, a, s, "Bob", 300000), player(t, a, s, "Ann", 5000)
	bob.deed(200, "claim", P{"cell": "5_7", "price": 80000, "type": "house"})
	bob.put(200, home("1_1"), acre("5_7", 80000))
	ann.put(200, home("2_2"))
	bob.deed(422, "offer", P{"cell": "5_7", "rent": 80000})
	bob.deed(200, "offer", P{"cell": "5_7", "rent": 1000})
	bob.deed(422, "rent", P{"cell": "5_7", "rent": 1000})
	ann.deed(200, "rent", P{"cell": "5_7", "rent": 1000})
	is(t, ann.read(), "[home]")
	is(t, ann.cash, 3000)
	mine := P{"home": 1, "rent": 1000, "mp": 1, "cell": "5_7", "type": "house"}
	ann.put(200, mine)
	now := time.Now()
	a.world.rents(now.Add(29 * 24 * time.Hour))
	is(t, ann.read(), "[]")
	a.world.rents(now.Add(31 * 24 * time.Hour))
	a.world.rents(now.Add(31 * 24 * time.Hour))
	is(t, ann.read(), "[rent]")
	is(t, bob.read(), "[rent rent]")
	is(t, bob.cash, 302000)
	is(t, ann.cash, 2000)
	ann.put(200, mine)
	// the house is sold with her in it, and the rent goes to the new owner
	cat := player(t, a, s, "Cat", 200000)
	cat.put(200, home("3_3"))
	bob.put(200, home("1_1"), acre("5_7", 80000))
	bob.deed(200, "offer", P{"cell": "5_7", "sale": 80000})
	cat.deed(200, "buy", P{"cell": "5_7", "sale": 80000})
	cat.read()
	cat.put(200, home("3_3"), acre("5_7", 80000))
	a.world.rents(now.Add(61 * 24 * time.Hour))
	if c := cat.cash; c != 200000-82400 {
		t.Fatal(c)
	}
	is(t, cat.read(), "[info]") // she was away for two months by then: the lease is over
}

func TestLeaseEnds(t *testing.T) {
	a, s := testApp(t)
	bob, ann := player(t, a, s, "Bob", 300000), player(t, a, s, "Ann", 5000)
	bob.deed(200, "claim", P{"cell": "5_7", "price": 80000, "type": "house"})
	bob.put(200, home("1_1"), acre("5_7", 80000))
	ann.put(200, home("2_2"))
	bob.deed(200, "offer", P{"cell": "5_7", "rent": 1000})
	ann.deed(200, "rent", P{"cell": "5_7", "rent": 1000})
	ann.read()
	mine := P{"home": 1, "rent": 1000, "mp": 1, "cell": "5_7", "type": "house"}
	ann.put(200, mine)
	bob.deed(200, "notice", P{"cell": "5_7"})
	is(t, ann.read(), "[info]")
	a.world.rents(time.Now().Add(31 * 24 * time.Hour))
	is(t, ann.read(), "[out]")
	is(t, ann.cash, 4000)
	ann.put(200, home("2_3"))
	is(t, a.world.D["5_7"].Ten, "")
	// and by moving out: the save says she lives somewhere else now
	ann.deed(200, "rent", P{"cell": "5_7", "rent": 1000})
	ann.read()
	ann.put(200, mine)
	ann.put(200, home("2_4"))
	is(t, a.world.D["5_7"].Ten, "")
	is(t, ann.read(), "[info]")
	is(t, ann.cash, 3000)
}

func TestRedline(t *testing.T) {
	a, s := testApp(t)
	k, _ := rsa.GenerateKey(rand.Reader, 2048)
	bad, _ := rsa.GenerateKey(rand.Reader, 2048)
	g := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		json.NewEncoder(w).Encode(P{"keys": []P{{"kid": "k1", "kty": "RSA", "alg": "RS256", "n": base64.RawURLEncoding.EncodeToString(k.N.Bytes()), "e": "AQAB"}}})
	}))
	defer g.Close()
	a.red.url = g.URL
	now := time.Now().Unix()
	tok := func(key *rsa.PrivateKey, alg string, ch P) []byte {
		c := P{"iss": "https://securetoken.google.com/" + redlineProject, "aud": redlineProject, "sub": "uid1", "name": "Vic", "iat": now, "auth_time": now, "exp": now + 3600}
		for q, v := range ch {
			c[q] = v
		}
		h, _ := json.Marshal(P{"alg": alg, "kid": "k1"})
		b, _ := json.Marshal(c)
		x := base64.RawURLEncoding.EncodeToString(h) + "." + base64.RawURLEncoding.EncodeToString(b)
		d := sha256.Sum256([]byte(x))
		sig, _ := rsa.SignPKCS1v15(rand.Reader, key, crypto.SHA256, d[:])
		o, _ := json.Marshal(P{"token": x + "." + base64.RawURLEncoding.EncodeToString(sig)})
		return o
	}
	for i, b := range [][]byte{tok(bad, "RS256", nil), tok(k, "none", nil), tok(k, "HS256", nil), tok(k, "RS256", P{"aud": "other"}), tok(k, "RS256", P{"iss": "x"}), tok(k, "RS256", P{"exp": now - 5}), tok(k, "RS256", P{"auth_time": now - 4000}), tok(k, "RS256", P{"sub": ""})} {
		if _, _, err := a.red.check(func() string { q := struct{ Token string }{}; json.Unmarshal(b, &q); return q.Token }()); err == nil {
			t.Fatal("a false sign-in got through", i)
		}
	}
	c, o := call(t, "POST", s.URL+"/account", "", "", tok(k, "RS256", nil))
	if c != 200 || o["name"] != "Vic" {
		t.Fatal(c, o)
	}
	p := &tester{t: t, s: s, code: o["code"].(string), cash: 100}
	p.world()
	p.put(200, home("1_1"))
	// a player from the first version, who came in with a link, needs an account now. The old player goes over to it
	a.store.acc["DDDPAYER"] = &Account{ID: "DDDPAYER", Name: "Bob", Hash: hash("AAAA-BBBB-CCCC-DDDD")}
	if c, _ := call(t, "GET", s.URL+"/world", "DDDPAYER-AAAA-BBBB-CCCC-DDDD", "", nil); c != 401 {
		t.Fatal("in without an account", c)
	}
	if c, q := call(t, "POST", s.URL+"/account", "DDDPAYER-AAAA-BBBB-CCCC-DDDD", "", tok(k, "RS256", P{"sub": "uid3"})); c != 200 || q["id"] != "DDDPAYER" {
		t.Fatal(c, q)
	}
	// another phone: the same life, and both stay signed in
	c, o2 := call(t, "POST", s.URL+"/account", "", "", tok(k, "RS256", nil))
	if c != 200 || o2["id"] != o["id"] {
		t.Fatal(c, o2)
	}
	for _, q := range []any{o["code"], o2["code"]} {
		if c, w := call(t, "GET", s.URL+"/world", q.(string), "", nil); c != 200 || w["has"] != true {
			t.Fatal(c, w)
		}
	}
	// a second account does not get the first one's life, also on the same device
	if c, o = call(t, "POST", s.URL+"/account", p.code, "", tok(k, "RS256", P{"sub": "uid2"})); c != 200 || o["id"] == p.code[:8] {
		t.Fatal(c, o)
	}
}

func TestAddress(t *testing.T) {
	a, _ := testApp(t)
	h := a.uiHandler()
	set := func(host, key string) map[string]any {
		b, _ := json.Marshal(P{"v": host, "id": key})
		r := httptest.NewRequest("POST", "/api/address", bytes.NewReader(b))
		r.Host = "127.0.0.1:8770"
		r.Header.Set("X-Token", a.token)
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		o := map[string]any{}
		json.Unmarshal(w.Body.Bytes(), &o)
		return o
	}
	k := strings.Repeat("eyJhIjoi", 12)
	for _, x := range [][2]string{{"world.redlinestudio.dev", ""}, {"no spaces", k}, {"carpg", k}, {"evil.example", k}, {"redlinestudio.dev.evil.example", k}, {"world.redlinestudio.dev", "short"}} {
		if set(x[0], x[1])["err"] == nil {
			t.Fatal("took", x)
		}
	}
	if o := set("https://World.Redlinestudio.dev/", "cloudflared.exe service install "+k); o["err"] != nil || a.config().Host != "world.redlinestudio.dev" || a.config().Key != k {
		t.Fatal(o, a.config())
	}
	if b, _ := json.Marshal(a.state()); strings.Contains(string(b), k) {
		t.Fatal("the window shows the key")
	}
	set("", "")
	is(t, a.config().Host+a.config().Key, "")
}

func TestBrokenPlayersFileIsNotReplaced(t *testing.T) {
	d := t.TempDir()
	os.WriteFile(filepath.Join(d, "players.json"), []byte("[{"), 0o600)
	if _, err := newApp(d); err == nil {
		t.Fatal("started on a broken list")
	}
	if b, _ := os.ReadFile(filepath.Join(d, "players.json")); string(b) != "[{" {
		t.Fatal("wrote over it")
	}
}

func TestThin(t *testing.T) {
	// played two hours a day for a month, saved every minute. One was replaced on day 28
	t0 := time.Date(2026, 1, 1, 18, 0, 0, 0, time.UTC)
	l, now, rev := []OldSave{}, t0, 0
	for d := 0; d < 30; d++ {
		for m := 0; m < 120; m++ {
			now, rev = t0.Add(time.Duration(d*24*60+m)*time.Minute), rev+1
			l = append([]OldSave{{Rev: rev, Time: now, Keep: d == 28 && m == 60}}, l...)
			var d []OldSave
			if l, d = thin(l, now); len(l) > backups || len(l)+len(d) != min(rev, backups+1) {
				t.Fatal(rev, len(l), len(d))
			}
		}
	}
	kept, ages := false, []string{}
	for _, o := range l {
		kept = kept || o.Keep
		ages = append(ages, now.Sub(o.Time).String())
	}
	t.Log(ages)
	day := 24 * time.Hour
	if a := func(i int) time.Duration { return now.Sub(l[i].Time) }; !kept || len(l) != 5 || a(0) != 0 || a(1) < 20*time.Hour || a(1) > 2*day || a(4) < 7*day || a(4) > 15*day {
		t.Fatal(ages)
	}
}

func TestOwnSaves(t *testing.T) {
	a, s := testApp(t)
	x, y := join(t, a, s, "Vic"), join(t, a, s, "Bob")
	put := func(want, slot int, q string, cash int) map[string]any {
		t.Helper()
		c, o := call(t, "PUT", fmt.Sprintf("%s/save/%d?%s", s.URL, slot, q), x, "", save("", cash, 0))
		if c != want {
			t.Fatal(c, o)
		}
		return o
	}
	cash := func(slot, rev int) int {
		c, o := call(t, "GET", fmt.Sprintf("%s/save/%d?rev=%d", s.URL, slot, rev), x, "", nil)
		if c != 200 {
			return -c
		}
		return int(o["save"].(map[string]any)["cash"].(float64))
	}
	hour := time.Now().Add(-time.Hour).UnixMilli()
	put(200, 1, fmt.Sprintf("base=0&played=%d", hour), 100)
	put(200, 1, "base=1", 200)
	put(200, 3, "base=0", 555)
	o := put(409, 1, "base=1", 300) // another device was faster
	if o["save"].(map[string]any)["rev"].(float64) != 2 {
		t.Fatal(o)
	}
	put(200, 1, "base=2&side=1", 300) // so this one only becomes a backup
	is(t, cash(1, 0), "200")
	is(t, cash(1, 3), "300")
	put(200, 1, "base=2&keep=1", 400)
	is(t, cash(1, 0), "400")
	put(400, 0, "base=0", 1) // the online life does not go in this way
	put(400, 4, "base=0", 1)
	if c, _ := call(t, "PUT", s.URL+"/save/1?base=4", x, "", []byte(`{"game":"CARPG","save":{"v":1}} x`)); c != 413 {
		t.Fatal(c)
	}
	// deleted: gone, but the backups stay, and a new game can go there
	if c, _ := call(t, "POST", s.URL+"/save/1/drop?base=2", x, "", nil); c != 409 {
		t.Fatal(c)
	}
	if c, _ := call(t, "POST", s.URL+"/save/1/drop?base=4", x, "", nil); c != 200 {
		t.Fatal(c)
	}
	is(t, cash(1, 0), "-404")
	is(t, cash(1, 4), "400")
	put(200, 1, "base=5", 600)
	_, o = call(t, "GET", s.URL+"/saves", x, "", nil)
	l := o["saves"].([]any)
	one := l[0].(map[string]any)
	if len(l) != 2 || one["rev"].(float64) != 6 || len(one["old"].([]any)) != 4 || one["gone"] != nil {
		t.Fatal(o)
	}
	c, o := call(t, "GET", s.URL+"/backups", x, "", nil)
	if c != 200 || o["game"] != "CARPG-SAVES" || len(o["saves"].([]any)) != 4 {
		t.Fatal(c, o)
	}
	for i := 6; i < 20; i++ {
		put(200, 1, fmt.Sprintf("base=%d", i), i)
	}
	if f, _ := filepath.Glob(filepath.Join(a.dir, "saves", x[:8], "1", "*.gz")); len(f) != 6 {
		t.Fatal("files", f)
	}
	// nobody else sees any of it
	if _, o = call(t, "GET", s.URL+"/saves", y, "", nil); len(o["saves"].([]any)) != 0 {
		t.Fatal(o)
	}
	if c, _ = call(t, "GET", s.URL+"/save/1", y, "", nil); c != 404 {
		t.Fatal(c)
	}
	if c, _ = call(t, "GET", s.URL+"/saves", "", "", nil); c != 401 {
		t.Fatal(c)
	}
}

func TestOrigins(t *testing.T) {
	_, s := testApp(t)
	for o, want := range map[string]int{"https://pixevolution.github.io": 200, "http://127.0.0.1:8123": 200, "https://evil.example": 403, "http://pixevolution.github.io": 403, "https://pixevolution.github.io.evil.example": 403, "null": 403} {
		if c, _ := call(t, "GET", s.URL+"/hello", "", o, nil); c != want {
			t.Error(o, c)
		}
	}
}

func dial(t *testing.T, s *httptest.Server, code, origin string) *websocket.Conn {
	t.Helper()
	x, stop := context.WithTimeout(context.Background(), 5*time.Second)
	defer stop()
	c, _, err := websocket.Dial(x, s.URL+"/ws", &websocket.DialOptions{HTTPHeader: http.Header{"Origin": {origin}}})
	if err != nil {
		t.Fatal(err)
	}
	c.Write(x, websocket.MessageText, []byte(`{"t":"hi","code":"`+code+`"}`))
	return c
}

func next(t *testing.T, c *websocket.Conn, want string) map[string]any {
	t.Helper()
	x, stop := context.WithTimeout(context.Background(), 5*time.Second)
	defer stop()
	for {
		_, b, err := c.Read(x)
		if err != nil {
			t.Fatal("waiting for", want, err)
		}
		m := map[string]any{}
		json.Unmarshal(b, &m)
		if m["t"] == want {
			return m
		}
	}
}

const page = "https://pixevolution.github.io"

func TestPlayers(t *testing.T) {
	a, s := testApp(t)
	ca, cb := join(t, a, s, "Bob"), join(t, a, s, "Ann")
	x := context.Background()
	if _, _, err := websocket.Dial(x, s.URL+"/ws", nil); err == nil {
		t.Fatal("came in without saying from which page")
	}
	p1 := dial(t, s, ca, page)
	defer p1.CloseNow()
	next(t, p1, "wel")
	p2 := dial(t, s, cb, page)
	defer p2.CloseNow()
	if l := next(t, p2, "wel")["all"].([]any); len(l) != 1 || l[0].(map[string]any)["name"] != "Bob" {
		t.Fatal("who is there", l)
	}
	if next(t, p1, "in")["name"] != "Ann" {
		t.Fatal("nobody told Bob")
	}
	p1.Write(x, websocket.MessageText, []byte(`{"t":"me","me":{"k":"sedan"}}`))
	if next(t, p2, "me")["me"].(map[string]any)["k"] != "sedan" {
		t.Fatal("looks")
	}
	for _, bad := range []string{`{`, `{"t":"p","p":[1]}`, `{"t":"p","p":[99,0,0,0,1,0,0]}`, `{"t":"me","me":[1]}`, `{"t":"me"}`} {
		p1.Write(x, websocket.MessageText, []byte(bad))
	}
	p2.Write(x, websocket.MessageText, []byte(`{"t":"p","p":[41.05,-76.23,0,0,1,0,0]}`))
	p1.Write(x, websocket.MessageText, []byte(`{"t":"p","p":[41.0501,-76.23,1.5,12,2,0.1,0]}`))
	q := next(t, p2, "s")["p"].([]any)[0].([]any)
	if q[1] != 41.0501 || q[5] != 2.0 {
		t.Fatal(q)
	}
	// far away: still there for the map, only not ten times a second
	p1.Write(x, websocket.MessageText, []byte(`{"t":"p","p":[10,10,0,0,1,0,0]}`))
	for i := 0; i < 5; i++ {
		if q = next(t, p2, "s")["p"].([]any)[0].([]any); q[1] == 10.0 {
			break
		}
	}
	if q[1] != 10.0 {
		t.Fatal("lost the far one", q)
	}
	a.hub.kick(cb[:8], "bye")
	r, stop := context.WithTimeout(x, 5*time.Second)
	defer stop()
	for {
		if _, _, err := p2.Read(r); err != nil {
			if websocket.CloseStatus(err) != 4010 {
				t.Fatal(err)
			}
			break
		}
	}
	next(t, p1, "out")
	if a.hub.count() != 1 {
		t.Fatal(a.hub.count())
	}
	// the same player again, somewhere else
	p3 := dial(t, s, ca, page)
	defer p3.CloseNow()
	if l := next(t, p3, "wel")["all"].([]any); len(l) != 0 {
		t.Fatal("sees his own old self", l)
	}
	a.setConfig(func(c *Config) { c.Max = 1 })
	p4 := dial(t, s, cb, page)
	if _, _, err := p4.Read(r); websocket.CloseStatus(err) != 4009 {
		t.Fatal("more than fit", err)
	}
}

func TestWindowOnlyForThisComputer(t *testing.T) {
	a, _ := testApp(t)
	h := a.uiHandler()
	try := func(host, token string) int {
		r := httptest.NewRequest("POST", "/api/state", strings.NewReader("{}"))
		r.Host = host
		r.Header.Set("X-Token", token)
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		return w.Code
	}
	if try("127.0.0.1:8770", a.token) != 200 || try("127.0.0.1:8770", "") != 403 || try("evil.example", a.token) != 403 {
		t.Fatal("the window lets somebody in")
	}
}

func TestSwitch(t *testing.T) {
	fake := filepath.Join(t.TempDir(), "fake.sh")
	os.WriteFile(fake, []byte("#!/bin/sh\necho 'INF Requesting https://api.trycloudflare.com' >&2\necho '| https://quiet-red-car.trycloudflare.com |' >&2\nexec sleep 60\n"), 0o700)
	t.Setenv("CARPG_TUNNEL", fake)
	t.Setenv("CARPG_PORT", "18771")
	t.Setenv("CARPG_CHECK", "http://127.0.0.1:18771")
	// stands in for Google and the account record
	var mu sync.Mutex
	wrote, login := []string{}, "owner"
	g := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		b, _ := io.ReadAll(r.Body)
		mu.Lock()
		defer mu.Unlock()
		switch r.URL.Path {
		case "/login":
			q := P{}
			json.Unmarshal(b, &q)
			if q["password"] != "redline::pw" {
				w.WriteHeader(400)
				w.Write([]byte(`{"error":{"message":"INVALID_LOGIN_CREDENTIALS"}}`))
				return
			}
			json.NewEncoder(w).Encode(P{"localId": login, "refreshToken": "pass1"})
		case "/token":
			json.NewEncoder(w).Encode(P{"id_token": "note", "refresh_token": "pass2"})
		case "/doc":
			if r.Method != "PATCH" || r.Header.Get("Authorization") != "Bearer note" || r.URL.Query().Get("updateMask.fieldPaths") != "carpg" {
				w.WriteHeader(403)
				return
			}
			var q struct {
				Fields struct {
					Carpg struct {
						MapValue struct {
							Fields struct{ Host struct{ StringValue string } }
						}
					}
				}
			}
			json.Unmarshal(b, &q)
			wrote = append(wrote, q.Fields.Carpg.MapValue.Fields.Host.StringValue)
		}
	}))
	defer g.Close()
	o1, o2, o3, o4 := ownerUID, urlLogin, urlToken, urlDoc
	defer func() { ownerUID, urlLogin, urlToken, urlDoc = o1, o2, o3, o4 }()
	ownerUID, urlLogin, urlToken, urlDoc = "owner", g.URL+"/login", g.URL+"/token", g.URL+"/doc"
	a, err := newApp(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	if a.own.login("V", "no") == nil {
		t.Fatal("wrong password")
	}
	login = "somebody"
	if a.own.login("V", "pw") == nil || a.config().Owner != "" {
		t.Fatal("took another account")
	}
	login = "owner"
	if err = a.own.login("V", "pw"); err != nil {
		t.Fatal(err)
	}
	for round := 0; round < 2; round++ {
		if err = a.turnOn(); err != nil {
			t.Fatal(err)
		}
		st := ""
		for i := 0; i < 100 && st != "ok"; i++ {
			time.Sleep(100 * time.Millisecond)
			st, _, _ = a.tun.status()
		}
		if st != "ok" || a.tun.host() != "quiet-red-car.trycloudflare.com" {
			t.Fatal(st, a.tun.host())
		}
		time.Sleep(2500 * time.Millisecond)
		cmd := a.tun.cmd
		a.turnOff()
		time.Sleep(300 * time.Millisecond)
		if a.tun.host() != "" || cmd.ProcessState == nil {
			t.Fatal("the tunnel is still running")
		}
		if _, err = http.Get("http://127.0.0.1:18771/hello"); err == nil {
			t.Fatal("still answers after switching off")
		}
	}
	mu.Lock()
	defer mu.Unlock()
	is(t, wrote, "[quiet-red-car.trycloudflare.com  quiet-red-car.trycloudflare.com ]")
	is(t, a.config().Owner, "pass2")
	if b, _ := json.Marshal(a.state()); strings.Contains(string(b), "pass2") {
		t.Fatal("the window shows the pass")
	}
}

// two players never get the same room, and nobody gets a room in a house that somebody has to himself
func TestRooms(t *testing.T) {
	a, s := testApp(t)
	bob, ann, cat, dan := player(t, a, s, "Bob", 9000), player(t, a, s, "Ann", 9000), player(t, a, s, "Cat", 9000), player(t, a, s, "Dan", 9000)
	live := func(cell, bid, kind string, rn int) P {
		h := home(cell)
		h["bid"], h["kind"], h["rn"] = bid, kind, rn
		return h
	}
	ask := func(bid, kind string, rn, n int) P {
		return P{"cell": "1_1", "bid": bid, "kind": kind, "rn": rn, "n": n}
	}
	for _, p := range []*tester{bob, ann, cat, dan} {
		p.put(200, home("9_9"))
	}
	bob.deed(422, "room", ask("h", "room", 2, 1)) // one bedroom: no room for rent
	is(t, bob.deed(200, "room", ask("h", "room", 2, 3))["rn"], 2)
	is(t, ann.deed(200, "room", ask("h", "room", 2, 3))["rn"], 3) // at the same moment, before Bob saved
	is(t, bob.deed(200, "room", ask("h", "room", 2, 3))["rn"], 2) // asking again changes nothing
	cat.deed(422, "room", ask("h", "room", 2, 3))                 // full
	cat.deed(422, "room", ask("h", "house", 0, 0))
	bob.put(200, live("1_1", "h", "room", 2))
	ann.put(200, live("1_1", "h", "room", 3))
	a.world.holds = nil
	cat.deed(422, "room", ask("h", "room", 2, 3))
	is(t, cat.deed(200, "room", ask("other", "house", 0, 0))["rn"], 0) // the house next door on the same acre
	cat.put(200, live("1_1", "other", "house", 0))
	a.world.holds = nil
	dan.deed(422, "room", ask("other", "room", 2, 4))
	ann.put(200, home("2_2")) // she moves out
	is(t, dan.deed(200, "room", ask("h", "room", 2, 3))["rn"], 3)
	is(t, dan.deed(200, "room", ask("flats", "apt", 2, 9))["rn"], 2)
	is(t, ann.deed(200, "room", ask("flats", "studio", 2, 9))["rn"], 1)
}
