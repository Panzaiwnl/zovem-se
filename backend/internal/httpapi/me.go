package httpapi

import (
	"net/http"

	"github.com/google/uuid"

	"zovemse/backend/internal/store"
)

type meResponse struct {
	ID       uuid.UUID        `json:"id"`
	Email    string           `json:"email"`
	Settings settingsResponse `json:"settings"`
	// Letter says that there is a page only for this account.
	Letter bool `json:"letter,omitempty"`
}

type settingsResponse struct {
	CourseCode    string  `json:"course_code"`
	NewPerDay     int32   `json:"new_per_day"`
	ShowProfanity bool    `json:"show_profanity"`
	AutoSpeak     bool    `json:"auto_speak"`
	SpeechRate    float64 `json:"speech_rate"`
	Theme         string  `json:"theme"`
}

func writeInvalidSpeechRate(w http.ResponseWriter) {
	writeError(w, http.StatusUnprocessableEntity, "invalid_speech_rate", "A velocidade da voz vai de 0,5 a 1,5.")
}

func newSettingsResponse(st store.UserSetting) settingsResponse {
	return settingsResponse{
		CourseCode:    st.CourseCode,
		NewPerDay:     st.NewPerDay,
		ShowProfanity: st.ShowProfanity,
		AutoSpeak:     st.AutoSpeak,
		SpeechRate:    st.SpeechRate,
		Theme:         st.Theme,
	}
}

func newMeResponse(u store.User, st store.UserSetting, letter bool) meResponse {
	return meResponse{ID: u.ID, Email: u.Email, Settings: newSettingsResponse(st), Letter: letter}
}

func (s *server) getMe(w http.ResponseWriter, r *http.Request) {
	user := currentUser(r)
	settings, letter, err := s.settingsOf(r.Context(), user)
	if err != nil {
		internalError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, newMeResponse(user, settings, letter))
}

// patchSettings changes only the fields present in the body.
func (s *server) patchSettings(w http.ResponseWriter, r *http.Request) {
	var in struct {
		CourseCode    *string  `json:"course_code"`
		NewPerDay     *int32   `json:"new_per_day"`
		ShowProfanity *bool    `json:"show_profanity"`
		AutoSpeak     *bool    `json:"auto_speak"`
		SpeechRate    *float64 `json:"speech_rate"`
		Theme         *string  `json:"theme"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	if v := in.NewPerDay; v != nil && (*v < 0 || *v > 500) {
		writeError(w, http.StatusUnprocessableEntity, "invalid_new_per_day", "Escolha entre 0 e 500 fichas novas por dia.")
		return
	}
	if v := in.SpeechRate; v != nil && (*v < 0.5 || *v > 1.5) {
		writeInvalidSpeechRate(w)
		return
	}
	if v := in.Theme; v != nil && *v != "system" && *v != "light" && *v != "dark" {
		writeError(w, http.StatusUnprocessableEntity, "invalid_theme", "Escolha o tema claro, escuro ou o do sistema.")
		return
	}
	if in.CourseCode != nil {
		ok, err := s.q.CourseExists(r.Context(), *in.CourseCode)
		if err != nil {
			internalError(w, r, err)
			return
		}
		if !ok {
			writeUnknownCourse(w)
			return
		}
	}

	settings, err := s.q.UpdateSettings(r.Context(), store.UpdateSettingsParams{
		UserID:        currentUser(r).ID,
		CourseCode:    in.CourseCode,
		NewPerDay:     in.NewPerDay,
		ShowProfanity: in.ShowProfanity,
		AutoSpeak:     in.AutoSpeak,
		SpeechRate:    in.SpeechRate,
		Theme:         in.Theme,
	})
	if err != nil {
		internalError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, newSettingsResponse(settings))
}
