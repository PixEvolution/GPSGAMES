package main

import (
	"bytes"
	"compress/gzip"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"io"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

// The free map services (directions, addresses, what is along a road, weather) are shared with the whole world and only
// like a few questions at a time. So players ask this server: an answer is fetched once, kept on this PC and given to everybody.
// Only these few services can be reached, and only with the kind of question the game asks.
type mapSvc struct {
	up   string         // where the answer comes from
	path *regexp.Regexp // what may come after it
	gap  time.Duration  // between two questions to the service
	at   int            // how many at once
	keep time.Duration  // how long an answer is fresh. When the service is down an older one is still better than none
	good func([]byte) bool
	body bool // the question is in the body
}

func has(s string) func([]byte) bool {
	return func(b []byte) bool { return bytes.Contains(b, []byte(s)) }
}

const day = 24 * time.Hour

var mapSvcs = map[string]mapSvc{
	"route": {"https://router.project-osrm.org", regexp.MustCompile(`^/route/v1/driving/-?[\d.]+,-?[\d.]+(;-?[\d.]+,-?[\d.]+){1,24}$`), time.Second, 2, 60 * day, func(b []byte) bool { return has(`"Ok"`)(b) }, false},
	"find":  {"https://nominatim.openstreetmap.org", regexp.MustCompile(`^/(search|reverse)$`), 1100 * time.Millisecond, 1, 180 * day, func(b []byte) bool { return !has(`"error"`)(b[:min(len(b), 200)]) }, false},
	"op":    {"https://overpass-api.de", regexp.MustCompile(`^/api/interpreter$`), 400 * time.Millisecond, 2, 30 * day, func(b []byte) bool { return !has(`runtime error`)(b) }, true},
	"wx":    {"https://api.open-meteo.com", regexp.MustCompile(`^/v1/forecast$`), 300 * time.Millisecond, 2, 3 * time.Hour, has(`"hourly"`), false},
	"wxa":   {"https://archive-api.open-meteo.com", regexp.MustCompile(`^/v1/[a-z-]+$`), 300 * time.Millisecond, 2, 30 * day, has(`"hourly"`), false},
	"wxh":   {"https://historical-forecast-api.open-meteo.com", regexp.MustCompile(`^/v1/[a-z-]+$`), 300 * time.Millisecond, 2, 30 * day, has(`"hourly"`), false},
}

// another free place with the same answers, only asked when the first one is out. Players can not ask for these by name
var mapSecond = map[string]mapSvc{
	"route+": {"https://routing.openstreetmap.de/routed-car", nil, 1500 * time.Millisecond, 1, 0, mapSvcs["route"].good, false},
	"op+":    {"https://overpass.private.coffee", nil, time.Second, 1, 0, mapSvcs["op"].good, true},
}

var errMapBusy = errors.New("busy")

type mapLine struct {
	slot   chan struct{}
	mu     sync.Mutex
	next   time.Time // when the next question may go out
	until  time.Time // the service said stop: leave it alone until then
	wait   atomic.Int32
	failed int
}
type mapJob struct {
	done chan struct{}
	b    []byte
	err  error
}
type Maps struct {
	dir   string
	up    map[string]string // another place for a service, for example one that runs on this PC
	line  map[string]*mapLine
	mu    sync.Mutex
	jobs  map[string]*mapJob
	who   map[string][2]int64 // minute, questions
	cl    *http.Client
	max   int64 // bytes on the disk
	hits  atomic.Int64
	asks  atomic.Int64
	wrote atomic.Int64
}

func newMaps(dir string, up map[string]string) *Maps {
	m := &Maps{dir: dir, up: up, line: map[string]*mapLine{}, jobs: map[string]*mapJob{}, who: map[string][2]int64{}, cl: &http.Client{Timeout: 70 * time.Second}, max: 4 << 30}
	for k, s := range mapSvcs {
		m.line[k] = &mapLine{slot: make(chan struct{}, s.at)}
	}
	for k, s := range mapSecond {
		m.line[k] = &mapLine{slot: make(chan struct{}, s.at)}
	}
	go m.prune()
	return m
}

func (m *Maps) file(svc, q string) string {
	h := sha256.Sum256([]byte(svc + "|" + q))
	x := hex.EncodeToString(h[:16])
	return filepath.Join(m.dir, svc, x[:2], x[2:]+".gz")
}

// gives back the packed answer and how old it is
func (m *Maps) read(f string) ([]byte, time.Duration) {
	i, err := os.Stat(f)
	if err != nil {
		return nil, 0
	}
	b, err := os.ReadFile(f)
	if err != nil || len(b) < 20 {
		return nil, 0
	}
	return b, time.Since(i.ModTime())
}

func (m *Maps) write(f string, b []byte) {
	if os.MkdirAll(filepath.Dir(f), 0o755) != nil {
		return
	}
	t, err := os.CreateTemp(filepath.Dir(f), "new")
	if err != nil {
		return
	}
	_, err = t.Write(b)
	if e := t.Close(); err == nil {
		err = e
	}
	if err == nil {
		err = os.Rename(t.Name(), f)
	}
	if err != nil {
		os.Remove(t.Name())
		return
	}
	if m.wrote.Add(1)%2000 == 0 {
		go m.prune()
	}
}

// the disk does not fill up: the oldest answers go first
func (m *Maps) prune() {
	type one struct {
		f string
		t time.Time
		n int64
	}
	var l []one
	var sum int64
	filepath.Walk(m.dir, func(p string, i os.FileInfo, err error) error {
		if err == nil && !i.IsDir() && strings.HasSuffix(p, ".gz") {
			l = append(l, one{p, i.ModTime(), i.Size()})
			sum += i.Size()
		}
		return nil
	})
	if sum <= m.max {
		return
	}
	sort.Slice(l, func(a, b int) bool { return l[a].t.Before(l[b].t) })
	for _, o := range l {
		if sum < m.max*9/10 {
			break
		}
		if os.Remove(o.f) == nil {
			sum -= o.n
		}
	}
}

// nobody asks more than a player can
func (m *Maps) allow(ip string) bool {
	m.mu.Lock()
	defer m.mu.Unlock()
	t := time.Now().Unix() / 60
	if len(m.who) > 5000 {
		clear(m.who)
	}
	q := m.who[ip]
	if q[0] != t {
		q = [2]int64{t, 0}
	}
	q[1]++
	m.who[ip] = q
	return q[1] <= 150
}

func (m *Maps) fetch(svc, path, q string) ([]byte, error) {
	s, l := mapSvcs[svc], m.line[svc]
	if x, ok := mapSecond[svc]; ok {
		s = x
	}
	if l.wait.Add(1) > 80 {
		l.wait.Add(-1)
		return nil, errMapBusy
	}
	x, stop := context.WithTimeout(context.Background(), 90*time.Second)
	defer stop()
	select {
	case l.slot <- struct{}{}:
	case <-x.Done():
		l.wait.Add(-1)
		return nil, errMapBusy
	}
	defer func() { <-l.slot; l.wait.Add(-1) }()
	up, own := s.up, false
	if u := m.up[svc]; u != "" {
		up, own = strings.TrimRight(u, "/"), true
	}
	l.mu.Lock()
	now := time.Now()
	if now.Before(l.until) {
		l.mu.Unlock()
		return nil, errMapBusy
	}
	at := now
	if !own {
		if l.next.After(at) {
			at = l.next
		}
		l.next = at.Add(s.gap)
	}
	l.mu.Unlock()
	time.Sleep(time.Until(at))
	var r *http.Request
	var err error
	if s.body {
		r, err = http.NewRequestWithContext(x, "POST", up+path, strings.NewReader("data="+url.QueryEscape(q)))
		if err == nil {
			r.Header.Set("Content-Type", "application/x-www-form-urlencoded")
		}
	} else {
		r, err = http.NewRequestWithContext(x, "GET", up+path+"?"+q, nil)
	}
	if err != nil {
		return nil, err
	}
	r.Header.Set("User-Agent", "CARPG-Server/"+version)
	m.asks.Add(1)
	a, err := m.cl.Do(r)
	code := 0
	var b []byte
	if err == nil {
		code = a.StatusCode
		b, err = io.ReadAll(io.LimitReader(a.Body, 24<<20))
		a.Body.Close()
	}
	l.mu.Lock()
	defer l.mu.Unlock()
	if err != nil || code == 429 || code == 403 || code >= 500 {
		l.failed++
		if code == 429 || code == 403 || l.failed > 2 {
			l.until = time.Now().Add(time.Duration(min(l.failed, 10)) * 30 * time.Second)
		}
		return nil, errMapBusy
	}
	l.failed = 0
	if code != 200 || !s.good(b) {
		return b, errors.New("no answer")
	}
	return b, nil
}

func pack(b []byte) []byte {
	var z bytes.Buffer
	g := gzip.NewWriter(&z)
	g.Write(b)
	g.Close()
	return z.Bytes()
}

// one question. Who asks the same thing at the same time waits for the same answer
func (m *Maps) get(ctx context.Context, svc, path, q string) ([]byte, error) {
	f := m.file(svc, path+"?"+q)
	old, age := m.read(f)
	if old != nil && age < mapSvcs[svc].keep {
		m.hits.Add(1)
		return old, nil
	}
	m.mu.Lock()
	j := m.jobs[f]
	if j == nil {
		j = &mapJob{done: make(chan struct{})}
		m.jobs[f] = j
		go func() {
			b, err := m.fetch(svc, path, q)
			if _, ok := mapSecond[svc+"+"]; ok && err == errMapBusy {
				b, err = m.fetch(svc+"+", path, q)
			}
			if err == nil {
				b = pack(b)
				m.write(f, b)
			} else if b != nil {
				b = pack(b)
			}
			j.b, j.err = b, err
			m.mu.Lock()
			delete(m.jobs, f)
			m.mu.Unlock()
			close(j.done)
		}()
	} else {
		m.hits.Add(1)
	}
	m.mu.Unlock()
	select {
	case <-j.done:
	case <-ctx.Done():
		return nil, ctx.Err()
	}
	if j.err == errMapBusy && old != nil {
		return old, nil
	}
	return j.b, j.err
}

func (m *Maps) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	svc := r.PathValue("svc")
	s, ok := mapSvcs[svc]
	path, q := "/"+r.PathValue("path"), r.URL.RawQuery
	if !ok || !s.path.MatchString(path) || s.body != (r.Method == "POST") {
		http.Error(w, "not here", 404)
		return
	}
	if s.body {
		b, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 40000))
		v, e2 := url.ParseQuery(string(b))
		if q = v.Get("data"); err != nil || e2 != nil || !strings.HasPrefix(strings.TrimSpace(q), "[out:json]") {
			http.Error(w, "not that", 400)
			return
		}
	} else if len(q) > 3000 {
		http.Error(w, "too long", 400)
		return
	}
	ip := r.Header.Get("Cf-Connecting-Ip")
	if ip == "" {
		ip = r.RemoteAddr[:max(0, strings.LastIndex(r.RemoteAddr, ":"))]
	}
	if !m.allow(ip) {
		http.Error(w, "slow down", 429)
		return
	}
	b, err := m.get(r.Context(), svc, path, q)
	if b == nil {
		http.Error(w, "busy", 503)
		return
	}
	h := w.Header()
	h.Set("Content-Type", "application/json")
	if err == nil {
		h.Set("X-Map", "ok")
	}
	if strings.Contains(r.Header.Get("Accept-Encoding"), "gzip") {
		h.Set("Content-Encoding", "gzip")
		w.Write(b)
		return
	}
	g, e := gzip.NewReader(bytes.NewReader(b))
	if e != nil {
		http.Error(w, "busy", 503)
		return
	}
	io.Copy(w, g)
}
