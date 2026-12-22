package httpapi

import (
	"errors"
	"net/http"
	"strings"
	"unicode/utf8"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"

	"zovemse/backend/internal/store"
)

// Longest texts of a card, in characters.
const (
	maxPhrase = 200
	maxNote   = 1000
)

const (
	// maxOwnCards is how many cards a person may have, in all courses.
	maxOwnCards = 2000
	// cardRateLimit is how many cards a person may write per minute.
	cardRateLimit = 30
)

const (
	uniqueViolation     = "23505"
	foreignKeyViolation = "23503"
)

// ownDeckName is in the language of whoever studies the course, which is how
// course codes start.
func ownDeckName(course string) string {
	switch {
	case strings.HasPrefix(course, "hr-"):
		return "Moje kartice"
	case strings.HasPrefix(course, "es-"):
		return "Mis tarjetas"
	case strings.HasPrefix(course, "it-"):
		return "Le mie schede"
	case strings.HasPrefix(course, "en-"):
		return "My cards"
	case strings.HasPrefix(course, "ja-"):
		return "マイカード"
	case strings.HasPrefix(course, "fr-"):
		return "Mes cartes"
	default:
		return "Minhas fichas"
	}
}

// cardInput is a card written by a user.
type cardInput struct {
	Front         string `json:"front"`
	Pronunciation string `json:"pronunciation"`
	Translation   string `json:"translation"`
	CulturalNote  string `json:"cultural_note"`
	Register      string `json:"register"`
}

// readCard reads and checks a card. On failure it has already written the
// response and returns false.
func readCard(w http.ResponseWriter, r *http.Request) (in cardInput, ok bool) {
	if !readJSON(w, r, &in) {
		return in, false
	}
	for _, text := range []*string{&in.Front, &in.Pronunciation, &in.Translation, &in.CulturalNote} {
		// The database takes every character but this one.
		*text = strings.TrimSpace(strings.ReplaceAll(*text, "\x00", ""))
	}
	if in.Register == "" {
		in.Register = "neutro"
	}
	valid := in.Front != "" && in.Translation != "" &&
		utf8.RuneCountInString(in.Front) <= maxPhrase &&
		utf8.RuneCountInString(in.Pronunciation) <= maxPhrase &&
		utf8.RuneCountInString(in.Translation) <= maxPhrase &&
		utf8.RuneCountInString(in.CulturalNote) <= maxNote &&
		(in.Register == "rua" || in.Register == "neutro" || in.Register == "formal")
	if !valid {
		writeError(w, http.StatusUnprocessableEntity, "invalid_card", "Preencha a frase e a tradução com textos mais curtos.")
	}
	return in, valid
}

func (in cardInput) note() *string {
	if in.CulturalNote == "" {
		return nil
	}
	return &in.CulturalNote
}

// cardError answers for what may go wrong when saving a card. Official cards
// and the ones of somebody else look exactly like missing ones.
func cardError(w http.ResponseWriter, r *http.Request, err error) {
	var pgErr *pgconn.PgError
	switch {
	case errors.Is(err, pgx.ErrNoRows):
		writeCardNotFound(w)
	case errors.As(err, &pgErr) && pgErr.Code == uniqueViolation:
		writeError(w, http.StatusConflict, "card_exists", "Você já tem uma ficha com essa frase.")
	default:
		internalError(w, r, err)
	}
}

// createCard adds a card to the user's own deck of the current course.
func (s *server) createCard(w http.ResponseWriter, r *http.Request) {
	in, ok := readCard(w, r)
	if !ok {
		return
	}
	user := currentUser(r)
	settings, _, err := s.settingsOf(r.Context(), user)
	if err != nil {
		internalError(w, r, err)
		return
	}
	tx, err := s.pool.Begin(r.Context())
	if err != nil {
		internalError(w, r, err)
		return
	}
	defer func() { _ = tx.Rollback(r.Context()) }()
	q := s.q.WithTx(tx)
	// Cards of one person wait for each other, so none slips past the limit.
	if err := q.LockUser(r.Context(), user.ID); err != nil {
		internalError(w, r, err)
		return
	}
	count, err := q.CountOwnCards(r.Context(), user.ID)
	if err != nil {
		internalError(w, r, err)
		return
	}
	if count >= maxOwnCards {
		writeError(w, http.StatusConflict, "card_limit", "Você chegou ao limite de 2000 fichas. Apague alguma para criar outra.")
		return
	}
	deck, err := q.EnsureOwnDeck(r.Context(), store.EnsureOwnDeckParams{
		CourseCode: settings.CourseCode, UserID: user.ID, Name: ownDeckName(settings.CourseCode),
	})
	if err != nil {
		internalError(w, r, err)
		return
	}
	card, err := q.CreateCard(r.Context(), store.CreateCardParams{
		DeckID: deck, Front: in.Front, Pronunciation: in.Pronunciation, Translation: in.Translation,
		CulturalNote: in.note(), Register: in.Register,
	})
	if err != nil {
		cardError(w, r, err)
		return
	}
	if err := tx.Commit(r.Context()); err != nil {
		internalError(w, r, err)
		return
	}
	writeJSON(w, http.StatusCreated, newCardResponse(card))
}

func (s *server) updateCard(w http.ResponseWriter, r *http.Request) {
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeCardNotFound(w)
		return
	}
	in, ok := readCard(w, r)
	if !ok {
		return
	}
	card, err := s.q.UpdateOwnCard(r.Context(), store.UpdateOwnCardParams{
		ID: id, UserID: currentUser(r).ID, Front: in.Front, Pronunciation: in.Pronunciation, Translation: in.Translation,
		CulturalNote: in.note(), Register: in.Register,
	})
	if err != nil {
		cardError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, newCardResponse(card))
}

func (s *server) deleteCard(w http.ResponseWriter, r *http.Request) {
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeCardNotFound(w)
		return
	}
	deleted, err := s.q.DeleteOwnCard(r.Context(), store.DeleteOwnCardParams{ID: id, UserID: currentUser(r).ID})
	if err != nil {
		internalError(w, r, err)
		return
	}
	if deleted == 0 {
		writeCardNotFound(w)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
