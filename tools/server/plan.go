package main

import (
	"encoding/json"
	"math"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"time"
)

// Nobody's life stops when they put the phone away. The game leaves a plan of the next two weeks here: when the character sleeps, works, drives and walks.
// The server follows that plan and tells the others where the character is right now, the same way it does for people who are there. After two weeks the last week goes around again.
// When they are at home it only says so, not where that is.
type Seg struct {
	T0, T1   int64
	K        int // what they do, see below
	R        int // which road, -1: not known
	Car      int // their car is there with them
	Lat, Lng float64
}

const (
	kHome = iota
	kSleep
	kWork
	kShop
	kOut
	kWalk
	kDrive
	kRide
	kWrench
	kLast
)

type Plan struct {
	Life string          `json:"life"`
	Made int64           `json:"made"`
	W    json.RawMessage `json:"w"`           // what they look like
	C    json.RawMessage `json:"c,omitempty"` // their car
	Taxi json.RawMessage `json:"x,omitempty"` // the car they ride in
	Rt   [][]float64     `json:"rt"`
	Seg  []Seg           `json:"seg"`
}

type Ghost struct {
	n    int
	id   string
	name string
	p    *Plan
	k    int
	seg  int
	path *Path
	key  [2]int64
	at   [7]float64
	has  bool
}

const week = 7 * 24 * 3600e3

func (p *Plan) ok() bool {
	raw := func(b json.RawMessage, need bool) bool {
		return !need && len(b) == 0 || string(b) == "null" && !need || len(b) > 1 && len(b) < 3000 && b[0] == '{'
	}
	if len(p.Seg) < 1 || len(p.Seg) > 600 || len(p.Rt) > 24 || !raw(p.W, true) || !raw(p.C, false) || !raw(p.Taxi, false) {
		return false
	}
	n := 0
	for _, r := range p.Rt {
		if n += len(r); len(r) < 4 || len(r)%2 != 0 || n > 60000 {
			return false
		}
		for i := 0; i < len(r); i += 2 {
			if !fine(r[i], 85) || !fine(r[i+1], 180) {
				return false
			}
		}
	}
	last := int64(0)
	for _, s := range p.Seg {
		if s.T1 <= s.T0 || s.T0 < last || s.K < 0 || s.K >= kLast || s.R < -1 || s.R >= len(p.Rt) || !fine(s.Lat, 85) || !fine(s.Lng, 180) || s.T1-s.T0 > 40*24*3600e3 {
			return false
		}
		last = s.T1
	}
	return true
}

// what they are doing at this moment. The plan is over: the last week again
func (p *Plan) find(t int64) (int, int64) {
	end := p.Seg[len(p.Seg)-1].T1
	off := int64(0)
	if t >= end {
		off = ((t-end)/week + 1) * week
	}
	t -= off
	i := sort.Search(len(p.Seg), func(i int) bool { return p.Seg[i].T1 > t })
	if i >= len(p.Seg) || p.Seg[i].T0 > t {
		return -1, off
	}
	return i, off
}

// ---------- a way along the road, with the time at every few meters: slower in corners, and gently off and to a stop
type Path struct {
	t, x, y, h, v []float64
	lat, lng, k   float64
}

func (q *Path) far() float64 { return q.t[len(q.t)-1] }

func newPath(r []float64, secs float64, drive bool) *Path {
	const m = 111320
	q := &Path{lat: r[0], lng: r[1], k: math.Cos(r[0] * math.Pi / 180)}
	X, Y := []float64{}, []float64{}
	for i := 0; i < len(r); i += 2 {
		x, y := (r[i+1]-q.lng)*m*q.k, (r[i]-q.lat)*m
		if n := len(X); n == 0 || math.Hypot(x-X[n-1], y-Y[n-1]) > .3 {
			X, Y = append(X, x), append(Y, y)
		}
	}
	if len(X) < 2 {
		return nil
	}
	all := 0.
	for i := 1; i < len(X); i++ {
		all += math.Hypot(X[i]-X[i-1], Y[i]-Y[i-1])
	}
	if all > 400000 {
		return nil
	}
	step := math.Max(4, all/20000)
	n := int(all/step) + 2
	at := func(d float64, i int, s float64) (float64, float64, int, float64) {
		for i < len(X)-2 && d > s+math.Hypot(X[i+1]-X[i], Y[i+1]-Y[i]) {
			s += math.Hypot(X[i+1]-X[i], Y[i+1]-Y[i])
			i++
		}
		l := math.Hypot(X[i+1]-X[i], Y[i+1]-Y[i])
		f := math.Min(1, math.Max(0, (d-s)/l))
		return X[i] + (X[i+1]-X[i])*f, Y[i] + (Y[i+1]-Y[i])*f, i, s
	}
	px, py := make([]float64, n), make([]float64, n)
	i, s := 0, 0.
	for j := range px {
		px[j], py[j], i, s = at(math.Min(all, float64(j)*step), i, s)
	}
	q.x, q.y, q.h, q.v, q.t = make([]float64, n), make([]float64, n), make([]float64, n), make([]float64, n), make([]float64, n)
	for j := range px { // corners get round
		a, b := max(0, j-1), min(n-1, j+1)
		q.x[j], q.y[j] = (px[a]+2*px[j]+px[b])/4, (py[a]+2*py[j]+py[b])/4
	}
	q.x[0], q.y[0], q.x[n-1], q.y[n-1] = px[0], py[0], px[n-1], py[n-1]
	for j := range px {
		a, b := max(0, j-1), min(n-1, j+1)
		q.h[j] = math.Atan2(q.x[b]-q.x[a], q.y[b]-q.y[a])
		if j == n-1 && math.Hypot(q.x[b]-q.x[a], q.y[b]-q.y[a]) < .5 {
			q.h[j] = q.h[j-1]
		}
	}
	top := all / math.Max(1, secs)
	if drive {
		top = math.Min(45, math.Max(4, top*1.3))
	}
	for j := range px {
		q.v[j] = top
		if drive {
			d := math.Abs(math.Remainder(q.h[min(n-1, j+1)]-q.h[max(0, j-1)], 2*math.Pi))
			if d > .02 {
				q.v[j] = math.Min(top, math.Max(2.5, math.Sqrt(2.4*2*step/d)))
			}
		}
	}
	if drive {
		q.v[0], q.v[n-1] = .8, .8
		for j := 1; j < n; j++ {
			q.v[j] = math.Min(q.v[j], math.Sqrt(q.v[j-1]*q.v[j-1]+2*1.8*step))
		}
		for j := n - 2; j >= 0; j-- {
			q.v[j] = math.Min(q.v[j], math.Sqrt(q.v[j+1]*q.v[j+1]+2*2.2*step))
		}
	}
	for j := 1; j < n; j++ {
		q.t[j] = q.t[j-1] + math.Hypot(q.x[j]-q.x[j-1], q.y[j]-q.y[j-1])*2/(q.v[j]+q.v[j-1]) + 1e-6
	}
	// they get there when the plan says so
	f := math.Max(1, secs) / q.far()
	for j := range q.t {
		q.t[j] *= f
		q.v[j] /= f
	}
	return q
}

func (q *Path) pos(t float64) (lat, lng, h, v float64) {
	n := len(q.t)
	i := sort.SearchFloat64s(q.t, t)
	if i < 1 {
		i = 1
	}
	if i >= n {
		i = n - 1
	}
	f := math.Min(1, math.Max(0, (t-q.t[i-1])/(q.t[i]-q.t[i-1])))
	x, y := q.x[i-1]+(q.x[i]-q.x[i-1])*f, q.y[i-1]+(q.y[i]-q.y[i-1])*f
	h = q.h[i-1] + math.Remainder(q.h[i]-q.h[i-1], 2*math.Pi)*f
	return q.lat + y/111320, q.lng + x/111320/q.k, math.Remainder(h, 2*math.Pi), q.v[i-1] + (q.v[i]-q.v[i-1])*f
}

// ---------- in the hub. All of it runs while h.mu is held
func (g *Ghost) card() map[string]any {
	c := g.p.C
	if g.k == kRide {
		c = g.p.Taxi
	}
	me := map[string]any{"w": g.p.W}
	if len(c) > 2 && string(c) != "null" {
		me["c"] = c
	}
	return map[string]any{"t": "in", "id": g.n, "name": g.name, "away": 1, "do": g.k, "me": me}
}

func (g *Ghost) still() bool { return g.k != kWalk && g.k != kDrive && g.k != kRide }

// which part of the plan is it? True when that changed
func (g *Ghost) turn(t int64) bool {
	i, off := g.p.find(t)
	k, key := kHome, [2]int64{int64(i), off}
	if i >= 0 {
		k = g.p.Seg[i].K
	}
	if key == g.key && g.seg != -2 {
		return false
	}
	was := g.k
	g.key, g.k, g.seg, g.path, g.has = key, k, i, nil, false
	if i >= 0 {
		s := g.p.Seg[i]
		if !g.still() {
			if s.R >= 0 {
				g.path = newPath(g.p.Rt[s.R], float64(s.T1-s.T0)/1000, k != kWalk)
			}
		} else if k == kWork || k == kShop || k == kOut {
			if s.Lat != 0 || s.Lng != 0 {
				g.at, g.has = [7]float64{s.Lat, s.Lng, 0, 0, 3, float64(min(max(s.Car, 0), 1)), 0}, true
			}
		}
	}
	return was != k
}

func (g *Ghost) move(t int64) {
	if g.path == nil {
		return
	}
	s := g.p.Seg[g.seg]
	la, ln, r, v := g.path.pos(float64(t-g.key[1]-s.T0) / 1000)
	how := 2.
	if g.k == kWalk {
		how = 1
	}
	e := func(x, k float64) float64 { return math.Round(x*k) / k }
	g.at, g.has = [7]float64{e(la, 1e7), e(ln, 1e7), e(r, 1e3), e(v, 1e2), how, 0, 0}, true
}

func (h *Hub) ghostAdd(id string, now time.Time) *Ghost {
	p := h.plans[id]
	if p == nil || h.ghosts[id] != nil {
		return nil
	}
	for _, c := range h.c {
		if c.acc.ID == id {
			return nil
		}
	}
	h.next++
	g := &Ghost{n: h.next, id: id, name: h.a.store.nameOf(id), p: p, seg: -2}
	g.turn(now.UnixMilli())
	h.ghosts[id] = g
	return g
}

func (h *Hub) ghostOut(id string) {
	if g := h.ghosts[id]; g != nil {
		delete(h.ghosts, id)
		b, _ := json.Marshal(map[string]any{"t": "out", "id": g.n, "away": 1})
		h.all2(b)
	}
}

// only games that know about people who are away hear about them
func (h *Hub) all2(b []byte) {
	for _, c := range h.c {
		if c.v > 1 {
			c.send(b)
		}
	}
}

// who has been away for two months has left town
func (h *Hub) ghostCheck(now time.Time) {
	for id := range h.plans {
		old := now.Sub(h.a.store.seen(id)) > 60*24*time.Hour || h.a.store.blocked(id)
		if old {
			h.ghostOut(id)
		} else if g := h.ghostAdd(id, now); g != nil {
			b, _ := json.Marshal(g.card())
			h.all2(b)
		}
	}
}

func (h *Hub) planFile(id string) string { return filepath.Join(h.dir, id+".json") }

func (h *Hub) loadPlans() {
	l, _ := os.ReadDir(h.dir)
	for _, f := range l {
		id, ok := strings.CutSuffix(f.Name(), ".json")
		if !ok {
			continue
		}
		b, err := os.ReadFile(filepath.Join(h.dir, f.Name()))
		p := &Plan{}
		if err == nil && json.Unmarshal(b, p) == nil && p.ok() && h.a.world.lifeID(id) == p.Life {
			h.plans[id] = p
		}
	}
}

func (h *Hub) setPlan(id string, p *Plan) error {
	b, err := json.Marshal(p)
	if err != nil {
		return err
	}
	if err = os.MkdirAll(h.dir, 0o700); err == nil {
		err = writeFile(h.planFile(id), b)
	}
	if err != nil {
		return err
	}
	h.mu.Lock()
	defer h.mu.Unlock()
	h.plans[id] = p
	h.ghostOut(id)
	if g := h.ghostAdd(id, time.Now()); g != nil {
		b, _ := json.Marshal(g.card())
		h.all2(b)
	}
	return nil
}

func (h *Hub) dropPlan(id string) {
	h.mu.Lock()
	defer h.mu.Unlock()
	delete(h.plans, id)
	h.ghostOut(id)
	os.Remove(h.planFile(id))
}

func (w *World) lifeID(id string) string {
	w.mu.Lock()
	defer w.mu.Unlock()
	if l := w.L[id]; l != nil {
		return l.ID
	}
	return ""
}
