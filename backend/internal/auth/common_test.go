package auth

import (
	"errors"
	"slices"
	"testing"
)

func TestCheckPassword(t *testing.T) {
	if !slices.IsSorted(commonPasswords) || len(commonPasswords) < 1000 {
		t.Fatalf("the list of %d passwords must be sorted", len(commonPasswords))
	}
	for password, want := range map[string]error{
		"curta": ErrPasswordTooShort, "12345678": ErrPasswordTooCommon, "87654321": ErrPasswordTooCommon,
		"PASSWORD": ErrPasswordTooCommon, "Senha123": ErrPasswordTooCommon, "senha2026!": ErrPasswordTooCommon,
		"lozinka1": ErrPasswordTooCommon, "aaaaaaaa": ErrPasswordTooCommon, "abcabcabc": ErrPasswordTooCommon,
		"abcdefgh": ErrPasswordTooCommon, "zovemse1": ErrPasswordTooCommon,
		"ana.maria": ErrPasswordTooCommon, "ana.maria1990": ErrPasswordTooCommon, "ana_maria_sp": ErrPasswordTooCommon,
		"ana.maria@example.com": ErrPasswordTooCommon,
		"senha-segura":          nil, "cafe com pao": nil, "minha senha de casa": nil, "すきなことばはこれ": nil, "19283746x": nil,
	} {
		if got := checkPassword(password, "ana.maria@example.com", "@Ana_Maria_SP"); !errors.Is(got, want) {
			t.Errorf("%q: got %v, want %v", password, got, want)
		}
	}
	if err := checkPassword("cafe com pao", "ana@example.com", ""); err != nil {
		t.Errorf("without a username: %v", err)
	}
}
