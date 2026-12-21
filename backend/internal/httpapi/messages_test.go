package httpapi

import (
	"strings"
	"testing"
)

func TestCleanMessageBody(t *testing.T) {
	for in, want := range map[string]string{
		"  Oi!  ":                 "Oi!",
		"linha 1\r\nlinha 2":      "linha 1\nlinha 2",
		"Bok, kak si? 😀":          "Bok, kak si? 😀",
		strings.Repeat("a", 1000): strings.Repeat("a", 1000),
	} {
		if got, ok := cleanMessageBody(in); !ok || got != want {
			t.Errorf("cleanMessageBody(%q) = %q, %v; want %q, true", in, got, ok, want)
		}
	}

	for _, bad := range []string{
		"",
		"   \n\t  ",
		strings.Repeat("a", 1001),
		"oi\u202etudo",
		"oi\x00fim",
	} {
		if got, ok := cleanMessageBody(bad); ok {
			t.Errorf("cleanMessageBody(%q) = %q, want rejected", bad, got)
		}
	}
}
