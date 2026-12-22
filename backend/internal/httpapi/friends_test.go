package httpapi

import (
	"bytes"
	"strings"
	"testing"

	"github.com/google/uuid"
)

func TestCleanUsername(t *testing.T) {
	for in, want := range map[string]string{
		"ana":                     "ana",
		"  @Pedro_SP  ":           "pedro_sp",
		"user_123":                "user_123",
		strings.Repeat("a", 20):   strings.Repeat("a", 20),
	} {
		if got, ok := cleanUsername(in); !ok || got != want {
			t.Errorf("cleanUsername(%q) = %q, %v; want %q, true", in, got, ok, want)
		}
	}

	for _, bad := range []string{
		"",
		"ab",
		strings.Repeat("a", 21),
		"ana maria",
		"joão",
		"ana-sp",
		"ana.sp",
		"admin",
		"feed",
		"moderacao",
		"moderador",
		"moderadora",
		"moderacion",
		"administrador",
		"moderator",
		"administrator",
		"@SUPORTE",
		"zovemse",
		"аna", // Cyrillic 'а'
	} {
		if got, ok := cleanUsername(bad); ok {
			t.Errorf("cleanUsername(%q) = %q, want rejected", bad, got)
		}
	}
}

func TestOrderedPair(t *testing.T) {
	a := uuid.MustParse("00000000-0000-0000-0000-000000000001")
	b := uuid.MustParse("ffffffff-ffff-ffff-ffff-ffffffffffff")

	x, y := orderedPair(b, a)
	if x != a || y != b {
		t.Fatalf("orderedPair(b, a) = (%v, %v), want (%v, %v)", x, y, a, b)
	}
	if bytes.Compare(x[:], y[:]) >= 0 {
		t.Fatalf("expected x < y")
	}
}
