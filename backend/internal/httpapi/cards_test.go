package httpapi_test

import (
	"testing"
	"time"
)

func TestOwnCards(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	c := newClient(t, base)
	c.do("POST", "/api/auth/signup", creds(newEmail(t, pool), "Senha-segura1"), 201)
	other := newClient(t, base)
	other.do("POST", "/api/auth/signup", creds(newEmail(t, pool), "Senha-segura1"), 201)

	c.wantError("POST", "/api/cards", `{"front":"  ","translation":"x"}`, 422, "invalid_card")
	c.wantError("POST", "/api/cards", `{"front":"x","translation":"x","register":"y"}`, 422, "invalid_card")
	card := c.do("POST", "/api/cards", `{"front":" Ajme meni ","translation":"Ai de mim"}`, 201)
	if card["front"] != "Ajme meni" || card["cultural_note"] != nil || card["register"] != "neutro" {
		t.Errorf("card = %v", card)
	}
	c.wantError("POST", "/api/cards", `{"front":"ajme MENI","translation":"x"}`, 409, "card_exists")

	// Own cards are studied before the official ones.
	if cards, _, _ := c.queue("all"); cards[0]["id"] != card["id"] {
		t.Errorf("first card = %v", cards[0])
	}
	deck := c.do("GET", "/api/decks/"+c.deckID("own")+"/cards", "", 200)
	if deck["official"] != false || deck["name"] != "Minhas fichas" || len(deck["cards"].([]any)) != 1 {
		t.Errorf("deck = %v", deck)
	}

	path := "/api/cards/" + card["id"].(string)
	body := `{"front":"Ajme","translation":"Ai","cultural_note":"Dalmácia","register":"rua"}`
	other.wantError("PUT", path, body, 404, "card_not_found")
	other.wantError("DELETE", path, "", 404, "card_not_found")
	if got := c.do("PUT", path, body, 200); got["front"] != "Ajme" || got["cultural_note"] != "Dalmácia" {
		t.Errorf("updated card = %v", got)
	}
	official := c.do("GET", "/api/decks/"+c.deckID("cumprimentos")+"/cards", "", 200)["cards"].([]any)[0].(map[string]any)
	c.wantError("PUT", "/api/cards/"+official["id"].(string), body, 404, "card_not_found")

	c.do("DELETE", path, "", 204)
	c.wantError("DELETE", path, "", 404, "card_not_found")
}

func TestStudyStats(t *testing.T) {
	c := newStudent(t)
	if got := c.do("GET", "/api/study/stats", "", 200); got["streak"] != 0.0 || got["studied_today"] != false {
		t.Errorf("stats of a new account = %v", got)
	}
	cards, _, _ := c.queue(c.lesson("cumprimentos"))
	now := time.Now()
	c.submit(newAnswer(cards[0], 3, now.Add(-24*time.Hour)), newAnswer(cards[1], 1, now), newAnswer(cards[2], 4, now))
	got := c.do("GET", "/api/study/stats", "", 200)
	if got["streak"] != 2.0 || got["studied_today"] != true || got["answers_today"] != 2.0 || got["right_today"] != 1.0 {
		t.Errorf("stats = %v", got)
	}
	if got["total_answers"] != 3.0 || got["total_right"] != 2.0 || got["days_studied"] != 2.0 || got["best_streak"] != 2.0 || got["best_day"] != 2.0 || got["known_cards"] != 0.0 {
		t.Errorf("totals = %v", got)
	}
}

func TestStudyMistakes(t *testing.T) {
	c := newStudent(t)
	if got := c.do("GET", "/api/study/mistakes", "", 200)["cards"].([]any); len(got) != 0 {
		t.Errorf("mistakes of a new account = %v", got)
	}
	cards, _, _ := c.queue(c.lesson("cumprimentos"))
	now := time.Now()
	c.submit(
		newAnswer(cards[0], 1, now.Add(-2*time.Hour)), newAnswer(cards[0], 1, now.Add(-time.Hour)),
		newAnswer(cards[1], 1, now), newAnswer(cards[2], 3, now),
		newAnswer(cards[3], 1, now.AddDate(0, 0, -40)),
	)
	got := c.do("GET", "/api/study/mistakes", "", 200)["cards"].([]any)
	if len(got) != 2 || got[0].(map[string]any)["id"] != cards[0]["id"] || got[1].(map[string]any)["id"] != cards[1]["id"] {
		t.Errorf("mistakes = %v", got)
	}
	if other := c.do("GET", "/api/study/mistakes?course=pt-es", "", 200)["cards"].([]any); len(other) != 0 {
		t.Errorf("mistakes of another course = %v", other)
	}
	c.wantError("GET", "/api/study/mistakes?course=xx-yy", "", 422, "unknown_course")
}
