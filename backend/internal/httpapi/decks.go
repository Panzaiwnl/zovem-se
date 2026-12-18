package httpapi

import (
	"errors"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"

	"zovemse/backend/internal/store"
)

// hiddenProfanity is the first level hidden until the user opts in.
const hiddenProfanity = 2

type courseResponse struct {
	Code             string        `json:"code"`
	BaseLanguage     string        `json:"base_language"`
	BaseLanguageName string        `json:"base_language_name"`
	TargetLanguage   string        `json:"target_language"`
	Name             string        `json:"name"`
	Place            string        `json:"place"`
	CardCount        int64         `json:"card_count"`
	Sample           *cardResponse `json:"sample"`
}

type deckResponse struct {
	ID        uuid.UUID `json:"id"`
	Name      string    `json:"name"`
	Slug      string    `json:"slug"`
	Situation string    `json:"situation"`
	Official  bool      `json:"official"`
	CardCount int64     `json:"card_count"`
	SeenCount int64     `json:"seen_count"`
	DueCount  int64     `json:"due_count"`
	// LessonDone is true once the episode and exercises of the deck are over.
	LessonDone bool `json:"lesson_done"`
}

type cardResponse struct {
	ID               uuid.UUID `json:"id"`
	DeckID           uuid.UUID `json:"deck_id"`
	Front            string    `json:"front"`
	Pronunciation    string    `json:"pronunciation"`
	Translation      string    `json:"translation"`
	StreetEquivalent *string   `json:"street_equivalent"`
	CulturalNote     *string   `json:"cultural_note"`
	Register         string    `json:"register"`
	Region           string    `json:"region"`
	ProfanityLevel   int16     `json:"profanity_level"`
	NativeReviewed   bool      `json:"native_reviewed"`
	// SpeakText is what a voice should read instead of the front.
	SpeakText *string `json:"speak_text"`
}

func newCardResponse(c store.Card) cardResponse {
	return cardResponse{
		ID:               c.ID,
		DeckID:           c.DeckID,
		Front:            c.Front,
		Pronunciation:    c.Pronunciation,
		Translation:      c.Translation,
		StreetEquivalent: c.StreetEquivalent,
		CulturalNote:     c.CulturalNote,
		Register:         c.Register,
		Region:           c.Region,
		ProfanityLevel:   c.ProfanityLevel,
		NativeReviewed:   c.NativeReviewed,
		SpeakText:        c.SpeakText,
	}
}

func writeUnknownCourse(w http.ResponseWriter) {
	writeError(w, http.StatusUnprocessableEntity, "unknown_course", "Esse curso não está disponível.")
}

func writeDeckNotFound(w http.ResponseWriter) {
	writeError(w, http.StatusNotFound, "deck_not_found", "Esse baralho não existe.")
}

func writeCardNotFound(w http.ResponseWriter) {
	writeError(w, http.StatusNotFound, "card_not_found", "Essa ficha não existe.")
}

// listCourses is public: visitors choose a course before signing up.
func (s *server) listCourses(w http.ResponseWriter, r *http.Request) {
	courses, err := s.q.ListCourses(r.Context())
	if err != nil {
		internalError(w, r, err)
		return
	}
	samples, err := s.q.ListSampleCards(r.Context())
	if err != nil {
		internalError(w, r, err)
		return
	}
	byCourse := make(map[string]*cardResponse, len(samples))
	for _, row := range samples {
		card := newCardResponse(row.Card)
		byCourse[row.CourseCode] = &card
	}

	out := make([]courseResponse, len(courses))
	for i, c := range courses {
		out[i] = courseResponse{
			Code:             c.Code,
			BaseLanguage:     c.BaseLanguage,
			BaseLanguageName: c.BaseLanguageName,
			TargetLanguage:   c.TargetLanguage,
			Name:             c.Name,
			Place:            c.Place,
			CardCount:        c.CardCount,
			Sample:           byCourse[c.Code],
		}
	}
	writeJSON(w, http.StatusOK, map[string]any{"courses": out})
}

// listDecks uses ?course=, or the course in the user's settings without it.
func (s *server) listDecks(w http.ResponseWriter, r *http.Request) {
	user := currentUser(r)
	settings, err := s.q.GetSettings(r.Context(), user.ID)
	if err != nil {
		internalError(w, r, err)
		return
	}
	course := settings.CourseCode
	if wanted := r.URL.Query().Get("course"); wanted != "" && wanted != course {
		ok, err := s.q.CourseExists(r.Context(), wanted)
		if err != nil {
			internalError(w, r, err)
			return
		}
		if !ok {
			writeUnknownCourse(w)
			return
		}
		course = wanted
	}

	decks, err := s.q.ListDecks(r.Context(), store.ListDecksParams{
		CourseCode:    course,
		UserID:        user.ID,
		ShowProfanity: settings.ShowProfanity,
		Now:           time.Now(),
	})
	if err != nil {
		internalError(w, r, err)
		return
	}
	out := make([]deckResponse, len(decks))
	for i, d := range decks {
		out[i] = deckResponse(d)
	}
	writeJSON(w, http.StatusOK, map[string]any{"decks": out})
}

// listCards returns the cards of a deck, counting the swear words it hides.
func (s *server) listCards(w http.ResponseWriter, r *http.Request) {
	user := currentUser(r)
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeDeckNotFound(w)
		return
	}
	// Somebody else's deck looks exactly like a missing one.
	deck, err := s.q.GetVisibleDeck(r.Context(), store.GetVisibleDeckParams{ID: id, UserID: user.ID})
	if errors.Is(err, pgx.ErrNoRows) {
		writeDeckNotFound(w)
		return
	}
	if err != nil {
		internalError(w, r, err)
		return
	}
	settings, err := s.q.GetSettings(r.Context(), user.ID)
	if err != nil {
		internalError(w, r, err)
		return
	}
	cards, err := s.q.ListCards(r.Context(), id)
	if err != nil {
		internalError(w, r, err)
		return
	}

	visible := make([]cardResponse, 0, len(cards))
	for _, c := range cards {
		if settings.ShowProfanity || c.ProfanityLevel < hiddenProfanity {
			visible = append(visible, newCardResponse(c))
		}
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"id":              deck.ID,
		"name":            deck.Name,
		"course_code":     deck.CourseCode,
		"target_language": deck.TargetLanguage,
		"official":        deck.Official,
		"cards":           visible,
		"hidden_count":    len(cards) - len(visible),
	})
}
