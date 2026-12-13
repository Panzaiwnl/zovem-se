package tts

import (
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestAzureSynthesize(t *testing.T) {
	var got *http.Request
	var body string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		raw, _ := io.ReadAll(r.Body)
		got, body = r, string(raw)
		io.WriteString(w, "mp3")
	}))
	defer srv.Close()

	a, err := NewAzure("secret", "brazilsouth")
	if err != nil {
		t.Fatal(err)
	}
	a.url = srv.URL
	voice, _ := a.Voice("hr")
	audio, err := a.Synthesize(t.Context(), voice, `č & <break/> "čaj"`, 70)
	if err != nil || string(audio) != "mp3" {
		t.Fatalf("got %q, %v", audio, err)
	}
	if got.Header.Get("Ocp-Apim-Subscription-Key") != "secret" {
		t.Error("the key was not sent")
	}
	for _, want := range []string{`xml:lang="hr-HR"`, `name="hr-HR-GabrijelaNeural"`, `rate="-30%"`, `č &amp; &lt;break/&gt;`} {
		if !strings.Contains(body, want) {
			t.Errorf("%s is missing from %s", want, body)
		}
	}
}

func TestAzureErrors(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusUnauthorized)
	}))
	defer srv.Close()
	a, _ := NewAzure("secret", "brazilsouth")
	a.url = srv.URL
	_, err := a.Synthesize(t.Context(), "hr-HR-GabrijelaNeural", "bok", 100)
	if err == nil || strings.Contains(err.Error(), "secret") {
		t.Errorf("unexpected error: %v", err)
	}
	if _, ok := a.Voice("xx"); ok {
		t.Error("found a voice for an unknown language")
	}
	for _, region := range []string{"", "evil.com/", "Brazil South"} {
		if _, err := NewAzure("secret", region); err == nil {
			t.Errorf("region %q was accepted", region)
		}
	}
}

func TestSpeakWithoutProvider(t *testing.T) {
	s := NewService(nil, nil)
	if _, err := s.Speak(t.Context(), "hr", "a phrase nobody recorded", 100); err != ErrUnavailable {
		t.Errorf("got %v", err)
	}
	speech, err := s.Speak(t.Context(), "hr", "Bok", 70)
	if err != nil || len(speech.MP3) < 1000 || speech.RatePercent != 100 || !speech.Recorded {
		t.Errorf("recording: %d bytes at %d%%, %v", len(speech.MP3), speech.RatePercent, err)
	}
}
