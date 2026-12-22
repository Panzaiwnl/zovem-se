package auth

import (
	"bytes"
	"context"
	"crypto/rand"
	"crypto/subtle"
	"encoding/binary"
	"errors"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"

	"zovemse/backend/internal/store"
)

const (
	// EmailCodeDuration is how long the code that confirms an email works.
	EmailCodeDuration = 30 * time.Minute
	// maxCodeTries is how many guesses a code takes. Then it must be another.
	maxCodeTries = 5
)

var (
	ErrInvalidCode    = errors.New("auth: wrong or expired code")
	ErrEmailConfirmed = errors.New("auth: email already confirmed")
	ErrEmailNotSent   = errors.New("auth: email not sent")
)

// SendEmailCode makes the code and sends it to the email of the user.
func (s *Service) SendEmailCode(ctx context.Context, user store.User, ip string, send func(code string) error) error {
	accountOver, clientOver, err := s.addEmail(ctx, "confirm:"+user.Email, ip)
	if err != nil {
		return err
	}
	if accountOver || clientOver {
		return ErrTooManyEmails
	}
	if err := s.q.DeleteSpentEmailCode(ctx, user.ID); err != nil {
		return err
	}
	fresh := make([]byte, 16)
	rand.Read(fresh) // never fails, see crypto/rand
	nonce, err := s.q.StartEmailCode(ctx, store.StartEmailCodeParams{
		UserID: user.ID, Nonce: fresh, TriesLeft: maxCodeTries, ExpiresAt: time.Now().Add(EmailCodeDuration),
	})
	if err != nil {
		return err
	}
	if err := send(s.emailCode(user, nonce)); err != nil {
		// Nobody got this one. The same code may have gone out before, and then it stays.
		if bytes.Equal(nonce, fresh) {
			err = errors.Join(err, s.q.DeleteEmailCode(context.WithoutCancel(ctx), user.ID))
		}
		return errors.Join(ErrEmailNotSent, err)
	}
	return nil
}

// ConfirmEmail takes the code that was sent and returns the user confirmed.
func (s *Service) ConfirmEmail(ctx context.Context, user store.User, code string) (store.User, error) {
	// The guess is counted before it is checked, so that many at once are not more.
	nonce, err := s.q.TryEmailCode(ctx, user.ID)
	if errors.Is(err, pgx.ErrNoRows) {
		return user, ErrInvalidCode
	}
	if err != nil {
		return user, err
	}
	if subtle.ConstantTimeCompare([]byte(s.emailCode(user, nonce)), []byte(code)) != 1 {
		return user, ErrInvalidCode
	}
	confirmed, err := s.q.ConfirmEmail(ctx, store.ConfirmEmailParams{ID: user.ID, Email: user.Email})
	if errors.Is(err, pgx.ErrNoRows) {
		return user, ErrInvalidCode
	}
	if err != nil {
		return user, err
	}
	return confirmed, s.q.DeleteEmailCode(ctx, user.ID)
}

// emailCode makes the six digits. They only work for the email they were sent to.
func (s *Service) emailCode(user store.User, nonce []byte) string {
	sum := s.hashToken("confirm:" + user.Email + ":" + string(nonce))
	return fmt.Sprintf("%06d", binary.BigEndian.Uint64(sum)%1_000_000)
}

// CorrectEmail changes an email that was not confirmed, such as a mistyped one,
// and returns the user with it. What was sent to the old one stops working.
func (s *Service) CorrectEmail(ctx context.Context, user store.User, email, password, ip string) (store.User, error) {
	email, err := normalizeEmail(email)
	if err != nil {
		return user, err
	}
	if err := s.checkCredentials(ctx, user.Email, password, user.PasswordHash, ip); err != nil {
		return user, err
	}
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := s.q.WithTx(tx)
		corrected, err := q.ReplaceEmail(ctx, store.ReplaceEmailParams{ID: user.ID, Email: email})
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrEmailConfirmed
		}
		if err != nil {
			return err
		}
		user = corrected
		if err := q.DeletePasswordResets(ctx, user.ID); err != nil {
			return err
		}
		return q.DeleteEmailCode(ctx, user.ID)
	})
	return user, takenError(err)
}
