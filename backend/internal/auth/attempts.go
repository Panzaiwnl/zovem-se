package auth

import (
	"context"
	"errors"
	"time"

	"zovemse/backend/internal/store"
)

// limit is how many attempts fit in a stretch of time: on one account, counting
// everybody, and from one client.
type limit struct {
	window          time.Duration
	account, client int64
}

// Attempts older than a day are deleted, so no window may be longer.
var (
	// Wrong passwords. The client is an address trying one account. The limit of
	// the account is higher, so that a stranger does not easily keep the owner out.
	loginLimits = []limit{{15 * time.Minute, 30, 10}}
	// Emails with a link or a code. The client is an address asking for any
	// account. The free plan of Resend sends 100 a day, which nobody may use up alone.
	emailLimits = []limit{{time.Hour, 3, 10}, {24 * time.Hour, 5, 20}}
)

var (
	ErrTooManyAttempts = errors.New("auth: too many attempts")
	ErrTooManyEmails   = errors.New("auth: too many emails")
)

func (s *Service) loginKeys(email, ip string) (account, client []byte) {
	return s.hashToken("login:" + email), s.hashToken("login:" + email + "|" + ip)
}

// addEmail counts an email about to be sent. The account says what it is for
// and who gets it.
func (s *Service) addEmail(ctx context.Context, account, ip string) (accountOver, clientOver bool, err error) {
	return s.addAttempt(ctx, "email", s.hashToken(account), s.hashToken("email-ip:"+ip), emailLimits)
}

// addAttempt counts an attempt before it happens, so that many at once do not
// slip past the limits, and tells whether one was passed. The ones refused are
// not counted: insisting does not make the wait longer.
func (s *Service) addAttempt(ctx context.Context, kind string, account, client []byte, limits []limit) (accountOver, clientOver bool, err error) {
	if err := s.q.DeleteOldAttempts(ctx); err != nil {
		return false, false, err
	}
	id, err := s.q.AddAttempt(ctx, store.AddAttemptParams{Kind: kind, AccountKey: account, ClientKey: client})
	if err != nil {
		return false, false, err
	}
	for _, l := range limits {
		count, err := s.q.CountAttempts(ctx, store.CountAttemptsParams{
			Kind: kind, AccountKey: account, ClientKey: client, Since: time.Now().Add(-l.window),
		})
		if err != nil {
			return false, false, err
		}
		accountOver = accountOver || count.Account > l.account
		clientOver = clientOver || count.Client > l.client
	}
	if accountOver || clientOver {
		err = s.q.DeleteAttempt(ctx, id)
	}
	return accountOver, clientOver, err
}

// checkCredentials verifies the password of an account within the limits. The
// right one clears what this address got wrong before.
func (s *Service) checkCredentials(ctx context.Context, email, password, hash, ip string) error {
	account, client := s.loginKeys(email, ip)
	accountOver, clientOver, err := s.addAttempt(ctx, "login", account, client, loginLimits)
	if err != nil {
		return err
	}
	if accountOver || clientOver {
		return ErrTooManyAttempts
	}
	ok, err := VerifyPassword(password, hash)
	if err != nil {
		return err
	}
	if !ok {
		return ErrInvalidCredentials
	}
	return s.q.DeleteClientAttempts(ctx, client)
}
