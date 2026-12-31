package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"math"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"sync"
	"time"
)

// The one world everybody shares. Each account has one life in it, and each acre has one owner.
// Money between players never moves directly: both sides get a numbered line in their ledger, and their game works off the lines it has not seen yet.
// The number of the last line is part of the save. So a line counts once, also when a phone dies in the middle, and also for somebody who is not there.
type Deed struct {
	Cell    string    `json:"cell"`
	Owner   string    `json:"owner"`
	Price   int64     `json:"price"` // what the acre is worth
	Lat     float64   `json:"lat"`
	Lng     float64   `json:"lng"`
	Type    string    `json:"type"`
	Town    string    `json:"town"`
	Indoor  int       `json:"indoor"`
	Outdoor int       `json:"outdoor"`
	Home    bool      `json:"home,omitempty"` // the owner lives there
	Since   time.Time `json:"since"`
	Seen    bool      `json:"seen,omitempty"` // it was in a save of the owner
	Sale    int64     `json:"sale,omitempty"` // what the owner asks for it
	Rent    int64     `json:"rent,omitempty"` // what the owner asks a month
	Ten     string    `json:"ten,omitempty"`
	TRent   int64     `json:"tRent,omitempty"`
	TDep    int64     `json:"tDep,omitempty"`
	TSeen   bool      `json:"tSeen,omitempty"`
	Due     time.Time `json:"due,omitzero"`
	End     bool      `json:"end,omitempty"` // the owner gave notice
}

type Line struct {
	N    int             `json:"n"`
	T    time.Time       `json:"t"`
	K    string          `json:"k"` // got, sold, home, rent, out, info, car, carsold
	A    int64           `json:"a,omitempty"`
	W    string          `json:"w"`
	Cell string          `json:"cell,omitempty"`
	D    *Deed           `json:"d,omitempty"`
	X    json.RawMessage `json:"x,omitempty"`   // a car
	Car  int64           `json:"car,omitempty"` // which car of the seller
}

type Life struct {
	ID    string    `json:"id"`
	Born  time.Time `json:"born"`
	Has   bool      `json:"has,omitempty"` // there is a save
	Seq   int       `json:"seq"`
	In    int       `json:"in"` // the last line that is in the save
	Cash  int64     `json:"cash"`
	Saved time.Time `json:"saved,omitzero"`
	Home  string    `json:"home,omitempty"`
	Kind  string    `json:"kind,omitempty"`
	Bid   string    `json:"bid,omitempty"` // which building on the acre
	Rn    int       `json:"rn,omitempty"`  // which room of the house, or which apartment
	Lines []Line    `json:"lines,omitempty"`
	Reset []int64   `json:"reset,omitempty"`
}

type World struct {
	a     *App
	mu    sync.Mutex
	path  string
	dirty bool
	quit  chan struct{}
	turns map[string]*sync.Mutex
	holds map[string]hold  // who is signing a lease right now
	D     map[string]*Deed `json:"deeds"`
	L     map[string]*Life `json:"lives"`
}

type hold struct {
	cell, bid, kind string
	rn              int
	until           time.Time
}

const (
	month    = 30 * 24 * time.Hour
	maxPrice = 500_000_000
)

var (
	cellOK  = regexp.MustCompile(`^-?\d{1,7}_-?\d{1,7}$`)
	typeOK  = regexp.MustCompile(`^[a-z]{1,16}$`)
	errGone = errors.New("Not there")
)

func (w *World) turn(id string) func() {
	w.mu.Lock()
	if w.turns == nil {
		w.turns = map[string]*sync.Mutex{}
	}
	t := w.turns[id]
	if t == nil {
		t = &sync.Mutex{}
		w.turns[id] = t
	}
	w.mu.Unlock()
	t.Lock()
	return t.Unlock
}

func say(s string) error { return errors.New(s) }

func openWorld(a *App, dir string) (*World, error) {
	w := &World{a: a, path: filepath.Join(dir, "world.json"), D: map[string]*Deed{}, L: map[string]*Life{}}
	b, err := os.ReadFile(w.path)
	if os.IsNotExist(err) {
		return w, nil
	}
	if err != nil {
		return nil, err
	}
	if err = json.Unmarshal(b, w); err != nil {
		return nil, fmt.Errorf("world.json cannot be read: %w", err)
	}
	return w, nil
}

func (w *World) flush() error {
	b, err := json.Marshal(w)
	if err == nil {
		err = writeFile(w.path, b)
	}
	w.dirty = err != nil
	if err != nil {
		w.a.say("The world could not be written to disk: %v", err)
	}
	return err
}

func (w *World) start() {
	w.mu.Lock()
	w.quit = make(chan struct{})
	q := w.quit
	w.mu.Unlock()
	go func() {
		t := time.NewTicker(5 * time.Second)
		defer t.Stop()
		for k := 0; ; k++ {
			if k%12 == 0 {
				w.rents(time.Now())
			}
			w.mu.Lock()
			if w.dirty {
				w.flush()
			}
			w.mu.Unlock()
			select {
			case <-q:
				return
			case <-t.C:
			}
		}
	}()
}

func (w *World) stop() {
	w.mu.Lock()
	defer w.mu.Unlock()
	if w.quit != nil {
		close(w.quit)
		w.quit = nil
	}
	if w.dirty {
		w.flush()
	}
}

func (w *World) life(id string) *Life {
	l := w.L[id]
	if l == nil {
		l = &Life{ID: randCode(10), Born: time.Now()}
		w.L[id] = l
		w.dirty = true
	}
	return l
}

func (w *World) line(id string, n Line) {
	l := w.life(id)
	l.Seq++
	n.N, n.T = l.Seq, time.Now()
	if n.D != nil {
		q := *n.D
		q.Owner, q.Ten = "", ""
		n.D = &q
	}
	l.Lines = append(l.Lines, n)
	w.dirty = true
}

// money this player really has: what was in the last save, and the lines that came after it
func (l *Life) funds() int64 {
	c := l.Cash
	for _, x := range l.Lines {
		if x.N > l.In {
			c += x.A
		}
	}
	return c
}

func (l *Life) waits(cell, k string) bool {
	for _, x := range l.Lines {
		if x.N > l.In && x.Cell == cell && (k == "" || x.K == k) {
			return true
		}
	}
	return false
}

func (d *Deed) where() string {
	if d.Town != "" {
		return "the acre " + d.Town
	}
	return "your acre"
}

// the tenant is out. The deposit goes back to them
func (w *World) vacate(d *Deed, tell, own string) {
	if d.Ten == "" {
		return
	}
	if tell != "" {
		w.line(d.Ten, Line{K: "out", A: d.TDep, W: tell, Cell: d.Cell})
	} else if d.TDep > 0 {
		w.line(d.Ten, Line{K: "info", A: d.TDep, W: "Deposit back from your old place", Cell: d.Cell})
	}
	if own != "" {
		w.line(d.Owner, Line{K: "info", W: own, Cell: d.Cell})
	}
	d.Ten, d.TRent, d.TDep, d.TSeen, d.End, d.Due = "", 0, 0, false, false, time.Time{}
}

func (w *World) drop(d *Deed) {
	if d.Ten != "" {
		w.nudge(d.Ten)
	}
	w.vacate(d, "The place you rent changed hands, and the new owner did not keep the lease. You have to move out. Your deposit came back.", "")
	delete(w.D, d.Cell)
	w.dirty = true
}

type saveHead struct {
	Easy, Hard, Skew float64
	Cash             float64
	Mp               struct {
		Life string
		In   int
	}
	Me    struct{ T float64 }
	Props []struct {
		Home, Rent, Price         float64
		Mp                        float64
		Cell, Type, Town, Kind    string
		Lat, Lng, Indoor, Outdoor float64
		Rn                        float64
		Bid                       any
	}
}

// may this save be part of the world?
func (w *World) check(id string, h *saveHead) error {
	w.mu.Lock()
	defer w.mu.Unlock()
	l := w.life(id)
	if h.Mp.Life != l.ID {
		return errGone
	}
	// the clock shows the time where the character lives. That is a time zone away at the most, in quarters of an hour
	const day = 24 * 3600e3
	if h.Easy != 0 || h.Hard != 0 || math.Abs(h.Skew) > 1.1*day || math.Mod(h.Skew, 900e3) != 0 || h.Me.T-h.Skew > float64(time.Now().Add(5*time.Minute).UnixMilli()) {
		return say("The world runs in real time. The clock of this device is not right.")
	}
	if math.IsNaN(h.Cash) || math.Abs(h.Cash) > 1e12 || h.Mp.In > l.Seq || h.Mp.In < l.In {
		return say("This save does not fit to the world.")
	}
	return nil
}

// a save came in: which lines are in it, and what does this player still own?
func (w *World) saved(id, name string, h *saveHead) {
	w.mu.Lock()
	defer w.mu.Unlock()
	l := w.life(id)
	if l.Has && !l.Saved.IsZero() {
		got := int64(0)
		for _, x := range l.Lines {
			if x.N > l.In && x.N <= h.Mp.In {
				got += x.A
			}
		}
		if up := int64(h.Cash) - l.Cash - got; up > 100_000 {
			w.a.say("Have a look: %s has $%d more than %s ago", name, up, time.Since(l.Saved).Round(time.Minute))
		}
	}
	l.Has, l.Cash, l.In, l.Saved = true, int64(h.Cash), h.Mp.In, time.Now()
	k := l.Lines[:0]
	for _, x := range l.Lines {
		if x.N > l.In {
			k = append(k, x)
		}
	}
	l.Lines = k
	l.Home, l.Kind, l.Bid, l.Rn = "", "", "", 0
	mine := map[string]bool{}
	for _, p := range h.Props {
		if !cellOK.MatchString(p.Cell) {
			continue
		}
		if p.Home != 0 {
			l.Home, l.Kind = p.Cell, cleanName(p.Kind, 12)
			if p.Bid != nil {
				l.Bid = bidOf(fmt.Sprint(p.Bid))
			}
			if p.Rn > 0 && p.Rn < 1000 {
				l.Rn = int(p.Rn)
			}
		}
		if p.Rent > 0 {
			continue
		}
		mine[p.Cell] = true
		d := w.D[p.Cell]
		// something it got in another way. Not while a line about it waits: then this save is only behind
		if d == nil && p.Price >= 1 && p.Price <= maxPrice && typeOK.MatchString(p.Type) && !l.waits(p.Cell, "") && len(w.owned(id)) < 200 {
			d = &Deed{Cell: p.Cell, Owner: id, Price: int64(p.Price), Lat: p.Lat, Lng: p.Lng, Type: p.Type, Town: cleanTown(p.Town), Indoor: int(p.Indoor), Outdoor: int(p.Outdoor), Since: time.Now()}
			w.D[p.Cell] = d
		}
		if d != nil && d.Owner == id && !l.waits(p.Cell, "sold") {
			d.Seen, d.Home = true, p.Home != 0
			if d.Home {
				d.Sale, d.Rent = 0, 0
			}
		}
	}
	for _, d := range w.owned(id) {
		// the bank took it, or the purchase never went through
		if !mine[d.Cell] && (d.Seen || !l.waits(d.Cell, "got") && time.Since(d.Since) > 10*time.Minute) {
			w.drop(d)
		}
	}
	for _, d := range w.D {
		if d.Ten != id {
			continue
		}
		if l.Home == d.Cell {
			d.TSeen = true
		} else if d.TSeen || !l.waits(d.Cell, "home") && time.Since(d.Since) > 10*time.Minute {
			w.vacate(d, "", name+" moved out of "+d.where())
			w.nudge(d.Owner)
		}
	}
	w.dirty = true
}

func cleanTown(s string) string { return cleanName(s, 40) }

func (w *World) owned(id string) []*Deed {
	o := []*Deed{}
	for _, d := range w.D {
		if d.Owner == id {
			o = append(o, d)
		}
	}
	sort.Slice(o, func(i, j int) bool { return o[i].Since.Before(o[j].Since) })
	return o
}

func (w *World) nudge(id string) { go w.a.hub.tell(id, []byte(`{"t":"mail"}`)) }

// once a month, for people who are there and people who are not
func (w *World) rents(now time.Time) {
	w.mu.Lock()
	defer w.mu.Unlock()
	hit := false
	for _, d := range w.D {
		for g := 0; g < 24 && d.Ten != "" && !d.Due.After(now); g++ {
			hit = true
			t := d.Ten
			if d.End {
				w.vacate(d, "Your landlord ended the lease. You have to move out. Your deposit came back.", w.a.store.nameOf(t)+" moved out of "+d.where())
			} else if now.Sub(w.a.store.seen(t)) > 60*24*time.Hour {
				w.vacate(d, "You were away for two months, and your landlord ended the lease. Your deposit came back.", w.a.store.nameOf(t)+" has not been around for two months. The lease for "+d.where()+" is over")
			} else {
				w.line(t, Line{K: "rent", A: -d.TRent, W: "Rent", Cell: d.Cell})
				w.line(d.Owner, Line{K: "rent", A: d.TRent, W: "Rent from " + w.a.store.nameOf(t), Cell: d.Cell})
				d.Due = d.Due.Add(month)
			}
			w.nudge(t)
			w.nudge(d.Owner)
		}
	}
	if hit {
		w.flush()
	}
}

// what everybody may know about an acre
func (w *World) look(id, cell string) map[string]any {
	n := 0
	for k, l := range w.L {
		if k != id && l.Home == cell {
			n++
		}
	}
	o := map[string]any{"cell": cell, "homes": n, "rooms": 1}
	d := w.D[cell]
	if d == nil {
		return o
	}
	o["owned"], o["sale"], o["rent"], o["taken"], o["price"], o["type"] = true, d.Sale, d.Rent, d.Ten != "", d.Price, d.Type
	if d.Owner == id {
		o["mine"] = true
	} else if !d.Home { // whose home it is stays between them and the server
		o["owner"] = w.a.store.nameOf(d.Owner)
	}
	if d.Ten == id {
		o["myhome"] = true
	}
	return o
}

func (w *World) card(d *Deed, id string) map[string]any {
	o := map[string]any{"cell": d.Cell, "lat": d.Lat, "lng": d.Lng, "type": d.Type, "town": d.Town, "price": d.Price, "indoor": d.Indoor, "outdoor": d.Outdoor, "sale": d.Sale, "rent": d.Rent, "taken": d.Ten != ""}
	if d.Owner == id {
		o["home"] = d.Home
		if d.Ten != "" {
			o["tenant"], o["tRent"], o["due"], o["end"] = w.a.store.nameOf(d.Ten), d.TRent, d.Due, d.End
		}
	} else {
		o["owner"] = w.a.store.nameOf(d.Owner)
	}
	return o
}

func (w *World) state(id string) map[string]any {
	w.mu.Lock()
	defer w.mu.Unlock()
	l := w.life(id)
	lines := append([]Line{}, l.Lines...)
	own := []map[string]any{}
	for _, d := range w.owned(id) {
		own = append(own, w.card(d, id))
	}
	n := 0
	for _, x := range w.L {
		if x.Has {
			n++
		}
	}
	return map[string]any{"life": l.ID, "born": l.Born, "has": l.Has, "seq": l.Seq, "in": l.In, "lines": lines, "own": own, "lives": n, "now": time.Now().UnixMilli()}
}

func (w *World) offers(id string) []map[string]any {
	w.mu.Lock()
	defer w.mu.Unlock()
	l := []*Deed{}
	for _, d := range w.D {
		if d.Owner != id && (d.Sale > 0 || d.Rent > 0 && d.Ten == "") {
			l = append(l, d)
		}
	}
	sort.Slice(l, func(i, j int) bool { return l[i].Since.After(l[j].Since) })
	if len(l) > 300 {
		l = l[:300]
	}
	o := []map[string]any{}
	for _, d := range l {
		o = append(o, w.card(d, id))
	}
	return o
}

type deal struct {
	Cell, Type, Town, Life string
	Lat, Lng               float64
	Price, Sale, Rent      int64
	Indoor, Outdoor        int
	Bid, Kind              string
	Rn, N                  int
}

func bidOf(s string) string {
	if len(s) > 60 {
		s = s[:60]
	}
	return s
}

// one player for each room, and one for each whole house. A room is only for rent while nobody has the whole house.
// It is yours for ten minutes, until your next save says that you live there
func (w *World) room(id string, q deal) (int, error) {
	kind, bid := cleanName(q.Kind, 12), bidOf(q.Bid)
	flat := kind == "apt" || kind == "studio"
	whole := func(k string) bool { return k != "room" && k != "apt" && k != "studio" }
	taken, all := map[int]bool{}, false
	add := func(b, k string, rn int) {
		if b != bid && b != "" && bid != "" {
			return
		}
		if whole(k) {
			all = true
			return
		}
		if rn < 1 && k == "room" { // moved in before rooms had numbers: that was always the second one
			rn = 2
		}
		if rn > 0 {
			taken[rn] = true
		}
	}
	for k, l := range w.L {
		if k != id && l.Home == q.Cell {
			add(l.Bid, l.Kind, l.Rn)
		}
	}
	now := time.Now()
	for k, h := range w.holds {
		if now.After(h.until) {
			delete(w.holds, k)
		} else if k != id && h.cell == q.Cell {
			add(h.bid, h.kind, h.rn)
		}
	}
	rn := 0
	if whole(kind) {
		if all || len(taken) > 0 {
			return 0, say("Another player lives here already. Pick a different place.")
		}
	} else {
		if all && !flat {
			return 0, say("Another player rents this whole house. Pick a different place.")
		}
		lo, hi := 1, min(400, max(2, q.N))
		if !flat {
			lo, hi = 2, min(8, q.N)
			if hi < lo {
				return 0, say("This house has only one bedroom. You can only rent all of it.")
			}
		}
		if q.Rn >= lo && q.Rn <= hi && !taken[q.Rn] {
			rn = q.Rn
		}
		for i := lo; i <= hi && rn == 0; i++ {
			if !taken[i] {
				rn = i
			}
		}
		if rn == 0 {
			return 0, say("Other players have all the rooms here. Pick a different place.")
		}
	}
	if w.holds == nil {
		w.holds = map[string]hold{}
	}
	w.holds[id] = hold{q.Cell, bid, kind, rn, now.Add(10 * time.Minute)}
	return rn, nil
}

func (w *World) do(id, name, what string, q deal) (map[string]any, error) {
	if !cellOK.MatchString(q.Cell) {
		return nil, say("That is not an acre.")
	}
	w.mu.Lock()
	defer w.mu.Unlock()
	l := w.life(id)
	if q.Life != l.ID {
		return nil, errGone
	}
	d := w.D[q.Cell]
	if what == "look" {
		return w.look(id, q.Cell), nil
	}
	if what == "room" {
		if d != nil && d.Owner != id {
			return nil, say("Another player owns this place. Look under Online world, Property.")
		}
		rn, err := w.room(id, q)
		if err != nil {
			return nil, err
		}
		return map[string]any{"cell": q.Cell, "rn": rn}, nil
	}
	if what == "claim" {
		if d != nil && d.Owner == id {
			return w.look(id, q.Cell), nil
		}
		if d != nil {
			return nil, say("Another player owns this acre.")
		}
		if w.look(id, q.Cell)["homes"].(int) > 0 {
			return nil, say("Another player lives here, so it is not for sale.")
		}
		if q.Price < 1 || q.Price > maxPrice || !typeOK.MatchString(q.Type) || math.Abs(q.Lat) > 85 || math.Abs(q.Lng) > 180 || q.Indoor < 0 || q.Indoor > 100 || q.Outdoor < 0 || q.Outdoor > 1000 {
			return nil, say("That does not work for this acre.")
		}
		if len(w.owned(id)) >= 200 {
			return nil, say("You own 200 acres already. That is the most one player can have.")
		}
		w.D[q.Cell] = &Deed{Cell: q.Cell, Owner: id, Price: q.Price, Lat: q.Lat, Lng: q.Lng, Type: q.Type, Town: cleanTown(q.Town), Indoor: q.Indoor, Outdoor: q.Outdoor, Since: time.Now()}
		return w.look(id, q.Cell), w.flush()
	}
	if d == nil {
		return nil, say("No player owns this acre any more.")
	}
	if what == "offer" || what == "notice" {
		if d.Owner != id {
			return nil, say("This is not your acre.")
		}
		if what == "notice" {
			if d.Ten == "" {
				return nil, say("Nobody rents it.")
			}
			d.End = !d.End
			t := "Your landlord gave you notice. You have to be out when the month you paid for is over."
			if !d.End {
				t = "Your landlord took the notice back. You can stay."
			}
			w.line(d.Ten, Line{K: "info", W: t, Cell: d.Cell})
			w.nudge(d.Ten)
			return w.card(d, id), w.flush()
		}
		// ten times the value is plenty. It keeps people from handing all their money to a friend for an empty field
		if q.Sale < 0 || q.Rent < 0 || q.Sale > d.Price*10 || q.Rent > max(500, d.Price/10) {
			return nil, say("That is far more than it is worth. Ask for less.")
		}
		if d.Home || !d.Seen {
			return nil, say("You cannot offer the place you live in.")
		}
		if q.Rent > 0 && d.Type != "house" {
			return nil, say("Only a place with a house can be rented out.")
		}
		d.Sale, d.Rent = q.Sale, q.Rent
		return w.card(d, id), w.flush()
	}
	if d.Owner == id {
		return nil, say("This is your own acre.")
	}
	own := w.a.store.nameOf(d.Owner)
	switch what {
	case "buy":
		if d.Sale < 1 || d.Sale != q.Sale {
			return nil, say("The price changed. Have another look.")
		}
		if len(w.owned(id)) >= 200 {
			return nil, say("You own 200 acres already. That is the most one player can have.")
		}
		all := d.Sale + int64(math.Round(float64(d.Sale)*.03))
		if l.funds() < all {
			return nil, say(fmt.Sprintf("You need $%d with closing costs.", all))
		}
		old, p := d.Owner, d.Sale
		w.line(old, Line{K: "sold", A: p, W: "Sold " + d.where() + " to " + name, Cell: d.Cell})
		if d.Ten == id { // you bought the house you were renting
			w.vacate(d, "", "")
		} else if d.Ten != "" {
			w.line(d.Ten, Line{K: "info", W: name + " bought the place you rent. Your lease goes on as it was.", Cell: d.Cell})
			w.nudge(d.Ten)
		}
		d.Owner, d.Price, d.Sale, d.Rent, d.Seen, d.Home, d.Since = id, p, 0, 0, false, false, time.Now()
		w.line(id, Line{K: "got", A: -all, W: "Bought an acre from " + own, Cell: d.Cell, D: d})
		w.nudge(old)
		w.a.say("%s sold an acre to %s for $%d", own, name, p)
	case "rent":
		if d.Rent < 1 || d.Rent != q.Rent || d.Ten != "" {
			return nil, say("It is not for rent like that any more. Have another look.")
		}
		if l.funds() < d.Rent*2 {
			return nil, say(fmt.Sprintf("You need $%d for the first month and the deposit.", d.Rent*2))
		}
		for _, o := range w.D {
			if o.Ten == id && !o.TSeen {
				return nil, say("You just rented another place.")
			}
		}
		d.Ten, d.TRent, d.TDep, d.TSeen, d.Due, d.End, d.Since = id, d.Rent, d.Rent, false, time.Now().Add(month), false, time.Now()
		w.line(id, Line{K: "home", A: -2 * d.Rent, W: "First month and deposit to " + own, Cell: d.Cell, D: d})
		w.line(d.Owner, Line{K: "rent", A: d.Rent, W: "First month of rent from " + name, Cell: d.Cell})
		w.nudge(d.Owner)
		w.a.say("%s rents a place from %s for $%d a month", name, own, d.Rent)
	default:
		return nil, say("bad request")
	}
	return w.look(id, q.Cell), w.flush()
}

// one life each. Starting over gives everything back to the world
func (w *World) reset(id string) error {
	w.mu.Lock()
	defer w.mu.Unlock()
	l := w.life(id)
	now := time.Now()
	k := []int64{}
	for _, t := range l.Reset {
		if now.Unix()-t < 86400 {
			k = append(k, t)
		}
	}
	if len(k) >= 3 {
		return say("You started over three times today. Try again tomorrow.")
	}
	for _, d := range w.owned(id) {
		w.drop(d)
	}
	for _, d := range w.D {
		if d.Ten == id {
			w.vacate(d, "", w.a.store.nameOf(id)+" moved out of "+d.where())
			w.nudge(d.Owner)
		}
	}
	// the count goes on, so nothing old can be mistaken for something new
	w.L[id] = &Life{ID: randCode(10), Born: now, Seq: l.Seq, In: l.Seq, Reset: append(k, now.Unix())}
	return w.flush()
}
