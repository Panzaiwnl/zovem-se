package httpapi_test

import (
	"encoding/json"
	"errors"
	"fmt"
	"regexp"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"
)

var sixDigits = regexp.MustCompile(`\b[0-9]{6}\b`)

// code takes the digits out of the last email.
func (f *fakeMail) code(t *testing.T) string {
	t.Helper()
	if len(f.sent) == 0 {
		t.Fatal("no email was sent")
	}
	code := sixDigits.FindString(f.sent[len(f.sent)-1].Text)
	if code == "" {
		t.Fatalf("no code in %q", f.sent[len(f.sent)-1].Text)
	}
	return code
}

func typed(code string) string {
	b, _ := json.Marshal(map[string]string{"code": code})
	return string(b)
}

// notThe is a code other than the one sent.
func notThe(code string) string {
	if code == "000000" {
		return "000001"
	}
	return "000000"
}

// unconfirmed has all it takes to publish, except for a confirmed email.
func unconfirmed(t *testing.T, pool *pgxpool.Pool, base, name string) (c *client, id, email string) {
	t.Helper()
	c, email = newClientAt(t, base, newIP()), newEmail(t, pool)
	id = person(t, c, email, name, handle(strings.ToLower(name)))
	c.do("PUT", "/api/me/feed-terms", "", 204)
	return c, id, email
}

func wantToConfirm(c *client, want any) {
	c.t.Helper()
	if got := c.do("GET", "/api/me", "", 200)["confirm_email"]; got != want {
		c.t.Errorf("confirm_email = %v, want %v", got, want)
	}
}

func TestEmailUnconfirmedReachesNobody(t *testing.T) {
	pool := testPool(t)
	base := newMailServer(t, pool, &fakeMail{})
	ana, anaID, anaEmail := unconfirmed(t, pool, base, "Ana")
	bia, biaID, _ := unconfirmed(t, pool, base, "Bia")
	biaHandle := bia.do("GET", "/api/me", "", 200)["settings"].(map[string]any)["username"].(string)
	post := insertPost(t, pool, biaID, "dobar dan", "hr", time.Now())
	wantToConfirm(ana, "needed")

	hello := `{"body": "bok"}`
	gated := []struct{ path, body string }{
		{"/api/feed", newPost("bok")},
		{"/api/posts/" + post + "/replies", newReply("dobro jutro")},
		{"/api/friends/requests", fmt.Sprintf(`{"username": %q}`, biaHandle)},
	}
	for _, g := range gated {
		ana.wantError("POST", g.path, g.body, 403, "email_unconfirmed")
	}
	// Studying, reading and liking go on.
	ana.do("GET", "/api/decks", "", 200)
	ana.do("POST", "/api/cards", `{"front":"bok","translation":"oi"}`, 201)
	ana.do("GET", "/api/feed", "", 200)
	ana.do("PUT", "/api/posts/"+post+"/like", "", 200)

	exec(t, pool, "UPDATE users SET email_confirmed_at = now() WHERE email = $1", anaEmail)
	wantToConfirm(ana, nil)
	for _, g := range gated {
		ana.do("POST", g.path, g.body, 201)
	}
	// Saying yes to a friend needs nothing. Writing to one does.
	bia.do("POST", "/api/friends/"+anaID+"/accept", "", 204)
	ana.do("POST", "/api/messages/"+biaID, hello, 201)
	bia.do("GET", "/api/messages/"+anaID, "", 200)
	bia.wantError("POST", "/api/messages/"+anaID, hello, 403, "email_unconfirmed")
}

func TestEmailCode(t *testing.T) {
	pool := testPool(t)
	box := &fakeMail{}
	base := newMailServer(t, pool, box)
	c, _, email := unconfirmed(t, pool, base, "Ana")
	if len(box.sent) != 0 {
		t.Fatalf("sent before it was asked for: %v", box.sent)
	}
	newClientAt(t, base, newIP()).wantError("POST", "/api/me/email/code", "", 401, "unauthenticated")
	c.wantError("POST", "/api/me/email/confirm", typed("123456"), 422, "invalid_code")

	if me := c.do("POST", "/api/me/email/code", "", 200); me["confirm_email"] != "sent" {
		t.Errorf("me = %v", me)
	}
	code := box.code(t)
	if m := box.sent[0]; m.To != email || !strings.Contains(m.Subject, code) || !strings.Contains(m.HTML, code) {
		t.Errorf("email = %+v", m)
	}
	c.wantError("POST", "/api/me/email/confirm", typed(notThe(code)), 422, "invalid_code")
	wantToConfirm(c, "sent")

	// Asked again it is the same, because the emails may arrive late.
	c.do("POST", "/api/me/email/code", "", 200)
	if again := box.code(t); again != code {
		t.Errorf("the code went from %s to %s", code, again)
	}
	exec(t, pool, "UPDATE email_codes SET expires_at = now() WHERE user_id = (SELECT id FROM users WHERE email = $1)", email)
	c.wantError("POST", "/api/me/email/confirm", typed(code), 422, "invalid_code")
	wantToConfirm(c, "needed")

	c.do("POST", "/api/me/email/code", "", 200)
	if me := c.do("POST", "/api/me/email/confirm", typed(box.code(t)), 200); me["confirm_email"] != nil {
		t.Errorf("me = %v", me)
	}
	c.do("POST", "/api/feed", newPost("bok"), 201)

	// Nothing more to send or to confirm.
	c.do("POST", "/api/me/email/code", "", 200)
	c.do("POST", "/api/me/email/confirm", typed("123456"), 200)
	if len(box.sent) != 3 {
		t.Errorf("%d emails were sent", len(box.sent))
	}
}

func TestEmailCodeNotSent(t *testing.T) {
	pool := testPool(t)
	box := &fakeMail{err: errors.New("down")}
	c := newClientAt(t, newMailServer(t, pool, box), newIP())
	c.do("POST", "/api/auth/signup", creds(newEmail(t, pool), "Senha-segura1"), 201)
	c.wantError("POST", "/api/me/email/code", "", 502, "email_not_sent")
	wantToConfirm(c, "needed")

	// One that did go out still works when the next does not.
	box.err = nil
	c.do("POST", "/api/me/email/code", "", 200)
	box.err = errors.New("down")
	c.wantError("POST", "/api/me/email/code", "", 502, "email_not_sent")
	wantToConfirm(c, "sent")
	c.do("POST", "/api/me/email/confirm", typed(box.code(t)), 200)
}

func TestEmailCodeGuesses(t *testing.T) {
	pool := testPool(t)
	box := &fakeMail{}
	base := newMailServer(t, pool, box)
	ip, email := newIP(), newEmail(t, pool)
	c := newClientAt(t, base, ip)
	c.do("POST", "/api/auth/signup", creds(email, "Senha-segura1"), 201)
	c.do("POST", "/api/me/email/code", "", 200)
	code := box.code(t)

	// Many at once do not get more tries.
	var wg sync.WaitGroup
	for range 8 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			res, err := c.http.Post(base+"/api/me/email/confirm", "application/json", strings.NewReader(typed(notThe(code))))
			if err != nil {
				t.Error(err)
				return
			}
			res.Body.Close()
		}()
	}
	wg.Wait()
	var left int
	if err := pool.QueryRow(t.Context(), "SELECT tries_left FROM email_codes c JOIN users u ON u.id = c.user_id WHERE u.email = $1", email).Scan(&left); err != nil || left != 0 {
		t.Errorf("%d tries left, %v", left, err)
	}
	c.wantError("POST", "/api/me/email/confirm", typed(code), 422, "invalid_code")
	wantToConfirm(c, "needed")

	// Another one starts over.
	c.do("POST", "/api/me/email/code", "", 200)
	c.do("POST", "/api/me/email/confirm", typed(box.code(t)), 200)
}

func TestEmailCorrection(t *testing.T) {
	pool := testPool(t)
	box := &fakeMail{}
	base := newMailServer(t, pool, box)
	mistyped, right, taken := newEmail(t, pool), newEmail(t, pool), newEmail(t, pool)
	c, visitor := newClientAt(t, base, newIP()), newClientAt(t, base, newIP())
	visitor.do("POST", "/api/auth/signup", creds(taken, "Senha-segura1"), 201)
	c.do("POST", "/api/auth/signup", creds(mistyped, "Senha-segura1"), 201)
	visitor.do("POST", "/api/auth/forgot", fmt.Sprintf(`{"email": %q}`, mistyped), 204)
	link := box.secret(t)
	c.do("POST", "/api/me/email/code", "", 200)
	old := box.code(t)

	c.wantError("PUT", "/api/me/email", creds(right, "senha-errada"), 403, "wrong_password")
	c.wantError("PUT", "/api/me/email", creds("nada", "Senha-segura1"), 422, "invalid_email")
	c.wantError("PUT", "/api/me/email", creds(taken, "Senha-segura1"), 409, "email_taken")
	if me := c.do("PUT", "/api/me/email", creds(strings.ToUpper(right), "Senha-segura1"), 200); me["email"] != right || me["confirm_email"] != "needed" {
		t.Errorf("me = %v", me)
	}

	// Whoever got the emails at the wrong address can do nothing with them.
	visitor.wantError("POST", "/api/auth/reset", fmt.Sprintf(`{"token": %q, "password": "Outra-bem-boa2"}`, link), 422, "invalid_reset")
	c.wantError("POST", "/api/me/email/confirm", typed(old), 422, "invalid_code")
	visitor.wantError("POST", "/api/auth/login", creds(mistyped, "Senha-segura1"), 401, "invalid_credentials")

	c.do("POST", "/api/me/email/code", "", 200)
	if to := box.sent[len(box.sent)-1].To; to != right {
		t.Errorf("sent to %s", to)
	}
	c.do("POST", "/api/me/email/confirm", typed(box.code(t)), 200)
	c.wantError("PUT", "/api/me/email", creds(mistyped, "Senha-segura1"), 409, "email_confirmed")
	visitor.do("POST", "/api/auth/login", creds(right, "Senha-segura1"), 200)
}

func TestEmailConfirmedByReset(t *testing.T) {
	pool := testPool(t)
	box := &fakeMail{}
	base := newMailServer(t, pool, box)
	c, _, email := unconfirmed(t, pool, base, "Ana")
	c.do("POST", "/api/auth/forgot", fmt.Sprintf(`{"email": %q}`, email), 204)
	c.do("POST", "/api/auth/reset", fmt.Sprintf(`{"token": %q, "password": "Outra-bem-boa2"}`, box.secret(t)), 204)
	if me := c.do("POST", "/api/auth/login", creds(email, "Outra-bem-boa2"), 200); me["confirm_email"] != nil {
		t.Errorf("me = %v", me)
	}
	c.do("POST", "/api/feed", newPost("bok"), 201)
}

func TestEmailLimits(t *testing.T) {
	pool := testPool(t)
	box := &fakeMail{}
	base := newMailServer(t, pool, box)
	ip := newIP()
	c := newClientAt(t, base, ip)
	c.do("POST", "/api/auth/signup", creds(newEmail(t, pool), "Senha-segura1"), 201)

	for range 3 {
		c.do("POST", "/api/me/email/code", "", 200)
	}
	c.wantError("POST", "/api/me/email/code", "", 429, "too_many_emails")
	// What came before still works.
	wantToConfirm(c, "sent")

	// Codes and links from one address share its limit.
	visitor := newClientAt(t, base, ip)
	for range 7 {
		visitor.do("POST", "/api/auth/forgot", fmt.Sprintf(`{"email": "%s@example.com"}`, uuid.NewString()), 204)
	}
	visitor.wantError("POST", "/api/auth/forgot", fmt.Sprintf(`{"email": "%s@example.com"}`, uuid.NewString()), 429, "too_many_emails")
	visitor.do("POST", "/api/auth/signup", creds(newEmail(t, pool), "Senha-segura1"), 201)
	visitor.wantError("POST", "/api/me/email/code", "", 429, "too_many_emails")
}

func TestEmailLanguages(t *testing.T) {
	pool := testPool(t)
	box := &fakeMail{}
	base := newMailServer(t, pool, box)
	subjects := map[string]string{}
	for _, course := range []string{"pt-hr", "hr-pt", "es-pt", "it-pt", "en-pt", "ja-pt", "fr-pt"} {
		c := newClientAt(t, base, newIP())
		c.do("POST", "/api/auth/signup", fmt.Sprintf(`{"email": %q, "password": "Senha-segura1", "course": %q}`, newEmail(t, pool), course), 201)
		c.do("POST", "/api/me/email/code", "", 200)
		subject := strings.ReplaceAll(box.sent[len(box.sent)-1].Subject, box.code(t), "")
		if same, ok := subjects[subject]; ok {
			t.Errorf("%s has the same subject as %s: %q", course, same, subject)
		}
		subjects[subject] = course
	}
}

func TestEmailNeedsNothingWithoutMail(t *testing.T) {
	pool := testPool(t)
	c, _, _ := unconfirmed(t, pool, newMailServer(t, pool, nil), "Ana")
	wantToConfirm(c, nil)
	c.do("POST", "/api/feed", newPost("bok"), 201)
	c.wantError("POST", "/api/me/email/code", "", 404, "not_found")
	c.wantError("POST", "/api/me/email/confirm", typed("123456"), 404, "not_found")
	c.wantError("PUT", "/api/me/email", creds("ana@example.com", "Senha-segura1"), 404, "not_found")
}
