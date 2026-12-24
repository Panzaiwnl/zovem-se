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
	"zovemse/backend/internal/tts"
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
	c.do("POST", "/api/auth/signup", creds(newEmail(t, pool), "Senha-segura1"), 201)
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

// lesson finishes the lesson of a deck, so its cards can be studied, and returns the deck.
func (c *client) lesson(slug string) string {
	c.t.Helper()
	deck := c.deckID(slug)
	c.do("POST", "/api/decks/"+deck+"/lesson", "", 204)
	return deck
}

func TestStudySession(t *testing.T) {
	c := newStudent(t)

	// There is no daily limit: every new card of the lesson comes at once.
	deck := c.lesson("cumprimentos")
	cards, total, raw := c.queue(deck)
	if len(cards) < 20 || total != len(cards) || raw["next_due_at"] != nil {
		t.Fatalf("first queue: %d cards, %d new, next %v", len(cards), total, raw["next_due_at"])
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

	queue, fresh, raw := c.queue(deck)
	if queue[0]["id"] != cards[0]["id"] || queue[0]["new"] != false {
		t.Errorf("the overdue card must come first: %v", queue[0])
	}
	if fresh != total-2 {
		t.Errorf("%d new cards, want %d", fresh, total-2)
	}
	if raw["next_due_at"] == nil {
		t.Error("next_due_at is missing")
	}

	// Sending an answer again changes nothing.
	again := c.submit(first)[0].(map[string]any)
	if again["reps"] != 1.0 || again["interval"] != 1.0 {
		t.Errorf("repeated answer was applied twice: %v", again)
	}

	// "Again" on a new card removes it from new cards and brings it back.
	failed := c.submit(newAnswer(queue[1], 1, time.Now()))[0].(map[string]any)
	if failed["reps"] != 0.0 || failed["ease"] != 2.3 {
		t.Errorf("unexpected state after failing: %v", failed)
	}
	if _, fresh, _ = c.queue(deck); fresh != total-3 {
		t.Errorf("%d new cards left, want %d", fresh, total-3)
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
	deck := c.lesson("cumprimentos")
	cards, total, _ := c.queue(deck)
	c.submit(newAnswer(cards[0], 3, time.Now().Add(-48*time.Hour)))

	// Answer the known card twice and a new one once, all today.
	c.submit(newAnswer(cards[0], 1, time.Now()), newAnswer(cards[1], 3, time.Now()))
	c.submit(newAnswer(cards[0], 4, time.Now()))
	if _, fresh, _ := c.queue(deck); fresh != total-2 {
		t.Fatalf("%d new cards, want %d", fresh, total-2)
	}

	c.do("POST", "/api/study/reset-today", "", 204)
	queue, fresh, _ := c.queue(deck)
	if fresh != total-1 {
		t.Errorf("%d new cards after undoing, want %d", fresh, total-1)
	}
	if queue[0]["id"] != cards[0]["id"] || queue[0]["new"] != false {
		t.Fatalf("the card from before today must be due again: %v", queue[0])
	}
	// Second hit: three days. It proves reps and interval were restored.
	if got, _ := json.Marshal(queue[0]["delays"]); string(got) != "[60,103680,259200,285120]" {
		t.Errorf("delays after undoing = %s", got)
	}
}

func TestCardsWaitForTheirLesson(t *testing.T) {
	c := newStudent(t)
	deck := c.deckID("cumprimentos")
	if cards, _, _ := c.queue("all"); len(cards) != 0 {
		t.Fatalf("daily review before any lesson: %d cards", len(cards))
	}
	if cards, _, _ := c.queue(deck); len(cards) != 0 {
		t.Fatalf("deck before its lesson: %d cards", len(cards))
	}
	if lessonDone(c, deck) {
		t.Fatal("lesson done before it was done")
	}

	// After the lesson, its cards and only them come up as new.
	c.lesson("cumprimentos")
	c.lesson("cumprimentos") // twice is harmless
	cards, fresh, _ := c.queue("all")
	if len(cards) < 20 || fresh != len(cards) || !lessonDone(c, deck) {
		t.Fatalf("after the lesson: %d cards, %d new", len(cards), fresh)
	}
	for _, card := range cards {
		if card["deck_id"] != deck {
			t.Fatalf("card of another deck: %v", card)
		}
	}
	c.wantError("POST", "/api/decks/"+uuid.NewString()+"/lesson", "", 404, "deck_not_found")
}

func lessonDone(c *client, deck string) bool {
	c.t.Helper()
	for _, v := range c.do("GET", "/api/decks", "", 200)["decks"].([]any) {
		if d := v.(map[string]any); d["id"] == deck {
			return d["lesson_done"] == true
		}
	}
	return false
}

func TestResetDeck(t *testing.T) {
	c := newStudent(t)
	deck := c.lesson("cumprimentos")
	cards, _, _ := c.queue(deck)
	if len(cards) < 20 {
		t.Fatalf("%d cards, want the whole deck", len(cards))
	}
	for _, card := range cards {
		c.submit(newAnswer(card, 4, time.Now()))
	}
	if left, _, _ := c.queue(deck); len(left) != 0 {
		t.Fatalf("%d cards left after answering the whole deck", len(left))
	}

	c.do("POST", "/api/decks/"+deck+"/reset", "", 204)
	all, fresh, _ := c.queue(deck)
	if len(all) != len(cards) || fresh != len(all) {
		t.Errorf("after restarting: %d cards, %d new", len(all), fresh)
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

func (f *fakeVoice) Voice(speaker tts.Speaker, language string) (string, bool) {
	return "test-" + string(speaker) + "-" + language, true
}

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
	c.do("POST", "/api/auth/signup", creds(newEmail(t, pool), "Senha-segura1"), 201)

	// Official cards are recorded. The ones people write are not.
	card := c.do("POST", "/api/cards", `{"front":"Moja rečenica","translation":"Minha frase"}`, 201)
	path := "/api/tts?card=" + card["id"].(string)
	for range 2 {
		res, err := c.http.Get(srv.URL + path + "&rate=0.7")
		if err != nil {
			t.Fatal(err)
		}
		audio, _ := io.ReadAll(res.Body)
		res.Body.Close()
		if want := "Moja rečenica at 70"; string(audio) != want || res.Header.Get("Content-Type") != "audio/mpeg" {
			t.Errorf("got %q, want %q", audio, want)
		}
	}
	if voice.calls != 1 {
		t.Errorf("generated %d times, want 1", voice.calls)
	}
	if res, err := c.http.Get(srv.URL + path + "&rate=0.7&voice=julian"); err != nil {
		t.Fatal(err)
	} else if res.Body.Close(); voice.calls != 2 {
		t.Errorf("generated %d times, want another one for Julian", voice.calls)
	}
	c.wantError("GET", path+"&rate=9", "", 422, "invalid_speech_rate")
	c.wantError("GET", "/api/tts?card="+uuid.NewString(), "", 404, "card_not_found")
}

func TestRoundsCountForTheDay(t *testing.T) {
	c := newStudent(t)
	round := `{"id":"` + uuid.NewString() + `","questions":12,"right":9,"best_run":6}`
	c.do("POST", "/api/study/rounds", round, 204)
	// Sending it again changes nothing.
	c.do("POST", "/api/study/rounds", round, 204)
	c.do("POST", "/api/study/rounds", `{"id":"`+uuid.NewString()+`","questions":0,"right":0,"best_run":0}`, 204)

	stats := c.do("GET", "/api/study/stats", "", 200)
	for key, want := range map[string]any{
		"streak": 1.0, "best_streak": 1.0, "best_day": 12.0, "days_studied": 1.0, "studied_today": true,
		"rounds_today": 2.0, "round_questions_today": 12.0, "best_run_today": 6.0,
		"total_rounds": 2.0, "total_round_questions": 12.0, "total_round_right": 9.0,
		// The cards were not graded.
		"answers_today": 0.0, "total_answers": 0.0,
	} {
		if stats[key] != want {
			t.Errorf("%s = %v, want %v", key, stats[key], want)
		}
	}

	for _, bad := range []string{
		`{"questions":1,"right":1,"best_run":1}`,
		`{"id":"` + uuid.NewString() + `","questions":2,"right":3,"best_run":1}`,
		`{"id":"` + uuid.NewString() + `","questions":2,"right":1,"best_run":2}`,
		`{"id":"` + uuid.NewString() + `","questions":9999,"right":1,"best_run":1}`,
	} {
		c.wantError("POST", "/api/study/rounds", bad, 422, "invalid_round")
	}
}
