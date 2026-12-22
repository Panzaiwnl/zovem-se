package auth

import (
	"errors"
	"slices"
	"strings"
	"testing"
)

func TestCheckPassword(t *testing.T) {
	if !slices.IsSorted(commonPasswords) || len(commonPasswords) < 1000 {
		t.Fatalf("the list of %d passwords must be sorted", len(commonPasswords))
	}
	for password, want := range map[string]error{
		"curta": ErrPasswordTooShort, "Aa1!😀😀😀": ErrPasswordTooShort,
		// The site has the same cases in password.test.ts.
		"senha-segura": ErrPasswordTooSimple, "SENHA-SEGURA1": ErrPasswordTooSimple, "Senhasegura1": ErrPasswordTooSimple,
		"Senha-segura": ErrPasswordTooSimple, "Sénhã segura 1": ErrPasswordTooSimple,
		"Senha123!": ErrPasswordTooCommon, "senhA2026!": ErrPasswordTooCommon, "Lozinka1!": ErrPasswordTooCommon,
		// In the list of the most used ones without what the rule makes people add.
		"Football1!": ErrPasswordTooCommon, "Aa1!Aa1!": ErrPasswordTooCommon, "Zovemse1!": ErrPasswordTooCommon,
		"Ana.maria1990": ErrPasswordTooCommon, "Ana_maria_sp1": ErrPasswordTooCommon, "Ana.maria@example.com1": ErrPasswordTooCommon,
		"Senha-segura1": nil, "Água_viva9": nil, "Café com pão, 2": nil, "すきなことば Aa1!": nil,
	} {
		if got := checkPassword(password, "ana.maria@example.com", "@Ana_Maria_SP"); !errors.Is(got, want) {
			t.Errorf("%q: got %v, want %v", password, got, want)
		}
	}
	if err := checkPassword("Senha-segura1", "ana@example.com", ""); err != nil {
		t.Errorf("without a username: %v", err)
	}
}

func TestNewUsername(t *testing.T) {
	for _, name := range []string{
		"admin", "administrator", "administrador", "feed", "moderacao", "moderacion", "moderador", "moderadora", "moderator",
		"@SUPORTE", " zovemse ",
	} {
		if got, err := NewUsername(name); !errors.Is(err, ErrUsernameReserved) {
			t.Errorf("%q: got %q, %v, want it reserved", name, got, err)
		}
	}
	for _, name := range []string{"", "ab", "ana maria", strings.Repeat("a", 21)} {
		if got, err := NewUsername(name); !errors.Is(err, ErrInvalidUsername) {
			t.Errorf("%q: got %q, %v, want it invalid", name, got, err)
		}
	}
	if got, err := NewUsername(" @Zovemse_BR "); got != "zovemse_br" || err != nil {
		t.Errorf("got %q, %v", got, err)
	}
}
