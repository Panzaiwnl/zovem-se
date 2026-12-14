package httpapi

import (
	"net/http"
	"strings"
)

// letterEmail is the only account that gets the letter. Both stay on the
// server, because anyone can read the code of the site.
const letterEmail = "anaklaric@panza.com"

type letterResponse struct {
	Name      string       `json:"name"`
	Title     string       `json:"title"`
	Text      []string     `json:"text"`
	Intro     string       `json:"intro"`
	Cards     []letterCard `json:"cards"`
	Closing   string       `json:"closing"`
	Signature string       `json:"signature"`
	Continue  string       `json:"continue"`
}

// letterCard teaches a Portuguese word to whoever speaks Croatian.
type letterCard struct {
	Front         string `json:"front"`
	Pronunciation string `json:"pronunciation"`
	Meaning       string `json:"meaning"`
}

var letter = letterResponse{
	Name:  "Ana",
	Title: "Ana, ovo je samo za tebe.",
	Text: []string{
		"Ovu stranicu ne vidi nitko drugi.",
		"Ova aplikacija puna je hrvatskih riječi, ali meni je najdraže tvoje ime.",
	},
	Intro: "A sad ja tebe učim portugalski. Okreni kartice.",
	Cards: []letterCard{
		{"Saudade", "saudádži", "Kad mi nedostaješ, a tek smo se vidjeli."},
		{"Cafuné", "kafuné", "Kad ti prstima nježno prolazim kroz kosu."},
		{"Sorriso", "sohízu", "Osmijeh. Tvoj mi popravi dan."},
		{"Xodó", "šodó", "Netko tko ti je posebno drag. Meni si to ti."},
		{"Gata", "gáta", "Doslovno „mačka”. U Riju: prelijepa djevojka."},
	},
	Closing:   "Drago mi je što si tu.",
	Signature: "Pedro",
	Continue:  "Idemo učiti",
}

func hasLetter(email string) bool { return strings.EqualFold(email, letterEmail) }

// getLetter looks like a missing page to everybody else.
func (s *server) getLetter(w http.ResponseWriter, r *http.Request) {
	if !hasLetter(currentUser(r).Email) {
		writeError(w, http.StatusNotFound, "not_found", "Não encontramos o que você procura.")
		return
	}
	writeJSON(w, http.StatusOK, letter)
}
