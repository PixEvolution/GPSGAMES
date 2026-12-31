package main

import (
	"bytes"
	"compress/gzip"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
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
	b, _ := json.Marshal(map[string]string{"key": a.config().Join, "name": name})
	c, o := call(t, "POST", s.URL+"/join", "", "", b)
	if c != 200 {
		t.Fatal("join", c, o)
	}
	return o["code"].(string)
}

func save(cash int) []byte {
	return []byte(fmt.Sprintf(`{"game":"CARPG","save":{"v":1,"name":"Save <b>1","cash":%d,"cars":[{},{}],"listings":[]}}`, cash))
}

func TestJoinAndSaves(t *testing.T) {
	a, s := testApp(t)
	if c, _ := call(t, "POST", s.URL+"/join", "", "", []byte(`{"key":"WRONG","name":"x"}`)); c != 403 {
		t.Fatal("a wrong invite got in", c)
	}
	code := join(t, a, s, "Bob <script>")
	other := join(t, a, s, "Ann")
	if c, _ := call(t, "GET", s.URL+"/saves", code[:len(code)-1]+"2X", "", nil); c != 401 {
		t.Fatal("a wrong code got in", c)
	}
	if c, o := call(t, "GET", s.URL+"/saves", strings.ToLower(strings.ReplaceAll(code, "-", " ")), "", nil); c != 200 || o["name"] != "Bob script" {
		t.Fatal("a code typed by hand", c, o)
	}
	if c, _ := call(t, "PUT", s.URL+"/save/1?base=0", code, "", []byte(`{"game":"other"}`)); c != 500 {
		t.Fatal("not a save", c)
	}
	if c, o := call(t, "PUT", s.URL+"/save/1?base=0", code, "", save(100)); c != 200 || o["save"].(map[string]any)["rev"] != 1.0 {
		t.Fatal(c, o)
	}
	var z bytes.Buffer
	g := gzip.NewWriter(&z)
	g.Write(save(200))
	g.Close()
	if c, o := call(t, "PUT", s.URL+"/save/1?base=1", code, "", z.Bytes(), "X-Pack", "gzip"); c != 200 {
		t.Fatal(c, o)
	}
	// another device that still thinks version 1 is the newest
	if c, o := call(t, "PUT", s.URL+"/save/1?base=1", code, "", save(5)); c != 409 || o["save"].(map[string]any)["rev"] != 2.0 {
		t.Fatal("wrote over a newer save", c, o)
	}
	for rev, cash := range map[string]float64{"": 200, "?rev=1": 100} {
		if c, o := call(t, "GET", s.URL+"/save/1"+rev, code, "", nil); c != 200 || o["save"].(map[string]any)["cash"] != cash {
			t.Fatal(rev, c, o)
		}
	}
	if c, _ := call(t, "GET", s.URL+"/save/1", other, "", nil); c != 404 {
		t.Fatal("somebody else's save", c)
	}
	for _, p := range []string{"0", "10", "..", "x"} {
		if c, _ := call(t, "GET", s.URL+"/save/"+p, code, "", nil); c == 200 {
			t.Fatal("slot", p)
		}
	}
	// everything is still there after a restart
	b, err := newApp(a.dir)
	if err != nil {
		t.Fatal(err)
	}
	if _, err = b.store.auth(code); err != nil || b.config() != a.config() {
		t.Fatal("lost after a restart")
	}
	if raw, _ := os.ReadFile(filepath.Join(a.dir, "players.json")); strings.Contains(string(raw), code[9:]) {
		t.Fatal("the code itself is on disk")
	}
	n, err := a.store.newCode(code[:8])
	if err != nil {
		t.Fatal(err)
	}
	if c, _ := call(t, "GET", s.URL+"/save/1", code, "", nil); c != 401 {
		t.Fatal("the old code still works")
	}
	if c, _ := call(t, "GET", s.URL+"/save/1", n, "", nil); c != 200 {
		t.Fatal("the new code does not work")
	}
	a.store.block(code[:8], true)
	if c, _ := call(t, "GET", s.URL+"/save/1", n, "", nil); c != 403 {
		t.Fatal("blocked and still in")
	}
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
	now := time.Now()
	l := []OldSave{}
	for i := 0; i < 400; i++ {
		l = append(l, OldSave{Rev: 400 - i, Time: now.Add(-time.Duration(i) * time.Hour)})
	}
	k, d := thin(l, now)
	if len(k)+len(d) != 400 || len(k) < 16 || len(k) > 22 || k[0].Rev != 400 {
		t.Fatal(len(k), len(d))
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
	a, err := newApp(t.TempDir())
	if err != nil {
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
		if st != "ok" || !strings.HasSuffix(a.invite(), "#join=quiet-red-car.trycloudflare.com/"+a.config().Join) {
			t.Fatal(st, a.invite())
		}
		cmd := a.tun.cmd
		a.turnOff()
		time.Sleep(300 * time.Millisecond)
		if a.invite() != "" || cmd.ProcessState == nil {
			t.Fatal("the tunnel is still running")
		}
		if _, err = http.Get("http://127.0.0.1:18771/hello"); err == nil {
			t.Fatal("still answers after switching off")
		}
	}
}
