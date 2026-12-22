package httpapi

import (
	"context"
	"errors"
	"log/slog"
	"net/http"

	"zovemse/backend/internal/auth"
	"zovemse/backend/internal/mail"
)

// passwordRateLimit is how many times a user may change the password per minute.
const passwordRateLimit = 10

// Mailer sends one email.
type Mailer interface {
	Send(context.Context, mail.Message) error
}

// authOptions tells the login screen what it can offer.
func (s *server) authOptions(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]bool{"password_reset": s.mail != nil})
}

func (s *server) changePassword(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Current  string `json:"current"`
		Password string `json:"password"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	if err := s.auth.ChangePassword(r.Context(), currentUser(r), sessionToken(r), in.Current, in.Password, clientIP(r)); err != nil {
		writePasswordError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// writePasswordError is for who is already logged in and must type the password.
func writePasswordError(w http.ResponseWriter, r *http.Request, err error) {
	if errors.Is(err, auth.ErrInvalidCredentials) {
		writeError(w, http.StatusForbidden, "wrong_password", "A senha atual não está certa.")
		return
	}
	writeAuthError(w, r, err)
}

func (s *server) logoutOthers(w http.ResponseWriter, r *http.Request) {
	if err := s.auth.LogoutOthers(r.Context(), currentUser(r), sessionToken(r)); err != nil {
		internalError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// forgotPassword answers the same with and without an account for the email.
func (s *server) forgotPassword(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Email string `json:"email"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	user, secret, err := s.auth.StartReset(r.Context(), in.Email, clientIP(r))
	if err != nil {
		writeAuthError(w, r, err)
		return
	}
	if secret != "" {
		settings, err := s.q.GetSettings(r.Context(), user.ID)
		if err != nil {
			internalError(w, r, err)
			return
		}
		// After the "#", the secret stays in the browser: no server logs it.
		link := s.siteURL + "/nova-senha#" + secret
		if err := s.mail.Send(r.Context(), resetMessage(settings.CourseCode, user.Email, link)); err != nil {
			slog.ErrorContext(r.Context(), "send reset email", "error", err)
		}
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) resetPassword(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Token    string `json:"token"`
		Password string `json:"password"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	if err := s.auth.FinishReset(r.Context(), in.Token, in.Password); err != nil {
		writeAuthError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
