package httpapi_test

import (
	"context"
	"fmt"
	"net/http"
	"strings"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// newcomer has just signed up, without a handle or the accepted terms.
func newcomer(t *testing.T, pool *pgxpool.Pool, base string) (*client, string) {
	t.Helper()
	c := newClient(t, base)
	c.do("POST", "/api/auth/signup", creds(newEmail(t, pool), "Senha-segura1"), 201)
	return c, c.do("GET", "/api/me", "", 200)["id"].(string)
}

func makeOld(t *testing.T, pool *pgxpool.Pool, id string) {
	t.Helper()
	exec(t, pool, "UPDATE users SET created_at = now() - interval '25 hours' WHERE id = $1", id)
}

// reporter is an account old enough for its reports to count.
func reporter(t *testing.T, pool *pgxpool.Pool, base string) *client {
	t.Helper()
	c, id := newcomer(t, pool, base)
	makeOld(t, pool, id)
	return c
}

func moderator(t *testing.T, pool *pgxpool.Pool, base string) (*client, string) {
	t.Helper()
	c, id := poster(t, pool, base, "Mod")
	exec(t, pool, "INSERT INTO moderators (user_id) VALUES ($1)", id)
	return c, id
}

func report(c *client, id, reason string) {
	c.t.Helper()
	c.do("POST", "/api/posts/"+id+"/report", fmt.Sprintf(`{"reason": %q}`, reason), 204)
}

func casesOf(c *client) []map[string]any {
	c.t.Helper()
	out := []map[string]any{}
	for _, item := range c.do("GET", "/api/moderation", "", 200)["cases"].([]any) {
		out = append(out, item.(map[string]any))
	}
	return out
}

func wantPostStatus(t *testing.T, pool *pgxpool.Pool, id, want string) {
	t.Helper()
	var got string
	if err := pool.QueryRow(t.Context(), "SELECT status FROM posts WHERE id = $1", id).Scan(&got); err != nil {
		t.Fatal(err)
	}
	if got != want {
		t.Errorf("status = %q, want %q", got, want)
	}
}

// hold runs sql in a transaction, which keeps its locks until the commit.
func hold(t *testing.T, pool *pgxpool.Pool, sql string, args ...any) pgx.Tx {
	t.Helper()
	tx, err := pool.Begin(t.Context())
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = tx.Rollback(context.Background()) })
	if _, err := tx.Exec(t.Context(), sql, args...); err != nil {
		t.Fatal(err)
	}
	return tx
}

// waitForLocks returns when that many sessions of this database wait on a lock.
// It asks on the connection of tx, because the others may all be waiting.
func waitForLocks(t *testing.T, tx pgx.Tx, want int) {
	t.Helper()
	var waiting int
	for deadline := time.Now().Add(10 * time.Second); time.Now().Before(deadline); time.Sleep(10 * time.Millisecond) {
		// Inside a transaction the view does not change by itself.
		if _, err := tx.Exec(t.Context(), "SELECT pg_stat_clear_snapshot()"); err != nil {
			t.Fatal(err)
		}
		if err := tx.QueryRow(t.Context(), `SELECT count(*) FROM pg_stat_activity
			WHERE datname = current_database() AND wait_event_type = 'Lock'`).Scan(&waiting); err != nil {
			t.Fatal(err)
		}
		if waiting >= want {
			return
		}
	}
	t.Fatalf("%d sessions wait on a lock, want %d", waiting, want)
}

func release(t *testing.T, tx pgx.Tx) {
	t.Helper()
	if err := tx.Commit(t.Context()); err != nil {
		t.Fatal(err)
	}
}

// send is for other goroutines, which may not stop the test. 0 is a failure.
func send(c *client, method, path, body string) int {
	req, err := http.NewRequest(method, c.base+path, strings.NewReader(body))
	if err != nil {
		return 0
	}
	req.Header.Set("Content-Type", "application/json")
	res, err := c.http.Do(req)
	if err != nil {
		return 0
	}
	res.Body.Close()
	return res.StatusCode
}

func TestThreeReportsHide(t *testing.T) {
	pool := testPool(t)
	emptyFeed(t, pool)
	base := newServer(t, pool, 1000)
	ana, anaID := poster(t, pool, base, "Ana")
	reader, _ := poster(t, pool, base, "Bia")
	id := ana.do("POST", "/api/feed", newPost("Bok!"), 201)["id"].(string)
	path := "/api/posts/" + id + "/report"

	first := reporter(t, pool, base)
	for _, bad := range []string{`{}`, `{"reason": ""}`, `{"reason": "xx"}`} {
		first.wantError("POST", path, bad, 422, "invalid_report")
	}
	ana.wantError("POST", path, `{"reason": "spam"}`, 422, "invalid_report")
	for _, missing := range []string{"x", uuid.NewString()} {
		first.wantError("POST", "/api/posts/"+missing+"/report", `{"reason": "spam"}`, 404, "not_found")
	}

	// One person insisting counts once, and stops seeing the post.
	for _, reason := range []string{"spam", "abuse", "spam"} {
		report(first, id, reason)
	}
	first.wantError("GET", "/api/posts/"+id, "", 404, "not_found")
	if ids := feedIDs(first, ""); len(ids) != 0 {
		t.Errorf("who reported still sees %v", ids)
	}
	report(reporter(t, pool, base), id, "abuse")
	young, youngID := newcomer(t, pool, base)
	report(young, id, "other")
	wantPostStatus(t, pool, id, "visible")
	postOf(reader, id)

	// The third one that counts hides it from everybody but the author.
	report(reporter(t, pool, base), id, "sexual")
	wantPostStatus(t, pool, id, "hidden")
	reader.wantError("GET", "/api/posts/"+id, "", 404, "not_found")
	reader.wantError("POST", path, `{"reason": "spam"}`, 404, "not_found")
	if ids := feedIDs(reader, ""); len(ids) != 0 {
		t.Errorf("a hidden post shows: %v", ids)
	}
	if post, _ := postOf(ana, id); post["hidden"] != true {
		t.Errorf("the author sees %v", post)
	}
	ana.wantError("POST", path, `{"reason": "spam"}`, 422, "invalid_report")
	report(first, id, "spam")

	// A young account counts once it is old, when the next report arrives.
	// Replies follow the same rules.
	parent := insertPost(t, pool, anaID, "parent", "hr", time.Now())
	reply := ana.do("POST", "/api/posts/"+parent+"/replies", newReply("a reply"), 201)["id"].(string)
	report(young, reply, "spam")
	report(reporter(t, pool, base), reply, "spam")
	makeOld(t, pool, youngID)
	wantPostStatus(t, pool, reply, "visible")
	report(reporter(t, pool, base), reply, "spam")
	wantPostStatus(t, pool, reply, "hidden")
	wantPostStatus(t, pool, parent, "visible")

	// Who was blocked does not see the post, so cannot report it either.
	blocked, blockedID := poster(t, pool, base, "Caio")
	ana.do("POST", "/api/friends/"+blockedID+"/block", "", 204)
	blocked.wantError("POST", "/api/posts/"+parent+"/report", `{"reason": "spam"}`, 404, "not_found")

	// Nobody reports what was taken down.
	exec(t, pool, "UPDATE posts SET status = 'removed' WHERE id = $1", parent)
	reader.wantError("POST", "/api/posts/"+parent+"/report", `{"reason": "spam"}`, 404, "not_found")
	ana.wantError("POST", "/api/posts/"+parent+"/report", `{"reason": "spam"}`, 404, "not_found")
}

func TestReportRateLimit(t *testing.T) {
	pool := testPool(t)
	c, _ := newcomer(t, pool, newServer(t, pool, 1000))
	path := "/api/posts/" + uuid.NewString() + "/report"
	for range 10 {
		c.wantError("POST", path, `{"reason": "spam"}`, 404, "not_found")
	}
	c.wantError("POST", path, `{"reason": "spam"}`, 429, "rate_limited")
}

// Without waiting for each other, each report would count only itself.
func TestReportsAtTheSameMoment(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	_, anaID := poster(t, pool, base, "Ana")
	id := insertPost(t, pool, anaID, "Bok!", "hr", time.Now())
	reporters := []*client{reporter(t, pool, base), reporter(t, pool, base), reporter(t, pool, base)}

	tx := hold(t, pool, "SELECT 1 FROM posts WHERE id = $1 FOR UPDATE", id)
	statuses := make(chan int, len(reporters))
	for _, c := range reporters {
		go func() {
			statuses <- send(c, "POST", "/api/posts/"+id+"/report", `{"reason": "spam"}`)
		}()
	}
	waitForLocks(t, tx, len(reporters))
	release(t, tx)
	for range reporters {
		if got := <-statuses; got != 204 {
			t.Errorf("status %d, want 204", got)
		}
	}
	wantPostStatus(t, pool, id, "hidden")
}

func TestLikeWhileThePostIsDeleted(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	ana, anaID := poster(t, pool, base, "Ana")
	id := insertPost(t, pool, anaID, "Bok!", "hr", time.Now())

	tx := hold(t, pool, "DELETE FROM posts WHERE id = $1", id)
	status := make(chan int, 1)
	go func() { status <- send(ana, "PUT", "/api/posts/"+id+"/like", "") }()
	waitForLocks(t, tx, 1)
	release(t, tx)
	if got := <-status; got != 404 {
		t.Errorf("status %d, want 404", got)
	}
}

func TestPublishRateLimit(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	ana, _ := poster(t, pool, base, "Ana")
	bia, _ := poster(t, pool, base, "Bia")
	for _, path := range []string{"/api/feed", "/api/posts/" + uuid.NewString() + "/replies"} {
		body := newReply(" ")
		for range 30 {
			ana.wantError("POST", path, body, 422, "invalid_post")
		}
		ana.wantError("POST", path, body, 429, "rate_limited")
		bia.wantError("POST", path, body, 422, "invalid_post")
	}
}

func TestKeepStaysUp(t *testing.T) {
	pool := testPool(t)
	emptyFeed(t, pool)
	base := newServer(t, pool, 1000)
	ana, _ := poster(t, pool, base, "Ana")
	mod, _ := moderator(t, pool, base)
	id := ana.do("POST", "/api/feed", newPost("Bok!"), 201)["id"].(string)
	path := "/api/moderation/" + id

	for range 3 {
		report(reporter(t, pool, base), id, "abuse")
	}
	wantPostStatus(t, pool, id, "hidden")
	for _, bad := range []string{
		`{}`, `{"action": "xx"}`, `{"action": "keep", "suspend": "week"}`, `{"action": "remove", "suspend": "month"}`,
	} {
		mod.wantError("POST", path, bad, 422, "invalid_action")
	}
	for _, missing := range []string{"x", uuid.NewString()} {
		mod.wantError("POST", "/api/moderation/"+missing, `{"action": "keep"}`, 404, "not_found")
	}
	wantPostStatus(t, pool, id, "hidden")

	mod.do("POST", path, `{"action": "keep"}`, 204)
	wantPostStatus(t, pool, id, "visible")
	if cases := casesOf(mod); len(cases) != 0 {
		t.Errorf("cases after keep = %v", cases)
	}
	mod.wantError("POST", path, `{"action": "remove"}`, 404, "not_found")

	// Three more bring the case back, with only the new reports, and hide nothing.
	for range 3 {
		report(reporter(t, pool, base), id, "spam")
	}
	wantPostStatus(t, pool, id, "visible")
	if cases := casesOf(mod); len(cases) != 1 || cases[0]["status"] != "visible" || cases[0]["reports"] != 3.0 ||
		fmt.Sprint(cases[0]["reasons"]) != "map[abuse:0 other:0 sexual:0 spam:3]" {
		t.Errorf("cases = %v", cases)
	}
	mod.do("POST", path, `{"action": "remove"}`, 204)
	wantPostStatus(t, pool, id, "removed")
}

func TestModerationCases(t *testing.T) {
	pool := testPool(t)
	emptyFeed(t, pool)
	base := newServer(t, pool, 1000)
	ana, anaID := poster(t, pool, base, "Ana")
	mod, modID := moderator(t, pool, base)
	if cases := casesOf(mod); len(cases) != 0 {
		t.Errorf("cases = %v, want none", cases)
	}
	id := ana.do("POST", "/api/feed", postBody(uuid.NewString(), "Bok!", "it", "slang"), 201)["id"].(string)
	reply := ana.do("POST", "/api/posts/"+id+"/replies", newReply("a reply"), 201)["id"].(string)
	less := insertPost(t, pool, anaID, "less reported", "hr", time.Now())
	insertPost(t, pool, anaID, "never reported", "hr", time.Now())

	// Reports of new accounts show too, although they do not hide. One is of
	// the moderator, whom the author blocks afterwards.
	report(mod, less, "other")
	young, _ := newcomer(t, pool, base)
	report(young, reply, "sexual")
	report(reporter(t, pool, base), reply, "sexual")
	for _, reason := range []string{"spam", "abuse", "abuse"} {
		report(reporter(t, pool, base), id, reason)
	}
	ana.do("POST", "/api/friends/"+modID+"/block", "", 204)

	cases := casesOf(mod)
	if len(cases) != 3 {
		t.Fatalf("cases = %v, want 3", cases)
	}
	for i, want := range []string{id, reply, less} {
		if got := cases[i]["post"].(map[string]any)["id"]; got != want {
			t.Errorf("case %d is %v, want %v", i, got, want)
		}
	}
	top := cases[0]
	if len(top) != 5 || top["status"] != "hidden" || top["suspended"] != false || top["reports"] != 3.0 ||
		fmt.Sprint(top["reasons"]) != "map[abuse:2 other:0 sexual:0 spam:1]" {
		t.Errorf("case = %v", top)
	}
	post := top["post"].(map[string]any)
	author := post["author"].(map[string]any)
	if post["body"] != "Bok!" || post["language"] != "it" || post["topic"] != "slang" || post["hidden"] != true ||
		post["mine"] != false || author["id"] != anaID || author["display_name"] != "Ana" || len(post) != 12 {
		t.Errorf("post = %v", post)
	}
	// Nothing else opens for the moderator.
	mod.wantError("GET", "/api/posts/"+id, "", 404, "not_found")

	// Deleting the post ends its case.
	ana.do("DELETE", "/api/posts/"+less, "", 204)
	mod.wantError("POST", "/api/moderation/"+less, `{"action": "keep"}`, 404, "not_found")
	if cases := casesOf(mod); len(cases) != 2 {
		t.Errorf("%d cases, want 2", len(cases))
	}

	// At most 50 at once.
	exec(t, pool, `WITH p AS (
			INSERT INTO posts (author_id, client_id, language, topic, body)
			SELECT $1, gen_random_uuid(), 'hr', 'chat', 'post ' || n FROM generate_series(1, 55) n RETURNING id)
		INSERT INTO post_reports (reporter_id, post_id, reason) SELECT $2, id, 'spam' FROM p`, anaID, modID)
	if cases := casesOf(mod); len(cases) != 50 {
		t.Errorf("%d cases, want 50", len(cases))
	}
}

func TestRemoveAndSuspend(t *testing.T) {
	pool := testPool(t)
	emptyFeed(t, pool)
	base := newServer(t, pool, 1000)
	ana, anaID := poster(t, pool, base, "Ana")
	bia, biaID := poster(t, pool, base, "Bia")
	mod, _ := moderator(t, pool, base)
	ofBia := insertPost(t, pool, biaID, "Bok od Bije!", "hr", time.Now())

	// One report is enough for the moderator to act.
	judge := func(body string) string {
		t.Helper()
		id := insertPost(t, pool, anaID, "bad", "hr", time.Now())
		report(bia, id, "abuse")
		mod.do("POST", "/api/moderation/"+id, body, 204)
		wantPostStatus(t, pool, id, "removed")
		return id
	}
	// The days left, or "for good".
	wantSuspended := func(want string) {
		t.Helper()
		var got string
		if err := pool.QueryRow(t.Context(), `
			SELECT coalesce(round(extract(epoch FROM until - now()) / 86400)::text, 'for good')
			FROM post_bans WHERE user_id = $1`, anaID).Scan(&got); err != nil {
			t.Fatal(err)
		}
		if got != want {
			t.Errorf("suspended: %s, want %s", got, want)
		}
	}
	cannotTakePart := func() {
		t.Helper()
		ana.wantError("POST", "/api/feed", newPost("again"), 403, "feed_suspended")
		ana.wantError("POST", "/api/posts/"+ofBia+"/replies", newReply("again"), 403, "feed_suspended")
		ana.wantError("PUT", "/api/posts/"+ofBia+"/like", "", 403, "feed_suspended")
	}

	id := judge(`{"action": "remove", "suspend": "week"}`)
	wantSuspended("7")
	for _, c := range []*client{ana, bia, mod} {
		c.wantError("GET", "/api/posts/"+id, "", 404, "not_found")
		if ids := feedIDs(c, ""); len(ids) != 1 || ids[0] != ofBia {
			t.Errorf("feed = %v", ids)
		}
	}
	cannotTakePart()
	ana.do("GET", "/api/study/queue", "", 200)

	other := insertPost(t, pool, anaID, "another", "hr", time.Now())
	report(bia, other, "spam")
	if cases := casesOf(mod); len(cases) != 1 || cases[0]["suspended"] != true {
		t.Errorf("cases = %v", cases)
	}
	exec(t, pool, "UPDATE post_bans SET until = now() - interval '1 minute' WHERE user_id = $1", anaID)
	if cases := casesOf(mod); len(cases) != 1 || cases[0]["suspended"] != false {
		t.Errorf("cases after the suspension = %v", cases)
	}
	ana.do("POST", "/api/feed", newPost("back"), 201)

	// Without suspend the author goes on.
	judge(`{"action": "remove"}`)
	ana.do("PUT", "/api/posts/"+ofBia+"/like", "", 200)

	// Suspending again renews one that ended, and never shortens a longer one.
	judge(`{"action": "remove", "suspend": "week"}`)
	wantSuspended("7")
	exec(t, pool, "UPDATE post_bans SET until = now() + interval '20 days' WHERE user_id = $1", anaID)
	judge(`{"action": "remove", "suspend": "week"}`)
	wantSuspended("20")
	judge(`{"action": "remove", "suspend": "forever"}`)
	wantSuspended("for good")
	judge(`{"action": "remove", "suspend": "week"}`)
	wantSuspended("for good")
	cannotTakePart()
}

func TestModerationIsPrivate(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	ana, anaID := poster(t, pool, base, "Ana")
	id := insertPost(t, pool, anaID, "Bok!", "hr", time.Now())
	report(reporter(t, pool, base), id, "spam")

	// Whatever is tried, it looks like an unknown address.
	wantUnknown := func(c *client, method, path, body string) {
		t.Helper()
		unknown := fmt.Sprint(c.do(method, "/api/nowhere", body, 404))
		if got := fmt.Sprint(c.do(method, path, body, 404)); got != unknown {
			t.Errorf("%s %s = %v, want %v", method, path, got, unknown)
		}
	}
	for _, c := range []*client{ana, newClient(t, base)} {
		for _, path := range []string{"/api/moderation", "/api/moderation/", "/api/moderation/" + id, "/api/moderation/x", "/api/moderation/" + id + "/more"} {
			for _, method := range []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"} {
				wantUnknown(c, method, path, "")
			}
		}
		wantUnknown(c, "POST", "/api/moderation/"+id, `{"action": "keep"}`)
		wantUnknown(c, "POST", "/api/moderation/"+id, `{"action": "xx"}`)
	}
	if _, there := ana.do("GET", "/api/me", "", 200)["moderator"]; there {
		t.Error("me has moderator for a common account")
	}

	// Also right after logging in.
	email := newEmail(t, pool)
	mod := newClient(t, base)
	modID := person(t, mod, email, "Mod", handle("mod"))
	exec(t, pool, "INSERT INTO moderators (user_id) VALUES ($1)", modID)
	if me := mod.do("GET", "/api/me", "", 200); me["moderator"] != true {
		t.Errorf("me = %v, want moderator", me)
	}
	wantUnknown(mod, "POST", "/api/moderation", `{"action": "keep"}`)
	wantUnknown(mod, "GET", "/api/moderation/"+id, "")
	wantUnknown(mod, "DELETE", "/api/moderation/"+id, "")
	wantUnknown(mod, "POST", "/api/moderation/"+id+"/more", `{"action": "keep"}`)
	if me := newClient(t, base).do("POST", "/api/auth/login", creds(email, "Senha-segura1"), 200); me["moderator"] != true {
		t.Errorf("login = %v, want moderator", me)
	}
}
