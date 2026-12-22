package httpapi

import (
	"context"
	"encoding/json"
	"net/http"
	"slices"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"

	"github.com/google/uuid"

	"zovemse/backend/internal/store"
)

type meResponse struct {
	ID       uuid.UUID        `json:"id"`
	Email    string           `json:"email"`
	Settings settingsResponse `json:"settings"`
	// ConfirmEmail is there while the email must be confirmed to write to other
	// people: "needed", or "sent" once there is a code to type.
	ConfirmEmail string `json:"confirm_email,omitempty"`
	// Letter says that there is a page only for this account.
	Letter bool `json:"letter,omitempty"`
	// Moderator says that this account reviews the reports of the feed.
	Moderator bool `json:"moderator,omitempty"`
}

type settingsResponse struct {
	CourseCode    string  `json:"course_code"`
	NewPerDay     int32   `json:"new_per_day"`
	ShowProfanity bool    `json:"show_profanity"`
	AutoSpeak     bool    `json:"auto_speak"`
	SpeechRate    float64 `json:"speech_rate"`
	Theme         string  `json:"theme"`
	// The profile. Empty means not chosen yet.
	DisplayName string `json:"display_name"`
	Avatar      string `json:"avatar"`
	AvatarColor string `json:"avatar_color"`
	Reason      string `json:"reason"`
	DailyGoal   *int32 `json:"daily_goal"`
	// AvatarPhoto changes with each photo. Without one, the avatar shows.
	AvatarPhoto       *uuid.UUID `json:"avatar_photo"`
	Username          *string    `json:"username"`
	UsernameChangedAt *time.Time `json:"username_changed_at"`
	// FeedAccepted says that the person agreed to publish for everyone.
	FeedAccepted bool `json:"feed_accepted"`
	aboutResponse
}

const maxNameLength = 40

// What can be chosen in the profile. The empty one takes the choice back.
var (
	avatars      = []string{"", "julian", "kat", "maggie", "facundo", "archie", "kimiko", "remy"}
	avatarColors = []string{"", "green", "blue", "purple", "red", "orange", "yellow"}
	reasons      = []string{"", "travel", "family", "love", "work", "curiosity"}
)

// cleanName puts the name in one line with single spaces. Characters that do
// not show are refused, as they could hide or turn around what is beside them.
func cleanName(name string) (string, bool) {
	name = strings.Join(strings.Fields(name), " ")
	if utf8.RuneCountInString(name) > maxNameLength || strings.ContainsFunc(name, func(r rune) bool {
		// The joiner is part of many emoji.
		return unicode.Is(unicode.C, r) && r != '\u200d'
	}) {
		return "", false
	}
	return name, true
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
		DisplayName:   st.DisplayName,
		Avatar:        st.Avatar,
		AvatarColor:   st.AvatarColor,
		Reason:        st.Reason,
		DailyGoal:         st.DailyGoal,
		AvatarPhoto:       st.AvatarPhoto,
		Username:          st.Username,
		UsernameChangedAt: st.UsernameChangedAt,
		FeedAccepted:      st.FeedAcceptedAt != nil,
		aboutResponse:     newAboutResponse(st.Country, st.Bio, st.Languages, st.Interests),
	}
}

func (s *server) meOf(ctx context.Context, u store.User) (meResponse, error) {
	settings, letter, err := s.settingsOf(ctx, u)
	if err != nil {
		return meResponse{}, err
	}
	moderator, err := s.q.IsModerator(ctx, u.ID)
	if err != nil {
		return meResponse{}, err
	}
	confirm := ""
	if s.mustConfirm(u) {
		confirm = "needed"
		sent, err := s.q.HasEmailCode(ctx, u.ID)
		if err != nil {
			return meResponse{}, err
		}
		if sent {
			confirm = "sent"
		}
	}
	return meResponse{
		ID:           u.ID,
		Email:        u.Email,
		Settings:     newSettingsResponse(settings),
		ConfirmEmail: confirm,
		Letter:       letter,
		Moderator:    moderator,
	}, nil
}

func (s *server) getMe(w http.ResponseWriter, r *http.Request) {
	s.writeMe(w, r, currentUser(r))
}

func (s *server) writeMe(w http.ResponseWriter, r *http.Request, u store.User) {
	me, err := s.meOf(r.Context(), u)
	if err != nil {
		internalError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, me)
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
		DisplayName   *string  `json:"display_name"`
		Avatar        *string  `json:"avatar"`
		AvatarColor   *string  `json:"avatar_color"`
		Reason        *string  `json:"reason"`
		DailyGoal     *int32   `json:"daily_goal"`
		Country       *string  `json:"country"`
		Bio           *string  `json:"bio"`
		Languages     *[]spokenLanguage `json:"languages"`
		Interests     *[]string `json:"interests"`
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
	if in.DisplayName != nil {
		name, ok := cleanName(*in.DisplayName)
		if !ok {
			writeError(w, http.StatusUnprocessableEntity, "invalid_name", "Use um nome de até 40 letras.")
			return
		}
		in.DisplayName = &name
	}
	if in.Bio != nil {
		bio, ok := cleanBio(*in.Bio)
		if !ok {
			writeError(w, http.StatusUnprocessableEntity, "invalid_bio", "Use uma bio de até 160 letras.")
			return
		}
		in.Bio = &bio
	}
	among := func(v *string, options []string) bool { return v == nil || slices.Contains(options, *v) }
	if !among(in.Avatar, avatars) || !among(in.AvatarColor, avatarColors) || !among(in.Reason, reasons) ||
		in.Country != nil && *in.Country != "" && !slices.Contains(countries, *in.Country) ||
		in.Languages != nil && !validLanguages(*in.Languages) || in.Interests != nil && !validInterests(*in.Interests) {
		writeError(w, http.StatusUnprocessableEntity, "invalid_profile", "Escolha uma das opções do perfil.")
		return
	}
	if v := in.DailyGoal; v != nil && (*v < 1 || *v > 500) {
		writeError(w, http.StatusUnprocessableEntity, "invalid_daily_goal", "Escolha uma meta de 1 a 500 respostas por dia.")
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

	if !s.mayWrite(w, r, in.DisplayName, in.Bio) {
		return
	}
	// Nil leaves the list as it is.
	var languages []byte
	if in.Languages != nil && *in.Languages != nil {
		var err error
		if languages, err = json.Marshal(*in.Languages); err != nil {
			internalError(w, r, err)
			return
		}
	}
	var chosen []string
	if in.Interests != nil {
		chosen = *in.Interests
	}

	settings, err := s.q.UpdateSettings(r.Context(), store.UpdateSettingsParams{
		UserID:        currentUser(r).ID,
		CourseCode:    in.CourseCode,
		NewPerDay:     in.NewPerDay,
		ShowProfanity: in.ShowProfanity,
		AutoSpeak:     in.AutoSpeak,
		SpeechRate:    in.SpeechRate,
		Theme:         in.Theme,
		DisplayName:   in.DisplayName,
		Avatar:        in.Avatar,
		AvatarColor:   in.AvatarColor,
		Reason:        in.Reason,
		DailyGoal:     in.DailyGoal,
		Country:       in.Country,
		Bio:           in.Bio,
		Languages:     languages,
		Interests:     chosen,
	})
	if err != nil {
		internalError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, newSettingsResponse(settings))
}
