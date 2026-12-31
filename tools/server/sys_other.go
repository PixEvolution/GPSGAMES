//go:build !windows

package main

import (
	"errors"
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

const canAuto = false

func autoOn() bool       { return false }
func setAuto(bool) error { return errors.New("only works on Windows") }
func fixAuto()           {}
