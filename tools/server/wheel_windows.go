package main

import (
	"errors"
	"fmt"
	"runtime"
	"sync"
	"syscall"
	"unsafe"

	"golang.org/x/sys/windows"
)

// DirectInput: what every PC racing game uses to talk to a wheel. The driver that came with the wheel does the rest.
var (
	dinput   = windows.NewLazySystemDLL("dinput8.dll").NewProc("DirectInput8Create")
	user32   = windows.NewLazySystemDLL("user32.dll")
	iidDI8   = windows.GUID{Data1: 0xBF798031, Data2: 0x483A, Data3: 0x4DA2, Data4: [8]byte{0xAA, 0x99, 0x5D, 0x64, 0xED, 0x36, 0x97, 0x00}}
	axisX    = windows.GUID{Data1: 0xA36D02E0, Data2: 0xC9F3, Data3: 0x11CF, Data4: [8]byte{0xBF, 0xC7, 0x44, 0x45, 0x53, 0x54, 0x00, 0x00}}
	constant = windows.GUID{Data1: 0x13541C20, Data2: 0x8E33, Data3: 0x11D0, Data4: [8]byte{0x9A, 0xD0, 0x00, 0xA0, 0xC9, 0xA0, 0x6E, 0x35}}
)

type com struct{ vt *[32]uintptr }

func (c *com) call(i int, a ...uintptr) error {
	r, _, _ := syscall.SyscallN(c.vt[i], append([]uintptr{uintptr(unsafe.Pointer(c))}, a...)...)
	if int32(r) < 0 {
		return hres(r)
	}
	return nil
}

type hres uint32

func (h hres) Error() string { return fmt.Sprintf("Windows says %08X", uint32(h)) }

type objFormat struct {
	guid            *windows.GUID
	ofs, typ, flags uint32
}
type dataFormat struct {
	size, objSize, flags, dataSize, n uint32
	obj                               *objFormat
}
type propDword struct{ size, header, obj, how, data uint32 }
type effect struct {
	size, flags, duration, sample, gain, trigger, repeat, axes uint32
	axis                                                       *uint32
	dir                                                        *int32
	envelope                                                   unsafe.Pointer
	nParam                                                     uint32
	param                                                      *int32
	delay                                                      uint32
}

type found struct {
	guid windows.GUID
	name string
}

// Windows calls this once for every wheel it knows
var (
	foundMu sync.Mutex
	foundL  []found
	onFound = windows.NewCallback(func(p unsafe.Pointer, _ uintptr) uintptr {
		n := (*[260]uint16)(unsafe.Add(p, 560))
		foundL = append(foundL, found{*(*windows.GUID)(unsafe.Add(p, 4)), windows.UTF16ToString(n[:])})
		return 1
	})
)

type diMotor struct {
	nm   string
	do   chan float64
	res  chan error
	done chan struct{}
}

func (m *diMotor) name() string { return m.nm }
func (m *diMotor) force(f float64) error {
	m.do <- f
	return <-m.res
}
func (m *diMotor) close() { close(m.do); <-m.done }

var openMotor = func() (motor, error) {
	m := &diMotor{do: make(chan float64), res: make(chan error), done: make(chan struct{})}
	ready := make(chan error)
	go m.run(ready) // one thread does all of it: the window belongs to the thread that made it
	if err := <-ready; err != nil {
		return nil, err
	}
	return m, nil
}

func (m *diMotor) run(ready chan error) {
	runtime.LockOSThread()
	defer runtime.UnlockOSThread()
	defer close(m.done)
	if err := dinput.Find(); err != nil {
		ready <- errors.New("DirectInput is missing on this computer")
		return
	}
	var inst windows.Handle
	windows.GetModuleHandleEx(0, nil, &inst)
	var di *com
	if r, _, _ := dinput.Call(uintptr(inst), 0x0800, uintptr(unsafe.Pointer(&iidDI8)), uintptr(unsafe.Pointer(&di)), 0); int32(r) < 0 || di == nil {
		ready <- fmt.Errorf("DirectInput did not start: %w", hres(r))
		return
	}
	defer di.call(2)
	// game controllers that are plugged in and have a motor
	foundMu.Lock()
	foundL = nil
	err := di.call(4, 4, onFound, 0, 0x101)
	l := foundL
	foundMu.Unlock()
	if err != nil {
		ready <- fmt.Errorf("the list of controllers did not open: %w", err)
		return
	}
	if len(l) == 0 {
		ready <- errors.New("Windows sees no wheel with a motor. Plug in its power and USB, install its driver, and try again")
		return
	}
	// the driver wants a window of ours. Nobody ever sees it
	cls, _ := windows.UTF16PtrFromString("STATIC")
	ttl, _ := windows.UTF16PtrFromString("CARPG wheel")
	hwnd, _, _ := user32.NewProc("CreateWindowExW").Call(0, uintptr(unsafe.Pointer(cls)), uintptr(unsafe.Pointer(ttl)), 0x80000000, 0, 0, 1, 1, 0, 0, uintptr(inst), 0)
	if hwnd == 0 {
		ready <- errors.New("the window for the driver did not open")
		return
	}
	defer user32.NewProc("DestroyWindow").Call(hwnd)
	var last error
	for _, f := range l {
		e, d, err := open(di, f, hwnd)
		if err != nil {
			last = fmt.Errorf("%s did not open: %w", f.name, err)
			continue
		}
		m.nm = f.name
		m.serve(ready, e, d)
		return
	}
	ready <- last
}

func (m *diMotor) serve(ready chan error, e *pushing, d *com) {
	defer func() {
		e.c.call(8)
		e.c.call(2)
		d.call(8)
		d.call(2)
	}()
	ready <- nil
	for {
		f, ok := <-m.do
		if !ok {
			*e.ef.param = 0
			e.c.call(6, uintptr(unsafe.Pointer(e.ef)), 0x100)
			return
		}
		*e.ef.param = int32(f * 10000)
		err := e.c.call(6, uintptr(unsafe.Pointer(e.ef)), 0x100)
		if err != nil { // another program had it for a moment: take it back
			d.call(7)
			e.c.call(7, 0xFFFFFFFF, 0)
			err = e.c.call(6, uintptr(unsafe.Pointer(e.ef)), 0x100)
		}
		m.res <- err
	}
}

type pushing struct {
	c   *com
	ef  *effect
	pin runtime.Pinner
}

func open(di *com, f found, hwnd uintptr) (_ *pushing, _ *com, err error) {
	var d *com
	if err = di.call(3, uintptr(unsafe.Pointer(&f.guid)), uintptr(unsafe.Pointer(&d)), 0); err != nil {
		return nil, nil, err
	}
	defer func() {
		if err != nil {
			d.call(8)
			d.call(2)
		}
	}()
	// all we look at is the axis you turn
	o := &objFormat{guid: &axisX, typ: 0x00FFFF03}
	df := &dataFormat{objSize: uint32(unsafe.Sizeof(*o)), flags: 1, dataSize: 4, n: 1, obj: o}
	df.size = uint32(unsafe.Sizeof(*df))
	if err = d.call(11, uintptr(unsafe.Pointer(df))); err != nil {
		return nil, nil, fmt.Errorf("its steering axis was not found: %w", err)
	}
	if err = d.call(13, hwnd, 1|8); err != nil { // alone, and also while the browser is in front
		return nil, nil, err
	}
	// the spring that holds the wheel in the middle: off. Some drivers have no switch for it
	off := &propDword{size: 20, header: 16}
	d.call(6, 9, uintptr(unsafe.Pointer(off)))
	if err = d.call(7); err != nil {
		return nil, nil, fmt.Errorf("another game or program is using it: %w", err)
	}
	p := &pushing{ef: &effect{flags: 0x12, duration: 0xFFFFFFFF, gain: 10000, trigger: 0xFFFFFFFF, axes: 1, axis: new(uint32), dir: new(int32), nParam: 4, param: new(int32)}}
	*p.ef.dir = 1
	p.ef.size = uint32(unsafe.Sizeof(*p.ef))
	p.pin.Pin(p.ef.axis)
	p.pin.Pin(p.ef.dir)
	p.pin.Pin(p.ef.param)
	if err = d.call(18, uintptr(unsafe.Pointer(&constant)), uintptr(unsafe.Pointer(p.ef)), uintptr(unsafe.Pointer(&p.c)), 0); err != nil {
		return nil, nil, fmt.Errorf("its motor did not start: %w", err)
	}
	if err = p.c.call(7, 0xFFFFFFFF, 0); err != nil {
		return nil, nil, fmt.Errorf("its motor did not start: %w", err)
	}
	return p, d, nil
}
