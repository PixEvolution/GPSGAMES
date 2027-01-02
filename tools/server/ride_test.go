package main

import (
	"context"
	"fmt"
	"testing"
	"time"

	"github.com/coder/websocket"
)

func tellit(t *testing.T, c *websocket.Conn, s string, a ...any) {
	t.Helper()
	x, stop := context.WithTimeout(context.Background(), 5*time.Second)
	defer stop()
	if err := c.Write(x, websocket.MessageText, []byte(fmt.Sprintf(s, a...))); err != nil {
		t.Fatal(err)
	}
}

func three(t *testing.T, a *App, name string, url func(code string) *websocket.Conn, code string) (*websocket.Conn, int) {
	t.Helper()
	c := url(code)
	t.Cleanup(func() { c.CloseNow() })
	return c, int(next(t, c, "wel")["id"].(float64))
}

func TestRideAlong(t *testing.T) {
	a, s := testApp(t)
	open := func(code string) *websocket.Conn {
		x, stop := context.WithTimeout(context.Background(), 5*time.Second)
		defer stop()
		c, _, err := websocket.Dial(x, s.URL+"/ws", &websocket.DialOptions{HTTPHeader: map[string][]string{"Origin": {page}}})
		if err != nil {
			t.Fatal(err)
		}
		c.Write(x, websocket.MessageText, []byte(`{"t":"hi","v":3,"code":"`+code+`"}`))
		return c
	}
	bob, nb := three(t, a, "Bob", open, join(t, a, s, "Bob"))
	ann, na := three(t, a, "Ann", open, join(t, a, s, "Ann"))
	cat, nc := three(t, a, "Cat", open, join(t, a, s, "Cat"))
	seat := func(c *websocket.Conn, id, d, n int) {
		t.Helper()
		m := next(t, c, "seat")
		is(t, []any{m["id"], m["d"], m["s"]}, []any{id, d, n})
	}
	no := func(c *websocket.Conn, why string) { t.Helper(); is(t, next(t, c, "no")["w"], why) }
	at := func(c *websocket.Conn, lat, v float64, m int) {
		tellit(t, c, `{"t":"p","p":[%f,-76.2,0,%f,%d,0,0]}`, lat, v, m)
	}
	at(bob, 41, 0, 2)
	at(ann, 41.00005, 0, 1)
	at(cat, 41.00005, 0, 1)
	time.Sleep(100 * time.Millisecond)
	tellit(t, ann, `{"t":"ask","to":%d,"s":1}`, nb) // nobody knows yet how many seats it has
	no(ann, "nobody")
	tellit(t, bob, `{"t":"me","me":{"c":{"k":"sedan","s":4,"n":4}}}`) // seat 2 has somebody from Bob's own game in it
	next(t, ann, "me")
	next(t, cat, "me")
	for _, n := range []int{0, 2, 4, -1, 99} {
		tellit(t, ann, `{"t":"ask","to":%d,"s":%d}`, nb, n)
		no(ann, "taken")
	}
	tellit(t, bob, `{"t":"let","to":%d,"ok":true}`, na) // she did not ask
	time.Sleep(60 * time.Millisecond)                   // two players, two lines: the order is not sure
	tellit(t, ann, `{"t":"ask","to":%d,"s":1}`, nb)
	is(t, next(t, bob, "ask")["s"], 1)
	tellit(t, cat, `{"t":"let","to":%d,"ok":true}`, na) // not Cat's car
	time.Sleep(60 * time.Millisecond)
	tellit(t, bob, `{"t":"let","to":%d,"ok":false}`, na)
	no(ann, "said")
	time.Sleep(1600 * time.Millisecond)
	tellit(t, ann, `{"t":"ask","to":%d,"s":1}`, nb)
	next(t, bob, "ask")
	tellit(t, bob, `{"t":"let","to":%d,"ok":true}`, na)
	for _, c := range []*websocket.Conn{ann, bob, cat} {
		seat(c, na, nb, 1)
	}
	tellit(t, cat, `{"t":"ask","to":%d,"s":1}`, nb)
	no(cat, "taken")
	// she is where the car is, whatever her game says
	at(bob, 41.3, 20, 2)
	at(ann, 10, 0, 1)
	time.Sleep(300 * time.Millisecond)
	a.hub.mu.Lock()
	if q := a.hub.c[na].at; q[0] != 41.3 {
		t.Error("left behind", q)
	}
	a.hub.mu.Unlock()
	tellit(t, cat, `{"t":"ask","to":%d,"s":3}`, nb)
	no(cat, "far")
	tellit(t, ann, `{"t":"mv","s":2}`) // taken
	tellit(t, ann, `{"t":"mv","s":3}`)
	seat(cat, na, nb, 3)
	// a customer takes that seat in Bob's game: only one can sit there
	tellit(t, bob, `{"t":"me","me":{"c":{"k":"sedan","s":4,"n":8}}}`)
	seat(cat, na, 0, 0)
	// everybody out when the driver gets out, or is gone
	tellit(t, bob, `{"t":"me","me":{"c":{"k":"sedan","s":4}}}`)
	for i, end := range []func(){func() { at(bob, 41, 0, 1) }, func() { tellit(t, bob, `{"t":"hop","to":%d}`, nc) }, func() { bob.CloseNow() }} {
		at(bob, 41, 0, 2)
		at(cat, 41, 0, 1)
		time.Sleep(1600 * time.Millisecond)
		tellit(t, cat, `{"t":"ask","to":%d,"s":2}`, nb)
		next(t, bob, "ask")
		tellit(t, bob, `{"t":"let","to":%d,"ok":true}`, nc)
		seat(cat, nc, nb, 2)
		end()
		seat(cat, nc, 0, 0)
		_ = i
	}
	// what somebody does goes to the people close by
	at(ann, 41, 0, 1)
	time.Sleep(50 * time.Millisecond)
	tellit(t, cat, `{"t":"act","a":{"k":"shot","x":1.5}}`)
	m := next(t, ann, "act")
	is(t, []any{m["id"], m["a"].(map[string]any)["k"]}, []any{nc, "shot"})
}
