package httpapi

import (
	"net/http"

	"zovemse/backend/internal/store"
)

// codeRateLimit is how many codes a user may type per minute.
const codeRateLimit = 10

// requireMail hides what only works with emails.
func (s *server) requireMail(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if s.mail == nil {
			writeNotFound(w)
			return
		}
		next.ServeHTTP(w, r)
	})
}

// mustConfirm says that the user has not confirmed the email yet. Without a way
// to send the code, nobody has to.
func (s *server) mustConfirm(u store.User) bool {
	return s.mail != nil && u.EmailConfirmedAt == nil
}

// requireConfirmedEmail comes before whatever is written to other people.
func (s *server) requireConfirmedEmail(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if s.mustConfirm(currentUser(r)) {
			writeError(w, http.StatusForbidden, "email_unconfirmed", "Confirme seu e-mail antes, em Configurações.")
			return
		}
		next.ServeHTTP(w, r)
	})
}

// sendEmailCode answers with the account, as the two below, because the email
// may have been confirmed on another device in the meantime.
func (s *server) sendEmailCode(w http.ResponseWriter, r *http.Request) {
	user := currentUser(r)
	if s.mustConfirm(user) {
		settings, err := s.q.GetSettings(r.Context(), user.ID)
		if err != nil {
			internalError(w, r, err)
			return
		}
		err = s.auth.SendEmailCode(r.Context(), user, clientIP(r), func(code string) error {
			return s.mail.Send(r.Context(), codeMessage(settings.CourseCode, user.Email, code))
		})
		if err != nil {
			writeAuthError(w, r, err)
			return
		}
	}
	s.writeMe(w, r, user)
}

func (s *server) confirmEmail(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Code string `json:"code"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	user := currentUser(r)
	if s.mustConfirm(user) {
		var err error
		if user, err = s.auth.ConfirmEmail(r.Context(), user, in.Code); err != nil {
			writeAuthError(w, r, err)
			return
		}
	}
	s.writeMe(w, r, user)
}

func (s *server) correctEmail(w http.ResponseWriter, r *http.Request) {
	var in credentials
	if !readJSON(w, r, &in) {
		return
	}
	user, err := s.auth.CorrectEmail(r.Context(), currentUser(r), in.Email, in.Password, clientIP(r))
	if err != nil {
		writePasswordError(w, r, err)
		return
	}
	s.writeMe(w, r, user)
}
