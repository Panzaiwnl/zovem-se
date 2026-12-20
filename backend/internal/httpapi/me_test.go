package httpapi

import (
	"strings"
	"testing"
)

func TestCleanName(t *testing.T) {
	for in, want := range map[string]string{
		"  Ana   Maria\n":       "Ana Maria",
		"":                      "",
		"   ":                   "",
		"Željka":                "Željka",
		"\u3086\u3046\u3053":    "\u3086\u3046\u3053",
		strings.Repeat("ž", 40): strings.Repeat("ž", 40),
	} {
		if got, ok := cleanName(in); !ok || got != want {
			t.Errorf("cleanName(%q) = %q, %v", in, got, ok)
		}
	}
	for _, in := range []string{strings.Repeat("a", 41), "Ana\u202eairaM", "a\x00b"} {
		if _, ok := cleanName(in); ok {
			t.Errorf("cleanName(%q) was accepted", in)
		}
	}
}
