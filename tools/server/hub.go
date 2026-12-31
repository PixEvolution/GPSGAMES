package main

import (
	"bytes"
	"context"
	"encoding/json"
	"math"
	"sort"
	"strconv"
	"sync"
	"time"

	"github.com/coder/websocket"
)

// everybody who is playing right now. The server only passes on who is where: each game draws the others itself
type Client struct {
	n    int
	acc  *Account
	ws   *websocket.Conn
	out  chan []byte
	gone chan struct{}
	once sync.Once
	why  string
	me   json.RawMessage
	at   [7]float64 // lat, lng, heading, speed, how (1 on foot, 2 in a vehicle), steering, height above the ground
	has  bool
	seq  int
	t0   time.Time
}

func (c *Client) end(why string) { c.once.Do(func() { c.why = why; close(c.gone) }) }

// a slow phone never holds up the others: what it cannot take in time is left out
func (c *Client) send(b []byte) {
	select {
	case c.out <- b:
	default:
	}
}

type Hub struct {
	a    *App
	mu   sync.Mutex
	c    map[int]*Client
	next int
	quit chan struct{}
	now  int // which tick it is
}

func newHub(a *App) *Hub { return &Hub{a: a, c: map[int]*Client{}} }

func (h *Hub) count() int { h.mu.Lock(); defer h.mu.Unlock(); return len(h.c) }

func (h *Hub) start() {
	h.mu.Lock()
	h.quit = make(chan struct{})
	q := h.quit
	h.mu.Unlock()
	go func() {
		t := time.NewTicker(100 * time.Millisecond)
		defer t.Stop()
		for k := 0; ; k++ {
			select {
			case <-q:
				return
			case <-t.C:
				h.tick(k)
			}
		}
	}()
}

func (h *Hub) stop() {
	h.mu.Lock()
	if h.quit != nil {
		close(h.quit)
		h.quit = nil
	}
	l := []*Client{}
	for _, c := range h.c {
		l = append(l, c)
	}
	h.mu.Unlock()
	for _, c := range l {
		c.end("The server was switched off.")
	}
	for i := 0; i < 20 && h.count() > 0; i++ {
		time.Sleep(50 * time.Millisecond)
	}
}

func meters(a, b *Client) float64 {
	y := (a.at[0] - b.at[0]) * 111320
	d := math.Abs(a.at[1] - b.at[1])
	if d > 180 {
		d = 360 - d
	}
	return math.Hypot(y, d*111320*math.Cos(a.at[0]*math.Pi/180))
}

// ten times a second everybody close by, every two seconds everybody else
func (h *Hub) tick(k int) {
	h.mu.Lock()
	defer h.mu.Unlock()
	h.now = k
	if len(h.c) < 2 {
		return
	}
	now := time.Now().UnixMilli()
	for _, c := range h.c {
		p := [][]any{}
		for _, o := range h.c {
			if o == c || !o.has {
				continue
			}
			if (k+o.n)%20 == 0 || c.has && o.seq > k-3 && meters(c, o) < 2500 {
				p = append(p, []any{o.n, o.at[0], o.at[1], o.at[2], o.at[3], o.at[4], o.at[5], o.at[6]})
			}
		}
		if len(p) > 0 {
			b, _ := json.Marshal(map[string]any{"t": "s", "n": now, "p": p})
			c.send(b)
		}
	}
}

func (h *Hub) all(b []byte, but *Client) {
	for _, c := range h.c {
		if c != but {
			c.send(b)
		}
	}
}

func (c *Client) card() map[string]any {
	m := map[string]any{"t": "in", "id": c.n, "name": c.acc.Name}
	if c.me != nil {
		m["me"] = c.me
	}
	return m
}

func (h *Hub) list() []map[string]any {
	h.mu.Lock()
	defer h.mu.Unlock()
	o := []map[string]any{}
	for _, c := range h.c {
		w := "just came in"
		if c.has {
			w = map[float64]string{1: "on foot", 2: "driving"}[c.at[4]]
			if w == "driving" && c.at[3] != 0 {
				w = "driving " + strconv.Itoa(int(math.Abs(c.at[3])*2.237+.5)) + " mph"
			}
		}
		o = append(o, map[string]any{"id": c.acc.ID, "name": c.acc.Name, "min": int(time.Since(c.t0).Minutes()), "doing": w})
	}
	sort.Slice(o, func(i, j int) bool { return o[i]["name"].(string) < o[j]["name"].(string) })
	return o
}

func (h *Hub) tell(id string, b []byte) {
	h.mu.Lock()
	defer h.mu.Unlock()
	for _, c := range h.c {
		if c.acc.ID == id {
			c.send(b)
		}
	}
}

func (h *Hub) kick(id, why string) {
	h.mu.Lock()
	defer h.mu.Unlock()
	for _, c := range h.c {
		if c.acc.ID == id {
			c.end(why)
		}
	}
}

func (h *Hub) serve(ctx context.Context, ws *websocket.Conn, acc *Account) {
	c := &Client{acc: acc, ws: ws, out: make(chan []byte, 64), gone: make(chan struct{}), t0: time.Now()}
	conf := h.a.config()
	h.mu.Lock()
	n := 0
	for _, o := range h.c {
		if o.acc.ID == acc.ID { // the same player on another device: the new one plays on
			o.end("You are playing on another device now.")
		} else {
			n++
		}
	}
	if h.quit == nil || n >= conf.Max {
		h.mu.Unlock()
		ws.Close(4009, "The server is full.")
		return
	}
	h.next++
	c.n = h.next
	l := []map[string]any{}
	for _, o := range h.c {
		if o.acc.ID != acc.ID {
			l = append(l, o.card())
		}
	}
	b, _ := json.Marshal(map[string]any{"t": "wel", "id": c.n, "sid": conf.SID, "name": conf.Name, "you": acc.Name, "all": l})
	c.send(b)
	h.c[c.n] = c
	in, _ := json.Marshal(c.card())
	h.all(in, c)
	h.mu.Unlock()
	h.a.say("%s is online", acc.Name)

	ctx, stop := context.WithCancel(ctx)
	defer stop()
	go func() {
		p := time.NewTicker(20 * time.Second)
		defer p.Stop()
		for {
			var err error
			select {
			case <-ctx.Done():
				return
			case <-c.gone:
				ws.Close(4010, c.why)
				stop()
				return
			case b := <-c.out:
				x, s := context.WithTimeout(ctx, 10*time.Second)
				err = ws.Write(x, websocket.MessageText, b)
				s()
			case <-p.C:
				x, s := context.WithTimeout(ctx, 15*time.Second)
				err = ws.Ping(x)
				s()
			}
			if err != nil {
				stop()
				return
			}
		}
	}()
	lim := &bucket{40, 40, 20, time.Now()}
	for {
		_, b, err := ws.Read(ctx)
		if err != nil {
			break
		}
		if lim.take() {
			h.read(c, b)
		}
	}
	h.mu.Lock()
	delete(h.c, c.n)
	b, _ = json.Marshal(map[string]any{"t": "out", "id": c.n})
	h.all(b, nil)
	h.mu.Unlock()
	h.a.say("%s left", acc.Name)
}

func (h *Hub) read(c *Client, b []byte) {
	var m struct {
		T  string
		P  []float64
		Me json.RawMessage
	}
	if json.Unmarshal(b, &m) != nil {
		return
	}
	switch m.T {
	case "p":
		if len(m.P) != 7 {
			return
		}
		lo := [7]float64{-85, -180, -7, -150, 1, -1.5, -50}
		hi := [7]float64{85, 180, 7, 150, 2, 1.5, 200}
		var p [7]float64
		for i, v := range m.P {
			if math.IsNaN(v) || v < lo[i] || v > hi[i] {
				return
			}
			e := 1e2
			if i < 2 {
				e = 1e7
			} else if i == 2 {
				e = 1e3
			}
			p[i] = math.Round(v*e) / e
		}
		p[4] = math.Round(p[4])
		h.mu.Lock()
		c.at, c.has, c.seq = p, true, h.now
		h.mu.Unlock()
	case "me":
		var z bytes.Buffer
		if len(m.Me) > 3000 || len(m.Me) == 0 || m.Me[0] != '{' || json.Compact(&z, m.Me) != nil {
			return
		}
		h.mu.Lock()
		c.me = z.Bytes()
		q, _ := json.Marshal(map[string]any{"t": "me", "id": c.n, "me": c.me})
		h.all(q, c)
		h.mu.Unlock()
	}
}
