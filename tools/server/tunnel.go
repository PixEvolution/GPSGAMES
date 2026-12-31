package main

import (
	"bufio"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"runtime"
	"strings"
	"sync"
	"time"
)

// A browser only lets the game talk to an https address, and a home computer does not have one.
// Cloudflare gives one away for free, for testing: their small program "cloudflared" calls out to them, and they pass the players on.
// No port on the router has to be opened, and nobody sees the address of this house. The name is a new one every time.
const cfVersion = "2026.12.2"

var cfHost = regexp.MustCompile(`https://([a-z0-9-]+\.trycloudflare\.com)`)

type Tunnel struct {
	a     *App
	mu    sync.Mutex
	run   int // goes up with every start and stop, so an old one knows it is over
	cmd   *exec.Cmd
	h     string
	st    string // off, get, wait, ok, bad
	msg   string
	check http.Client
}

func newTunnel(a *App) *Tunnel {
	return &Tunnel{a: a, st: "off", check: http.Client{Timeout: 8 * time.Second}}
}

func (t *Tunnel) status() (st, msg, host string) {
	t.mu.Lock()
	defer t.mu.Unlock()
	return t.st, t.msg, t.h
}
func (t *Tunnel) host() string { t.mu.Lock(); defer t.mu.Unlock(); return t.h }

func (t *Tunnel) set(run int, st, msg string) bool {
	t.mu.Lock()
	defer t.mu.Unlock()
	if t.run != run {
		return false
	}
	t.st, t.msg = st, msg
	return true
}
func (t *Tunnel) live(run int) bool { t.mu.Lock(); defer t.mu.Unlock(); return t.run == run }

func (t *Tunnel) stop() {
	t.mu.Lock()
	t.run++
	c := t.cmd
	t.cmd, t.h, t.st, t.msg = nil, "", "off", ""
	t.mu.Unlock()
	if c != nil && c.Process != nil {
		c.Process.Kill()
	}
}

func (t *Tunnel) start() {
	t.stop()
	t.mu.Lock()
	run := t.run
	t.mu.Unlock()
	go func() {
		for try := 0; t.live(run); try++ {
			began := time.Now()
			err := t.once(run)
			if !t.live(run) {
				return
			}
			t.mu.Lock()
			t.h = ""
			t.mu.Unlock()
			if time.Since(began) > 5*time.Minute {
				try = 0
			}
			w := time.Duration(min(60, 5<<min(try, 4))) * time.Second
			t.set(run, "bad", fmt.Sprintf("%v. Trying again in %d seconds.", err, int(w.Seconds())))
			t.a.say("Online address lost: %v", err)
			for e := time.Now().Add(w); time.Now().Before(e) && t.live(run); {
				time.Sleep(200 * time.Millisecond)
			}
		}
	}()
}

func (t *Tunnel) once(run int) error {
	exe := env("CARPG_TUNNEL", "")
	if exe == "" {
		var err error
		if exe, err = t.fetch(run); err != nil {
			return err
		}
	}
	if !t.set(run, "wait", "Getting an online address") {
		return nil
	}
	// its own empty settings, so a cloudflared somebody set up here before stays out of it
	conf := filepath.Join(t.a.dir, "tunnel.yml")
	if err := os.WriteFile(conf, []byte("no-autoupdate: true\n"), 0o600); err != nil {
		return err
	}
	c := exec.Command(exe, "tunnel", "--config", conf, "--no-autoupdate", "--url", "http://127.0.0.1:"+t.a.gamePort)
	cfg := t.a.config()
	if cfg.Host != "" { // an address of their own. The key goes in where other programs cannot read it
		c = exec.Command(exe, "tunnel", "--config", conf, "--no-autoupdate", "run")
		c.Env = append(os.Environ(), "TUNNEL_TOKEN="+cfg.Key)
	}
	hide(c)
	out, err := c.StderrPipe()
	if err != nil {
		return err
	}
	c.Stdout = c.Stderr
	t.mu.Lock()
	if t.run != run {
		t.mu.Unlock()
		return nil
	}
	if err = c.Start(); err != nil {
		t.mu.Unlock()
		return fmt.Errorf("cloudflared would not start (%v)", err)
	}
	tie(c)
	t.cmd = c
	if cfg.Host != "" {
		t.h, t.msg = cfg.Host, "Waiting until "+cfg.Host+" works"
		go t.reach(run, cfg.Host)
	}
	t.mu.Unlock()
	last := ""
	s := bufio.NewScanner(out)
	s.Buffer(make([]byte, 64<<10), 1<<20)
	for s.Scan() {
		l := s.Text()
		if strings.Contains(l, " ERR ") {
			last = l
		}
		if m := cfHost.FindStringSubmatch(l); cfg.Host == "" && m != nil && m[1] != "api.trycloudflare.com" {
			t.mu.Lock()
			first := t.run == run && t.h == ""
			if first {
				t.h, t.st, t.msg = m[1], "wait", "Waiting until the address works everywhere"
			}
			t.mu.Unlock()
			if first {
				go t.reach(run, m[1])
			}
		}
	}
	io.Copy(io.Discard, out)
	c.Wait()
	if i := strings.Index(last, " ERR "); i >= 0 {
		last = last[i+5:]
		if len(last) > 160 {
			last = last[:160]
		}
		return errors.New("cloudflared stopped: " + last)
	}
	return errors.New("cloudflared stopped")
}

// green only when a call from outside really comes back to this computer
func (t *Tunnel) reach(run int, host string) {
	u := env("CARPG_CHECK", "https://"+host) + "/hello"
	bad := 0
	for d := 4 * time.Second; ; {
		for e := time.Now().Add(d); time.Now().Before(e); {
			if !t.live(run) || t.host() != host {
				return
			}
			time.Sleep(100 * time.Millisecond)
		}
		ok := false
		if r, err := t.check.Get(u); err == nil {
			var q struct{ SID string }
			json.NewDecoder(io.LimitReader(r.Body, 4096)).Decode(&q)
			r.Body.Close()
			ok = q.SID == t.a.config().SID
		}
		if t.host() != host {
			return
		}
		if ok {
			if st, _, _ := t.status(); st != "ok" {
				t.set(run, "ok", "Players can join")
				t.a.say("Players can join")
			}
			bad, d = 0, 30*time.Second
			continue
		}
		bad++
		d = 3 * time.Second
		if bad == 15 {
			t.set(run, "bad", "This computer cannot reach the address yet. It can still work for others: try the link on a phone, or switch off and on again.")
		}
	}
}

// cloudflared, straight from Cloudflare's own release page, the first time only. It has to match the fingerprint GitHub has for that file
func (t *Tunnel) fetch(run int) (string, error) {
	name, ext := "cloudflared-"+runtime.GOOS+"-"+runtime.GOARCH, ""
	if runtime.GOOS == "windows" {
		ext = ".exe"
	} else if runtime.GOOS != "linux" {
		return "", errors.New("this computer needs Windows or Linux")
	}
	to := filepath.Join(t.a.dir, "cloudflared-"+cfVersion+ext)
	if _, err := os.Stat(to); err == nil {
		return to, nil
	}
	t.set(run, "get", "First time only: downloading cloudflared, about 40 to 60 MB")
	t.a.say("Downloading cloudflared %s from github.com/cloudflare", cfVersion)
	c := http.Client{Timeout: 10 * time.Minute}
	r, err := c.Get("https://api.github.com/repos/cloudflare/cloudflared/releases/tags/" + cfVersion)
	if err != nil {
		return "", errors.New("no internet, or GitHub cannot be reached")
	}
	defer r.Body.Close()
	var rel struct {
		Assets []struct {
			Name, Digest string
			URL          string `json:"browser_download_url"`
		}
	}
	if err = json.NewDecoder(io.LimitReader(r.Body, 4<<20)).Decode(&rel); err != nil {
		return "", errors.New("GitHub gave no answer that makes sense")
	}
	for _, q := range rel.Assets {
		if q.Name != name+ext {
			continue
		}
		if !strings.HasPrefix(q.Digest, "sha256:") || !strings.HasPrefix(q.URL, "https://github.com/cloudflare/cloudflared/releases/download/") {
			break
		}
		d, err := c.Get(q.URL)
		if err != nil {
			return "", errors.New("the download did not start")
		}
		defer d.Body.Close()
		if d.StatusCode != 200 {
			return "", fmt.Errorf("the download did not start (%d)", d.StatusCode)
		}
		tmp := to + ".part"
		f, err := os.OpenFile(tmp, os.O_CREATE|os.O_TRUNC|os.O_WRONLY, 0o700)
		if err != nil {
			return "", err
		}
		h := sha256.New()
		n := int64(0)
		b := make([]byte, 256<<10)
		for t.live(run) {
			k, e := d.Body.Read(b)
			h.Write(b[:k])
			if _, we := f.Write(b[:k]); we != nil {
				err = we
				break
			}
			n += int64(k)
			if d.ContentLength > 0 {
				t.set(run, "get", fmt.Sprintf("First time only: downloading cloudflared, %d%%", n*100/d.ContentLength))
			}
			if e == io.EOF {
				break
			}
			if e != nil || n > 300<<20 {
				err = errors.New("the download broke off")
				break
			}
		}
		if e := f.Close(); err == nil {
			err = e
		}
		if err == nil && "sha256:"+hex.EncodeToString(h.Sum(nil)) != q.Digest {
			err = errors.New("the download does not match its fingerprint, so it was thrown away")
		}
		if err != nil {
			os.Remove(tmp)
			return "", err
		}
		return to, os.Rename(tmp, to)
	}
	return "", errors.New("Cloudflare's download was not found")
}
