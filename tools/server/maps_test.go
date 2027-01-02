package main

import (
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
)

func TestMaps(t *testing.T) {
	a, s := testApp(t)
	var n atomic.Int32
	var bad atomic.Bool
	up := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		n.Add(1)
		if bad.Load() {
			w.WriteHeader(429)
			return
		}
		io.WriteString(w, `{"code":"Ok","q":"`+r.URL.Path+`"}`)
	}))
	defer up.Close()
	a.maps.up = map[string]string{"route": up.URL, "op": up.URL, "find": up.URL}
	get := func(p string) (int, string) {
		r, err := http.Get(s.URL + p)
		if err != nil {
			t.Fatal(err)
		}
		defer r.Body.Close()
		b, _ := io.ReadAll(r.Body)
		return r.StatusCode, string(b)
	}
	const one = "/m/route/route/v1/driving/-84.5,42.7;-84.6,42.8?overview=full"
	// twenty at once are one question
	var wg sync.WaitGroup
	for range 20 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			if c, b := get(one); c != 200 || !strings.Contains(b, `"Ok"`) {
				t.Error(c, b)
			}
		}()
	}
	wg.Wait()
	if n.Load() != 1 {
		t.Fatal("asked", n.Load())
	}
	// it stays on the disk, also for the next start, and when the service is down
	bad.Store(true)
	a.maps = newMaps(a.maps.dir, a.maps.up)
	if b, err := a.maps.get(t.Context(), "route", "/route/v1/driving/-84.5,42.7;-84.6,42.8", "overview=full"); err != nil || b == nil || n.Load() != 1 {
		t.Fatal(err, n.Load())
	}
	// only these services, and only these questions
	for _, p := range []string{"/m/route/../../etc", "/m/route/admin", "/m/evil/x", "/m/find/status", "/m/op/api/interpreter", "/m/route/route/v1/driving/@evil.com"} {
		if c, _ := get(p); c == 200 {
			t.Fatal(p)
		}
	}
	if r, _ := http.Post(s.URL+"/m/op/api/interpreter", "application/x-www-form-urlencoded", strings.NewReader("data=delete")); r.StatusCode != 400 {
		t.Fatal(r.StatusCode)
	}
	if c, _ := get("/m/find/search?q=x"); c != 503 {
		t.Fatal("busy", c)
	}
	// the first place is out: the second one answers, but nobody can ask it by name
	two := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { io.WriteString(w, `{"code":"Ok","two":1}`) }))
	defer two.Close()
	a.maps.up["route+"] = two.URL
	if c, b := get("/m/route/route/v1/driving/-80.5,40.7;-80.6,40.8?overview=full"); c != 200 || !strings.Contains(b, "two") {
		t.Fatal(c, b)
	}
	if c, _ := get("/m/route+/route/v1/driving/-80.5,40.7;-80.6,40.8"); c != 404 {
		t.Fatal("by name", c)
	}
}
