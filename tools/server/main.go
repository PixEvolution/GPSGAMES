// CARPG Server. Redline Digital.
// One small program: a window with an ON/OFF switch, the cloud saves, and the players you see on the road.
package main

import (
	"crypto/rand"
	"crypto/subtle"
	_ "embed"
	"encoding/json"
	"fmt"
	"net"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"regexp"
	"slices"
	"strings"
	"sync"
	"time"
)

const version = "1.8.1"

//go:embed ui.html
var uiPage string

//go:embed font.woff2
var uiFont []byte

func env(k, d string) string {
	if v := os.Getenv(k); v != "" {
		return v
	}
	return d
}

type Config struct {
	SID   string `json:"sid"`
	Name  string `json:"name"`
	Max   int    `json:"max"`
	Host  string `json:"host,omitempty"` // an address that stays, and the key for it from Cloudflare
	Key   string `json:"key,omitempty"`
	Owner string `json:"owner,omitempty"` // the pass for the account that says where this server is
	// other addresses for the map services, for example a directions server on this PC: {"route":"http://127.0.0.1:5000"}
	Maps map[string]string `json:"maps,omitempty"`
}

type App struct {
	mu       sync.Mutex
	dir      string
	cfg      Config
	store    *Store
	hub      *Hub
	rooms    *Rooms
	world    *World
	market   *Market
	maps     *Maps
	red      *Redline
	own      *Owner
	ownStop  chan struct{}
	tun      *Tunnel
	srv      *http.Server
	on       bool
	since    time.Time
	log      []string
	lastSeen time.Time
	token    string
	uiPort   string
	gamePort string
	gameURL  string
	quit     chan struct{}
	once     sync.Once
}

var (
	hostOK = regexp.MustCompile(`^[a-z0-9-]+\.redlinestudio\.dev$`) // the game goes nowhere else
	keyOK  = regexp.MustCompile(`^[A-Za-z0-9+/=_-]{40,1000}$`)
)

// letters and digits nobody mixes up when reading them out loud
const abc = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"

func randCode(n int) string {
	out := make([]byte, 0, n)
	b := make([]byte, 1)
	for len(out) < n {
		if _, err := rand.Read(b); err != nil {
			panic(err)
		}
		if int(b[0]) < 256/len(abc)*len(abc) {
			out = append(out, abc[int(b[0])%len(abc)])
		}
	}
	return string(out)
}

func writeFile(path string, b []byte) error {
	tmp := path + ".tmp"
	f, err := os.OpenFile(tmp, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, 0o600)
	if err != nil {
		return err
	}
	_, err = f.Write(b)
	if err == nil {
		err = f.Sync()
	}
	if e := f.Close(); err == nil {
		err = e
	}
	if err != nil {
		os.Remove(tmp)
		return err
	}
	return os.Rename(tmp, path)
}

func (a *App) say(f string, v ...any) {
	a.mu.Lock()
	defer a.mu.Unlock()
	a.log = append(a.log, time.Now().Format("3:04:05 PM")+"  "+fmt.Sprintf(f, v...))
	if len(a.log) > 200 {
		a.log = a.log[len(a.log)-200:]
	}
}

func (a *App) config() Config { a.mu.Lock(); defer a.mu.Unlock(); return a.cfg }

func (a *App) setConfig(f func(*Config)) error {
	a.mu.Lock()
	defer a.mu.Unlock()
	f(&a.cfg)
	b, _ := json.MarshalIndent(a.cfg, "", " ")
	return writeFile(filepath.Join(a.dir, "config.json"), b)
}

func newApp(dir string) (*App, error) {
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return nil, err
	}
	a := &App{dir: dir, token: randCode(32), quit: make(chan struct{}), lastSeen: time.Now(),
		uiPort: env("CARPG_UI_PORT", "8770"), gamePort: env("CARPG_PORT", "8771"),
		gameURL: env("CARPG_GAME", "https://pixevolution.github.io/GPSGAMES/carpg.html")}
	b, err := os.ReadFile(filepath.Join(dir, "config.json"))
	if err == nil {
		if err = json.Unmarshal(b, &a.cfg); err != nil {
			return nil, fmt.Errorf("config.json cannot be read: %w", err)
		}
	} else if !os.IsNotExist(err) {
		return nil, err
	}
	if err = a.setConfig(func(c *Config) {
		if c.SID == "" {
			c.SID = randCode(12)
		}
		if c.Name == "" {
			c.Name = "CARPG World"
		}
		if c.Max < 1 || c.Max > 200 || c.Owner == "" && c.Max == 16 { // 16 was the start value before the world was for everybody
			c.Max = 100
		}
	}); err != nil {
		return nil, err
	}
	if a.store, err = openStore(filepath.Join(dir)); err != nil {
		return nil, err
	}
	if a.world, err = openWorld(a, dir); err != nil {
		return nil, err
	}
	a.maps = newMaps(filepath.Join(dir, "maps"), a.cfg.Maps)
	if a.market, err = openMarket(a, dir); err != nil {
		return nil, err
	}
	a.red, a.own = newRedline(), newOwner(a)
	a.hub = newHub(a)
	a.rooms = newRooms(a)
	a.tun = newTunnel(a)
	return a, nil
}

func (a *App) turnOn() error {
	a.mu.Lock()
	if a.on {
		a.mu.Unlock()
		return nil
	}
	// only this computer can reach this address. Everybody else comes in through the tunnel
	l, err := net.Listen("tcp", "127.0.0.1:"+a.gamePort)
	if err != nil {
		a.mu.Unlock()
		return fmt.Errorf("port %s is already used by another program", a.gamePort)
	}
	a.srv = &http.Server{Handler: a.gameHandler(), ReadHeaderTimeout: 10 * time.Second, IdleTimeout: 90 * time.Second, MaxHeaderBytes: 16 << 10}
	srv := a.srv
	a.on, a.since = true, time.Now()
	a.ownStop = make(chan struct{})
	stop := a.ownStop
	a.mu.Unlock()
	go srv.Serve(l)
	a.hub.start()
	a.world.start()
	a.market.start()
	a.tun.start()
	go a.own.run(stop)
	stayAwake(true)
	a.say("Server is on")
	return nil
}

func (a *App) turnOff() {
	a.mu.Lock()
	if !a.on {
		a.mu.Unlock()
		return
	}
	a.on = false
	srv := a.srv
	a.srv = nil
	close(a.ownStop)
	a.mu.Unlock()
	a.own.write("")
	a.hub.stop()
	a.rooms.stop()
	a.tun.stop()
	srv.Close()
	a.market.stop()
	a.world.stop()
	stayAwake(false)
	a.say("Server is off")
}

// everybody who is on: in the online world, and on the freeroam servers
func (a *App) players() []map[string]any {
	o := a.hub.list()
	for _, r := range a.rooms.all() {
		for _, p := range r.hub.list() {
			p["doing"] = p["doing"].(string) + ", freeroam on " + r.name
			o = append(o, p)
		}
	}
	return o
}

func (a *App) state() map[string]any {
	st, msg, host := a.tun.status()
	ownMsg, owner := a.own.state()
	c := a.config()
	a.mu.Lock()
	on, since, log := a.on, a.since, append([]string{}, a.log...)
	a.mu.Unlock()
	up := 0
	if on {
		up = int(time.Since(since).Seconds())
	}
	return map[string]any{"on": on, "up": up, "name": c.Name, "max": c.Max, "tun": st, "msg": msg, "host": host, "game": a.gameURL, "owner": owner, "ownMsg": ownMsg,
		"players": a.players(), "accounts": a.store.accounts(), "log": log, "dir": a.dir, "fixed": c.Host, "key": c.Key != "", "auto": autoOn(), "canAuto": canAuto, "ver": version, "mapHits": a.maps.hits.Load(), "mapAsks": a.maps.asks.Load()}
}

// the window. Only this computer can open it, and only the page itself can press its buttons
func (a *App) uiHandler() http.Handler {
	m := http.NewServeMux()
	hosts := map[string]bool{"127.0.0.1:" + a.uiPort: true, "localhost:" + a.uiPort: true}
	m.HandleFunc("GET /{$}", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'")
		w.Header().Set("Cache-Control", "no-store")
		w.Write([]byte(strings.Replace(uiPage, "{{TOKEN}}", a.token, 1)))
	})
	m.HandleFunc("GET /font.woff2", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "font/woff2")
		w.Write(uiFont)
	})
	m.HandleFunc("GET /wheel", a.wheel)
	m.HandleFunc("GET /who", func(w http.ResponseWriter, r *http.Request) { w.Write([]byte("carpg-server")) })
	m.HandleFunc("POST /api/{do}", func(w http.ResponseWriter, r *http.Request) {
		if subtle.ConstantTimeCompare([]byte(r.Header.Get("X-Token")), []byte(a.token)) != 1 {
			http.Error(w, "no", 403)
			return
		}
		var q struct{ V, ID string }
		json.NewDecoder(http.MaxBytesReader(w, r.Body, 4096)).Decode(&q)
		a.mu.Lock()
		a.lastSeen = time.Now()
		a.mu.Unlock()
		out := map[string]any{}
		var err error
		switch r.PathValue("do") {
		case "state":
			out = a.state()
		case "on":
			err = a.turnOn()
		case "off":
			a.turnOff()
		case "name":
			if n := cleanName(q.V, 32); n != "" {
				err = a.setConfig(func(c *Config) { c.Name = n })
			}
		case "max":
			n := 0
			fmt.Sscan(q.V, &n)
			if n >= 1 && n <= 200 {
				err = a.setConfig(func(c *Config) { c.Max = n })
			}
		case "address":
			h, k := strings.ToLower(strings.TrimSpace(q.V)), strings.TrimSpace(q.ID)
			h = strings.TrimSuffix(strings.TrimPrefix(h, "https://"), "/")
			// people copy the whole line Cloudflare shows. The key is the last word of it
			if f := strings.Fields(k); len(f) > 0 {
				k = f[len(f)-1]
			}
			if h != "" && !hostOK.MatchString(h) {
				err = fmt.Errorf("that is not an address like world.redlinestudio.dev")
			} else if h != "" && k == "" && a.config().Key == "" {
				err = fmt.Errorf("the key from Cloudflare is missing")
			} else if k != "" && !keyOK.MatchString(k) {
				err = fmt.Errorf("that does not look like a key from Cloudflare")
			} else if err = a.setConfig(func(c *Config) {
				if c.Host = h; h == "" {
					c.Key = ""
				} else if k != "" {
					c.Key = k
				}
			}); err == nil {
				a.say("Address changed")
				a.mu.Lock()
				on := a.on
				a.mu.Unlock()
				if on {
					a.tun.start()
				}
			}
		case "owner":
			err = a.own.login(q.V, q.ID)
		case "ownerout":
			err = a.own.logout()
		case "kick":
			a.hub.kick(q.ID, "The host took you off the server.")
			a.rooms.kick(q.ID, "The host took you off the server.")
		case "block", "unblock":
			b := r.PathValue("do") == "block"
			if err = a.store.block(q.ID, b); err == nil && b {
				a.hub.kick(q.ID, "The host blocked you on this server.")
				a.rooms.kick(q.ID, "The host blocked you on this server.")
			}
		case "auto":
			err = setAuto(q.V == "1")
		case "folder":
			openPath(a.dir)
		case "quit":
			defer a.stopAll()
		default:
			http.NotFound(w, r)
			return
		}
		if err != nil {
			out["err"] = err.Error()
		}
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(out)
	})
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !hosts[r.Host] { // a web page somewhere else that pretends to be this one
			http.Error(w, "no", 403)
			return
		}
		m.ServeHTTP(w, r)
	})
}

func (a *App) stopAll() { a.once.Do(func() { close(a.quit) }) }

func main() {
	base, err := os.UserConfigDir()
	if err != nil {
		base = "."
	}
	uiPort := env("CARPG_UI_PORT", "8770")
	page := "http://127.0.0.1:" + uiPort + "/"
	l, err := net.Listen("tcp", "127.0.0.1:"+uiPort)
	if err != nil {
		// it is already running: only bring its window back
		c := http.Client{Timeout: 3 * time.Second}
		if r, e := c.Get(page + "who"); e == nil {
			r.Body.Close()
			openWindow(page)
			return
		}
		fail("CARPG Server could not start: port " + uiPort + " is used by another program.")
		return
	}
	a, err := newApp(env("CARPG_DATA", filepath.Join(base, "CARPG Server")))
	if err != nil {
		fail("CARPG Server could not start: " + err.Error())
		return
	}
	srv := &http.Server{Handler: a.uiHandler(), ReadHeaderTimeout: 10 * time.Second}
	go srv.Serve(l)
	fixAuto()
	if slices.Contains(os.Args[1:], "-auto") { // Windows started it at login
		a.say("Started with Windows")
		if err := a.turnOn(); err != nil {
			a.say("Could not switch on: %v", err)
		}
	}
	if env("CARPG_NOBROWSER", "") == "" {
		openWindow(page)
	}
	sig := make(chan os.Signal, 1)
	signal.Notify(sig, os.Interrupt)
	t := time.NewTicker(5 * time.Second)
	for run := true; run; {
		select {
		case <-a.quit:
			time.Sleep(200 * time.Millisecond)
			run = false
		case <-sig:
			run = false
		case <-t.C:
			// switched off and the window is closed: nothing left to do. A window in the background only checks in about once a minute
			a.mu.Lock()
			idle := !a.on && time.Since(a.lastSeen) > 3*time.Minute
			a.mu.Unlock()
			if idle && env("CARPG_NOBROWSER", "") == "" {
				run = false
			}
		}
	}
	a.turnOff()
	srv.Close()
}
