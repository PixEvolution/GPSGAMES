package main

import (
	"bytes"
	"encoding/json"
	"math"
	"time"
)

// Riding along. Every seat of a vehicle is either free or taken: by the driver (0), by another player, or by somebody the driver's game put there,
// like a customer or the owner on a test drive. A player asks for a seat, the driver says yes or no, and the server checks all of it.

const maxSeats = 15

// what the driver's game says about the vehicle: how many seats it has, and which of them its own passengers are in (one bit for each)
func seatsOf(me json.RawMessage) (int, int) {
	var m struct {
		C struct {
			S float64 `json:"s"`
			N float64 `json:"n"`
		} `json:"c"`
	}
	if json.Unmarshal(me, &m) != nil || !(m.C.S >= 1 && m.C.S <= maxSeats) || !(m.C.N >= 0 && m.C.N < 1<<maxSeats) {
		return 0, 0
	}
	return int(m.C.S), int(m.C.N)
}

func (c *Client) driving() bool { return c.has && c.at[4] == 2 && c.car == 0 }

// who sits in this seat? The hub is locked
func (h *Hub) inSeat(d *Client, s int) bool {
	if s < 1 || s >= d.seats || d.npc>>s&1 == 1 {
		return true
	}
	for _, o := range h.c {
		if o.car == d.n && o.seat == s {
			return true
		}
	}
	return false
}

func (h *Hub) seatMsg(c *Client) []byte {
	b, _ := json.Marshal(map[string]any{"t": "seat", "id": c.n, "d": c.car, "s": c.seat})
	return b
}

func (h *Hub) all3(b []byte) {
	for _, c := range h.c {
		if c.v > 2 {
			c.send(b)
		}
	}
}

// out of the car, wherever it is now
func (h *Hub) hop(c *Client) {
	c.ask = 0
	if c.car == 0 {
		return
	}
	if d := h.c[c.car]; d != nil && d.has {
		c.at = d.at
		c.at[3], c.at[4], c.at[5] = 0, 1, 0
	}
	c.car, c.seat = 0, 0
	h.all3(h.seatMsg(c))
}

// everybody out: the driver got out, left, or changed to a vehicle without that seat
func (h *Hub) empty(d *Client, only bool) {
	for _, o := range h.c {
		if o.car != d.n {
			continue
		}
		if !only || o.seat >= d.seats || d.npc>>o.seat&1 == 1 {
			h.hop(o)
		}
	}
}

func (h *Hub) no(c, d *Client, why string) {
	b, _ := json.Marshal(map[string]any{"t": "no", "id": d.n, "w": why})
	c.send(b)
}

type rideMsg struct {
	T  string
	To int
	S  int
	Ok bool
	A  json.RawMessage
}

func (h *Hub) ride(c *Client, m *rideMsg) {
	h.mu.Lock()
	defer h.mu.Unlock()
	switch m.T {
	case "ask":
		d := h.c[m.To]
		if d == nil || d == c || c.v < 3 {
			return
		}
		now := time.Now()
		switch {
		case c.car != 0 || !c.has || c.at[4] != 1:
			return
		case d.v < 3 || !d.driving() || d.seats < 2:
			h.no(c, d, "nobody")
		case meters(c, d) > 25 || math.Abs(d.at[3]) > 2.5:
			h.no(c, d, "far")
		case h.inSeat(d, m.S):
			h.no(c, d, "taken")
		case now.Sub(c.askT) < 1500*time.Millisecond:
			return
		default:
			c.ask, c.askS, c.askT = d.n, m.S, now
			b, _ := json.Marshal(map[string]any{"t": "ask", "id": c.n, "s": m.S})
			d.send(b)
		}
	case "let":
		o := h.c[m.To]
		if o == nil || o.ask != c.n || time.Since(o.askT) > 60*time.Second {
			return
		}
		o.ask = 0
		switch {
		case !m.Ok:
			h.no(o, c, "said")
		case !c.driving() || o.car != 0 || meters(o, c) > 40 || math.Abs(c.at[3]) > 5:
			h.no(o, c, "far")
		case h.inSeat(c, o.askS):
			h.no(o, c, "taken")
		default:
			o.car, o.seat = c.n, o.askS
			h.all3(h.seatMsg(o))
		}
	case "mv": // another free seat in the same car
		if d := h.c[c.car]; c.car != 0 && d != nil && !h.inSeat(d, m.S) {
			c.seat = m.S
			h.all3(h.seatMsg(c))
		}
	case "hop": // to: the driver asks a passenger to get out
		if m.To != 0 && m.To != c.n {
			if o := h.c[m.To]; o != nil && o.car == c.n {
				h.hop(o)
			}
			return
		}
		h.hop(c)
	case "act": // something that only people close by can see, like a ball in the air. The server passes it on and does not look inside
		var z bytes.Buffer
		if len(m.A) < 2 || len(m.A) > 600 || m.A[0] != '{' || json.Compact(&z, m.A) != nil || !c.has {
			return
		}
		b, _ := json.Marshal(map[string]any{"t": "act", "id": c.n, "a": json.RawMessage(z.Bytes())})
		for _, o := range h.c {
			if o != c && o.v > 2 && o.has && (m.To == 0 || m.To == o.n) && meters(c, o) < 700 {
				o.send(b)
			}
		}
	}
}
