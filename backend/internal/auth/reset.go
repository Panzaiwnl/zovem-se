package auth

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"

	"zovemse/backend/internal/store"
)

// ResetDuration is how long the link for a new password works.
const ResetDuration = 30 * time.Minute

var ErrInvalidReset = errors.New("auth: invalid or expired reset link")

// ChangePassword puts a new password in place of the current one and ends
// every session but the one of the given token.
func (s *Service) ChangePassword(ctx context.Context, user store.User, token, current, password, ip string) error {
	err := s.checkCredentials(ctx, user.Email, current, user.PasswordHash, ip)
	if err != nil {
		return err
	}
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := s.q.WithTx(tx)
		if err := replacePassword(ctx, q, user, password); err != nil {
			return err
		}
		return q.DeleteOtherSessions(ctx, store.DeleteOtherSessionsParams{UserID: user.ID, Keep: s.hashToken(token)})
	})
}

// LogoutOthers ends every session of the user but the one of the given token.
func (s *Service) LogoutOthers(ctx context.Context, user store.User, token string) error {
	return s.q.DeleteOtherSessions(ctx, store.DeleteOtherSessionsParams{UserID: user.ID, Keep: s.hashToken(token)})
}

// StartReset makes the secret of a link to choose a new password. Without an
// account for the email, or with too many requests for it, the secret is
// empty: whoever asked must not be told.
func (s *Service) StartReset(ctx context.Context, email, ip string) (user store.User, secret string, err error) {
	email, err = normalizeEmail(email)
	if err != nil {
		return user, "", err
	}
	accountOver, clientOver, err := s.addEmail(ctx, "reset:"+email, ip)
	switch {
	case err != nil:
		return user, "", err
	case clientOver:
		return user, "", ErrTooManyEmails
	case accountOver:
		return user, "", nil
	}
	user, err = s.q.GetUserByEmail(ctx, email)
	if errors.Is(err, pgx.ErrNoRows) {
		return user, "", nil
	}
	if err != nil {
		return user, "", err
	}
	if err := s.q.DeleteExpiredResets(ctx, user.ID); err != nil {
		return user, "", err
	}
	raw := make([]byte, 32)
	rand.Read(raw) // never fails, see crypto/rand
	secret = base64.RawURLEncoding.EncodeToString(raw)
	made, err := s.q.CreatePasswordReset(ctx, store.CreatePasswordResetParams{
		TokenHash: s.hashToken("reset:" + secret), UserID: user.ID, Email: user.Email, ExpiresAt: time.Now().Add(ResetDuration),
	})
	if err != nil || made == 0 {
		return user, "", err
	}
	return user, secret, nil
}

// FinishReset sets the password of whoever got the link and ends all of their
// sessions. The link works once, and proves that the email is theirs.
func (s *Service) FinishReset(ctx context.Context, secret, password string) error {
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := s.q.WithTx(tx)
		user, err := q.GetPasswordReset(ctx, s.hashToken("reset:"+secret))
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrInvalidReset
		}
		if err != nil {
			return err
		}
		// Two uses at once: the second finds another password and stops.
		if err := replacePassword(ctx, q, user, password); errors.Is(err, ErrInvalidCredentials) {
			return ErrInvalidReset
		} else if err != nil {
			return err
		}
		if _, err := q.ConfirmEmail(ctx, store.ConfirmEmailParams{ID: user.ID, Email: user.Email}); err != nil {
			return err
		}
		account, _ := s.loginKeys(user.Email, "")
		if err := q.DeleteAccountAttempts(ctx, account); err != nil {
			return err
		}
		return q.DeleteOtherSessions(ctx, store.DeleteOtherSessionsParams{UserID: user.ID, Keep: []byte{}})
	})
}

// replacePassword checks and saves the new password. Links sent before stop working.
func replacePassword(ctx context.Context, q *store.Queries, user store.User, password string) error {
	settings, err := q.GetSettings(ctx, user.ID)
	if err != nil {
		return err
	}
	username := ""
	if settings.Username != nil {
		username = *settings.Username
	}
	if err := checkPassword(password, user.Email, username); err != nil {
		return err
	}
	changed, err := q.ReplacePassword(ctx, store.ReplacePasswordParams{
		UserID: user.ID, OldHash: user.PasswordHash, NewHash: HashPassword(password),
	})
	if err != nil {
		return err
	}
	if changed == 0 {
		return ErrInvalidCredentials
	}
	return q.DeletePasswordResets(ctx, user.ID)
}
