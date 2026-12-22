package httpapi_test

import (
	"fmt"
	"net/http"
	"testing"
)

func TestLetterIsForOneAccount(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)

	signup := func() (*client, string) {
		email := newEmail(t, pool)
		c := newClient(t, base)
		c.do("POST", "/api/auth/signup", fmt.Sprintf(`{"email":%q,"password":"Senha-segura1","course":"pt-hr"}`, email), http.StatusCreated)
		return c, email
	}
	hers, email := signup()
	other, _ := signup()

	if _, err := pool.Exec(t.Context(), `INSERT INTO letters (user_id, body) SELECT id, '{"title": "Bok"}' FROM users WHERE email = $1`, email); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(t.Context(), `INSERT INTO letter_photos (user_id, name, webp) SELECT id, 'one', 'x' FROM users WHERE email = $1`, email); err != nil {
		t.Fatal(err)
	}

	me := hers.do("GET", "/api/me", "", http.StatusOK)
	if me["letter"] != true || me["settings"].(map[string]any)["course_code"] != "hr-pt" {
		t.Errorf("me = %v, want the letter and the course in Croatian", me)
	}
	if got := hers.do("GET", "/api/letter", "", http.StatusOK); got["title"] != "Bok" {
		t.Errorf("letter = %v", got)
	}
	res, err := hers.http.Get(base + "/api/letter/photos/one")
	if err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	if res.StatusCode != http.StatusOK || res.Header.Get("Content-Type") != "image/webp" || res.Header.Get("Cache-Control") != "no-store" {
		t.Errorf("photo: %d %v", res.StatusCode, res.Header)
	}
	hers.wantError("GET", "/api/letter/photos/two", "", http.StatusNotFound, "not_found")

	if me := other.do("GET", "/api/me", "", http.StatusOK); me["letter"] != nil {
		t.Errorf("me = %v, want no letter", me)
	}
	other.wantError("GET", "/api/letter", "", http.StatusNotFound, "not_found")
	other.wantError("GET", "/api/letter/photos/one", "", http.StatusNotFound, "not_found")
	newClient(t, base).wantError("GET", "/api/letter/photos/one", "", http.StatusUnauthorized, "unauthenticated")
}
