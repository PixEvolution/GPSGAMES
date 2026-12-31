//go:build !windows

package main

import (
	"fmt"
	"os"
	"os/exec"
)

func hide(*exec.Cmd)      {}
func tie(*exec.Cmd)       {}
func stayAwake(bool)      {}
func openWindow(u string) { fmt.Println("Open " + u); exec.Command("xdg-open", u).Start() }
func openPath(p string)   { exec.Command("xdg-open", p).Start() }
func fail(m string)       { fmt.Fprintln(os.Stderr, m); os.Exit(1) }
