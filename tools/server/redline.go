package main

import (
	"crypto"
	"crypto/rsa"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"errors"
	"io"
	"math/big"
	"net/http"
	"strings"
	"sync"
	"time"
)

// Signing in with a Redline Studio account. The game sends the password to Google, where the website keeps its accounts, never to this server.
// Google hands back a signed note that says who it is. Here only the signature on it is checked, with Google's public keys.
const redlineProject = "redlinestudio-d23eb"

type Redline struct {
	mu   sync.Mutex
	url  string
	keys map[string]*rsa.PublicKey
	till time.Time
	http http.Client
}

func newRedline() *Redline {
	return &Redline{url: env("CARPG_KEYS", "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"), http: http.Client{Timeout: 10 * time.Second}}
}

var errSign = errors.New("Your Redline Studio sign-in was not accepted. Try again.")

func (r *Redline) key(kid string) (*rsa.PublicKey, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	if k := r.keys[kid]; k != nil && time.Now().Before(r.till) {
		return k, nil
	}
	// a made up key name must not make this server ask Google each time
	if r.keys != nil && r.keys[kid] == nil && time.Until(r.till) > 59*time.Minute {
		return nil, errSign
	}
	q, err := r.http.Get(r.url)
	if err != nil {
		return nil, errors.New("The server cannot reach Google to check the sign-in. Try again.")
	}
	defer q.Body.Close()
	var j struct {
		Keys []struct{ Kid, Kty, N, E string }
	}
	if json.NewDecoder(io.LimitReader(q.Body, 1<<20)).Decode(&j) != nil || len(j.Keys) == 0 {
		return nil, errors.New("The server cannot reach Google to check the sign-in. Try again.")
	}
	m := map[string]*rsa.PublicKey{}
	for _, k := range j.Keys {
		n, e1 := base64.RawURLEncoding.DecodeString(k.N)
		e, e2 := base64.RawURLEncoding.DecodeString(k.E)
		if k.Kty != "RSA" || e1 != nil || e2 != nil || len(n) < 256 || len(e) == 0 || len(e) > 4 {
			continue
		}
		m[k.Kid] = &rsa.PublicKey{N: new(big.Int).SetBytes(n), E: int(new(big.Int).SetBytes(e).Int64())}
	}
	r.keys, r.till = m, time.Now().Add(time.Hour)
	if m[kid] == nil {
		return nil, errSign
	}
	return m[kid], nil
}

// who the note is about: the id of the account and its username
func (r *Redline) check(tok string) (uid, name string, err error) {
	p := strings.Split(tok, ".")
	if len(p) != 3 || len(tok) > 6000 {
		return "", "", errSign
	}
	dec := func(s string, v any) bool {
		b, e := base64.RawURLEncoding.DecodeString(s)
		return e == nil && json.Unmarshal(b, v) == nil
	}
	var h struct{ Alg, Kid string }
	var c struct {
		Iss, Aud, Sub, Name string
		Exp, Iat            int64
		Auth                int64 `json:"auth_time"`
	}
	if !dec(p[0], &h) || h.Alg != "RS256" || !dec(p[1], &c) {
		return "", "", errSign
	}
	sig, e := base64.RawURLEncoding.DecodeString(p[2])
	if e != nil {
		return "", "", errSign
	}
	k, e := r.key(h.Kid)
	if e != nil {
		return "", "", e
	}
	d := sha256.Sum256([]byte(p[0] + "." + p[1]))
	if rsa.VerifyPKCS1v15(k, crypto.SHA256, d[:], sig) != nil {
		return "", "", errSign
	}
	now := time.Now().Unix()
	// only right after the password was typed: a note somebody picked up later is worth nothing here
	if c.Aud != redlineProject || c.Iss != "https://securetoken.google.com/"+redlineProject || c.Sub == "" || len(c.Sub) > 128 || c.Exp < now || c.Iat > now+300 || c.Auth > now+300 || c.Auth < now-900 {
		return "", "", errSign
	}
	return c.Sub, c.Name, nil
}
