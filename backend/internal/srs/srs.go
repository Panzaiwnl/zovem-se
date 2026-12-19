// Package srs implements the spaced repetition rules (an SM-2 variation).
// It is pure: no database, no HTTP, no clock of its own.
package srs

import (
	"fmt"
	"math"
	"time"
)

const (
	InitialEase = 2.5
	MinEase     = 1.3
	MaxInterval = 3650 // 10 years; keeps time.Duration well away from int64 overflow

	againDelay = time.Minute
	day        = 24 * time.Hour
)

// Grade is the answer the user gives to a card.
type Grade int

const (
	Again Grade = iota + 1 // Errei
	Hard                   // Difícil
	Good                   // Bom
	Easy                   // Fácil
)

// Grades lists every valid grade, in button order.
var Grades = [...]Grade{Again, Hard, Good, Easy}

func (g Grade) Valid() bool { return g >= Again && g <= Easy }

// State is the scheduling state of one card for one user.
type State struct {
	Interval float64   `json:"interval"` // days
	Ease     float64   `json:"ease"`
	Reps     int       `json:"reps"` // consecutive correct answers
	DueAt    time.Time `json:"due_at"`
}

// New returns the state of a card that was never answered.
func New(now time.Time) State {
	return State{Ease: InitialEase, DueAt: now}
}

// Next returns the state after answering with grade g at the given time.
func Next(s State, g Grade, now time.Time) (State, error) {
	var interval, ease float64

	switch g {
	case Again:
		return State{
			Ease:  clampEase(s.Ease - 0.2),
			DueAt: now.Add(againDelay),
		}, nil
	case Hard:
		interval = math.Max(1, s.Interval*1.2)
		ease = s.Ease - 0.15
	case Good:
		switch s.Reps {
		case 0:
			interval = 1
		case 1:
			interval = 3
		default:
			interval = s.Interval * s.Ease
		}
		ease = s.Ease
	case Easy:
		if s.Reps == 0 {
			interval = 4
		} else {
			interval = s.Interval * s.Ease * 1.3
		}
		ease = s.Ease + 0.15
	default:
		return State{}, fmt.Errorf("srs: invalid grade %d", g)
	}

	interval = math.Min(MaxInterval, round(interval, 1))
	return State{
		Interval: interval,
		Ease:     clampEase(ease),
		Reps:     s.Reps + 1,
		DueAt:    now.Add(time.Duration(interval * float64(day))),
	}, nil
}

// Delays returns how long each grade, in button order, would put the card off.
func Delays(s State, now time.Time) [len(Grades)]time.Duration {
	var out [len(Grades)]time.Duration
	for i, g := range Grades {
		next, err := Next(s, g, now)
		if err != nil {
			panic(err) // Grades only holds valid grades
		}
		out[i] = next.DueAt.Sub(now)
	}
	return out
}

// clampEase applies the minimum and drops floating point noise: ease only
// ever moves in steps of 0.05, so two decimals are exact.
func clampEase(e float64) float64 {
	return math.Max(MinEase, round(e, 2))
}

func round(v float64, decimals int) float64 {
	p := math.Pow10(decimals)
	return math.Round(v*p) / p
}
