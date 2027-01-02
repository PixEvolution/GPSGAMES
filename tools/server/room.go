package main

import (
	"bytes"
	"crypto/rand"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"errors"
	"math"
	"sort"
	"strings"
	"sync"
	"time"
	"unicode"
)

// Freeroam servers. Any player can start one: public, so everybody sees it, or for friends, with a password. They run inside this program and use its line.
// A room has nothing to do with the online world: no lives, no money, nothing is stored. When the last player leaves it is gone.

const (
	maxRooms = 40
	roomSize = 24
)

type RoomSet struct {
	Dmg int     `json:"dmg"` // do crashes bend the cars
	Off float64 `json:"off"` // how far the clock is away from the real one, in milliseconds
	Wx  string  `json:"wx"`  // the weather, empty: the real one
}

var weathers = map[string]bool{"": true, "clear": true, "rain": true, "hrain": true, "fog": true, "snow": true, "hsnow": true, "ice": true}

func (s *RoomSet) tidy() {
	if s.Dmg != 0 {
		s.Dmg = 1
	}
	if math.IsNaN(s.Off) || math.IsInf(s.Off, 0) {
		s.Off = 0
	}
	s.Off = math.Round(math.Max(-5e12, math.Min(5e12, s.Off)))
	if !weathers[s.Wx] {
		s.Wx = ""
	}
}

type Room struct {
	id, name, pw, owner string
	kind                string // "race": a race lobby, one race after the other. Empty: freeroam
	max                 int
	hub                 *Hub

	// the rest is guarded by the hub
	host string // who may change the rules right now
	set  RoomSet
	out  map[string]bool // taken off by the host
	q    json.RawMessage // a race lobby: the race that is on or comes next, as the host's game described it
}

type Rooms struct {
	a  *App
	mu sync.Mutex
	m  map[string]*Room

	idle time.Duration
}

func newRooms(a *App) *Rooms { return &Rooms{a: a, m: map[string]*Room{}, idle: 90 * time.Second} }

// a name everybody can read: letters, digits and a few signs
func roomName(s string) string {
	s = strings.Map(func(r rune) rune {
		if unicode.IsLetter(r) || unicode.IsDigit(r) || strings.ContainsRune(" .,!?'-_#+", r) {
			return r
		}
		return -1
	}, s)
	r := []rune(strings.Join(strings.Fields(s), " "))
	if len(r) > 24 {
		r = r[:24]
	}
	return strings.TrimSpace(string(r))
}

func (l *Rooms) open(c *Account, name, pw string, max int, set RoomSet, kind string) (*Room, error) {
	name = roomName(name)
	if len([]rune(name)) < 2 {
		return nil, errors.New("The name needs at least 2 letters.")
	}
	if len(pw) > 40 {
		return nil, errors.New("That password is too long.")
	}
	if max < 2 || max > roomSize {
		max = roomSize
	}
	set.tidy()
	if kind != "race" {
		kind = ""
	}
	var id [6]byte
	rand.Read(id[:])
	r := &Room{id: hex.EncodeToString(id[:]), name: name, pw: pw, owner: c.ID, host: c.ID, kind: kind, max: max, set: set, out: map[string]bool{}}
	r.hub = &Hub{a: l.a, c: map[int]*Client{}, plans: map[string]*Plan{}, ghosts: map[string]*Ghost{}, room: r}
	l.mu.Lock()
	var old *Room
	for _, o := range l.m {
		if o.owner == c.ID { // one each
			old = o
		} else if strings.EqualFold(o.name, name) {
			l.mu.Unlock()
			return nil, errors.New("There is a server with this name already.")
		}
	}
	if old == nil && len(l.m) >= maxRooms {
		l.mu.Unlock()
		return nil, errors.New("There are too many servers right now. Join one, or try again later.")
	}
	if old != nil {
		delete(l.m, old.id)
	}
	l.m[r.id] = r
	r.hub.start()
	l.mu.Unlock()
	if old != nil {
		old.hub.stopWhy("The host started a new server.")
	}
	l.a.say("%s started the %s %s", c.Name, r.what(), name)
	l.later(r)
	return r, nil
}

func (r *Room) what() string {
	if r.kind == "race" {
		return "race lobby"
	}
	return "freeroam server"
}

// nobody there for a while: it is over
func (l *Rooms) later(r *Room) {
	time.AfterFunc(l.idle, func() {
		l.mu.Lock()
		if l.m[r.id] != r || r.hub.count() > 0 || time.Since(r.hub.lastOut()) < l.idle-time.Second {
			l.mu.Unlock()
			return
		}
		delete(l.m, r.id)
		l.mu.Unlock()
		r.hub.stop()
		l.a.say("The %s %s closed, nobody was left", r.what(), r.name)
	})
}

func (l *Rooms) all() []*Room {
	l.mu.Lock()
	defer l.mu.Unlock()
	o := []*Room{}
	for _, r := range l.m {
		o = append(o, r)
	}
	sort.Slice(o, func(i, j int) bool { return strings.ToLower(o[i].name) < strings.ToLower(o[j].name) })
	return o
}

func (l *Rooms) stop() {
	for _, r := range l.all() {
		r.hub.stop()
	}
	l.mu.Lock()
	l.m = map[string]*Room{}
	l.mu.Unlock()
}

func (l *Rooms) kick(id, why string) {
	for _, r := range l.all() {
		r.hub.kick(id, why)
	}
}

func (l *Rooms) count() int {
	n := 0
	for _, r := range l.all() {
		n += r.hub.count()
	}
	return n
}

// what the list in the game shows. The password never leaves this program
func (l *Rooms) list(id string) []map[string]any {
	o := []map[string]any{}
	for _, r := range l.all() {
		h := r.hub
		h.mu.Lock()
		n, set, host, q := len(h.c), r.set, r.host, r.q
		h.mu.Unlock()
		o = append(o, map[string]any{"id": r.id, "name": r.name, "host": l.a.store.nameOf(host), "n": n, "max": r.max, "lock": r.pw != "", "mine": r.owner == id, "set": set, "kind": r.kind, "q": q})
	}
	return o
}

var errPw = errors.New("The password is not right.")

func (l *Rooms) enter(id, pw string, c *Account) (*Room, error) {
	l.mu.Lock()
	r := l.m[id]
	l.mu.Unlock()
	if r == nil {
		return nil, errors.New("This server is closed.")
	}
	r.hub.mu.Lock()
	out := r.out[c.ID]
	r.hub.mu.Unlock()
	if out && r.owner != c.ID {
		return nil, errors.New("The host took you off this server.")
	}
	if r.owner != c.ID && subtle.ConstantTimeCompare([]byte(pw), []byte(r.pw)) != 1 {
		return nil, errPw
	}
	return r, nil
}

// the hub is locked in all of these

func (h *Hub) roomCard() map[string]any {
	r := h.room
	n := 0
	for _, c := range h.c {
		if c.acc.ID == r.host {
			n = c.n
		}
	}
	return map[string]any{"t": "room", "id": r.id, "name": r.name, "open": r.pw == "", "max": r.max, "host": n, "set": r.set, "kind": r.kind, "q": r.q}
}

// somebody came or left: is there still a host? Whoever started it gets it back
func (h *Hub) hostNow() {
	r, was := h.room, h.room.host
	first, there := (*Client)(nil), false
	for _, c := range h.c {
		if c.acc.ID == r.owner {
			r.host, there = r.owner, true
			break
		}
		there = there || c.acc.ID == was
		if first == nil || c.n < first.n {
			first = c
		}
	}
	if !there && first != nil {
		r.host = first.acc.ID
	}
	b, _ := json.Marshal(h.roomCard())
	h.all2(b)
}

// the host changes the rules, or takes somebody off
func (h *Hub) roomMsg(c *Client, t string, set json.RawMessage, to int) {
	h.mu.Lock()
	defer h.mu.Unlock()
	r := h.room
	if c.acc.ID != r.host || h.c[c.n] != c {
		return
	}
	if t == "kick" {
		if o := h.c[to]; o != nil && o != c && o.acc.ID != r.owner {
			r.out[o.acc.ID] = true
			o.end("The host took you off this server.")
		}
		return
	}
	if t == "race" {
		var z bytes.Buffer
		if r.kind != "race" || len(set) == 0 || len(set) > 2400 || set[0] != '{' || json.Compact(&z, set) != nil {
			return
		}
		r.q = z.Bytes()
		b, _ := json.Marshal(h.roomCard())
		h.all2(b)
		return
	}
	s := r.set
	if len(set) == 0 || json.Unmarshal(set, &s) != nil {
		return
	}
	s.tidy()
	r.set = s
	b, _ := json.Marshal(h.roomCard())
	h.all2(b)
}
