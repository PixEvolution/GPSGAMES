package main

import (
	"context"
	"encoding/json"
	"strings"
	"testing"
	"time"

	"github.com/coder/websocket"
)

func closed(t *testing.T, c *websocket.Conn, want websocket.StatusCode) string {
	t.Helper()
	x, stop := context.WithTimeout(context.Background(), 5*time.Second)
	defer stop()
	for {
		if _, _, err := c.Read(x); err != nil {
			if websocket.CloseStatus(err) != want {
				t.Fatal("want", want, "got", err)
			}
			return err.Error()
		}
	}
}

func TestFreeroamServers(t *testing.T) {
	a, s := testApp(t)
	a.rooms.idle = 1200 * time.Millisecond
	t.Cleanup(a.rooms.stop)
	ca, cb, cc := join(t, a, s, "Ann"), join(t, a, s, "Bob"), join(t, a, s, "Cid")
	if n, _ := call(t, "GET", s.URL+"/rooms", "", page, nil); n != 401 {
		t.Fatal("list without an account", n)
	}
	if n, _ := call(t, "POST", s.URL+"/room", ca, page, []byte(`{"name":" <> "}`)); n != 422 {
		t.Fatal("empty name", n)
	}
	n, m := call(t, "POST", s.URL+"/room", ca, page, []byte(`{"name":"Ann <b>& friends</b>","pw":"zoom","set":{"dmg":7,"off":3600000,"wx":"lava"}}`))
	if n != 200 {
		t.Fatal(n, m)
	}
	id := m["id"].(string)
	list := func(code string) []any {
		_, m := call(t, "GET", s.URL+"/rooms", code, page, nil)
		return m["rooms"].([]any)
	}
	l := list(cb)
	r := l[0].(map[string]any)
	if b, _ := json.Marshal(l); len(l) != 1 || strings.Contains(string(b), "zoom") || r["lock"] != true || r["name"] != "Ann b friendsb" || r["mine"] != false || r["set"].(map[string]any)["dmg"] != 1.0 || r["set"].(map[string]any)["wx"] != "" {
		t.Fatal(string(b))
	}
	in := func(code, pw string) *websocket.Conn {
		return dialV(t, s.URL, code, `,"v":3,"room":"`+id+`","pw":"`+pw+`"`)
	}
	closed(t, in(cb, "nope"), 4012)
	closed(t, dialV(t, s.URL, cb, `,"v":3,"room":"feed","pw":"zoom"`), 4011)
	pa := in(ca, "")
	defer pa.CloseNow()
	na := next(t, pa, "wel")["id"].(float64)
	if q := next(t, pa, "room"); q["host"] != na || q["open"] != false {
		t.Fatal(q)
	}
	pb := in(cb, "zoom")
	defer pb.CloseNow()
	nb := next(t, pb, "wel")["id"].(float64)
	if q := next(t, pb, "room"); q["host"] != na {
		t.Fatal(q)
	}
	// somebody in the online world hears nothing of it
	pw := dialV(t, s.URL, cc, `,"v":3`)
	defer pw.CloseNow()
	if l := next(t, pw, "wel")["all"].([]any); len(l) != 0 {
		t.Fatal(l)
	}
	tellit(t, pb, `{"t":"p","p":[41.05,-76.23,0,0,1,0,0]}`)
	tellit(t, pa, `{"t":"p","p":[41.0501,-76.23,1.5,12,2,0.1,0]}`)
	if q := next(t, pb, "s")["p"].([]any)[0].([]any); q[0] != na || q[5] != 2.0 {
		t.Fatal(q)
	}
	// only the host makes the rules
	tellit(t, pb, `{"t":"set","set":{"dmg":0}}`)
	tellit(t, pb, `{"t":"kick","to":%d}`, int(na))
	tellit(t, pa, `{"t":"set","set":{"dmg":0,"off":-5000,"wx":"fog"}}`)
	for {
		q := next(t, pb, "room")
		set := q["set"].(map[string]any)
		if set["wx"] == "fog" {
			if set["dmg"] != 0.0 || set["off"] != -5000.0 {
				t.Fatal(q)
			}
			break
		}
		if set["dmg"] == 0.0 {
			t.Fatal("a guest changed the rules")
		}
	}
	if p := a.players(); len(p) != 3 || a.hub.count() != 1 || a.rooms.count() != 2 {
		t.Fatal(p)
	}
	// the host goes: somebody else has it, until they are back
	pa.Close(1000, "")
	for next(t, pb, "room")["host"] != nb {
	}
	pa = in(ca, "")
	defer pa.CloseNow()
	na = next(t, pa, "wel")["id"].(float64)
	for next(t, pb, "room")["host"] != na {
	}
	tellit(t, pa, `{"t":"kick","to":%d}`, int(nb))
	if w := closed(t, pb, 4010); !strings.Contains(w, "took you off") {
		t.Fatal(w)
	}
	closed(t, in(cb, "zoom"), 4011)
	// one server each, and names only once
	if n, _ = call(t, "POST", s.URL+"/room", cb, page, []byte(`{"name":"ANN b friendsb"}`)); n != 422 {
		t.Fatal("two with one name", n)
	}
	if n, _ = call(t, "POST", s.URL+"/room", ca, page, []byte(`{"name":"Second"}`)); n != 200 {
		t.Fatal(n)
	}
	closed(t, pa, 4010)
	if l = list(cb); len(l) != 1 || l[0].(map[string]any)["lock"] != false {
		t.Fatal(l)
	}
	// nobody comes: it is gone
	for i := 0; len(list(ca)) > 0; i++ {
		if i > 40 {
			t.Fatal("still there")
		}
		time.Sleep(100 * time.Millisecond)
	}
}

func TestRoomNames(t *testing.T) {
	for in, want := range map[string]string{"  A   b ": "A b", "<script>x": "scriptx", "Cruise #1!": "Cruise #1!", strings.Repeat("ä", 40): strings.Repeat("ä", 24), "\u202e\x00": ""} {
		if got := roomName(in); got != want {
			t.Errorf("%q: %q", in, got)
		}
	}
}

// a race lobby: the race stays with the lobby, whoever the host is
func TestRaceLobby(t *testing.T) {
	a, s := testApp(t)
	t.Cleanup(a.rooms.stop)
	ca, cb := join(t, a, s, "Ann"), join(t, a, s, "Bob")
	n, m := call(t, "POST", s.URL+"/room", ca, page, []byte(`{"name":"Ann race","kind":"race"}`))
	if n != 200 {
		t.Fatal(n, m)
	}
	in := func(code string) *websocket.Conn {
		return dialV(t, s.URL, code, `,"v":3,"room":"`+m["id"].(string)+`"`)
	}
	pa := in(ca)
	if q := next(t, pa, "room"); q["kind"] != "race" || q["q"] != nil {
		t.Fatal(q)
	}
	pb := in(cb)
	defer pb.CloseNow()
	next(t, pb, "room")
	tell := func(c *websocket.Conn, v string) {
		if err := c.Write(context.Background(), websocket.MessageText, []byte(v)); err != nil {
			t.Fatal(err)
		}
	}
	tell(pb, `{"t":"race","set":{"c":{"n":"not the host"}}}`)
	tell(pa, `{"t":"race","set":{"c":{"n":"Laguna Seca"},"t0":0}}`)
	for {
		q := next(t, pb, "room")
		if q["q"] == nil {
			continue
		}
		if q["q"].(map[string]any)["c"].(map[string]any)["n"] != "Laguna Seca" {
			t.Fatal(q)
		}
		break
	}
	pa.CloseNow()
	for {
		q := next(t, pb, "room")
		if q["host"].(float64) == 2 {
			if q["q"] == nil {
				t.Fatal("the race is gone with the host", q)
			}
			break
		}
	}
	_, l := call(t, "GET", s.URL+"/rooms", cb, page, nil)
	if r := l["rooms"].([]any)[0].(map[string]any); r["kind"] != "race" || r["q"] == nil {
		t.Fatal(r)
	}
}
