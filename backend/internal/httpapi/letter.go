package httpapi

import (
	"context"
	"net/http"
	"strings"

	"zovemse/backend/internal/store"
)

// letterEmail is the only account that gets the letter. Both stay on the
// server, because anyone can read the code of the site.
const letterEmail = "anaklaric@panza.com"

// letterCourse is the one for who speaks Croatian.
const letterCourse = "hr-pt"

type letterResponse struct {
	Name     string       `json:"name"`
	Title    string       `json:"title"`
	Text     []string     `json:"text"`
	Intro    string       `json:"intro"`
	Cards    []letterCard `json:"cards"`
	Continue string       `json:"continue"`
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
		{"Saideira", "sajdéjra", "Zadnje piće koje nikad nije zadnje."},
		{"Gata", "gáta", "Doslovno „mačka”. U Riju: prelijepa djevojka."},
	},
	Continue: "Idemo učiti",
}

func hasLetter(email string) bool { return strings.EqualFold(email, letterEmail) }

// settingsOf returns the settings of a user. The account with the letter always
// studies in Croatian, whatever was chosen when signing up.
func (s *server) settingsOf(ctx context.Context, user store.User) (store.UserSetting, error) {
	settings, err := s.q.GetSettings(ctx, user.ID)
	if err != nil || !hasLetter(user.Email) || settings.CourseCode == letterCourse {
		return settings, err
	}
	course := letterCourse
	return s.q.UpdateSettings(ctx, store.UpdateSettingsParams{UserID: user.ID, CourseCode: &course})
}

// getLetter looks like a missing page to everybody else.
func (s *server) getLetter(w http.ResponseWriter, r *http.Request) {
	if !hasLetter(currentUser(r).Email) {
		writeError(w, http.StatusNotFound, "not_found", "Não encontramos o que você procura.")
		return
	}
	writeJSON(w, http.StatusOK, letter)
}
