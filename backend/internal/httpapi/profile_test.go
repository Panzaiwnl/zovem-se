package httpapi_test

import (
	"slices"
	"testing"
	"time"

	"github.com/google/uuid"
)

func TestPublicProfile(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	ana, bia := newClient(t, base), newClient(t, base)
	anaHandle, biaHandle := handle("ana"), handle("bia")
	anaID := person(t, ana, newEmail(t, pool), "Ana", anaHandle)
	biaID := person(t, bia, newEmail(t, pool), "Bia", biaHandle)
	exec(t, pool, "UPDATE user_settings SET avatar_photo = gen_random_uuid(), reason = 'love', daily_goal = 30 WHERE user_id = $1", biaID)
	exec(t, pool, "UPDATE users SET created_at = '2026-03-09T12:00:00Z' WHERE id = $1", biaID)
	// 4 right and 1 wrong are 42 points, and the round is worth 10 more.
	exec(t, pool, `INSERT INTO practice_rounds (user_id, client_id, questions, right_answers, best_run, finished_at)
		VALUES ($1, gen_random_uuid(), 5, 4, 3, now()), ($1, gen_random_uuid(), 5, 4, 3, now() - interval '24 hours')`, biaID)

	see := func(c *client, who string) map[string]any {
		t.Helper()
		return c.do("GET", "/api/profiles/"+who, "", 200)
	}
	got := see(ana, biaHandle)
	for key, want := range map[string]any{
		"id": biaID, "username": biaHandle, "display_name": "Bia", "avatar": "kat", "avatar_photo": nil, "since": "2026-03",
		"relation": "none", "streak": 2.0, "best_streak": 2.0, "xp": 104.0, "total_answers": 0.0, "known_cards": 0.0,
	} {
		if got[key] != want {
			t.Errorf("%s = %v, want %v", key, got[key], want)
		}
	}
	// Anything new here is seen by everyone: add it to the list only on purpose.
	keys := []string{}
	for key := range got {
		keys = append(keys, key)
	}
	slices.Sort(keys)
	if want := []string{"avatar", "avatar_color", "avatar_photo", "best_streak", "bio", "country", "course_code", "display_name", "id",
		"interests", "known_cards", "languages", "relation", "since", "streak", "total_answers", "username", "xp"}; !slices.Equal(keys, want) {
		t.Errorf("fields = %v", keys)
	}
	if self := see(bia, biaHandle); self["relation"] != "self" || self["avatar_photo"] != nil {
		t.Errorf("own profile = %v", self)
	}

	ana.do("POST", "/api/friends/requests", `{"username": "`+biaHandle+`"}`, 201)
	if sent, received := see(ana, biaHandle), see(bia, anaHandle); sent["relation"] != "sent" || sent["avatar_photo"] != nil || received["relation"] != "received" {
		t.Errorf("while asking: %v and %v", sent, received)
	}
	bia.do("POST", "/api/friends/"+anaID+"/accept", "", 204)
	if friend := see(ana, biaHandle); friend["relation"] != "friends" || friend["avatar_photo"] == nil {
		t.Errorf("as friends: %v", friend)
	}

	bia.do("POST", "/api/friends/"+anaID+"/block", "", 204)
	ana.wantError("GET", "/api/profiles/"+biaHandle, "", 404, "not_found")
	bia.wantError("GET", "/api/profiles/"+anaHandle, "", 404, "not_found")
	ana.wantError("GET", "/api/profiles/"+handle("no"), "", 404, "not_found")
	ana.wantError("GET", "/api/profiles/x", "", 404, "not_found")
	newClient(t, base).wantError("GET", "/api/profiles/"+biaHandle, "", 401, "unauthenticated")
}

func TestPostsOfOnePerson(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	emptyFeed(t, pool)
	ana, anaID := poster(t, pool, base, "Ana")
	bia, biaID := poster(t, pool, base, "Bia")
	now := time.Now()
	insertPost(t, pool, anaID, "da Ana", "hr", now)
	old := insertPost(t, pool, biaID, "antiga", "hr", now.Add(-time.Hour))
	recent := insertPost(t, pool, biaID, "nova", "it", now)
	hidden := insertPost(t, pool, biaID, "escondida", "it", now.Add(time.Second))
	exec(t, pool, "UPDATE posts SET status = 'hidden' WHERE id = $1", hidden)
	bia.do("POST", "/api/posts/"+old+"/replies", `{"client_id": "`+uuid.NewString()+`", "body": "resposta", "swearing": false}`, 201)

	if got := feedIDs(ana, "?author="+biaID); !slices.Equal(got, []string{recent, old}) {
		t.Errorf("for others: %v", got)
	}
	if got := feedIDs(bia, "?author="+biaID); !slices.Equal(got, []string{hidden, recent, old}) {
		t.Errorf("for the author: %v", got)
	}
	ana.wantError("GET", "/api/feed?author=x", "", 404, "not_found")
	ana.do("POST", "/api/friends/"+biaID+"/block", "", 204)
	if got := feedIDs(ana, "?author="+biaID); len(got) != 0 {
		t.Errorf("after blocking: %v", got)
	}
}
