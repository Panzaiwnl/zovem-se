package srs

import (
	"testing"
	"time"
)

var now = time.Date(2026, 12, 13, 15, 0, 0, 0, time.UTC)

func days(d float64) time.Time { return now.Add(time.Duration(d * float64(24*time.Hour))) }

func TestNext(t *testing.T) {
	tests := []struct {
		name  string
		in    State
		grade Grade
		want  State
	}{
		{"again on a new card", State{0, 2.5, 0, now}, Again, State{0, 2.3, 0, now.Add(time.Minute)}},
		{"again resets interval and reps", State{20, 2.5, 5, now}, Again, State{0, 2.3, 0, now.Add(time.Minute)}},
		{"again stops at minimum ease", State{20, 1.4, 5, now}, Again, State{0, 1.3, 0, now.Add(time.Minute)}},
		{"again at minimum ease stays there", State{20, 1.3, 5, now}, Again, State{0, 1.3, 0, now.Add(time.Minute)}},

		{"hard on a new card is one day", State{0, 2.5, 0, now}, Hard, State{1, 2.35, 1, days(1)}},
		{"hard never goes below one day", State{0.5, 2.5, 1, now}, Hard, State{1, 2.35, 2, days(1)}},
		{"hard multiplies by 1.2", State{10, 2.5, 3, now}, Hard, State{12, 2.35, 4, days(12)}},
		{"hard stops at minimum ease", State{10, 1.4, 3, now}, Hard, State{12, 1.3, 4, days(12)}},
		{"hard at minimum ease stays there", State{10, 1.3, 3, now}, Hard, State{12, 1.3, 4, days(12)}},

		{"good first hit", State{0, 2.5, 0, now}, Good, State{1, 2.5, 1, days(1)}},
		{"good second hit", State{1, 2.5, 1, now}, Good, State{3, 2.5, 2, days(3)}},
		{"good second hit after easy is still three days", State{4, 2.65, 1, now}, Good, State{3, 2.65, 2, days(3)}},
		{"good from the third hit on uses ease", State{3, 2.5, 2, now}, Good, State{7.5, 2.5, 3, days(7.5)}},
		{"good rounds to one decimal", State{7.5, 2.35, 3, now}, Good, State{17.6, 2.35, 4, days(17.6)}},

		{"easy first hit", State{0, 2.5, 0, now}, Easy, State{4, 2.65, 1, days(4)}},
		{"easy later uses the ease from before the answer", State{4, 2.5, 1, now}, Easy, State{13, 2.65, 2, days(13)}},
		{"easy rounds to one decimal", State{7.5, 2.35, 3, now}, Easy, State{22.9, 2.5, 4, days(22.9)}},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Next(tt.in, tt.grade, now)
			if err != nil {
				t.Fatal(err)
			}
			if got.Interval != tt.want.Interval || got.Ease != tt.want.Ease ||
				got.Reps != tt.want.Reps || !got.DueAt.Equal(tt.want.DueAt) {
				t.Errorf("\n got %+v\nwant %+v", got, tt.want)
			}
		})
	}
}

func TestNextRejectsInvalidGrade(t *testing.T) {
	for _, g := range []Grade{0, 5, -1} {
		if _, err := Next(New(now), g, now); err == nil {
			t.Errorf("grade %d: expected an error", g)
		}
	}
}

func TestNewCard(t *testing.T) {
	if got := New(now); got != (State{Ease: 2.5, DueAt: now}) {
		t.Errorf("got %+v", got)
	}
}

// Steps of 0.15 and 0.2 must not pile up floating point noise.
func TestEaseStaysExact(t *testing.T) {
	s := New(now)
	for _, g := range []Grade{Easy, Easy, Again, Hard, Easy, Again} {
		s, _ = Next(s, g, now)
	}
	if s.Ease != 2.4 {
		t.Errorf("ease = %v, want 2.4", s.Ease)
	}
}

func TestDelays(t *testing.T) {
	const day = 24 * time.Hour
	if got, want := Delays(New(now), now), [4]time.Duration{time.Minute, day, day, 4 * day}; got != want {
		t.Errorf("new card: got %v, want %v", got, want)
	}
	if got, want := Delays(State{10, 2.5, 3, now}, now), [4]time.Duration{time.Minute, 12 * day, 25 * day, 780 * time.Hour}; got != want {
		t.Errorf("known card: got %v, want %v", got, want)
	}
}

func TestNextCapsInterval(t *testing.T) {
	s := New(now)
	for i := 0; i < 12; i++ {
		var err error
		s, err = Next(s, Easy, now)
		if err != nil {
			t.Fatal(err)
		}
		if !s.DueAt.After(now) {
			t.Fatalf("step %d: DueAt %v is not after %v", i, s.DueAt, now)
		}
	}
	if s.Interval != MaxInterval {
		t.Errorf("interval = %v, want %v", s.Interval, MaxInterval)
	}
	for i, d := range Delays(s, now) {
		if d <= 0 {
			t.Errorf("delay[%d] = %v, want > 0", i, d)
		}
	}
}
