//go:build !windows

package main

import "errors"

var openMotor = func() (motor, error) { return nil, errors.New("force feedback only works on Windows") }
