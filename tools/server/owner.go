package main

import (
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"sync"
	"time"
)

// How the game finds this server. The address is a new one each time, so the server writes it down in one place that never moves:
// the public record of the owner's account on redlinestudio.dev. Everybody can read it there, and only the owner can change it. The game looks at this one account and no other.
var (
	ownerUID = env("CARPG_OWNER", "YstIQlyN0reLOPmSCq3MD2CqKrt2")
	apiKey   = "AIzaSyDoVAWH_X3en2YRrzJyziQ1GJmTKnsT5mo" // names the project, it is in every page of the website. Not a secret
	urlLogin = env("CARPG_LOGIN", "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword")
	urlToken = env("CARPG_TOKEN", "https://securetoken.googleapis.com/v1/token")
	urlDoc   = env("CARPG_DOC", "https://firestore.googleapis.com/v1/projects/"+redlineProject+"/databases/(default)/documents/users/u_Vg")
)

type Owner struct {
	a    *App
	mu   sync.Mutex
	turn sync.Mutex
	http http.Client
	put  string // the address that is written down now, and since when
	at   time.Time
	msg  string
	bad  bool // the sign-in is no longer good
	wait time.Time
	kick chan struct{}
}

func newOwner(a *App) *Owner {
	o := &Owner{a: a, http: http.Client{Timeout: 12 * time.Second}, put: "?", kick: make(chan struct{}, 1)}
	return o
}

func (o *Owner) note(m string, bad bool) { o.mu.Lock(); o.msg, o.bad = m, bad; o.mu.Unlock() }
func (o *Owner) state() (msg string, ok bool) {
	o.mu.Lock()
	defer o.mu.Unlock()
	return o.msg, o.a.config().Owner != "" && !o.bad
}

func (o *Owner) call(m, u, kind string, body []byte, tok string, out any) (int, error) {
	r, err := http.NewRequest(m, u, bytes.NewReader(body))
	if err != nil {
		return 0, err
	}
	r.Header.Set("Content-Type", kind)
	if tok != "" {
		r.Header.Set("Authorization", "Bearer "+tok)
	}
	q, err := o.http.Do(r)
	if err != nil {
		return 0, errors.New("Redline Studio's accounts cannot be reached. Check the internet")
	}
	defer q.Body.Close()
	b, _ := io.ReadAll(io.LimitReader(q.Body, 1<<20))
	json.Unmarshal(b, out)
	return q.StatusCode, nil
}

// the same way the website signs in. The password is used once and not kept, only the pass Google gives for it
func (o *Owner) login(user, pass string) error {
	id := strings.TrimSpace(user)
	mail := strings.Contains(id, "@")
	if !mail {
		h := sha256.Sum256([]byte("user::" + user))
		id = hex.EncodeToString(h[:])[:40] + "@users.redlinestudio.dev"
	}
	tries := []string{"redline::" + pass}
	if mail {
		tries = append(tries, pass)
	}
	for _, p := range tries {
		b, _ := json.Marshal(map[string]any{"email": id, "password": p, "returnSecureToken": true})
		var q struct {
			LocalID, RefreshToken string
			Error                 struct{ Message string }
		}
		c, err := o.call("POST", urlLogin+"?key="+apiKey, "application/json", b, "", &q)
		if err != nil {
			return err
		}
		if strings.Contains(q.Error.Message, "TOO_MANY") {
			return errors.New("Too many tries. Wait a few minutes")
		}
		if c != 200 || q.RefreshToken == "" {
			continue
		}
		if q.LocalID != ownerUID {
			return errors.New("That is not the account the game looks at. Sign in as V")
		}
		if err = o.a.setConfig(func(c *Config) { c.Owner = q.RefreshToken }); err != nil {
			return err
		}
		o.mu.Lock()
		o.msg, o.bad, o.put, o.wait = "", false, "?", time.Time{}
		o.mu.Unlock()
		o.a.say("Signed in as V")
		o.poke()
		return nil
	}
	if mail {
		return errors.New("Wrong email or password. Caps matter")
	}
	return errors.New("Wrong username or password. Caps matter. If you linked an email to the account, use the email")
}

func (o *Owner) logout() error {
	o.write("")
	return o.a.setConfig(func(c *Config) { c.Owner = "" })
}

func (o *Owner) poke() {
	select {
	case o.kick <- struct{}{}:
	default:
	}
}

// write the address down, or nothing when the server is off
func (o *Owner) write(host string) error {
	o.turn.Lock()
	defer o.turn.Unlock()
	pass := o.a.config().Owner
	o.mu.Lock()
	same := o.put == host && time.Since(o.at) < 10*time.Minute // now and then again, should the record have been changed
	o.mu.Unlock()
	if pass == "" || same {
		return nil
	}
	var t struct {
		ID    string `json:"id_token"`
		Next  string `json:"refresh_token"`
		Error struct{ Message string }
	}
	c, err := o.call("POST", urlToken+"?key="+apiKey, "application/x-www-form-urlencoded", []byte(url.Values{"grant_type": {"refresh_token"}, "refresh_token": {pass}}.Encode()), "", &t)
	if err != nil {
		o.note(err.Error()+".", false)
		return err
	}
	if c != 200 || t.ID == "" {
		bad := c >= 400 && c < 500 && c != 429
		o.note("The sign-in is no longer good. Sign in again.", bad)
		return errors.New("sign in again")
	}
	if t.Next != "" && t.Next != pass {
		o.a.setConfig(func(c *Config) { c.Owner = t.Next })
	}
	str := func(k, v string) map[string]any { return map[string]any{k: v} }
	b, _ := json.Marshal(map[string]any{"fields": map[string]any{"carpg": map[string]any{"mapValue": map[string]any{"fields": map[string]any{
		"host": str("stringValue", host), "at": str("integerValue", strconv.FormatInt(time.Now().UnixMilli(), 10))}}}}})
	var e struct{ Error struct{ Message string } }
	c, err = o.call("PATCH", urlDoc+"?updateMask.fieldPaths=carpg&mask.fieldPaths=carpg&currentDocument.exists=true&key="+apiKey, "application/json", b, t.ID, &e)
	if err == nil && c != 200 {
		err = errors.New("The address could not be written down (" + strconv.Itoa(c) + " " + cleanName(e.Error.Message, 80) + ")")
	}
	if err != nil {
		o.note(err.Error()+".", false)
		o.a.say("%v", err)
		return err
	}
	o.mu.Lock()
	first := o.put != host
	o.put, o.at, o.msg, o.bad = host, time.Now(), "", false
	o.mu.Unlock()
	if host != "" && first {
		o.a.say("The game knows where the server is")
	}
	return nil
}

// keep it right for as long as the server is on
func (o *Owner) run(stop chan struct{}) {
	t := time.NewTicker(2 * time.Second)
	defer t.Stop()
	for {
		st, _, h := o.a.tun.status()
		o.mu.Lock()
		ok := !o.bad && time.Now().After(o.wait)
		o.mu.Unlock()
		// "bad" with an address: this computer cannot see it, others might
		if ok && h != "" && (st == "ok" || st == "bad") {
			if o.write(h) != nil {
				o.mu.Lock()
				o.wait = time.Now().Add(30 * time.Second)
				o.mu.Unlock()
			}
		}
		select {
		case <-stop:
			return
		case <-t.C:
		case <-o.kick:
		}
	}
}
