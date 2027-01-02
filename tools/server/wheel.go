package main

import (
	"context"
	"encoding/json"
	"math"
	"net/http"
	"sync"
	"time"

	"github.com/coder/websocket"
)

// Force feedback for a steering wheel on this computer. A web page cannot reach the motor of most wheels, so the game sends the force here
// and Windows hands it to the driver of the wheel. Only this computer can connect, and only from the page of the game.

// motor is one wheel that is ready to push. force: -1 to 1, more than 0 is to the right
type motor interface {
	name() string
	force(f float64) error
	close()
}

var wheelBusy sync.Mutex

const quiet = 300 * time.Millisecond // no word from the game for this long: the motor lets go

func (a *App) wheel(w http.ResponseWriter, r *http.Request) {
	if !originOK(r.Header.Get("Origin")) {
		http.Error(w, "no", 403)
		return
	}
	ws, err := websocket.Accept(w, r, &websocket.AcceptOptions{InsecureSkipVerify: true}) // the origin was checked above
	if err != nil {
		return
	}
	defer ws.CloseNow()
	ws.SetReadLimit(200)
	ctx, stop := context.WithCancel(r.Context())
	defer stop()
	say := func(k, v string) {
		b, _ := json.Marshal(map[string]any{k: v, "ok": k == "name"})
		c, end := context.WithTimeout(ctx, 2*time.Second)
		defer end()
		ws.Write(c, websocket.MessageText, b)
	}
	if !wheelBusy.TryLock() {
		say("err", "another tab of the game already has the wheel")
		return
	}
	defer wheelBusy.Unlock()
	m, err := openMotor()
	if err != nil {
		a.say("Steering wheel: %v", err)
		say("err", err.Error())
		return
	}
	defer m.close()
	a.say("Steering wheel connected: %s", m.name())
	defer a.say("Steering wheel let go")
	say("name", m.name())
	in := make(chan float64, 1)
	go func() {
		defer stop()
		for {
			_, b, err := ws.Read(ctx)
			if err != nil {
				return
			}
			var q struct{ F float64 }
			if json.Unmarshal(b, &q) != nil || math.IsNaN(q.F) {
				return
			}
			select { // only the newest one counts
			case <-in:
			default:
			}
			in <- max(-1, min(1, q.F))
		}
	}()
	t := time.NewTicker(50 * time.Millisecond)
	defer t.Stop()
	last, now := time.Now(), 0.0
	for {
		a.mu.Lock()
		a.lastSeen = time.Now() // somebody is driving: this program is in use
		a.mu.Unlock()
		f := now
		select {
		case <-ctx.Done():
			m.force(0)
			return
		case f = <-in:
			last = time.Now()
		case <-t.C:
			if time.Since(last) < quiet || now == 0 {
				continue
			}
			f = 0
		}
		if err := m.force(f); err != nil {
			a.say("Steering wheel: %v", err)
			return
		}
		now = f
	}
}
