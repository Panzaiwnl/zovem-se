package httpapi

import "testing"

func TestLetterIsForOneAccount(t *testing.T) {
	for email, want := range map[string]bool{
		letterEmail:           true,
		"AnaKlaric@panza.com": true,
		"ana@exemplo.com":     false,
		"":                    false,
	} {
		if got := hasLetter(email); got != want {
			t.Errorf("hasLetter(%q) = %v, want %v", email, got, want)
		}
	}
}
