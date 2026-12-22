package httpapi_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"image"
	"image/jpeg"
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
	if err := db.SyncContent(t.Context(), pool); err != nil {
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
	c.wantError("POST", "/api/auth/signup", creds("nada", "Senha-segura1"), 422, "invalid_email")
	c.wantError("POST", "/api/auth/signup", creds(email, "curta"), 422, "password_too_short")

	c.do("POST", "/api/auth/signup", creds(strings.ToUpper(email), "Senha-segura1"), 201)
	me := c.do("GET", "/api/me", "", 200)
	if me["email"] != email {
		t.Errorf("email = %v", me["email"])
	}
	settings := me["settings"].(map[string]any)
	if settings["course_code"] != "pt-hr" || settings["new_per_day"] != 20.0 ||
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

	c.wantError("POST", "/api/auth/signup", creds(email, "Senha-segura1"), 409, "email_taken")
	c.wantError("POST", "/api/auth/login", creds(email, "senha-errada"), 401, "invalid_credentials")
	c.wantError("POST", "/api/auth/login", creds("ninguem@example.com", "Senha-segura1"), 401, "invalid_credentials")
	c.do("POST", "/api/auth/login", creds(email, "Senha-segura1"), 200)
	c.do("GET", "/api/me", "", 200)
}

func TestSettings(t *testing.T) {
	pool := testPool(t)
	c := newClient(t, newServer(t, pool, 1000))
	c.do("POST", "/api/auth/signup", creds(newEmail(t, pool), "Senha-segura1"), 201)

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
	c.wantError("PATCH", "/api/me/settings", `{"course_code": "xx"}`, 422, "unknown_course")
	c.wantError("PATCH", "/api/me/settings", `{"nope": 1}`, 400, "invalid_json")
	c.wantError("GET", "/api/nope", "", 404, "not_found")
}

func TestProfile(t *testing.T) {
	pool := testPool(t)
	c := newClient(t, newServer(t, pool, 1000))
	c.do("POST", "/api/auth/signup", creds(newEmail(t, pool), "Senha-segura1"), 201)

	got := c.do("GET", "/api/me", "", 200)["settings"].(map[string]any)
	if got["display_name"] != "" || got["avatar"] != "" || got["reason"] != "" || got["daily_goal"] != nil {
		t.Errorf("unexpected defaults: %v", got)
	}
	got = c.do("PATCH", "/api/me/settings", `{"display_name": "  Ana   Maria ", "avatar": "kat", "avatar_color": "blue", "reason": "travel", "daily_goal": 30}`, 200)
	if got["display_name"] != "Ana Maria" || got["avatar"] != "kat" || got["avatar_color"] != "blue" ||
		got["reason"] != "travel" || got["daily_goal"] != 30.0 {
		t.Errorf("unexpected profile: %v", got)
	}
	// Taking the name back leaves the rest as it was.
	got = c.do("PATCH", "/api/me/settings", `{"display_name": ""}`, 200)
	if got["display_name"] != "" || got["avatar"] != "kat" {
		t.Errorf("unexpected profile: %v", got)
	}

	c.wantError("PATCH", "/api/me/settings", `{"display_name": "`+strings.Repeat("a", 41)+`"}`, 422, "invalid_name")
	c.wantError("PATCH", "/api/me/settings", `{"avatar": "ninguem"}`, 422, "invalid_profile")
	c.wantError("PATCH", "/api/me/settings", `{"avatar_color": "#fff"}`, 422, "invalid_profile")
	c.wantError("PATCH", "/api/me/settings", `{"reason": "outro"}`, 422, "invalid_profile")
	c.wantError("PATCH", "/api/me/settings", `{"daily_goal": 0}`, 422, "invalid_daily_goal")
}

func TestProfilePhoto(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	c := newClient(t, base)
	c.do("POST", "/api/auth/signup", creds(newEmail(t, pool), "Senha-segura1"), 201)
	other := newClient(t, base)
	other.do("POST", "/api/auth/signup", creds(newEmail(t, pool), "Senha-segura1"), 201)

	send := func(method, kind string, body []byte, etag string) (*http.Response, []byte) {
		t.Helper()
		req, err := http.NewRequest(method, base+"/api/me/photo", bytes.NewReader(body))
		if err != nil {
			t.Fatal(err)
		}
		req.Header.Set("Content-Type", kind)
		req.Header.Set("If-None-Match", etag)
		res, err := c.http.Do(req)
		if err != nil {
			t.Fatal(err)
		}
		defer res.Body.Close()
		raw, _ := io.ReadAll(res.Body)
		return res, raw
	}
	version := func() any {
		t.Helper()
		return c.do("GET", "/api/me", "", 200)["settings"].(map[string]any)["avatar_photo"]
	}

	var photo bytes.Buffer
	if err := jpeg.Encode(&photo, image.NewGray(image.Rect(0, 0, 256, 256)), nil); err != nil {
		t.Fatal(err)
	}
	c.wantError("GET", "/api/me/photo", "", 404, "not_found")
	if res, raw := send("PUT", "image/jpeg", photo.Bytes(), ""); res.StatusCode != 200 {
		t.Fatalf("status %d: %s", res.StatusCode, raw)
	}
	first := version()
	if first == nil {
		t.Error("the account does not say that it has a photo")
	}
	res, raw := send("GET", "", nil, "")
	if _, err := jpeg.Decode(bytes.NewReader(raw)); err != nil || res.Header.Get("Content-Type") != "image/jpeg" {
		t.Errorf("not a photo: %v, %v", err, res.Header)
	}
	if res, _ := send("GET", "", nil, res.Header.Get("ETag")); res.StatusCode != 304 {
		t.Errorf("status %d for a photo the browser has", res.StatusCode)
	}
	// Nobody else gets it.
	other.wantError("GET", "/api/me/photo", "", 404, "not_found")
	newClient(t, base).wantError("GET", "/api/me/photo", "", 401, "unauthenticated")

	// Another one takes its place, and a bad one does not.
	send("PUT", "image/jpeg", photo.Bytes(), "")
	second := version()
	if second == first {
		t.Error("the new photo looks like the old one")
	}
	for _, bad := range []struct {
		kind   string
		body   []byte
		status int
	}{
		{"image/png", photo.Bytes(), 415},
		{"image/jpeg", []byte("nada"), 422},
		{"image/jpeg", make([]byte, 101<<10), 413},
	} {
		if res, raw := send("PUT", bad.kind, bad.body, ""); res.StatusCode != bad.status {
			t.Errorf("status %d, want %d: %s", res.StatusCode, bad.status, raw)
		}
	}
	if version() != second {
		t.Error("a bad photo changed the one that was there")
	}

	if got := c.do("DELETE", "/api/me/photo", "", 200); got["avatar_photo"] != nil {
		t.Errorf("the photo is still there: %v", got)
	}
	c.wantError("GET", "/api/me/photo", "", 404, "not_found")
}

func TestAuthRateLimit(t *testing.T) {
	c := newClient(t, newServer(t, testPool(t), 2))
	body := creds("ninguem@example.com", "Senha-segura1")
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

func TestCoursesAndDecks(t *testing.T) {
	pool := testPool(t)
	c := newClient(t, newServer(t, pool, 1000))

	courses := c.do("GET", "/api/courses", "", 200)["courses"].([]any)
	if len(courses) != 13 {
		t.Fatalf("got %d courses, want 13", len(courses))
	}
	// The courses of Turin only have the phrases of their story so far.
	for _, raw := range courses {
		if course := raw.(map[string]any); course["sample"] == nil || course["card_count"].(float64) < 50 {
			t.Errorf("incomplete course: %v", course)
		}
	}

	email := newEmail(t, pool)
	c.wantError("GET", "/api/decks", "", 401, "unauthenticated")
	c.wantError("POST", "/api/auth/signup", `{"email":"`+email+`","password":"Senha-segura1","course":"xx"}`, 422, "unknown_course")
	me := c.do("POST", "/api/auth/signup", `{"email":"`+email+`","password":"Senha-segura1","course":"es-pt"}`, 201)
	if me["settings"].(map[string]any)["course_code"] != "es-pt" {
		t.Errorf("signup ignored the course: %v", me)
	}

	// Without ?course= the list follows the user's settings.
	decks := c.do("GET", "/api/decks", "", 200)["decks"].([]any)
	var swearing map[string]any
	for _, raw := range decks {
		if d := raw.(map[string]any); d["slug"] == "xingamentos" {
			swearing = d
		}
	}
	if swearing == nil || swearing["name"] != "Puteadas livianas" {
		t.Fatalf("unexpected decks: %v", decks)
	}

	path := "/api/decks/" + swearing["id"].(string) + "/cards"
	hidden := c.do("GET", path, "", 200)
	if len(hidden["cards"].([]any)) != int(swearing["card_count"].(float64)) || hidden["hidden_count"] == 0.0 {
		t.Errorf("swear words must be hidden by default: %v", hidden)
	}
	for _, raw := range hidden["cards"].([]any) {
		if card := raw.(map[string]any); card["profanity_level"].(float64) >= 2 {
			t.Errorf("leaked %v", card["front"])
		}
	}
	c.do("PATCH", "/api/me/settings", `{"show_profanity": true}`, 200)
	if all := c.do("GET", path, "", 200); all["hidden_count"] != 0.0 {
		t.Errorf("hidden_count = %v after turning profanity on", all["hidden_count"])
	}

	c.wantError("GET", "/api/decks?course=xx", "", 422, "unknown_course")
	c.wantError("GET", "/api/decks/nope/cards", "", 404, "deck_not_found")
	c.wantError("GET", "/api/decks/"+uuid.NewString()+"/cards", "", 404, "deck_not_found")
}

// Syncing again must not touch anything, or cards would look edited.
func TestSyncContentIsIdempotent(t *testing.T) {
	pool := testPool(t)
	snapshot := func() (n int, last string) {
		err := pool.QueryRow(t.Context(), "SELECT count(*), max(updated_at)::text FROM cards").Scan(&n, &last)
		if err != nil {
			t.Fatal(err)
		}
		return n, last
	}
	n, last := snapshot()
	if err := db.SyncContent(t.Context(), pool); err != nil {
		t.Fatal(err)
	}
	if n2, last2 := snapshot(); n2 != n || last2 != last {
		t.Errorf("second sync changed cards: %d %s -> %d %s", n, last, n2, last2)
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
