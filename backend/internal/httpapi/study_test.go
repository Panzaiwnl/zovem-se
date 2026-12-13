package httpapi_test

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/google/uuid"

	"zovemse/backend/internal/httpapi"
)

type answer struct {
	ID     string    `json:"id"`
	CardID string    `json:"card_id"`
	Grade  int       `json:"grade"`
	At     time.Time `json:"client_time"`
}

func newAnswer(card map[string]any, grade int, at time.Time) answer {
	return answer{uuid.NewString(), card["id"].(string), grade, at}
}

func (c *client) submit(answers ...answer) []any {
	c.t.Helper()
	body, _ := json.Marshal(map[string]any{"reviews": answers})
	return c.do("POST", "/api/study/review", string(body), 200)["results"].([]any)
}

// queue returns the queued cards and how many of them are new.
func (c *client) queue(deck string) (cards []map[string]any, fresh int, raw map[string]any) {
	c.t.Helper()
	raw = c.do("GET", "/api/study/queue?deck="+deck, "", 200)
	for _, v := range raw["cards"].([]any) {
		card := v.(map[string]any)
		if card["new"] == true {
			fresh++
		}
		cards = append(cards, card)
	}
	return cards, fresh, raw
}

func newStudent(t *testing.T) *client {
	pool := testPool(t)
	c := newClient(t, newServer(t, pool, 1000))
	c.do("POST", "/api/auth/signup", creds(newEmail(t, pool), "senha-segura"), 201)
	return c
}

func (c *client) deckID(slug string) string {
	c.t.Helper()
	for _, v := range c.do("GET", "/api/decks", "", 200)["decks"].([]any) {
		if d := v.(map[string]any); d["slug"] == slug {
			return d["id"].(string)
		}
	}
	c.t.Fatalf("no deck %s", slug)
	return ""
}

func TestStudySession(t *testing.T) {
	c := newStudent(t)
	c.do("PATCH", "/api/me/settings", `{"new_per_day": 5}`, 200)

	cards, fresh, raw := c.queue("all")
	if len(cards) != 5 || fresh != 5 || raw["new_waiting"].(float64) < 100 || raw["next_due_at"] != nil {
		t.Fatalf("first queue: %d cards, %d new, %v waiting, next %v", len(cards), fresh, raw["new_waiting"], raw["next_due_at"])
	}
	if got, _ := json.Marshal(cards[0]["delays"]); string(got) != "[60,86400,86400,345600]" {
		t.Errorf("delays = %s", got)
	}

	// Two days ago: one "good" (due yesterday) and one "easy" (due in 2 days).
	past := time.Now().Add(-48 * time.Hour)
	first := newAnswer(cards[0], 3, past)
	result := c.submit(first, newAnswer(cards[1], 4, past.Add(time.Second)))
	if len(result) != 2 {
		t.Fatalf("results = %v", result)
	}

	queue, fresh, raw := c.queue("all")
	if queue[0]["id"] != cards[0]["id"] || queue[0]["new"] != false {
		t.Errorf("the overdue card must come first: %v", queue[0])
	}
	if fresh != 5 {
		t.Errorf("answers from another day used up today's limit: %d new", fresh)
	}
	if raw["next_due_at"] == nil {
		t.Error("next_due_at is missing")
	}

	// Sending an answer again changes nothing.
	again := c.submit(first)[0].(map[string]any)
	if again["reps"] != 1.0 || again["interval"] != 1.0 {
		t.Errorf("repeated answer was applied twice: %v", again)
	}

	// "Again" on a new card counts it as seen today and brings it back.
	failed := c.submit(newAnswer(queue[1], 1, time.Now()))[0].(map[string]any)
	if failed["reps"] != 0.0 || failed["ease"] != 2.3 {
		t.Errorf("unexpected state after failing: %v", failed)
	}
	if _, fresh, _ = c.queue("all"); fresh != 4 {
		t.Errorf("%d new cards left, want 4", fresh)
	}

	c.wantError("POST", "/api/study/review", `{"reviews":[]}`, 422, "invalid_reviews")
	body, _ := json.Marshal(map[string]any{"reviews": []answer{newAnswer(queue[2], 5, time.Now())}})
	c.wantError("POST", "/api/study/review", string(body), 422, "invalid_grade")
	if got := c.submit(newAnswer(map[string]any{"id": uuid.NewString()}, 3, time.Now())); len(got) != 0 {
		t.Errorf("answer to a missing card: %v", got)
	}
	c.wantError("GET", "/api/study/queue?deck="+uuid.NewString(), "", 404, "deck_not_found")
	c.wantError("GET", "/api/study/preview/"+uuid.NewString(), "", 404, "card_not_found")
}

func TestResetToday(t *testing.T) {
	c := newStudent(t)
	cards, _, _ := c.queue("all")
	c.submit(newAnswer(cards[0], 3, time.Now().Add(-48*time.Hour)))

	// Answer the known card twice and a new one once, all today.
	c.submit(newAnswer(cards[0], 1, time.Now()), newAnswer(cards[1], 3, time.Now()))
	c.submit(newAnswer(cards[0], 4, time.Now()))
	if _, fresh, _ := c.queue("all"); fresh != 19 {
		t.Fatalf("%d new cards, want 19", fresh)
	}

	c.do("POST", "/api/study/reset-today", "", 204)
	queue, fresh, _ := c.queue("all")
	if fresh != 20 {
		t.Errorf("%d new cards after undoing, want 20", fresh)
	}
	if queue[0]["id"] != cards[0]["id"] || queue[0]["new"] != false {
		t.Fatalf("the card from before today must be due again: %v", queue[0])
	}
	// Second hit: three days. It proves reps and interval were restored.
	if got, _ := json.Marshal(queue[0]["delays"]); string(got) != "[60,103680,259200,285120]" {
		t.Errorf("delays after undoing = %s", got)
	}
}

func TestResetDeck(t *testing.T) {
	c := newStudent(t)
	c.do("PATCH", "/api/me/settings", `{"new_per_day": 3}`, 200)
	deck := c.deckID("cumprimentos")
	cards, _, _ := c.queue(deck)
	if len(cards) != 3 {
		t.Fatalf("%d cards, want the daily limit of 3", len(cards))
	}
	for _, card := range cards {
		c.submit(newAnswer(card, 3, time.Now()))
	}
	if left, _, _ := c.queue(deck); len(left) != 0 {
		t.Fatalf("%d cards left after the limit", len(left))
	}

	c.do("POST", "/api/decks/"+deck+"/reset", "", 204)
	all, fresh, raw := c.queue(deck)
	if len(all) < 20 || fresh != len(all) || raw["new_waiting"] != 0.0 {
		t.Errorf("after restarting: %d cards, %d new, %v waiting", len(all), fresh, raw["new_waiting"])
	}

	// Undoing the day must not bring back what the restart erased.
	c.do("POST", "/api/study/reset-today", "", 204)
	if _, fresh, _ := c.queue(deck); fresh != len(all) {
		t.Errorf("%d new cards after undoing, want %d", fresh, len(all))
	}
	c.wantError("POST", "/api/decks/"+uuid.NewString()+"/reset", "", 404, "deck_not_found")
}

// fakeVoice counts how many phrases were generated.
type fakeVoice struct{ calls int }

func (f *fakeVoice) Voice(language string) (string, bool) { return "test-" + language, true }

func (f *fakeVoice) Synthesize(_ context.Context, _, text string, rate int) ([]byte, error) {
	f.calls++
	return fmt.Appendf(nil, "%s at %d", text, rate), nil
}

func TestSpeakCard(t *testing.T) {
	pool := testPool(t)
	if _, err := pool.Exec(t.Context(), `DELETE FROM tts_cache WHERE voice LIKE 'test-%'`); err != nil {
		t.Fatal(err)
	}
	voice := &fakeVoice{}
	srv := httptest.NewServer(httpapi.New(httpapi.Options{
		Pool: pool, SessionSecret: make([]byte, 32), AuthRateLimit: 1000, Voice: voice,
	}))
	defer srv.Close()
	c := newClient(t, srv.URL)
	c.wantError("GET", "/api/tts?card="+uuid.NewString(), "", 401, "unauthenticated")
	c.do("POST", "/api/auth/signup", creds(newEmail(t, pool), "senha-segura"), 201)

	cards, _, _ := c.queue("all") // the first card has its own text for the voice
	path := "/api/tts?card=" + cards[0]["id"].(string)
	for range 2 {
		res, err := c.http.Get(srv.URL + path + "&rate=0.7")
		if err != nil {
			t.Fatal(err)
		}
		audio, _ := io.ReadAll(res.Body)
		res.Body.Close()
		if want := cards[0]["speak_text"].(string) + " at 70"; string(audio) != want || res.Header.Get("Content-Type") != "audio/mpeg" {
			t.Errorf("got %q, want %q", audio, want)
		}
	}
	if voice.calls != 1 {
		t.Errorf("generated %d times, want 1", voice.calls)
	}
	c.wantError("GET", path+"&rate=9", "", 422, "invalid_speech_rate")
	c.wantError("GET", "/api/tts?card="+uuid.NewString(), "", 404, "card_not_found")
}
