package mail

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestSend(t *testing.T) {
	status := http.StatusOK
	var got map[string]any
	var key, path, agent string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		key, path, agent = r.Header.Get("Authorization"), r.URL.Path, r.Header.Get("User-Agent")
		_ = json.NewDecoder(r.Body).Decode(&got)
		w.WriteHeader(status)
		_, _ = w.Write([]byte(`{"message":"ana@example.com is not allowed"}`))
	}))
	defer srv.Close()
	r, err := NewResend("secret", "zovem se <oi@example.com>", srv.URL)
	if err != nil {
		t.Fatal(err)
	}
	m := Message{To: "ana@example.com", Subject: "Oi", HTML: "<p>Oi</p>", Text: "Oi"}
	if err := r.Send(t.Context(), m); err != nil {
		t.Fatal(err)
	}
	if key != "Bearer secret" || path != "/emails" || agent != "flashcards" || got["to"].([]any)[0] != m.To || got["html"] != m.HTML || got["text"] != m.Text {
		t.Errorf("sent %v to %s", got, path)
	}
	status = http.StatusForbidden
	if err := r.Send(t.Context(), m); err == nil || strings.Contains(err.Error(), "ana") || strings.Contains(err.Error(), "secret") {
		t.Errorf("unexpected error: %v", err)
	}
}

func TestSettings(t *testing.T) {
	if _, err := NewResend("", "oi@example.com", ""); err == nil {
		t.Error("no key was accepted")
	}
	if _, err := NewResend("secret", "nobody", ""); err == nil {
		t.Error("a bad address was accepted")
	}
	for raw, want := range map[string]string{
		"https://example.com/": "https://example.com", "http://localhost:5174": "http://localhost:5174",
		"http://example.com": "", "example.com": "", "": "", "https://a@example.com": "", "https://example.com/x": "", "javascript:alert(1)": "",
	} {
		if got, err := SiteURL(raw); got != want || (err == nil) != (want != "") {
			t.Errorf("%q gave %q, %v", raw, got, err)
		}
	}
}
