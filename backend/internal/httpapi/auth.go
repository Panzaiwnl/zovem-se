package httpapi

import (
	"context"
	"errors"
	"net/http"

	"zovemse/backend/internal/auth"
	"zovemse/backend/internal/store"
)

const sessionCookie = "zovemse_session"

type userKey struct{}

// currentUser returns the logged in user. Only valid behind requireUser.
func currentUser(r *http.Request) store.User {
	return r.Context().Value(userKey{}).(store.User)
}

func (s *server) requireUser(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		user, err := s.auth.Authenticate(r.Context(), sessionToken(r))
		if errors.Is(err, auth.ErrNoSession) {
			writeError(w, http.StatusUnauthorized, "unauthenticated", "Entre na sua conta para continuar.")
			return
		}
		if err != nil {
			internalError(w, r, err)
			return
		}
		next.ServeHTTP(w, r.WithContext(context.WithValue(r.Context(), userKey{}, user)))
	})
}

type credentials struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

func (s *server) signup(w http.ResponseWriter, r *http.Request) {
	var in struct {
		credentials
		Course   string `json:"course"`
		Username string `json:"username"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	user, session, err := s.auth.Signup(r.Context(), in.Email, in.Password, in.Course, in.Username)
	s.finishLogin(w, r, http.StatusCreated, user, session, err)
}

func (s *server) login(w http.ResponseWriter, r *http.Request) {
	var in credentials
	if !readJSON(w, r, &in) {
		return
	}
	user, session, err := s.auth.Login(r.Context(), in.Email, in.Password)
	s.finishLogin(w, r, http.StatusOK, user, session, err)
}

func (s *server) finishLogin(w http.ResponseWriter, r *http.Request, status int, user store.User, session auth.Session, err error) {
	switch {
	case errors.Is(err, auth.ErrInvalidEmail):
		writeError(w, http.StatusUnprocessableEntity, "invalid_email", "Confira o e-mail: ele parece incompleto.")
		return
	case errors.Is(err, auth.ErrPasswordTooShort):
		writeError(w, http.StatusUnprocessableEntity, "password_too_short", "A senha precisa ter pelo menos 8 caracteres.")
		return
	case errors.Is(err, auth.ErrPasswordTooLong):
		writeError(w, http.StatusUnprocessableEntity, "password_too_long", "A senha pode ter no máximo 200 caracteres.")
		return
	case errors.Is(err, auth.ErrUnknownCourse):
		writeUnknownCourse(w)
		return
	case errors.Is(err, auth.ErrEmailTaken):
		writeError(w, http.StatusConflict, "email_taken", "Já existe uma conta com esse e-mail. Tente entrar.")
		return
	case errors.Is(err, auth.ErrInvalidUsername):
		writeError(w, http.StatusUnprocessableEntity, "invalid_username", "Use de 3 a 20 letras sem acento, números ou _.")
		return
	case errors.Is(err, auth.ErrUsernameTaken):
		writeError(w, http.StatusConflict, "username_taken", "Esse nome de usuário já está em uso.")
		return
	case errors.Is(err, auth.ErrInvalidCredentials):
		writeError(w, http.StatusUnauthorized, "invalid_credentials", "E-mail ou senha incorretos.")
		return
	case err != nil:
		internalError(w, r, err)
		return
	}

	settings, letter, err := s.settingsOf(r.Context(), user)
	if err != nil {
		internalError(w, r, err)
		return
	}
	cookie := s.newCookie(session.Token)
	cookie.Expires = session.ExpiresAt
	http.SetCookie(w, cookie)
	writeJSON(w, status, newMeResponse(user, settings, letter))
}

func (s *server) logout(w http.ResponseWriter, r *http.Request) {
	if token := sessionToken(r); token != "" {
		if err := s.auth.Logout(r.Context(), token); err != nil {
			internalError(w, r, err)
			return
		}
	}
	cookie := s.newCookie("")
	cookie.MaxAge = -1
	http.SetCookie(w, cookie)
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) newCookie(value string) *http.Cookie {
	return &http.Cookie{
		Name:     sessionCookie,
		Value:    value,
		Path:     "/",
		HttpOnly: true,
		Secure:   s.cookieSecure,
		SameSite: http.SameSiteLaxMode,
	}
}

func sessionToken(r *http.Request) string {
	c, err := r.Cookie(sessionCookie)
	if err != nil {
		return ""
	}
	return c.Value
}
