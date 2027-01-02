package main

import (
	"compress/gzip"
	"context"
	"encoding/json"
	"errors"
	"io"
	"math"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/coder/websocket"
)

// which web pages may talk to this server: the game, and a copy of it on this computer
func originOK(o string) bool {
	u, err := url.Parse(o)
	if err != nil {
		return false
	}
	if u.Scheme == "http" && (u.Hostname() == "127.0.0.1" || u.Hostname() == "localhost") {
		return true
	}
	return u.Scheme == "https" && (u.Host == "pixevolution.github.io" || u.Host == "redlinestudio.dev")
}

// a bucket that fills up again: so many at once, so many a second after that
type bucket struct {
	n, max, per float64
	t           time.Time
}

func (b *bucket) take() bool {
	now := time.Now()
	b.n = math.Min(b.max, b.n+now.Sub(b.t).Seconds()*b.per)
	b.t = now
	if b.n < 1 {
		return false
	}
	b.n--
	return true
}

type limits struct {
	mu sync.Mutex
	m  map[string]*bucket
}

func (l *limits) ok(k string, max, per float64) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	if len(l.m) > 5000 {
		l.m = map[string]*bucket{}
	}
	b := l.m[k]
	if b == nil {
		b = &bucket{max, max, per, time.Now()}
		l.m[k] = b
	}
	return b.take()
}

func (a *App) gameHandler() http.Handler {
	m := http.NewServeMux()
	lim := &limits{m: map[string]*bucket{}}
	send := func(w http.ResponseWriter, code int, v any) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(code)
		json.NewEncoder(w).Encode(v)
	}
	no := func(w http.ResponseWriter, code int, msg string) { send(w, code, map[string]string{"err": msg}) }
	// the tunnel tells who is calling. It is only used to slow down guessing, and never written down
	from := func(r *http.Request) string { return r.Header.Get("CF-Connecting-IP") }
	who := func(w http.ResponseWriter, r *http.Request) *Account {
		if !lim.ok("a"+from(r), 40, 2) {
			no(w, 429, "Too many tries. Wait a moment.")
			return nil
		}
		c, err := a.store.auth(strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer "))
		if err != nil || c.UID == "" { // only with a Redline Studio account
			if !lim.ok("bad"+from(r), 10, .1) {
				time.Sleep(time.Second)
			}
			no(w, 401, "Log in again.")
			return nil
		}
		if c.Block {
			no(w, 403, "The host blocked you on this server.")
			return nil
		}
		return c
	}
	file := func(w http.ResponseWriter, r *http.Request, f func(io.Writer)) {
		w.Header().Set("Content-Type", "application/json")
		if strings.Contains(r.Header.Get("Accept-Encoding"), "gzip") {
			w.Header().Set("Content-Encoding", "gzip")
			z := gzip.NewWriter(w)
			f(z)
			z.Close()
			return
		}
		f(w)
	}
	body := func(w http.ResponseWriter, r *http.Request) ([]byte, error) {
		b, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxSave))
		if err == nil && r.Header.Get("X-Pack") == "gzip" {
			b, err = unpack(b)
		}
		return b, err
	}
	m.HandleFunc("GET /hello", func(w http.ResponseWriter, r *http.Request) {
		c := a.config()
		send(w, 200, map[string]any{"game": "CARPG", "v": 2, "sid": c.SID, "name": c.Name, "on": a.hub.count(), "max": c.Max, "rooms": 1, "maps": 1})
	})
	// the same person on another device, or for the first time: they only need their Redline Studio account
	m.HandleFunc("POST /account", func(w http.ResponseWriter, r *http.Request) {
		if !lim.ok("r"+from(r), 10, .05) || !lim.ok("r", 100, 2) {
			no(w, 429, "Too many tries. Wait a minute.")
			return
		}
		var q struct{ Token string }
		if json.NewDecoder(http.MaxBytesReader(w, r.Body, 8192)).Decode(&q) != nil {
			no(w, 400, "bad request")
			return
		}
		uid, name, err := a.red.check(q.Token)
		if err != nil {
			no(w, 401, err.Error())
			return
		}
		was := ""
		if c, e := a.store.auth(strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")); e == nil {
			was = c.ID
		}
		c, code, fresh, err := a.store.redline(uid, name, was)
		if err != nil {
			no(w, 500, err.Error())
			return
		}
		if c.Block {
			no(w, 403, "The host blocked you on this server.")
			return
		}
		if fresh {
			a.say("%s joined for the first time", c.Name)
		}
		send(w, 200, map[string]any{"id": c.ID, "name": c.Name, "code": code})
	})
	m.HandleFunc("GET /world", func(w http.ResponseWriter, r *http.Request) {
		c := who(w, r)
		if c == nil {
			return
		}
		o := a.world.state(c.ID)
		o["id"], o["name"], o["redline"] = c.ID, c.Name, c.UID != ""
		if i, err := a.store.info(c.ID, worldSlot); err == nil && i != nil {
			o["rev"], o["saved"], o["note"] = i.Rev, i.Time, i.Note
		} else {
			o["rev"] = 0
		}
		send(w, 200, o)
	})
	m.HandleFunc("GET /world/save", func(w http.ResponseWriter, r *http.Request) {
		c := who(w, r)
		if c == nil {
			return
		}
		b, _, err := a.store.get(c.ID, worldSlot, 0)
		if err != nil || !a.world.state(c.ID)["has"].(bool) {
			no(w, 404, "There is no life of yours in this world yet.")
			return
		}
		file(w, r, func(o io.Writer) { o.Write(b) })
	})
	m.HandleFunc("PUT /world/save", func(w http.ResponseWriter, r *http.Request) {
		c := who(w, r)
		if c == nil {
			return
		}
		base, err := strconv.Atoi(r.URL.Query().Get("base"))
		if err != nil {
			no(w, 400, "bad request")
			return
		}
		if !lim.ok("s"+c.ID, 20, .2) {
			no(w, 429, "Saved too often. Wait a moment.")
			return
		}
		b, err := body(w, r)
		var h struct{ Save saveHead }
		if err != nil || json.Unmarshal(b, &h) != nil {
			no(w, 413, "That save is too big or damaged.")
			return
		}
		// one at a time for each player, so the save and the books always belong together
		defer a.world.turn(c.ID)()
		if err = a.world.check(c.ID, &h.Save); err != nil {
			if errors.Is(err, errGone) {
				no(w, 410, "This life was started over on another device.")
			} else {
				no(w, 422, err.Error())
			}
			return
		}
		i, err := a.store.put(c.ID, worldSlot, base, b, putAs{})
		if errors.Is(err, errConflict) {
			send(w, 409, map[string]any{"err": "You went on playing on another device.", "rev": i.Rev})
			return
		}
		if err != nil {
			a.say("A save from %s was not stored: %v", c.Name, err)
			no(w, 500, "The server could not store the save.")
			return
		}
		a.world.saved(c.ID, c.Name, &h.Save)
		send(w, 200, map[string]any{"rev": i.Rev})
	})
	// ---------- the player's three cloud saves. They are kept, handed out and nothing else: what happens in them is between the player and the game
	slotOf := func(w http.ResponseWriter, r *http.Request, from int) (int, bool) {
		n, err := strconv.Atoi(r.PathValue("slot"))
		if err != nil || n < from || n > maxSlot {
			no(w, 400, "There is no such save.")
			return 0, false
		}
		return n, true
	}
	playedAt := func(r *http.Request) time.Time {
		t, now := time.Now(), time.Now()
		if v, err := strconv.ParseInt(r.URL.Query().Get("played"), 10, 64); err == nil && v > 0 && v < now.UnixMilli() {
			t = time.UnixMilli(v)
		}
		return t
	}
	done := func(w http.ResponseWriter, c *Account, i *SaveInfo, err error) {
		switch {
		case errors.Is(err, errConflict):
			send(w, 409, map[string]any{"err": "Another device saved this game in between.", "save": i})
		case errors.Is(err, errNone):
			no(w, 404, "That save is not on the server.")
		case err != nil:
			a.say("A save from %s was not stored: %v", c.Name, err)
			no(w, 500, "The server could not store the save.")
		default:
			send(w, 200, map[string]any{"save": i, "now": time.Now().UnixMilli()})
		}
	}
	m.HandleFunc("GET /saves", func(w http.ResponseWriter, r *http.Request) {
		if c := who(w, r); c != nil {
			send(w, 200, map[string]any{"saves": a.store.list(c.ID), "now": time.Now().UnixMilli()})
		}
	})
	m.HandleFunc("GET /save/{slot}", func(w http.ResponseWriter, r *http.Request) {
		c := who(w, r)
		if c == nil {
			return
		}
		n, ok := slotOf(w, r, 0)
		if !ok {
			return
		}
		rev, _ := strconv.Atoi(r.URL.Query().Get("rev"))
		b, _, err := a.store.get(c.ID, n, rev)
		if err != nil {
			no(w, 404, "That save is not on the server.")
			return
		}
		file(w, r, func(o io.Writer) { o.Write(b) })
	})
	m.HandleFunc("PUT /save/{slot}", func(w http.ResponseWriter, r *http.Request) {
		c := who(w, r)
		if c == nil {
			return
		}
		n, ok := slotOf(w, r, 1)
		if !ok {
			return
		}
		q := r.URL.Query()
		base, err := strconv.Atoi(q.Get("base"))
		if err != nil {
			no(w, 400, "bad request")
			return
		}
		if !lim.ok("o"+c.ID, 30, .3) {
			no(w, 429, "Saved too often. Wait a moment.")
			return
		}
		b, err := body(w, r)
		if err != nil || !json.Valid(b) {
			no(w, 413, "That save is too big or damaged.")
			return
		}
		i, err := a.store.put(c.ID, n, base, b, putAs{playedAt(r), q.Get("keep") == "1", q.Get("side") == "1"})
		done(w, c, i, err)
	})
	m.HandleFunc("POST /save/{slot}/drop", func(w http.ResponseWriter, r *http.Request) {
		c := who(w, r)
		if c == nil {
			return
		}
		n, ok := slotOf(w, r, 1)
		if !ok {
			return
		}
		base, _ := strconv.Atoi(r.URL.Query().Get("base"))
		i, err := a.store.drop(c.ID, n, base, playedAt(r))
		done(w, c, i, err)
	})
	// every backup in one file. The game can read a single one out of it
	m.HandleFunc("GET /backups", func(w http.ResponseWriter, r *http.Request) {
		c := who(w, r)
		if c == nil {
			return
		}
		if !lim.ok("b"+c.ID, 4, .05) {
			no(w, 429, "Too often. Wait a minute.")
			return
		}
		l := a.store.list(c.ID)
		file(w, r, func(o io.Writer) {
			io.WriteString(o, `{"game":"CARPG-SAVES","kind":"backups","saves":[`)
			sep := ""
			for _, i := range l {
				for _, x := range i.Old {
					b, _, err := a.store.get(c.ID, i.Slot, x.Rev)
					if err != nil {
						continue
					}
					h, _ := json.Marshal(map[string]any{"slot": i.Slot, "time": x.Time.UnixMilli(), "note": x.Note})
					io.WriteString(o, sep+string(h[:len(h)-1])+`,"file":`)
					o.Write(b)
					io.WriteString(o, "}")
					sep = ","
				}
			}
			io.WriteString(o, "]}")
		})
	})
	// ---------- the marketplace, and the plan of a player who goes away
	m.HandleFunc("POST /market/{do}", func(w http.ResponseWriter, r *http.Request) {
		c := who(w, r)
		if c == nil {
			return
		}
		do := r.PathValue("do")
		if !lim.ok("m"+c.ID, 40, 1) {
			no(w, 429, "Too fast. Wait a moment.")
			return
		}
		b, err := body(w, r)
		var q struct {
			marketAsk
			ID, Until, Price int64
			Ads              []newAd
		}
		if err != nil || len(b) > 4<<20 || json.Unmarshal(b, &q) != nil {
			no(w, 400, "bad request")
			return
		}
		// one at a time for each player: a sale and a save at the same moment would not know of each other
		defer a.world.turn(c.ID)()
		if a.world.lifeID(c.ID) != q.Life {
			no(w, 410, "This life was started over on another device.")
			return
		}
		var o map[string]any
		switch do {
		case "look":
			o, err = a.market.look(c.ID, q.marketAsk)
		case "add":
			o, err = a.market.add(c.ID, q.marketAsk, q.Ads)
		case "hold":
			o, err = a.market.hold(c.ID, q.ID, q.Until)
		case "buy":
			o, err = a.market.buy(c.ID, c.Name, q.ID, q.Price)
		case "sell":
			o, err = a.market.sell(c.ID, c.Name, q.Ads)
		default:
			err = say("bad request")
		}
		if err != nil {
			no(w, 422, err.Error())
			return
		}
		file(w, r, func(z io.Writer) { json.NewEncoder(z).Encode(o) })
	})
	m.HandleFunc("PUT /world/plan", func(w http.ResponseWriter, r *http.Request) {
		c := who(w, r)
		if c == nil {
			return
		}
		if !lim.ok("p"+c.ID, 10, .05) {
			no(w, 429, "Too fast. Wait a moment.")
			return
		}
		b, err := body(w, r)
		p := &Plan{}
		if err != nil || len(b) > 2<<20 || json.Unmarshal(b, p) != nil || !p.ok() {
			no(w, 400, "bad request")
			return
		}
		if a.world.lifeID(c.ID) != p.Life {
			no(w, 410, "This life was started over on another device.")
			return
		}
		if err = a.hub.setPlan(c.ID, p); err != nil {
			a.say("The plan of %s was not stored: %v", c.Name, err)
			no(w, 500, "The server could not store it.")
			return
		}
		send(w, 200, map[string]any{"ok": 1})
	})
	m.HandleFunc("GET /offers", func(w http.ResponseWriter, r *http.Request) {
		if c := who(w, r); c != nil {
			send(w, 200, map[string]any{"offers": a.world.offers(c.ID)})
		}
	})
	m.HandleFunc("POST /deed/{do}", func(w http.ResponseWriter, r *http.Request) {
		c := who(w, r)
		if c == nil {
			return
		}
		var q deal
		if json.NewDecoder(http.MaxBytesReader(w, r.Body, 4096)).Decode(&q) != nil {
			no(w, 400, "bad request")
			return
		}
		if !lim.ok("d"+c.ID, 30, .5) {
			no(w, 429, "Too fast. Wait a moment.")
			return
		}
		defer a.world.turn(c.ID)()
		o, err := a.world.do(c.ID, c.Name, r.PathValue("do"), q)
		if errors.Is(err, errGone) {
			no(w, 410, "This life was started over on another device.")
			return
		}
		if err != nil {
			no(w, 422, err.Error())
			return
		}
		send(w, 200, o)
	})
	m.HandleFunc("POST /world/reset", func(w http.ResponseWriter, r *http.Request) {
		c := who(w, r)
		if c == nil {
			return
		}
		defer a.world.turn(c.ID)()
		if err := a.world.reset(c.ID); err != nil {
			no(w, 422, err.Error())
			return
		}
		a.market.reset(c.ID)
		a.hub.dropPlan(c.ID)
		a.say("%s started a new life", c.Name)
		send(w, 200, a.world.state(c.ID))
	})
	// freeroam servers, see room.go
	m.HandleFunc("GET /rooms", func(w http.ResponseWriter, r *http.Request) {
		if c := who(w, r); c != nil {
			send(w, 200, map[string]any{"rooms": a.rooms.list(c.ID)})
		}
	})
	m.HandleFunc("POST /room", func(w http.ResponseWriter, r *http.Request) {
		c := who(w, r)
		if c == nil {
			return
		}
		var q struct {
			Name, Pw string
			Max      int
			Set      RoomSet
			Kind     string
		}
		if json.NewDecoder(http.MaxBytesReader(w, r.Body, 4096)).Decode(&q) != nil {
			no(w, 400, "bad request")
			return
		}
		if !lim.ok("open"+c.ID, 6, .02) {
			no(w, 429, "Too fast. Wait a moment.")
			return
		}
		o, err := a.rooms.open(c, q.Name, q.Pw, q.Max, q.Set, q.Kind)
		if err != nil {
			no(w, 422, err.Error())
			return
		}
		send(w, 200, map[string]any{"id": o.id})
	})
	// the map services, for everybody who plays: maps.go
	mp := func(w http.ResponseWriter, r *http.Request) { a.maps.ServeHTTP(w, r) }
	m.HandleFunc("GET /m/{svc}/{path...}", mp)
	m.HandleFunc("POST /m/{svc}/{path...}", mp)
	m.HandleFunc("GET /ws", func(w http.ResponseWriter, r *http.Request) {
		// the page was checked above. Compression would only cost time on messages this small
		s, err := websocket.Accept(w, r, &websocket.AcceptOptions{InsecureSkipVerify: true, CompressionMode: websocket.CompressionDisabled})
		if err != nil {
			return
		}
		defer s.CloseNow()
		s.SetReadLimit(16 << 10)
		ctx, stop := context.WithTimeout(r.Context(), 10*time.Second)
		_, b, err := s.Read(ctx)
		stop()
		var h struct {
			T, Code  string
			V        int
			Room, Pw string
		}
		if err != nil || json.Unmarshal(b, &h) != nil || h.T != "hi" {
			s.Close(4000, "bad hello")
			return
		}
		if !lim.ok("a"+from(r), 40, 2) {
			s.Close(4008, "Too many tries. Wait a moment.")
			return
		}
		c, err := a.store.auth(h.Code)
		if err != nil || c.UID == "" {
			time.Sleep(500 * time.Millisecond)
			s.Close(4001, "Log in again.")
			return
		}
		if c.Block {
			s.Close(4003, "The host blocked you on this server.")
			return
		}
		if h.Room != "" {
			if !lim.ok("room"+c.ID, 12, .1) {
				s.Close(4008, "Too many tries. Wait a moment.")
				return
			}
			q, err := a.rooms.enter(h.Room, h.Pw, c)
			if err == errPw {
				s.Close(4012, err.Error())
				return
			}
			if err != nil {
				s.Close(4011, err.Error())
				return
			}
			q.hub.serve(r.Context(), s, c, h.V)
			return
		}
		a.hub.serve(r.Context(), s, c, h.V)
	})
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if o := r.Header.Get("Origin"); o != "" {
			if !originOK(o) {
				http.Error(w, "This server only talks to CARPG.", 403)
				return
			}
			h := w.Header()
			h.Set("Access-Control-Allow-Origin", o)
			h.Set("Vary", "Origin")
			h.Set("Access-Control-Allow-Methods", "GET, PUT, POST")
			h.Set("Access-Control-Allow-Headers", "Authorization, Content-Type, X-Pack")
			h.Set("Access-Control-Allow-Private-Network", "true")
			h.Set("Access-Control-Max-Age", "3600")
		} else if r.URL.Path == "/ws" {
			http.Error(w, "This server only talks to CARPG.", 403)
			return
		}
		w.Header().Set("Cache-Control", "no-store")
		if r.Method == "OPTIONS" {
			w.WriteHeader(204)
			return
		}
		m.ServeHTTP(w, r)
	})
}
