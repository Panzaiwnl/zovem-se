package httpapi_test

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"zovemse/backend/internal/httpapi"
)

// Behind a proxy every request comes from the same address, so the limit has
// to follow the header. The empty body never reaches the database.
func TestLoginLimitFollowsClientIP(t *testing.T) {
	h := httpapi.New(httpapi.Options{SessionSecret: make([]byte, 32), AuthRateLimit: 2, ClientIPHeader: "X-Client"})
	login := func(ip string) int {
		r := httptest.NewRequest("POST", "/api/auth/login", strings.NewReader(""))
		r.Header.Set("Content-Type", "application/json")
		r.Header.Set("X-Client", ip)
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		return w.Code
	}
	for i, want := range []int{http.StatusBadRequest, http.StatusBadRequest, http.StatusTooManyRequests} {
		if got := login("203.0.113.1"); got != want {
			t.Errorf("attempt %d: got %d, want %d", i+1, got, want)
		}
	}
	if got := login("203.0.113.2"); got != http.StatusBadRequest {
		t.Errorf("another client was blocked too: %d", got)
	}
}
