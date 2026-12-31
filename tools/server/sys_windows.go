package main

import (
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"sync"
	"syscall"
	"unsafe"

	"golang.org/x/sys/windows"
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
