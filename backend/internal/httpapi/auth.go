package httpapi

import (
	"context"
	"errors"
	"log/slog"
	"net/http"

	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/httprate"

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
	user, session, err := s.auth.Login(r.Context(), in.Email, in.Password, clientIP(r))
	s.finishLogin(w, r, http.StatusOK, user, session, err)
}

func (s *server) finishLogin(w http.ResponseWriter, r *http.Request, status int, user store.User, session auth.Session, err error) {
	if err != nil {
		writeAuthError(w, r, err)
		return
	}
	me, err := s.meOf(r.Context(), user)
	if err != nil {
		internalError(w, r, err)
		return
	}
	cookie := s.newCookie(session.Token)
	cookie.Expires = session.ExpiresAt
	http.SetCookie(w, cookie)
	writeJSON(w, status, me)
}

// writeAuthError answers for what may go wrong with an account.
func writeAuthError(w http.ResponseWriter, r *http.Request, err error) {
	switch {
	case errors.Is(err, auth.ErrInvalidEmail):
		writeError(w, http.StatusUnprocessableEntity, "invalid_email", "Confira o e-mail: ele parece incompleto.")
	case errors.Is(err, auth.ErrPasswordTooShort):
		writeError(w, http.StatusUnprocessableEntity, "password_too_short", "A senha precisa ter pelo menos 8 caracteres.")
	case errors.Is(err, auth.ErrPasswordTooLong):
		writeError(w, http.StatusUnprocessableEntity, "password_too_long", "A senha pode ter no máximo 200 caracteres.")
	case errors.Is(err, auth.ErrUnknownCourse):
		writeUnknownCourse(w)
	case errors.Is(err, auth.ErrEmailTaken):
		writeError(w, http.StatusConflict, "email_taken", "Já existe uma conta com esse e-mail. Tente entrar.")
	case errors.Is(err, auth.ErrPasswordTooSimple):
		writeError(w, http.StatusUnprocessableEntity, "password_too_simple", "A senha precisa de letra maiúscula, letra minúscula, número e caractere especial.")
	case errors.Is(err, auth.ErrInvalidUsername):
		writeError(w, http.StatusUnprocessableEntity, "invalid_username", "O nome de usuário precisa ter de 3 a 20 letras sem acento, números ou _.")
	case errors.Is(err, auth.ErrUsernameReserved):
		writeError(w, http.StatusUnprocessableEntity, "username_reserved", "Esse nome de usuário é reservado. Escolha outro.")
	case errors.Is(err, auth.ErrUsernameTaken):
		writeError(w, http.StatusConflict, "username_taken", "Esse nome de usuário já está em uso.")
	case errors.Is(err, auth.ErrInvalidCredentials):
		writeError(w, http.StatusUnauthorized, "invalid_credentials", "E-mail ou senha incorretos.")
	case errors.Is(err, auth.ErrPasswordTooCommon):
		writeError(w, http.StatusUnprocessableEntity, "password_too_common", "Essa senha é fácil de adivinhar. Escolha outra.")
	case errors.Is(err, auth.ErrTooManyAttempts):
		writeError(w, http.StatusTooManyRequests, "too_many_attempts", "Muitas tentativas. Espere 15 minutos e tente de novo.")
	case errors.Is(err, auth.ErrTooManyEmails):
		writeError(w, http.StatusTooManyRequests, "too_many_emails", "Muitos pedidos. Tente de novo mais tarde.")
	case errors.Is(err, auth.ErrEmailNotSent):
		slog.ErrorContext(r.Context(), "send email code", "error", err)
		writeError(w, http.StatusBadGateway, "email_not_sent", "Não deu para enviar o e-mail agora. Tente de novo mais tarde.")
	case errors.Is(err, auth.ErrInvalidCode):
		writeError(w, http.StatusUnprocessableEntity, "invalid_code", "Esse código não está certo ou não vale mais. Confira ou peça outro.")
	case errors.Is(err, auth.ErrEmailConfirmed):
		writeError(w, http.StatusConflict, "email_confirmed", "Seu e-mail já foi confirmado.")
	case errors.Is(err, auth.ErrInvalidReset):
		writeError(w, http.StatusUnprocessableEntity, "invalid_reset", "Esse link não vale mais. Peça outro.")
	default:
		internalError(w, r, err)
	}
}

// clientIP is the address of who asks, with each home network of IPv6 as one.
func clientIP(r *http.Request) string {
	return httprate.CanonicalizeIP(middleware.GetClientIP(r.Context()))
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
