// Package auth handles accounts, passwords and sessions.
package auth

import (
	"context"
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"net/mail"
	"slices"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"zovemse/backend/internal/store"
)

const (
	SessionDuration = 60 * 24 * time.Hour

	MinPasswordLen = 8
	MaxPasswordLen = 200

	MinUsernameLen = 3
	MaxUsernameLen = 20

	// DefaultCourse is used when signup does not say which one to study.
	DefaultCourse = "pt-hr"
)

var (
	ErrInvalidEmail       = errors.New("auth: invalid email")
	ErrPasswordTooShort   = errors.New("auth: password too short")
	ErrPasswordTooLong    = errors.New("auth: password too long")
	ErrEmailTaken         = errors.New("auth: email already registered")
	ErrInvalidUsername    = errors.New("auth: invalid username")
	ErrUsernameTaken      = errors.New("auth: username already taken")
	ErrInvalidCredentials = errors.New("auth: invalid credentials")
	ErrUnknownCourse      = errors.New("auth: unknown course")
	ErrNoSession          = errors.New("auth: no valid session")
)

var reservedUsernames = []string{
	"admin", "administrator", "root", "support", "suporte",
	"zovemse", "zovem_se", "mod", "moderator", "system", "sistema",
	"api", "help", "ajuda", "perfil", "profile", "amigos", "friends",
	"mensagens", "messages", "settings", "configuracoes",
	"feed", "moderacao", "moderador", "moderadora", "moderacion", "administrador",
}

// CleanUsername normalises a handle to lowercase ASCII [a-z0-9_] without a
// leading "@". It rejects reserved words and anything outside 3..20 chars.
func CleanUsername(raw string) (string, bool) {
	s := strings.ToLower(strings.TrimPrefix(strings.TrimSpace(raw), "@"))
	if len(s) < MinUsernameLen || len(s) > MaxUsernameLen {
		return "", false
	}
	for i := range len(s) {
		c := s[i]
		if !((c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c == '_') {
			return "", false
		}
	}
	if slices.Contains(reservedUsernames, s) {
		return "", false
	}
	return s, true
}

// Session is a freshly created session. Token goes into the cookie and is
// not recoverable afterwards.
type Session struct {
	Token     string
	ExpiresAt time.Time
}

type Service struct {
	pool      *pgxpool.Pool
	q         *store.Queries
	secret    []byte
	dummyHash string
}

func NewService(pool *pgxpool.Pool, secret []byte) *Service {
	return &Service{
		pool:      pool,
		q:         store.New(pool),
		secret:    secret,
		dummyHash: HashPassword("no account has this password"),
	}
}

// Signup creates the account, set to study the given course, and logs it in.
func (s *Service) Signup(ctx context.Context, email, password, course, username string) (store.User, Session, error) {
	email, err := normalizeEmail(email)
	if err != nil {
		return store.User{}, Session{}, err
	}
	switch n := utf8.RuneCountInString(password); {
	case n < MinPasswordLen:
		return store.User{}, Session{}, ErrPasswordTooShort
	case n > MaxPasswordLen:
		return store.User{}, Session{}, ErrPasswordTooLong
	}
	var handle *string
	var changedAt *time.Time
	if strings.TrimSpace(username) != "" {
		clean, ok := CleanUsername(username)
		if !ok {
			return store.User{}, Session{}, ErrInvalidUsername
		}
		now := time.Now().UTC()
		handle = &clean
		changedAt = &now
	}
	if course == "" {
		course = DefaultCourse
	}
	if ok, err := s.q.CourseExists(ctx, course); err != nil {
		return store.User{}, Session{}, err
	} else if !ok {
		return store.User{}, Session{}, ErrUnknownCourse
	}
	hash := HashPassword(password)

	var user store.User
	var session Session
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := s.q.WithTx(tx)
		var err error
		user, err = q.CreateUser(ctx, store.CreateUserParams{Email: email, PasswordHash: hash})
		if err != nil {
			return err
		}
		if err := q.CreateUserSettings(ctx, store.CreateUserSettingsParams{
			UserID:            user.ID,
			CourseCode:        course,
			Username:          handle,
			UsernameChangedAt: changedAt,
		}); err != nil {
			return err
		}
		session, err = s.createSession(ctx, q, user)
		return err
	})
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) && pgErr.Code == "23505" {
		if pgErr.ConstraintName == "users_email_key" {
			return store.User{}, Session{}, ErrEmailTaken
		}
		if pgErr.ConstraintName == "user_settings_username_key" {
			return store.User{}, Session{}, ErrUsernameTaken
		}
	}
	return user, session, err
}

func (s *Service) Login(ctx context.Context, email, password string) (store.User, Session, error) {
	user, err := s.q.GetUserByEmail(ctx, strings.TrimSpace(email))
	if errors.Is(err, pgx.ErrNoRows) {
		// Spend the same time as a real check, so that timing does not
		// reveal which emails have an account.
		VerifyPassword(password, s.dummyHash)
		return store.User{}, Session{}, ErrInvalidCredentials
	}
	if err != nil {
		return store.User{}, Session{}, err
	}
	ok, err := VerifyPassword(password, user.PasswordHash)
	if err != nil {
		return store.User{}, Session{}, err
	}
	if !ok {
		return store.User{}, Session{}, ErrInvalidCredentials
	}
	if err := s.q.DeleteExpiredSessions(ctx, user.ID); err != nil {
		return store.User{}, Session{}, err
	}
	session, err := s.createSession(ctx, s.q, user)
	return user, session, err
}

// Logout ends the session. An unknown token is not an error.
func (s *Service) Logout(ctx context.Context, token string) error {
	return s.q.DeleteSession(ctx, s.hashToken(token))
}

// Authenticate returns the user who owns the session token.
func (s *Service) Authenticate(ctx context.Context, token string) (store.User, error) {
	if token == "" {
		return store.User{}, ErrNoSession
	}
	user, err := s.q.GetUserBySession(ctx, s.hashToken(token))
	if errors.Is(err, pgx.ErrNoRows) {
		return store.User{}, ErrNoSession
	}
	return user, err
}

func (s *Service) createSession(ctx context.Context, q *store.Queries, user store.User) (Session, error) {
	raw := make([]byte, 32)
	rand.Read(raw) // never fails, see crypto/rand
	session := Session{
		Token:     base64.RawURLEncoding.EncodeToString(raw),
		ExpiresAt: time.Now().Add(SessionDuration),
	}
	err := q.CreateSession(ctx, store.CreateSessionParams{
		TokenHash: s.hashToken(session.Token),
		UserID:    user.ID,
		ExpiresAt: session.ExpiresAt,
	})
	return session, err
}

func (s *Service) hashToken(token string) []byte {
	mac := hmac.New(sha256.New, s.secret)
	mac.Write([]byte(token))
	return mac.Sum(nil)
}

func normalizeEmail(email string) (string, error) {
	email = strings.ToLower(strings.TrimSpace(email))
	addr, err := mail.ParseAddress(email)
	// ParseAddress also accepts "Name <a@b>", so require a bare address.
	if err != nil || addr.Address != email || len(email) > 254 {
		return "", ErrInvalidEmail
	}
	if _, domain, _ := strings.Cut(email, "@"); !strings.Contains(domain, ".") {
		return "", ErrInvalidEmail
	}
	return email, nil
}
