package main

import (
	"encoding/json"
	"fmt"
	"math"
	"math/rand"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"sync"
	"time"
)

// The one marketplace. Every ad is here, so two people who live close to each other see the same cars, and each car can be bought once.
// The server knows nothing about cars. When there are too few ads around somebody, it asks their game to think up some more, and from then on they are the same for all.
// Cars that players sell are here too. Their characters do the talking, also while the player is away.
type Ad struct {
	ID    int64           `json:"id"`
	Rev   int64           `json:"rev"`
	By    string          `json:"by,omitempty"`  // whose game made it up
	Own   string          `json:"own,omitempty"` // the player who sells it
	Car   int64           `json:"car,omitempty"` // which of their cars it is
	T     int64           `json:"t"`
	Exp   int64           `json:"exp"`
	Lat   float64         `json:"lat"`
	Lng   float64         `json:"lng"`
	Ask   int64           `json:"ask"`
	Floor int64           `json:"floor"`
	D     json.RawMessage `json:"d"`
	Hold  string          `json:"hold,omitempty"` // who is on the way to see it
	HoldT int64           `json:"holdT,omitempty"`
	Sold  string          `json:"sold,omitempty"`
	SoldT int64           `json:"soldT,omitempty"`
}

type grant struct {
	near, far int
	t         time.Time
}

type Market struct {
	a       *App
	mu      sync.Mutex
	path    string
	dirty   bool
	last    time.Time
	quit    chan struct{}
	grants  map[string]grant
	Next    int64            `json:"next"`
	Rev     int64            `json:"rev"`
	Ads     map[int64]*Ad    `json:"ads"`
	Top     map[string]int64 `json:"top"` // when an area last got new ads
	pending map[string]time.Time
}

const (
	firstAd  = 1_000_000_000 // far above any number a game gives out itself
	maxAds   = 60000
	maxAd    = 9000
	maxHolds = 4
	hourMs   = int64(3600e3)
)

func openMarket(a *App, dir string) (*Market, error) {
	m := &Market{a: a, path: filepath.Join(dir, "market.json"), grants: map[string]grant{}, pending: map[string]time.Time{}, Next: firstAd, Ads: map[int64]*Ad{}, Top: map[string]int64{}}
	b, err := os.ReadFile(m.path)
	if os.IsNotExist(err) {
		return m, nil
	}
	if err != nil {
		return nil, err
	}
	if err = json.Unmarshal(b, m); err != nil {
		return nil, fmt.Errorf("market.json cannot be read: %w", err)
	}
	return m, nil
}

func (m *Market) flush() error {
	b, err := json.Marshal(m)
	if err == nil {
		err = writeFile(m.path, b)
	}
	m.dirty, m.last = err != nil, time.Now()
	if err != nil {
		m.a.say("The marketplace could not be written to disk: %v", err)
	}
	return err
}

func (m *Market) start() {
	m.mu.Lock()
	m.quit = make(chan struct{})
	q := m.quit
	m.mu.Unlock()
	go func() {
		t := time.NewTicker(30 * time.Second)
		defer t.Stop()
		for {
			m.sweep(time.Now())
			select {
			case <-q:
				return
			case <-t.C:
			}
		}
	}()
}

func (m *Market) stop() {
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.quit != nil {
		close(m.quit)
		m.quit = nil
	}
	if m.dirty {
		m.flush()
	}
}

// ads run out: somebody else bought that car. What was sold is kept for a while, so a buyer whose line broke can ask again
func (m *Market) sweep(now time.Time) {
	m.mu.Lock()
	defer m.mu.Unlock()
	n := now.UnixMilli()
	for id, x := range m.Ads {
		if x.Sold != "" {
			// a player's car stays in the book much longer: their game may still think it is for sale
			if n-x.SoldT > hourMs && x.Own == "" || n-x.SoldT > 400*24*hourMs {
				delete(m.Ads, id)
				m.dirty = true
			}
		} else if x.Own != "" {
			if now.Sub(m.a.store.seen(x.Own)) > 60*24*time.Hour {
				delete(m.Ads, id)
				m.dirty = true
			}
		} else if x.Exp < n && x.HoldT < n {
			delete(m.Ads, id)
			m.dirty = true
		}
	}
	for k, t := range m.Top {
		if n-t > 72*hourMs {
			delete(m.Top, k)
		}
	}
	if m.dirty && now.Sub(m.last) > time.Minute {
		m.flush()
	}
}

func meters2(la, ln, lb, lo float64) float64 {
	const k = math.Pi / 180
	a := math.Pow(math.Sin((lb-la)*k/2), 2) + math.Cos(la*k)*math.Cos(lb*k)*math.Pow(math.Sin((lo-ln)*k/2), 2)
	return 2 * 6371000 * math.Asin(math.Min(1, math.Sqrt(a)))
}

func fine(v, max float64) bool { return !math.IsNaN(v) && math.Abs(v) <= max }

type marketAsk struct {
	Life      string
	Lat, Lng  float64
	R, Far    float64 // how far around: the usual circle, and how far the player looks beyond it
	Max, FMax int     // how many ads such a place has when it is full
	Since     int64
}

func (x *Ad) card(id string, now int64) map[string]any {
	o := map[string]any{"id": x.ID, "t": x.T, "exp": x.Exp, "lat": x.Lat, "lng": x.Lng, "ask": x.Ask, "floor": x.Floor, "d": x.D}
	if x.Own != "" {
		o["own"] = 1
	}
	if x.Hold != "" && x.Hold != id && x.HoldT > now {
		o["held"] = x.HoldT
	}
	if x.Sold == id {
		o["yours"] = 1
	}
	return o
}

func tile(q marketAsk) string {
	return strconv.Itoa(int(math.Floor(q.Lat/.4))) + "_" + strconv.Itoa(int(math.Floor(q.Lng/.5)))
}

func (m *Market) look(id string, q marketAsk) (map[string]any, error) {
	if !fine(q.Lat, 85) || !fine(q.Lng, 180) || !fine(q.R, 80000) || !fine(q.Far, 2.1e7) || q.R < 1000 {
		return nil, say("bad request")
	}
	q.Max, q.FMax = min(max(q.Max, 0), 300), min(max(q.FMax, 0), 250)
	m.mu.Lock()
	defer m.mu.Unlock()
	now := time.Now()
	n := now.UnixMilli()
	near, far := []*Ad{}, []*Ad{}
	free := 0
	for _, x := range m.Ads {
		if x.Own == id || x.Sold != "" && x.Sold != id || x.Sold == "" && x.Own == "" && x.Exp < n && x.HoldT < n {
			continue
		}
		if d := meters2(q.Lat, q.Lng, x.Lat, x.Lng); d <= q.R {
			near = append(near, x)
			if x.Own == "" {
				free++
			}
		} else if q.FMax > 0 && d <= q.Far {
			far = append(far, x)
		}
	}
	// everybody gets the same ones when there are too many: the newest
	cut := func(l []*Ad, k int) []*Ad {
		sort.Slice(l, func(i, j int) bool { return l[i].ID > l[j].ID })
		if len(l) > k {
			l = l[:k]
		}
		return l
	}
	near, far = cut(near, 500), cut(far, 300)
	ids, ads := []int64{}, []map[string]any{}
	for _, x := range append(near, far...) {
		ids = append(ids, x.ID)
		if x.Rev > q.Since {
			ads = append(ads, x.card(id, n))
		}
	}
	o := map[string]any{"ids": ids, "ads": ads, "rev": m.Rev, "now": n}
	// new cars come in one by one, and a lot at once where nobody lived before. One game at a time thinks them up
	k := tile(q)
	if now.Sub(m.pending[k]) < 25*time.Second || len(m.Ads) > maxAds {
		o["wait"] = 1
		return o, nil
	}
	a, b := 0, 0
	first := m.Top[k] == 0
	since := m.Top[k]
	if float64(free) < float64(q.Max)*.5 {
		a = int(math.Round(float64(q.Max)*.62)) - free
	} else if !first {
		// a full place turns over once in about 19 hours
		x := float64(n-m.Top[k]) / (18.75 * float64(hourMs))
		a = min(int(x*float64(q.Max)+rand.Float64()), q.Max-free)
	}
	if float64(len(far)) < float64(q.FMax)*.5 {
		b = int(math.Round(float64(q.FMax)*.6)) - len(far)
	}
	if a, b = max(a, 0), max(b, 0); a+b > 0 {
		m.grants[id] = grant{a, b, now}
		m.pending[k] = now
		o["need"], o["far"] = a, b
		if !first {
			o["from"] = max(since, n-20*hourMs)
		}
	} else if first {
		m.Top[k] = n
	}
	return o, nil
}

type newAd struct {
	T, Exp     int64
	Lat, Lng   float64
	Ask, Floor int64
	Car        int64
	D          json.RawMessage
}

func (q *newAd) ok() bool {
	return fine(q.Lat, 85) && fine(q.Lng, 180) && q.Ask >= 20 && q.Ask <= 20_000_000 && q.Floor >= 0 && q.Floor <= q.Ask && len(q.D) > 20 && len(q.D) <= maxAd && q.D[0] == '{'
}

func (m *Market) add(id string, q marketAsk, l []newAd) (map[string]any, error) {
	if !fine(q.Lat, 85) || !fine(q.Lng, 180) {
		return nil, say("bad request")
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	now := time.Now()
	n := now.UnixMilli()
	g := m.grants[id]
	if now.Sub(g.t) > 3*time.Minute {
		g = grant{}
	}
	made := 0
	for i := range l {
		x := &l[i]
		if !x.ok() || x.Floor*4 < x.Ask {
			continue
		}
		p := &g.near
		if meters2(q.Lat, q.Lng, x.Lat, x.Lng) > 80000 {
			p = &g.far
		}
		if *p < 1 {
			continue
		}
		*p--
		m.Next++
		m.Rev++
		x.T = min(max(x.T, n-21*hourMs), n)
		x.Exp = min(max(x.Exp, n+hourMs/2), n+240*hourMs)
		m.Ads[m.Next] = &Ad{ID: m.Next, Rev: m.Rev, By: id, T: x.T, Exp: x.Exp, Lat: x.Lat, Lng: x.Lng, Ask: x.Ask, Floor: x.Floor, D: x.D}
		made++
	}
	m.grants[id] = g
	if made > 0 {
		m.Top[tile(q)] = n
		m.dirty = true
	}
	if g.near+g.far < 1 || made == 0 {
		delete(m.pending, tile(q))
		delete(m.grants, id)
	}
	return map[string]any{"made": made}, nil
}

// the seller keeps it for the one who is on the way
func (m *Market) hold(id string, ad, until int64) (map[string]any, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	now := time.Now().UnixMilli()
	x := m.Ads[ad]
	if x == nil || x.Sold != "" && x.Sold != id {
		return nil, say("Somebody else bought it.")
	}
	if x.Hold != "" && x.Hold != id && x.HoldT > now {
		return nil, say("Somebody is on the way to look at it already.")
	}
	c := 0
	for _, o := range m.Ads {
		if o != x && o.Hold == id && o.HoldT > now && o.Sold == "" {
			c++
		}
	}
	if c >= maxHolds {
		return nil, say("You have other sellers waiting for you already.")
	}
	x.Hold, x.HoldT = id, min(until, now+120*hourMs)
	if until <= now {
		x.Hold, x.HoldT = "", 0
	}
	m.Rev++
	x.Rev = m.Rev
	m.dirty = true
	return map[string]any{"ok": 1}, nil
}

// first with the money gets it
func (m *Market) buy(id, name string, ad, price int64) (map[string]any, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	now := time.Now().UnixMilli()
	x := m.Ads[ad]
	if x == nil || x.Sold != "" && x.Sold != id {
		return nil, say("Somebody else bought it.")
	}
	if x.Sold == id {
		return map[string]any{"ok": 1}, nil
	}
	if x.Hold != "" && x.Hold != id && x.HoldT > now {
		return nil, say("Somebody is on the way to look at it, and the seller promised to wait.")
	}
	if x.Own == id {
		return nil, say("This is your own car.")
	}
	if x.Own != "" {
		if price < x.Floor || price > x.Ask {
			return nil, say("The seller changed the price. Have another look.")
		}
		if err := m.a.world.carSale(x, id, name, price); err != nil {
			return nil, err
		}
	}
	x.Sold, x.SoldT = id, now
	m.Rev++
	x.Rev = m.Rev
	go m.gone(x.ID)
	if x.Own != "" {
		return map[string]any{"ok": 1}, m.flush()
	}
	m.dirty = true
	return map[string]any{"ok": 1}, nil
}

func (m *Market) gone(ids ...int64) {
	b, _ := json.Marshal(map[string]any{"t": "mk", "gone": ids})
	m.a.hub.everybody(b)
}

// all the cars a player has up for sale right now. What is not on the list any more is taken down
func (m *Market) sell(id, name string, l []newAd) (map[string]any, error) {
	if len(l) > 40 {
		return nil, say("That is more cars than one person can sell at a time.")
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	now := time.Now().UnixMilli()
	want := map[int64]*newAd{}
	for i := range l {
		if l[i].ok() && l[i].Car != 0 {
			want[l[i].Car] = &l[i]
		}
	}
	up, sold, gone := map[string]int64{}, []int64{}, []int64{}
	for k, x := range m.Ads {
		if x.Own != id {
			continue
		}
		q := want[x.Car]
		if x.Sold != "" {
			sold = append(sold, x.Car)
			delete(want, x.Car)
			continue
		}
		if q == nil {
			gone = append(gone, k)
			delete(m.Ads, k)
			m.dirty = true
			continue
		}
		if x.Ask != q.Ask || x.Floor != q.Floor || string(x.D) != string(q.D) || x.Lat != q.Lat || x.Lng != q.Lng {
			x.Ask, x.Floor, x.D, x.Lat, x.Lng = q.Ask, q.Floor, q.D, q.Lat, q.Lng
			m.Rev++
			x.Rev = m.Rev
			m.dirty = true
		}
		up[strconv.FormatInt(x.Car, 10)] = x.ID
		delete(want, x.Car)
	}
	for c, q := range want {
		m.Next++
		m.Rev++
		m.Ads[m.Next] = &Ad{ID: m.Next, Rev: m.Rev, Own: id, Car: c, T: min(max(q.T, now-720*hourMs), now), Exp: now + 1e12, Lat: q.Lat, Lng: q.Lng, Ask: q.Ask, Floor: q.Floor, D: q.D}
		up[strconv.FormatInt(c, 10)] = m.Next
		m.dirty = true
	}
	if len(gone) > 0 {
		go m.gone(gone...)
	}
	return map[string]any{"up": up, "sold": sold}, nil
}

// a new life: the cars of the old one are gone
func (m *Market) reset(id string) {
	m.mu.Lock()
	defer m.mu.Unlock()
	gone := []int64{}
	for k, x := range m.Ads {
		if x.Own == id && x.Sold == "" {
			gone = append(gone, k)
			delete(m.Ads, k)
		} else if x.Own == id {
			x.Own = "-" // the cars of the next life have the same numbers again
		}
		if x.Hold == id {
			x.Hold, x.HoldT = "", 0
			m.Rev++
			x.Rev = m.Rev
		}
	}
	m.dirty = true
	if len(gone) > 0 {
		go m.gone(gone...)
	}
}

// the money for a car goes through the ledger, like the money for an acre
func (w *World) carSale(x *Ad, id, name string, price int64) error {
	w.mu.Lock()
	defer w.mu.Unlock()
	if w.life(id).funds() < price {
		return say(fmt.Sprintf("You need $%d in cash.", price))
	}
	var d struct{ N string }
	json.Unmarshal(x.D, &d)
	if d.N = cleanName(d.N, 60); d.N == "" {
		d.N = "car"
	}
	own := w.a.store.nameOf(x.Own)
	c, _ := json.Marshal(x.card(id, 0))
	w.line(id, Line{K: "car", A: -price, W: "Bought a " + d.N + " from " + own, X: c})
	w.line(x.Own, Line{K: "carsold", A: price, W: "Sold the " + d.N + " to " + name, Car: x.Car})
	w.nudge(x.Own)
	w.a.say("%s sold a %s to %s for $%d", own, d.N, name, price)
	return w.flush()
}
