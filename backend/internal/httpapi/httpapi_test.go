package httpapi_test

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/cookiejar"
	"net/http/httptest"
	"net/url"
	"os"
	"strings"
	"testing"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"

	"zovemse/backend/db"
	"zovemse/backend/internal/config"
	"zovemse/backend/internal/httpapi"
)

// testPool connects to the test database, or skips the test without one.
func testPool(t *testing.T) *pgxpool.Pool {
	t.Helper()
	if err := config.LoadDotEnv(); err != nil {
		t.Fatal(err)
	}
	dsn := os.Getenv("TEST_DATABASE_URL")
	if dsn == "" {
		t.Skip("TEST_DATABASE_URL is not set")
	}
	if dsn == os.Getenv("DATABASE_URL") {
		t.Fatal("TEST_DATABASE_URL must not be the app database")
	}
	pool, err := pgxpool.New(t.Context(), dsn)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	if _, err := db.Migrate(t.Context(), pool); err != nil {
		t.Fatal(err)
	}
	return pool
}

type client struct {
	t    *testing.T
	base string
	http *http.Client
}

func newServer(t *testing.T, pool *pgxpool.Pool, rateLimit int) string {
	t.Helper()
	srv := httptest.NewServer(httpapi.New(httpapi.Options{
		Pool:          pool,
		SessionSecret: []byte(strings.Repeat("s", 32)),
		AuthRateLimit: rateLimit,
	}))
	t.Cleanup(srv.Close)
	return srv.URL
}

func newClient(t *testing.T, base string) *client {
	jar, _ := cookiejar.New(nil)
	return &client{t: t, base: base, http: &http.Client{Jar: jar}}
}

// do sends the request, checks the status and returns the decoded body.
func (c *client) do(method, path, body string, wantStatus int) map[string]any {
	c.t.Helper()
	req, err := http.NewRequest(method, c.base+path, strings.NewReader(body))
	if err != nil {
		c.t.Fatal(err)
	}
	if body != "" {
		req.Header.Set("Content-Type", "application/json")
	}
	res, err := c.http.Do(req)
	if err != nil {
		c.t.Fatal(err)
	}
	defer res.Body.Close()
	raw, _ := io.ReadAll(res.Body)
	if res.StatusCode != wantStatus {
		c.t.Fatalf("%s %s: status %d, want %d: %s", method, path, res.StatusCode, wantStatus, raw)
	}
	out := map[string]any{}
	if len(raw) > 0 {
		if err := json.Unmarshal(raw, &out); err != nil {
			c.t.Fatalf("%s %s: not JSON: %s", method, path, raw)
		}
	}
	return out
}

func (c *client) wantError(method, path, body string, status int, code string) {
	c.t.Helper()
	out := c.do(method, path, body, status)
	detail, _ := out["error"].(map[string]any)
	if detail["code"] != code || detail["message"] == "" {
		c.t.Errorf("%s %s: got %v, want code %q", method, path, out, code)
	}
}

// newEmail returns a unique address and deletes its account afterwards.
func newEmail(t *testing.T, pool *pgxpool.Pool) string {
	email := fmt.Sprintf("test-%s@example.com", uuid.NewString())
	t.Cleanup(func() {
		if _, err := pool.Exec(context.Background(), "DELETE FROM users WHERE email = $1", email); err != nil {
			t.Error(err)
		}
	})
	return email
}

func creds(email, password string) string {
	b, _ := json.Marshal(map[string]string{"email": email, "password": password})
	return string(b)
}

func TestAccountFlow(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	email := newEmail(t, pool)
	c := newClient(t, base)

	c.wantError("GET", "/api/me", "", 401, "unauthenticated")
	c.wantError("POST", "/api/auth/signup", creds("nada", "senha-segura"), 422, "invalid_email")
	c.wantError("POST", "/api/auth/signup", creds(email, "curta"), 422, "password_too_short")

	c.do("POST", "/api/auth/signup", creds(strings.ToUpper(email), "senha-segura"), 201)
	me := c.do("GET", "/api/me", "", 200)
	if me["email"] != email {
		t.Errorf("email = %v", me["email"])
	}
	settings := me["settings"].(map[string]any)
	if settings["language_code"] != "hr" || settings["new_per_day"] != 20.0 ||
		settings["show_profanity"] != false || settings["auto_speak"] != true || settings["speech_rate"] != 1.0 {
		t.Errorf("unexpected defaults: %v", settings)
	}

	// The old token must stop working on the server, not only in the browser.
	stolen := newClient(t, base)
	stolen.http.Jar.SetCookies(mustURL(t, base), c.http.Jar.Cookies(mustURL(t, base)))
	stolen.do("GET", "/api/me", "", 200)
	c.do("POST", "/api/auth/logout", "", 204)
	c.wantError("GET", "/api/me", "", 401, "unauthenticated")
	stolen.wantError("GET", "/api/me", "", 401, "unauthenticated")

	c.wantError("POST", "/api/auth/signup", creds(email, "senha-segura"), 409, "email_taken")
	c.wantError("POST", "/api/auth/login", creds(email, "senha-errada"), 401, "invalid_credentials")
	c.wantError("POST", "/api/auth/login", creds("ninguem@example.com", "senha-segura"), 401, "invalid_credentials")
	c.do("POST", "/api/auth/login", creds(email, "senha-segura"), 200)
	c.do("GET", "/api/me", "", 200)
}

func TestSettings(t *testing.T) {
	pool := testPool(t)
	c := newClient(t, newServer(t, pool, 1000))
	c.do("POST", "/api/auth/signup", creds(newEmail(t, pool), "senha-segura"), 201)

	got := c.do("PATCH", "/api/me/settings", `{"new_per_day": 5, "show_profanity": true}`, 200)
	if got["new_per_day"] != 5.0 || got["show_profanity"] != true || got["auto_speak"] != true {
		t.Errorf("unexpected settings: %v", got)
	}
	// false and 0 are values, not "absent".
	got = c.do("PATCH", "/api/me/settings", `{"new_per_day": 0, "show_profanity": false, "theme": "dark"}`, 200)
	if got["new_per_day"] != 0.0 || got["show_profanity"] != false || got["theme"] != "dark" {
		t.Errorf("unexpected settings: %v", got)
	}

	c.wantError("PATCH", "/api/me/settings", `{"new_per_day": -1}`, 422, "invalid_new_per_day")
	c.wantError("PATCH", "/api/me/settings", `{"speech_rate": 3}`, 422, "invalid_speech_rate")
	c.wantError("PATCH", "/api/me/settings", `{"theme": "roxo"}`, 422, "invalid_theme")
	c.wantError("PATCH", "/api/me/settings", `{"language_code": "xx"}`, 422, "invalid_language")
	c.wantError("PATCH", "/api/me/settings", `{"nope": 1}`, 400, "invalid_json")
	c.wantError("GET", "/api/nope", "", 404, "not_found")
}

func TestAuthRateLimit(t *testing.T) {
	c := newClient(t, newServer(t, testPool(t), 2))
	body := creds("ninguem@example.com", "senha-segura")
	c.wantError("POST", "/api/auth/login", body, 401, "invalid_credentials")
	c.wantError("POST", "/api/auth/login", body, 401, "invalid_credentials")
	c.wantError("POST", "/api/auth/login", body, 429, "rate_limited")
}

func TestCrossOriginIsBlocked(t *testing.T) {
	base := newServer(t, testPool(t), 1000)
	req, _ := http.NewRequest("POST", base+"/api/auth/logout", nil)
	req.Header.Set("Origin", "https://evil.example")
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	if res.StatusCode != http.StatusForbidden {
		t.Errorf("status = %d, want 403", res.StatusCode)
	}
}

func TestSeed(t *testing.T) {
	pool := testPool(t)
	for slug, want := range map[string]int{"letras": 8, "cumprimentos": 22} {
		var got int
		err := pool.QueryRow(t.Context(), `SELECT count(*) FROM cards c JOIN decks d ON d.id = c.deck_id
			WHERE d.owner_id IS NULL AND d.slug = $1 AND NOT c.native_reviewed`, slug).Scan(&got)
		if err != nil || got != want {
			t.Errorf("%s: %d cards, want %d (%v)", slug, got, want, err)
		}
	}
}

// Without RLS, Supabase would expose a table through its public API.
func TestEveryTableHasRLS(t *testing.T) {
	rows, err := testPool(t).Query(t.Context(),
		"SELECT relname FROM pg_class WHERE relnamespace = 'public'::regnamespace AND relkind IN ('r', 'p') AND NOT relrowsecurity")
	if err != nil {
		t.Fatal(err)
	}
	defer rows.Close()
	for rows.Next() {
		var name string
		if err := rows.Scan(&name); err != nil {
			t.Fatal(err)
		}
		t.Errorf("table %s has no row level security", name)
	}
	if err := rows.Err(); err != nil {
		t.Fatal(err)
	}
}

func mustURL(t *testing.T, raw string) *url.URL {
	t.Helper()
	u, err := url.Parse(raw)
	if err != nil {
		t.Fatal(err)
	}
	return u
}
