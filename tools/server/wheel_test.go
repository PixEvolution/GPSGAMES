package main

import (
	"context"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/coder/websocket"
)

type fakeMotor struct {
	mu  sync.Mutex
	l   []float64
	end bool
}

func (f *fakeMotor) name() string { return "Test wheel" }
func (f *fakeMotor) force(v float64) error {
	f.mu.Lock()
	f.l = append(f.l, v)
	f.mu.Unlock()
	return nil
}
func (f *fakeMotor) close() { f.mu.Lock(); f.end = true; f.mu.Unlock() }
func (f *fakeMotor) last() (float64, bool) {
	f.mu.Lock()
	defer f.mu.Unlock()
	if len(f.l) == 0 {
		return 99, f.end
	}
	return f.l[len(f.l)-1], f.end
}

func TestWheel(t *testing.T) {
	a, _ := testApp(t)
	a.uiPort = "8770"
	f := &fakeMotor{}
	was := openMotor
	openMotor = func() (motor, error) { return f, nil }
	defer func() { openMotor = was }()
	s := httptest.NewServer(a.uiHandler())
	defer s.Close()
	ctx, stop := context.WithTimeout(context.Background(), 8*time.Second)
	defer stop()
	dial := func(o, host string) (*websocket.Conn, error) {
		c, _, err := websocket.Dial(ctx, "ws"+strings.TrimPrefix(s.URL, "http")+"/wheel", &websocket.DialOptions{Host: host, HTTPHeader: map[string][]string{"Origin": {o}}})
		return c, err
	}
	if _, err := dial("https://evil.example", "127.0.0.1:8770"); err == nil {
		t.Fatal("a strange page got the wheel")
	}
	if _, err := dial("https://pixevolution.github.io", "evil.example"); err == nil {
		t.Fatal("a strange address got the wheel")
	}
	c, err := dial("https://pixevolution.github.io", "127.0.0.1:8770")
	if err != nil {
		t.Fatal(err)
	}
	_, b, _ := c.Read(ctx)
	if !strings.Contains(string(b), `"ok":true`) || !strings.Contains(string(b), "Test wheel") {
		t.Fatal(string(b))
	}
	d, err := dial("https://pixevolution.github.io", "127.0.0.1:8770")
	if err != nil {
		t.Fatal(err)
	}
	if _, b, _ = d.Read(ctx); !strings.Contains(string(b), "another tab") {
		t.Fatal(string(b))
	}
	c.Write(ctx, websocket.MessageText, []byte(`{"f":7}`))
	time.Sleep(60 * time.Millisecond)
	if v, _ := f.last(); v != 1 {
		t.Fatal("too strong, or nothing", v)
	}
	time.Sleep(450 * time.Millisecond)
	if v, _ := f.last(); v != 0 {
		t.Fatal("the game went quiet and the motor kept pushing", v)
	}
	c.Write(ctx, websocket.MessageText, []byte(`{"f":-0.4}`))
	time.Sleep(60 * time.Millisecond)
	if v, _ := f.last(); v != -0.4 {
		t.Fatal(v)
	}
	c.CloseNow()
	time.Sleep(200 * time.Millisecond)
	if v, end := f.last(); v != 0 || !end {
		t.Fatal("the page is gone and the motor kept pushing", v, end)
	}
}
