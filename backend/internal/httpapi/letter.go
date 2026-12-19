package httpapi

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5"

	"zovemse/backend/internal/store"
)

// letterCourse is the one for who speaks Croatian.
const letterCourse = "hr-pt"

// settingsOf returns the settings of a user and whether there is a letter for
// them. The account with the letter always studies in Croatian, whatever was
// chosen when signing up.
func (s *server) settingsOf(ctx context.Context, user store.User) (store.UserSetting, bool, error) {
	settings, err := s.q.GetSettings(ctx, user.ID)
	if err != nil {
		return settings, false, err
	}
	letter, err := s.q.HasLetter(ctx, user.ID)
	if err != nil || !letter || settings.CourseCode == letterCourse {
		return settings, letter, err
	}
	course := letterCourse
	settings, err = s.q.UpdateSettings(ctx, store.UpdateSettingsParams{UserID: user.ID, CourseCode: &course})
	return settings, letter, err
}

// getLetter looks like a missing page to everybody else.
func (s *server) getLetter(w http.ResponseWriter, r *http.Request) {
	body, err := s.q.GetLetter(r.Context(), currentUser(r).ID)
	if err != nil {
		writeLetterError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, json.RawMessage(body))
}

// getLetterPhoto is never cached, so that nothing stays on a shared device.
func (s *server) getLetterPhoto(w http.ResponseWriter, r *http.Request) {
	photo, err := s.q.GetLetterPhoto(r.Context(), store.GetLetterPhotoParams{UserID: currentUser(r).ID, Name: chi.URLParam(r, "name")})
	if err != nil {
		writeLetterError(w, r, err)
		return
	}
	w.Header().Set("Content-Type", "image/webp")
	w.Header().Set("Cache-Control", "no-store")
	_, _ = w.Write(photo)
}

func writeLetterError(w http.ResponseWriter, r *http.Request, err error) {
	if !errors.Is(err, pgx.ErrNoRows) {
		internalError(w, r, err)
		return
	}
	writeError(w, http.StatusNotFound, "not_found", "Não encontramos o que você procura.")
}
