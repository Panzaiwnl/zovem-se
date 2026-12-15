package review

import (
	"testing"
	"time"
)

func TestStreak(t *testing.T) {
	day := func(d int) time.Time { return time.Date(2026, 3, d, 0, 0, 0, 0, time.UTC) }
	for _, c := range []struct {
		name string
		days []time.Time
		want int
	}{
		{"never studied", nil, 0},
		{"only today", []time.Time{day(2)}, 1},
		{"not yet today", []time.Time{day(1), day(0)}, 2},
		{"across months", []time.Time{day(2), day(1), day(0), day(-1)}, 4},
		{"stops at a gap", []time.Time{day(2), day(1), day(-1)}, 2},
		{"missed yesterday", []time.Time{day(0), day(-1)}, 0},
	} {
		if got := streak(c.days, day(2)); got != c.want {
			t.Errorf("%s: %d, want %d", c.name, got, c.want)
		}
	}
}

func TestBestStreak(t *testing.T) {
	day := func(d int) time.Time { return time.Date(2026, 3, d, 0, 0, 0, 0, time.UTC) }
	for _, c := range []struct {
		name string
		days []time.Time
		want int
	}{
		{"never studied", nil, 0},
		{"one day", []time.Time{day(5)}, 1},
		{"the longest is older", []time.Time{day(9), day(5), day(4), day(3), day(1)}, 3},
		{"across months", []time.Time{day(2), day(1), day(0), day(-1)}, 4},
	} {
		if got := bestStreak(c.days); got != c.want {
			t.Errorf("%s: %d, want %d", c.name, got, c.want)
		}
	}
}
