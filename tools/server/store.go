package main

import (
	"bytes"
	"compress/gzip"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"sync"
	"time"
	"unicode"
)

// players and their saves, as plain files. Every save keeps its older versions, so a bad one never costs somebody their game
type Account struct {
	ID    string    `json:"id"`
	Name  string    `json:"name"`
	Hash  string    `json:"hash"`
	Made  time.Time `json:"made"`
	Seen  time.Time `json:"seen"`
	Block bool      `json:"block,omitempty"`
	UID   string    `json:"uid,omitempty"`  // the Redline Studio account
	Keys  []string  `json:"keys,omitempty"` // one for each device that signed in with it, as a hash
}

type SaveInfo struct {
	Slot int       `json:"slot"`
	Rev  int       `json:"rev"`
	Time time.Time `json:"time"`
	Size int       `json:"size"`
	Note string    `json:"note"`
	Old  []OldSave `json:"old,omitempty"`
	// the last time somebody really played it, by the clock of this server. The device played last is the one that counts
	Played time.Time `json:"played"`
	Game   string    `json:"game,omitempty"` // stays the same for as long as it is the same game
	Gone   bool      `json:"gone,omitempty"` // deleted. Its backups stay
	Seq    int       `json:"seq,omitempty"`  // the highest number used so far
}
type OldSave struct {
	Rev  int       `json:"rev"`
	Time time.Time `json:"time"`
	Note string    `json:"note"`
	Keep bool      `json:"keep,omitempty"` // it was replaced or deleted by a decision, not by playing on
}

const backups = 5 // of each save

type putAs struct {
	played time.Time
	keep   bool // the version before this one is worth keeping longer
	side   bool // only a backup, the save itself stays as it is
}

type Store struct {
	mu  sync.Mutex
	dir string
	acc map[string]*Account
	wr  time.Time // when the list was last written
}

const (
	maxAccounts = 50000
	maxSave     = 24 << 20 // unpacked
	worldSlot   = 0        // the life in the online world. 1 to 3 are the player's cloud saves
	maxSlot     = 3
)

var (
	idOK        = regexp.MustCompile(`^[A-Z0-9]{8}$`)
	errConflict = errors.New("conflict")
	errNone     = errors.New("nothing there")
)

func openStore(dir string) (*Store, error) {
	s := &Store{dir: dir, acc: map[string]*Account{}}
	if err := os.MkdirAll(filepath.Join(dir, "saves"), 0o700); err != nil {
		return nil, err
	}
	b, err := os.ReadFile(filepath.Join(dir, "players.json"))
	if os.IsNotExist(err) {
		return s, nil
	}
	if err != nil {
		return nil, err
	}
	var l []*Account
	if err = json.Unmarshal(b, &l); err != nil { // never start empty over a list that only needs repair
		return nil, fmt.Errorf("players.json cannot be read: %w", err)
	}
	for _, a := range l {
		if a != nil && idOK.MatchString(a.ID) {
			s.acc[a.ID] = a
		}
	}
	return s, nil
}

func (s *Store) flush() error {
	l := make([]*Account, 0, len(s.acc))
	for _, a := range s.acc {
		l = append(l, a)
	}
	sort.Slice(l, func(i, j int) bool { return l[i].Made.Before(l[j].Made) })
	s.wr = time.Now()
	b, _ := json.MarshalIndent(l, "", " ")
	return writeFile(filepath.Join(s.dir, "players.json"), b)
}

func cleanName(n string, max int) string {
	o := []rune{}
	for _, r := range strings.TrimSpace(n) {
		if unicode.IsLetter(r) || unicode.IsDigit(r) || strings.ContainsRune(" -_.'!", r) {
			o = append(o, r)
		}
	}
	if len(o) > max {
		o = o[:max]
	}
	return strings.TrimSpace(string(o))
}

// how a player code is typed does not matter: small letters, dashes and spaces are all fine
func normCode(c string) string {
	return strings.Map(func(r rune) rune {
		if strings.ContainsRune(abc, r) {
			return r
		}
		return -1
	}, strings.ToUpper(c))
}

// the code is 60 random bits and more, nobody picks it, so a plain hash is enough to keep it safe on disk
func hash(c string) string {
	h := sha256.Sum256([]byte("carpg:" + normCode(c)))
	return hex.EncodeToString(h[:])
}

func makeCode() string { c := randCode(16); return c[:4] + "-" + c[4:8] + "-" + c[8:12] + "-" + c[12:] }

func (s *Store) auth(code string) (*Account, error) {
	c := normCode(code)
	s.mu.Lock()
	defer s.mu.Unlock()
	if len(c) != 24 {
		return nil, errNone
	}
	a := s.acc[c[:8]]
	if a == nil {
		return nil, errNone
	}
	h, ok := []byte(hash(c[8:])), false
	for _, k := range append([]string{a.Hash}, a.Keys...) {
		ok = subtle.ConstantTimeCompare([]byte(k), h) == 1 || ok
	}
	if !ok {
		return nil, errNone
	}
	a.Seen = time.Now()
	if time.Since(s.wr) > time.Minute {
		s.flush()
	}
	q := *a
	return &q, nil
}

func (s *Store) block(id string, b bool) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.acc[id] == nil {
		return errNone
	}
	s.acc[id].Block = b
	return s.flush()
}

func (s *Store) blocked(id string) bool {
	s.mu.Lock()
	defer s.mu.Unlock()
	a := s.acc[id]
	return a == nil || a.Block
}

func (s *Store) accounts() []map[string]any {
	s.mu.Lock()
	l := []Account{}
	for _, a := range s.acc {
		l = append(l, *a)
	}
	s.mu.Unlock()
	sort.Slice(l, func(i, j int) bool { return l[i].Seen.After(l[j].Seen) })
	o := []map[string]any{}
	for _, a := range l {
		m := map[string]any{"id": a.ID, "name": a.Name, "seen": a.Seen, "block": a.Block, "redline": a.UID != ""}
		if i, err := s.info(a.ID, worldSlot); err == nil && i != nil {
			m["saved"], m["note"] = i.Time, i.Note
		}
		if o = append(o, m); len(o) >= 200 {
			break
		}
	}
	return o
}

func (s *Store) slotDir(id string, slot int) string {
	return filepath.Join(s.dir, "saves", id, fmt.Sprint(slot))
}

func (s *Store) info(id string, slot int) (*SaveInfo, error) {
	b, err := os.ReadFile(filepath.Join(s.slotDir(id, slot), "info.json"))
	if os.IsNotExist(err) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	i := &SaveInfo{}
	if err = json.Unmarshal(b, i); err != nil {
		return nil, err
	}
	return i, nil
}

func (s *Store) nameOf(id string) string {
	s.mu.Lock()
	defer s.mu.Unlock()
	if a := s.acc[id]; a != nil {
		return a.Name
	}
	return "somebody"
}

func (s *Store) seen(id string) time.Time {
	s.mu.Lock()
	defer s.mu.Unlock()
	if a := s.acc[id]; a != nil {
		return a.Seen
	}
	return time.Time{}
}

// the one player that belongs to this Redline Studio account. was: the player this device had here before, from an invite link
func (s *Store) redline(uid, name, was string) (*Account, string, bool, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	var a *Account
	for _, x := range s.acc {
		if x.UID == uid {
			a = x
		}
	}
	fresh := false
	if o := s.acc[was]; a == nil && o != nil && o.UID == "" {
		a = o
		a.UID = uid
	}
	if a == nil {
		if len(s.acc) >= maxAccounts {
			return nil, "", false, errors.New("this server has no room for more players")
		}
		id := randCode(8)
		for s.acc[id] != nil {
			id = randCode(8)
		}
		a = &Account{ID: id, UID: uid, Made: time.Now()}
		s.acc[id], fresh = a, true
	}
	if name = cleanName(name, 20); name != "" {
		a.Name = name
	} else if a.Name == "" {
		a.Name = "Player"
	}
	c := makeCode()
	a.Keys = append(a.Keys, hash(c))
	if len(a.Keys) > 5 { // the device that signed in the longest time ago has to do it again
		a.Keys = a.Keys[len(a.Keys)-5:]
	}
	a.Seen = time.Now()
	q := *a
	return &q, a.ID + "-" + c, fresh, s.flush()
}

func unpack(b []byte) ([]byte, error) {
	z, err := gzip.NewReader(bytes.NewReader(b))
	if err != nil {
		return nil, err
	}
	o, err := io.ReadAll(io.LimitReader(z, maxSave+1))
	if err != nil {
		return nil, err
	}
	if len(o) > maxSave {
		return nil, errors.New("too big")
	}
	return o, nil
}

// base is the version this device started from. When another device saved in between, nobody's game is written over
func (s *Store) put(id string, slot, base int, raw []byte, as putAs) (*SaveInfo, error) {
	var h struct {
		Game string `json:"game"`
		Save struct {
			V    int        `json:"v"`
			Name string     `json:"name"`
			Gid  string     `json:"gid"`
			Cash float64    `json:"cash"`
			Easy float64    `json:"easy"`
			Hard float64    `json:"hard"`
			Cars []struct{} `json:"cars"`
		} `json:"save"`
	}
	if err := json.Unmarshal(raw, &h); err != nil || h.Game != "CARPG" || h.Save.V != 1 {
		return nil, errors.New("not a save")
	}
	var z bytes.Buffer
	g := gzip.NewWriter(&z)
	g.Write(raw)
	if err := g.Close(); err != nil {
		return nil, err
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	i, err := s.info(id, slot)
	if err != nil {
		return nil, err
	}
	if i == nil {
		i = &SaveInfo{Slot: slot}
	}
	if i.Rev != base {
		return i, errConflict
	}
	mode := "Normal"
	if h.Save.Hard != 0 {
		mode = "Hard"
	} else if h.Save.Easy != 0 {
		mode = "Easy"
	}
	n, now := *i, time.Now()
	note := fmt.Sprintf("%s · %s · $%d · %d cars", cleanName(h.Save.Name, 20), mode, int64(h.Save.Cash), len(h.Save.Cars))
	n.Seq = max(i.Seq, i.Rev) + 1
	if err = os.MkdirAll(s.slotDir(id, slot), 0o700); err != nil {
		return nil, err
	}
	if err = writeFile(s.file(id, slot, n.Seq), z.Bytes()); err != nil {
		return nil, err
	}
	n.Old = append([]OldSave{}, i.Old...)
	if as.side {
		n.Old = append([]OldSave{{n.Seq, now, note, true}}, n.Old...)
	} else {
		if i.Rev > 0 && !i.Gone {
			n.Old = append([]OldSave{{i.Rev, i.Time, i.Note, as.keep}}, n.Old...)
		}
		n.Rev, n.Time, n.Size, n.Note, n.Game, n.Gone = n.Seq, now, len(raw), note, cleanName(h.Save.Gid, 40), false
		n.Played = as.played
		if n.Played.IsZero() || n.Played.After(now) {
			n.Played = now
		}
	}
	return s.store(id, &n)
}

func (s *Store) file(id string, slot, rev int) string {
	return filepath.Join(s.slotDir(id, slot), fmt.Sprintf("%d.json.gz", rev))
}

func (s *Store) store(id string, n *SaveInfo) (*SaveInfo, error) {
	var drop []OldSave
	n.Old, drop = thin(n.Old, time.Now())
	b, _ := json.Marshal(n)
	if err := writeFile(filepath.Join(s.slotDir(id, n.Slot), "info.json"), b); err != nil {
		return nil, err
	}
	for _, o := range drop {
		os.Remove(s.file(id, n.Slot, o.Rev))
	}
	return n, nil
}

// deleted by the player. What it was stays as a backup
func (s *Store) drop(id string, slot, base int, played time.Time) (*SaveInfo, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	i, err := s.info(id, slot)
	if err != nil {
		return nil, err
	}
	if i == nil {
		return nil, errNone
	}
	if i.Rev != base {
		return i, errConflict
	}
	if i.Gone {
		return i, nil
	}
	n := *i
	n.Old = append([]OldSave{{i.Rev, i.Time, i.Note, true}}, i.Old...)
	n.Seq = max(i.Seq, i.Rev) + 1
	n.Rev, n.Time, n.Played, n.Gone, n.Size, n.Note, n.Game = n.Seq, time.Now(), played, true, 0, "", ""
	return s.store(id, &n)
}

func (s *Store) list(id string) []*SaveInfo {
	s.mu.Lock()
	defer s.mu.Unlock()
	o := []*SaveInfo{}
	for n := 0; n <= maxSlot; n++ {
		if i, err := s.info(id, n); err == nil && i != nil {
			o = append(o, i)
		}
	}
	return o
}

// Five backups. A game is saved every minute while it is played, so the last five versions would all be from the last five minutes.
// Kept are: the newest, up to two that were replaced or deleted in the last two weeks, and the last ones from before today, before this week, before last week and before this hour.
// The game does the same with the saves that stay on a device, see cf-cloud.js
func thin(l []OldSave, now time.Time) (keep, drop []OldSave) {
	l = append([]OldSave{}, l...)
	sort.SliceStable(l, func(i, j int) bool { return l[i].Time.After(l[j].Time) })
	pick := map[int]bool{}
	add := func(k int) {
		if k < len(l) && len(pick) < backups {
			pick[k] = true
		}
	}
	before := func(size, back int64) {
		b := now.Unix()/size - back
		for k, o := range l {
			if o.Time.Unix()/size < b {
				add(k)
				return
			}
		}
	}
	add(0)
	n := 0
	for k, o := range l {
		if o.Keep && n < 2 && now.Sub(o.Time) < 14*24*time.Hour {
			add(k)
			n++
		}
	}
	before(86400, 0)
	before(7*86400, 0)
	before(7*86400, 1)
	before(3600, 0)
	for k := range l {
		add(k)
	}
	for k, o := range l {
		if pick[k] {
			keep = append(keep, o)
		} else {
			drop = append(drop, o)
		}
	}
	return
}

func (s *Store) get(id string, slot, rev int) ([]byte, *SaveInfo, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	i, err := s.info(id, slot)
	if err != nil {
		return nil, nil, err
	}
	if i == nil {
		return nil, nil, errNone
	}
	if rev == 0 {
		rev = i.Rev
	}
	ok := rev == i.Rev && !i.Gone
	for _, o := range i.Old {
		ok = ok || o.Rev == rev
	}
	if !ok {
		return nil, nil, errNone
	}
	b, err := os.ReadFile(s.file(id, slot, rev))
	if err != nil {
		return nil, nil, err
	}
	b, err = unpack(b)
	return b, i, err
}
