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
			no(w, 401, "Sign in again.")
			return nil
		}
		if c.Block {
			no(w, 403, "The host blocked you on this server.")
			return nil
		}
		return c
	}
	m.HandleFunc("GET /hello", func(w http.ResponseWriter, r *http.Request) {
		c := a.config()
		send(w, 200, map[string]any{"game": "CARPG", "v": 1, "sid": c.SID, "name": c.Name, "on": a.hub.count(), "max": c.Max})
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
		w.Header().Set("Content-Type", "application/json")
		if strings.Contains(r.Header.Get("Accept-Encoding"), "gzip") {
			w.Header().Set("Content-Encoding", "gzip")
			z := gzip.NewWriter(w)
			z.Write(b)
			z.Close()
			return
		}
		w.Write(b)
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
		b, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxSave))
		if err == nil && r.Header.Get("X-Pack") == "gzip" {
			b, err = unpack(b)
		}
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
		i, err := a.store.put(c.ID, worldSlot, base, b)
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
		a.say("%s started a new life", c.Name)
		send(w, 200, a.world.state(c.ID))
	})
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
		var h struct{ T, Code string }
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
			s.Close(4001, "Sign in again.")
			return
		}
		if c.Block {
			s.Close(4003, "The host blocked you on this server.")
			return
		}
		a.hub.serve(r.Context(), s, c)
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
