package main

import (
	"errors"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"syscall"
	"unsafe"

	"golang.org/x/sys/windows"
	"golang.org/x/sys/windows/registry"
)

func hide(c *exec.Cmd) {
	c.SysProcAttr = &syscall.SysProcAttr{HideWindow: true, CreationFlags: windows.CREATE_NO_WINDOW}
}

// whatever way this program ends, the tunnel ends with it
var job = sync.OnceValue(func() windows.Handle {
	h, err := windows.CreateJobObject(nil, nil)
	if err != nil {
		return 0
	}
	i := windows.JOBOBJECT_EXTENDED_LIMIT_INFORMATION{}
	i.BasicLimitInformation.LimitFlags = windows.JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE
	windows.SetInformationJobObject(h, windows.JobObjectExtendedLimitInformation, uintptr(unsafe.Pointer(&i)), uint32(unsafe.Sizeof(i)))
	return h
})

func tie(c *exec.Cmd) {
	if h := job(); h != 0 {
		if p, err := windows.OpenProcess(windows.PROCESS_SET_QUOTA|windows.PROCESS_TERMINATE, false, uint32(c.Process.Pid)); err == nil {
			windows.AssignProcessToJobObject(h, p)
			windows.CloseHandle(p)
		}
	}
}

// the computer does not fall asleep while people are playing. The screen still may
var awake = sync.OnceValue(func() chan bool {
	ch := make(chan bool, 4)
	go func() {
		runtime.LockOSThread()
		f := windows.NewLazySystemDLL("kernel32.dll").NewProc("SetThreadExecutionState")
		for on := range ch {
			v := uintptr(0x80000000)
			if on {
				v |= 1
			}
			f.Call(v)
		}
	}()
	return ch
})

func stayAwake(on bool) { awake() <- on }

// a window of its own when Edge or Chrome is there, else a tab in the normal browser
func openWindow(u string) {
	for _, d := range []string{"ProgramFiles(x86)", "ProgramFiles", "LocalAppData"} {
		for _, p := range []string{`Microsoft\Edge\Application\msedge.exe`, `Google\Chrome\Application\chrome.exe`} {
			if e := filepath.Join(os.Getenv(d), p); os.Getenv(d) != "" {
				if _, err := os.Stat(e); err == nil && exec.Command(e, "--app="+u, "--window-size=560,860").Start() == nil {
					return
				}
			}
		}
	}
	exec.Command("rundll32", "url.dll,FileProtocolHandler", u).Start()
}

func openPath(p string) { exec.Command("explorer", p).Start() }

func fail(m string) {
	t, _ := windows.UTF16PtrFromString(m)
	h, _ := windows.UTF16PtrFromString("CARPG Server")
	windows.MessageBox(0, t, h, windows.MB_ICONERROR)
}

// Windows' own list of programs that start at login. Task Manager shows the same list and can switch an entry off in a second place
const (
	canAuto  = true
	runKey   = `Software\Microsoft\Windows\CurrentVersion\Run`
	runOff   = `Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\Run`
	autoName = "CARPG Server"
)

func autoLine() (string, error) {
	e, err := os.Executable()
	if err != nil {
		return "", err
	}
	long := func(p string) string {
		if q, err := filepath.EvalSymlinks(p); err == nil {
			p = q
		}
		return strings.ToLower(p)
	}
	// opened inside the zip, it runs from a place Windows cleans up
	if strings.HasPrefix(long(e), long(os.TempDir())+`\`) {
		return "", errors.New("the program is still inside the zip. Quit, right click the zip, pick Extract All, and start it from the new folder")
	}
	l := `"` + e + `" -auto`
	if len(l) > 260 {
		return "", errors.New("the folder name is too long for Windows. Move the program to a shorter place")
	}
	return l, nil
}

func autoOn() bool {
	k, err := registry.OpenKey(registry.CURRENT_USER, runKey, registry.QUERY_VALUE)
	if err != nil {
		return false
	}
	defer k.Close()
	if _, _, err = k.GetStringValue(autoName); err != nil {
		return false
	}
	o, err := registry.OpenKey(registry.CURRENT_USER, runOff, registry.QUERY_VALUE)
	if err != nil {
		return true
	}
	defer o.Close()
	b, _, err := o.GetBinaryValue(autoName)
	return err != nil || len(b) == 0 || b[0]&1 == 0
}

func setAuto(on bool) error {
	k, _, err := registry.CreateKey(registry.CURRENT_USER, runKey, registry.SET_VALUE)
	if err != nil {
		return err
	}
	defer k.Close()
	if !on {
		if err = k.DeleteValue(autoName); err == registry.ErrNotExist {
			err = nil
		}
		return err
	}
	l, err := autoLine()
	if err != nil {
		return err
	}
	if o, e := registry.OpenKey(registry.CURRENT_USER, runOff, registry.SET_VALUE); e == nil {
		o.DeleteValue(autoName)
		o.Close()
	}
	return k.SetStringValue(autoName, l)
}

// the program was moved, or this is a newer one: the next login starts this one
func fixAuto() {
	if l, err := autoLine(); err == nil && autoOn() {
		if k, err := registry.OpenKey(registry.CURRENT_USER, runKey, registry.SET_VALUE); err == nil {
			k.SetStringValue(autoName, l)
			k.Close()
		}
	}
}
