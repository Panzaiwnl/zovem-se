package httpapi_test

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"

	"zovemse/backend/internal/auth"
	"zovemse/backend/internal/httpapi"
	"zovemse/backend/internal/mail"
)

type fakeMail struct {
	sent []mail.Message
	err  error
}

func (f *fakeMail) Send(_ context.Context, m mail.Message) error {
	f.sent = append(f.sent, m)
	return f.err
}

// secret takes the token out of the link in the last email.
func (f *fakeMail) secret(t *testing.T) string {
	t.Helper()
	if len(f.sent) == 0 {
		t.Fatal("no email was sent")
	}
	_, rest, ok := strings.Cut(f.sent[len(f.sent)-1].Text, "https://site.example/nova-senha#")
	if !ok {
		t.Fatalf("no link in %q", f.sent[len(f.sent)-1].Text)
	}
	return strings.Fields(rest)[0]
}

// newMailServer believes the address in the header, so that each test has its own.
func newMailServer(t *testing.T, pool *pgxpool.Pool, m httpapi.Mailer) string {
	t.Helper()
	srv := httptest.NewServer(httpapi.New(httpapi.Options{
		Pool: pool, SessionSecret: []byte(strings.Repeat("s", 32)), AuthRateLimit: 1000,
		ClientIPHeader: "X-Client", Mail: m, SiteURL: "https://site.example",
	}))
	t.Cleanup(srv.Close)
	return srv.URL
}

type fromIP string

func (ip fromIP) RoundTrip(r *http.Request) (*http.Response, error) {
	r = r.Clone(r.Context())
	r.Header.Set("X-Client", string(ip))
	return http.DefaultTransport.RoundTrip(r)
}

// newIP is an address nobody else in the tests has: the counts are in the database.
func newIP() fromIP {
	id := uuid.New()
	return fromIP(fmt.Sprintf("2001:db8:%x:%x::1", id[:2], id[2:4]))
}

func newClientAt(t *testing.T, base string, ip fromIP) *client {
	c := newClient(t, base)
	c.http.Transport = ip
	return c
}

func passwords(current, password string) string {
	b, _ := json.Marshal(map[string]string{"current": current, "password": password})
	return string(b)
}

func TestWeakPasswordAtSignup(t *testing.T) {
	pool := testPool(t)
	c := newClient(t, newServer(t, pool, 1000))
	c.wantError("POST", "/api/auth/signup", creds(newEmail(t, pool), "Senha123!"), 422, "password_too_common")
	c.wantError("POST", "/api/auth/signup", creds(newEmail(t, pool), "senha-segura"), 422, "password_too_simple")
}

func TestPasswordFromBeforeTheRules(t *testing.T) {
	pool := testPool(t)
	c := newClient(t, newServer(t, pool, 1000))
	email := newEmail(t, pool)
	c.do("POST", "/api/auth/signup", creds(email, "Senha-segura1"), 201)
	if _, err := pool.Exec(t.Context(), "UPDATE users SET password_hash = $1 WHERE email = $2", auth.HashPassword("senha123"), email); err != nil {
		t.Fatal(err)
	}
	c.do("POST", "/api/auth/login", creds(email, "senha123"), 200)
	c.do("PUT", "/api/me/password", passwords("senha123", "Outra-bem-boa2"), 204)
}

func TestChangePassword(t *testing.T) {
	pool := testPool(t)
	base := newMailServer(t, pool, nil)
	email := newEmail(t, pool)
	c, phone := newClientAt(t, base, newIP()), newClientAt(t, base, newIP())
	c.wantError("PUT", "/api/me/password", passwords("a", "b"), 401, "unauthenticated")
	c.do("POST", "/api/auth/signup", creds(email, "Senha-segura1"), 201)
	phone.do("POST", "/api/auth/login", creds(email, "Senha-segura1"), 200)

	c.wantError("PUT", "/api/me/password", passwords("senha-errada", "Outra-bem-boa2"), 403, "wrong_password")
	c.wantError("PUT", "/api/me/password", passwords("Senha-segura1", "Senha123!"), 422, "password_too_common")
	c.wantError("PUT", "/api/me/password", passwords("Senha-segura1", "senha-segura"), 422, "password_too_simple")
	c.wantError("PUT", "/api/me/password", passwords("Senha-segura1", "curta"), 422, "password_too_short")
	phone.do("GET", "/api/me", "", 200)

	c.do("PUT", "/api/me/password", passwords("Senha-segura1", "Outra-bem-boa2"), 204)
	c.do("GET", "/api/me", "", 200)
	phone.wantError("GET", "/api/me", "", 401, "unauthenticated")
	phone.wantError("POST", "/api/auth/login", creds(email, "Senha-segura1"), 401, "invalid_credentials")
	phone.do("POST", "/api/auth/login", creds(email, "Outra-bem-boa2"), 200)
}

func TestLogoutOthers(t *testing.T) {
	pool := testPool(t)
	base := newMailServer(t, pool, nil)
	email, other := newEmail(t, pool), newClientAt(t, base, newIP())
	other.do("POST", "/api/auth/signup", creds(newEmail(t, pool), "Senha-segura1"), 201)
	c, phone := newClientAt(t, base, newIP()), newClientAt(t, base, newIP())
	c.do("POST", "/api/auth/signup", creds(email, "Senha-segura1"), 201)
	phone.do("POST", "/api/auth/login", creds(email, "Senha-segura1"), 200)
	c.do("DELETE", "/api/me/sessions", "", 204)
	c.do("GET", "/api/me", "", 200)
	phone.wantError("GET", "/api/me", "", 401, "unauthenticated")
	other.do("GET", "/api/me", "", 200)
}

func TestLoginLimitPerAccount(t *testing.T) {
	pool := testPool(t)
	base := newMailServer(t, pool, nil)
	email := newEmail(t, pool)
	owner := newClientAt(t, base, newIP())
	owner.do("POST", "/api/auth/signup", creds(email, "Senha-segura1"), 201)

	// The right password forgives the wrong ones before it.
	for range 9 {
		owner.wantError("POST", "/api/auth/login", creds(email, "senha-errada"), 401, "invalid_credentials")
	}
	owner.do("POST", "/api/auth/login", creds(email, "Senha-segura1"), 200)

	// Many at once do not slip past the limit, and an unknown email is no different.
	for _, target := range []string{email, "ninguem-" + uuid.NewString() + "@example.com"} {
		ip := newIP()
		var mu sync.Mutex
		codes := map[int]int{}
		var wg sync.WaitGroup
		for range 20 {
			wg.Add(1)
			go func() {
				defer wg.Done()
				res, err := (&http.Client{Transport: ip}).Post(base+"/api/auth/login", "application/json", strings.NewReader(creds(strings.ToUpper(target), "senha-errada")))
				if err != nil {
					t.Error(err)
					return
				}
				res.Body.Close()
				mu.Lock()
				defer mu.Unlock()
				codes[res.StatusCode]++
			}()
		}
		wg.Wait()
		if codes[401] > 10 || codes[401]+codes[429] != 20 {
			t.Errorf("answers = %v", codes)
		}
		for range 10 {
			res, err := (&http.Client{Transport: ip}).Post(base+"/api/auth/login", "application/json", strings.NewReader(creds(target, "senha-errada")))
			if err != nil {
				t.Fatal(err)
			}
			res.Body.Close()
		}
		// Now not even the right one goes through from there.
		newClientAt(t, base, ip).wantError("POST", "/api/auth/login", creds(target, "Senha-segura1"), 429, "too_many_attempts")
	}
	// The owner, somewhere else, still gets in.
	owner.do("POST", "/api/auth/login", creds(email, "Senha-segura1"), 200)

	// Attempts of days ago do not count, and are cleaned up on the way.
	if _, err := pool.Exec(t.Context(), "INSERT INTO auth_attempts (kind, account_key, client_key, created_at) SELECT 'login', 'old', 'old', now() - interval '2 days' FROM generate_series(1, 20)"); err != nil {
		t.Fatal(err)
	}
	owner.do("POST", "/api/auth/login", creds(email, "Senha-segura1"), 200)
	var old int
	if err := pool.QueryRow(t.Context(), "SELECT count(*) FROM auth_attempts WHERE account_key = 'old'").Scan(&old); err != nil || old != 0 {
		t.Errorf("%d old attempts are left, %v", old, err)
	}

	// Changing address all the time stops too.
	for range 40 {
		res, err := (&http.Client{Transport: newIP()}).Post(base+"/api/auth/login", "application/json", strings.NewReader(creds(email, "senha-errada")))
		if err != nil {
			t.Fatal(err)
		}
		res.Body.Close()
	}
	newClientAt(t, base, newIP()).wantError("POST", "/api/auth/login", creds(email, "senha-errada"), 429, "too_many_attempts")
}

func TestResetPassword(t *testing.T) {
	pool := testPool(t)
	box := &fakeMail{}
	base := newMailServer(t, pool, box)
	email := newEmail(t, pool)
	c, visitor := newClientAt(t, base, newIP()), newClientAt(t, base, newIP())
	c.do("POST", "/api/auth/signup", creds(email, "Senha-segura1"), 201)
	if got := visitor.do("GET", "/api/auth/options", "", 200); got["password_reset"] != true {
		t.Errorf("options = %v", got)
	}
	ask := func(email string) string { b, _ := json.Marshal(map[string]string{"email": email}); return string(b) }
	reset := func(token, password string) string {
		b, _ := json.Marshal(map[string]string{"token": token, "password": password})
		return string(b)
	}

	visitor.wantError("POST", "/api/auth/forgot", ask("nada"), 422, "invalid_email")
	visitor.do("POST", "/api/auth/forgot", ask("ninguem-"+uuid.NewString()+"@example.com"), 204)
	if len(box.sent) != 0 {
		t.Fatalf("sent %v", box.sent)
	}
	visitor.do("POST", "/api/auth/forgot", ask(strings.ToUpper(email)), 204)
	first := box.secret(t)
	if m := box.sent[0]; m.To != email || !strings.Contains(m.HTML, first) || !strings.Contains(m.Subject, "senha") {
		t.Errorf("email = %+v", m)
	}
	// A failure of the service is not told either.
	box.err = errors.New("down")
	visitor.do("POST", "/api/auth/forgot", ask(email), 204)
	box.err = nil
	second := box.secret(t)

	// A bad password does not use the link up.
	visitor.wantError("POST", "/api/auth/reset", reset(second, "Senha123!"), 422, "password_too_common")
	visitor.wantError("POST", "/api/auth/reset", reset(second, "senha-segura"), 422, "password_too_simple")
	visitor.wantError("POST", "/api/auth/reset", reset("inventado", "Outra-bem-boa2"), 422, "invalid_reset")
	visitor.do("POST", "/api/auth/reset", reset(second, "Outra-bem-boa2"), 204)
	for _, used := range []string{first, second} {
		visitor.wantError("POST", "/api/auth/reset", reset(used, "mais-uma-boa"), 422, "invalid_reset")
	}
	c.wantError("GET", "/api/me", "", 401, "unauthenticated")
	c.wantError("POST", "/api/auth/login", creds(email, "Senha-segura1"), 401, "invalid_credentials")
	c.do("POST", "/api/auth/login", creds(email, "Outra-bem-boa2"), 200)

	// The third one is the last of the hour, and the fourth looks the same.
	visitor.do("POST", "/api/auth/forgot", ask(email), 204)
	third := box.secret(t)
	visitor.do("POST", "/api/auth/forgot", ask(email), 204)
	if len(box.sent) != 3 {
		t.Errorf("%d emails were sent", len(box.sent))
	}
	if _, err := pool.Exec(t.Context(), "UPDATE password_resets SET expires_at = now() WHERE user_id = (SELECT id FROM users WHERE email = $1)", email); err != nil {
		t.Fatal(err)
	}
	visitor.wantError("POST", "/api/auth/reset", reset(third, "mais-uma-boa"), 422, "invalid_reset")

	// An hour later it can be asked again, and the links that expired are gone.
	if _, err := pool.Exec(t.Context(), "UPDATE auth_attempts SET created_at = created_at - interval '61 minutes' WHERE kind = 'email'"); err != nil {
		t.Fatal(err)
	}
	visitor.do("POST", "/api/auth/forgot", ask(email), 204)
	var links int
	if err := pool.QueryRow(t.Context(), "SELECT count(*) FROM password_resets WHERE user_id = (SELECT id FROM users WHERE email = $1)", email).Scan(&links); err != nil {
		t.Fatal(err)
	}
	if len(box.sent) != 4 || links != 1 {
		t.Errorf("%d emails and %d links", len(box.sent), links)
	}
	// The fifth is the last of the day, even if the hour allows more.
	visitor.do("POST", "/api/auth/forgot", ask(email), 204)
	visitor.do("POST", "/api/auth/forgot", ask(email), 204)
	if len(box.sent) != 5 {
		t.Errorf("%d emails were sent in a day", len(box.sent))
	}

	// One address cannot ask for everybody.
	greedy := newClientAt(t, base, newIP())
	for range 10 {
		greedy.do("POST", "/api/auth/forgot", ask(uuid.NewString()+"@example.com"), 204)
	}
	greedy.wantError("POST", "/api/auth/forgot", ask(uuid.NewString()+"@example.com"), 429, "too_many_emails")
}

func TestResetIsOffWithoutMail(t *testing.T) {
	c := newClient(t, newMailServer(t, testPool(t), nil))
	if got := c.do("GET", "/api/auth/options", "", 200); got["password_reset"] != false {
		t.Errorf("options = %v", got)
	}
	c.wantError("POST", "/api/auth/forgot", `{"email":"ana@example.com"}`, 404, "not_found")
}

func TestCardLimits(t *testing.T) {
	pool := testPool(t)
	c := newClient(t, newServer(t, pool, 1000))
	email := newEmail(t, pool)
	c.do("POST", "/api/auth/signup", creds(email, "Senha-segura1"), 201)
	first := c.do("POST", "/api/cards", `{"front":"a","translation":"b"}`, 201)
	if _, err := pool.Exec(t.Context(), `INSERT INTO cards (deck_id, front, pronunciation, translation, register, position)
		SELECT $1, 'n' || n, '', 'b', 'neutro', n FROM generate_series(1, 1999) n`, first["deck_id"]); err != nil {
		t.Fatal(err)
	}
	c.wantError("POST", "/api/cards", `{"front":"c","translation":"b"}`, 409, "card_limit")
	path := "/api/cards/" + first["id"].(string)
	c.do("DELETE", path, "", 204)
	second := c.do("POST", "/api/cards", `{"front":"c","translation":"b"}`, 201)
	for range 27 {
		c.do("PUT", "/api/cards/"+second["id"].(string), `{"front":"c","translation":"d"}`, 200)
	}
	c.wantError("POST", "/api/cards", `{"front":"d","translation":"b"}`, 429, "rate_limited")
}
