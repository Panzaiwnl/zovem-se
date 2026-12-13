package auth

import (
	"errors"
	"strings"
	"testing"
)

func TestPasswordRoundTrip(t *testing.T) {
	hash := HashPassword("senha-çerta")
	if !strings.HasPrefix(hash, "$argon2id$v=19$") {
		t.Fatalf("unexpected format: %s", hash)
	}
	if ok, err := VerifyPassword("senha-çerta", hash); err != nil || !ok {
		t.Errorf("right password: ok=%v err=%v", ok, err)
	}
	if ok, err := VerifyPassword("senha-errada", hash); err != nil || ok {
		t.Errorf("wrong password: ok=%v err=%v", ok, err)
	}
	if hash == HashPassword("senha-çerta") {
		t.Error("two hashes of the same password must differ")
	}
}

func TestVerifyRejectsMalformedHash(t *testing.T) {
	for _, h := range []string{"", "x", "$argon2id$v=19$m=1,t=1,p=1$$", "$2a$10$abc", "$argon2id$v=1$m=1,t=1,p=1$YQ$YQ"} {
		if ok, err := VerifyPassword("x", h); ok || err == nil {
			t.Errorf("%q: ok=%v err=%v", h, ok, err)
		}
	}
}

func TestNormalizeEmail(t *testing.T) {
	if got, err := normalizeEmail("  Ana@Exemplo.COM "); err != nil || got != "ana@exemplo.com" {
		t.Errorf("got %q, %v", got, err)
	}
	for _, e := range []string{"", "ana", "ana@", "ana@localhost", "Ana <ana@exemplo.com>", strings.Repeat("a", 250) + "@exemplo.com"} {
		if _, err := normalizeEmail(e); !errors.Is(err, ErrInvalidEmail) {
			t.Errorf("%q: expected ErrInvalidEmail, got %v", e, err)
		}
	}
}
