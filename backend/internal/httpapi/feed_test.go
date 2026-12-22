package httpapi_test

import (
	"bytes"
	"encoding/json"
	"fmt"
	"image"
	"image/jpeg"
	"io"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// poster is a person who may already publish.
func poster(t *testing.T, pool *pgxpool.Pool, base, name string) (*client, string) {
	t.Helper()
	c := newClient(t, base)
	id := person(t, c, newEmail(t, pool), name, handle(strings.ToLower(name)))
	c.do("PUT", "/api/me/feed-terms", "", 204)
	return c, id
}

func emptyFeed(t *testing.T, pool *pgxpool.Pool) {
	t.Helper()
	exec(t, pool, "DELETE FROM posts")
}

func exec(t *testing.T, pool *pgxpool.Pool, sql string, args ...any) {
	t.Helper()
	if _, err := pool.Exec(t.Context(), sql, args...); err != nil {
		t.Fatal(err)
	}
}

func postBody(clientID, body, language, topic string) string {
	b, _ := json.Marshal(map[string]any{
		"client_id": clientID, "body": body, "language": language, "topic": topic, "swearing": false,
	})
	return string(b)
}

func newPost(body string) string {
	return postBody(uuid.NewString(), body, "hr", "chat")
}

// insertPost skips the limits of the API.
func insertPost(t *testing.T, pool *pgxpool.Pool, author, body, language string, at time.Time) string {
	t.Helper()
	var id string
	if err := pool.QueryRow(t.Context(), `
		INSERT INTO posts (author_id, client_id, language, topic, body, created_at)
		VALUES ($1, gen_random_uuid(), $2, 'chat', $3, $4) RETURNING id::text`,
		author, language, body, at).Scan(&id); err != nil {
		t.Fatal(err)
	}
	return id
}

func postsOf(feed map[string]any) []map[string]any {
	out := []map[string]any{}
	for _, p := range feed["posts"].([]any) {
		out = append(out, p.(map[string]any))
	}
	return out
}

func feedIDs(c *client, query string) []string {
	c.t.Helper()
	out := []string{}
	for _, p := range postsOf(c.do("GET", "/api/feed"+query, "", 200)) {
		out = append(out, p["id"].(string))
	}
	return out
}

func TestPostNeedsHandleAndTerms(t *testing.T) {
	pool := testPool(t)
	c := newClient(t, newServer(t, pool, 1000))
	c.do("POST", "/api/auth/signup", creds(newEmail(t, pool), "Senha-segura1"), 201)
	id := c.do("GET", "/api/me", "", 200)["id"]

	c.wantError("POST", "/api/feed", newPost("Bok!"), 422, "username_required")
	c.do("PUT", "/api/me/username", fmt.Sprintf(`{"username": %q}`, handle("ana")), 200)
	c.wantError("POST", "/api/feed", newPost("Bok!"), 422, "feed_terms_required")

	accepted := func() any {
		return c.do("GET", "/api/me", "", 200)["settings"].(map[string]any)["feed_accepted"]
	}
	if got := accepted(); got != false {
		t.Errorf("feed_accepted = %v before accepting", got)
	}
	c.do("PUT", "/api/me/feed-terms", "", 204)
	c.do("PUT", "/api/me/feed-terms", "", 204)
	if got := accepted(); got != true {
		t.Errorf("feed_accepted = %v after accepting", got)
	}
	c.do("POST", "/api/feed", newPost("Bok!"), 201)

	exec(t, pool, "INSERT INTO post_bans (user_id, until) VALUES ($1, now() + interval '7 days')", id)
	c.wantError("POST", "/api/feed", newPost("Bok opet!"), 403, "feed_suspended")
	exec(t, pool, "UPDATE post_bans SET until = NULL WHERE user_id = $1", id)
	c.wantError("POST", "/api/feed", newPost("Bok opet!"), 403, "feed_suspended")
	exec(t, pool, "UPDATE post_bans SET until = now() - interval '1 minute' WHERE user_id = $1", id)
	c.do("POST", "/api/feed", newPost("Bok opet!"), 201)
}

func TestPostRules(t *testing.T) {
	pool := testPool(t)
	c, id := poster(t, pool, newServer(t, pool, 1000), "Ana")

	for _, bad := range []string{
		newPost("  \n "),
		newPost(strings.Repeat("a", 281)),
		newPost("oi\u202etudo"),
		postBody(uuid.NewString(), "oi", "xx", "chat"),
		postBody(uuid.NewString(), "oi", "hr\x00", "chat"),
		postBody(uuid.NewString(), "oi", "hr", "xx"),
	} {
		c.wantError("POST", "/api/feed", bad, 422, "invalid_post")
	}
	c.do("POST", "/api/feed", newPost(strings.Repeat("é", 280)), 201)

	got := c.do("POST", "/api/feed", `{"client_id": "`+uuid.NewString()+
		`", "body": "  Čao, É Isso!  ", "language": "pt-BR", "topic": "slang", "swearing": true}`, 201)
	author := got["author"].(map[string]any)
	if got["body"] != "Čao, É Isso!" || got["language"] != "pt-BR" || got["topic"] != "slang" || got["swearing"] != true ||
		got["mine"] != true || got["hidden"] != false || got["liked"] != false || got["likes"] != 0.0 || got["replies"] != 0.0 ||
		author["id"] != id || author["display_name"] != "Ana" || author["avatar"] != "kat" {
		t.Errorf("unexpected post: %v", got)
	}
	c.wantError("POST", "/api/feed", newPost("\nčao, é isso! "), 409, "repeated_post")

	// After a day the same text is fine again.
	exec(t, pool, "UPDATE posts SET created_at = now() - interval '25 hours' WHERE author_id = $1", id)
	c.do("POST", "/api/feed", newPost("čao, é isso!"), 201)
}

func TestPostSentTwice(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	c, id := poster(t, pool, base, "Ana")
	clientID := uuid.NewString()
	body := postBody(clientID, "Bok!", "hr", "chat")
	first := c.do("POST", "/api/feed", body, 201)
	if again := c.do("POST", "/api/feed", body, 201); again["id"] != first["id"] {
		t.Errorf("sent twice: %v and %v", first["id"], again["id"])
	}
	for i := range 4 {
		c.do("POST", "/api/feed", newPost(fmt.Sprint("post ", i)), 201)
	}
	c.wantError("POST", "/api/feed", newPost("one too many"), 429, "post_limit")
	if again := c.do("POST", "/api/feed", body, 201); again["id"] != first["id"] {
		t.Errorf("after the limit: %v and %v", first["id"], again["id"])
	}
	var rows int
	if err := pool.QueryRow(t.Context(), "SELECT count(*) FROM posts WHERE author_id = $1", id).Scan(&rows); err != nil || rows != 5 {
		t.Errorf("%d rows, %v; want 5", rows, err)
	}

	// The same client id of someone else is another post.
	other, _ := poster(t, pool, base, "Bia")
	if got := other.do("POST", "/api/feed", body, 201); got["id"] == first["id"] || got["mine"] != true {
		t.Errorf("got the post of another person: %v", got)
	}
}

func TestPostLimit(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	ana, anaID := poster(t, pool, base, "Ana")
	for i := range 5 {
		ana.do("POST", "/api/feed", newPost(fmt.Sprint("post ", i)), 201)
	}
	ana.wantError("POST", "/api/feed", newPost("the 6th"), 429, "post_limit")

	// Ten minutes later there is room again, up to 30 in a day.
	exec(t, pool, "UPDATE posts SET created_at = created_at - interval '11 minutes' WHERE author_id = $1", anaID)
	ana.do("POST", "/api/feed", newPost("the 6th"), 201)
	for i := range 24 {
		insertPost(t, pool, anaID, fmt.Sprint("old ", i), "hr", time.Now().Add(-23*time.Hour))
	}
	ana.wantError("POST", "/api/feed", newPost("the 31st"), 429, "post_limit")

	// All at once does not get around it.
	bia, biaID := poster(t, pool, base, "Bia")
	statuses := make([]int, 10)
	var wg sync.WaitGroup
	for i := range statuses {
		wg.Go(func() {
			res, err := bia.http.Post(base+"/api/feed", "application/json", strings.NewReader(newPost(fmt.Sprint("at once ", i))))
			if err != nil {
				t.Error(err)
				return
			}
			res.Body.Close()
			statuses[i] = res.StatusCode
		})
	}
	wg.Wait()
	count := map[int]int{}
	for _, s := range statuses {
		count[s]++
	}
	var rows int
	if err := pool.QueryRow(t.Context(), "SELECT count(*) FROM posts WHERE author_id = $1", biaID).Scan(&rows); err != nil {
		t.Fatal(err)
	}
	if rows != 5 || count[201] != 5 || count[429] != 5 {
		t.Errorf("%d rows, statuses %v; want 5 of each", rows, count)
	}
}

func TestFeedPages(t *testing.T) {
	pool := testPool(t)
	emptyFeed(t, pool)
	base := newServer(t, pool, 1000)
	ana, anaID := poster(t, pool, base, "Ana")
	bia, biaID := poster(t, pool, base, "Bia")

	empty := ana.do("GET", "/api/feed", "", 200)
	if len(postsOf(empty)) != 0 || empty["next"] != nil || empty["newest"] != nil {
		t.Errorf("empty feed = %v", empty)
	}

	// One microsecond apart, and the ones around the end of the page at the
	// very same time, where only the id tells them apart.
	start := time.Now().Add(-time.Hour).Truncate(time.Second)
	for i := range 25 {
		at := start.Add(time.Duration(i) * time.Microsecond)
		if i >= 3 && i <= 7 {
			at = start.Add(3 * time.Microsecond)
		}
		insertPost(t, pool, anaID, fmt.Sprint("post ", i), "hr", at)
	}
	rows, err := pool.Query(t.Context(), "SELECT id::text FROM posts ORDER BY created_at DESC, id DESC")
	if err != nil {
		t.Fatal(err)
	}
	all, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		t.Fatal(err)
	}

	first := bia.do("GET", "/api/feed", "", 200)
	got := []string{}
	for _, p := range postsOf(first) {
		got = append(got, p["id"].(string))
	}
	if len(got) != 20 || first["next"] == nil || first["newest"] == nil {
		t.Fatalf("first page: %d posts, next %v, newest %v", len(got), first["next"], first["newest"])
	}
	ana.do("DELETE", "/api/posts/"+got[19], "", 204)
	second := bia.do("GET", "/api/feed?cursor="+url.QueryEscape(first["next"].(string)), "", 200)
	for _, p := range postsOf(second) {
		got = append(got, p["id"].(string))
	}
	if strings.Join(got, " ") != strings.Join(all, " ") {
		t.Errorf("both pages = %v\nwant %v", got, all)
	}
	if second["next"] != nil {
		t.Errorf("next = %v on the last page", second["next"])
	}

	// The tab of a language, and how many are new since the first page.
	since := "since=" + url.QueryEscape(first["newest"].(string))
	italian := insertPost(t, pool, anaID, "Ciao!", "it", time.Now().Add(-time.Minute))
	insertPost(t, pool, biaID, "Ciao Ana!", "it", time.Now())
	if ids := feedIDs(bia, "?language=it"); len(ids) != 2 || ids[1] != italian {
		t.Errorf("italian = %v", ids)
	}
	for query, want := range map[string]float64{
		"?" + since:             1,
		"?language=it&" + since: 1,
		"?language=hr&" + since: 0,
		"?language=it":          1, // nothing seen yet: all of them are new
		"?language=hr&since=":   24,
	} {
		if n := bia.do("GET", "/api/feed/new"+query, "", 200)["count"]; n != want {
			t.Errorf("new%s = %v, want %v", query, n, want)
		}
	}
	exec(t, pool, `INSERT INTO posts (author_id, client_id, language, topic, body)
		SELECT $1, gen_random_uuid(), 'ja', 'chat', 'post ' || n FROM generate_series(1, 120) n`, anaID)
	if n := bia.do("GET", "/api/feed/new?"+since, "", 200)["count"]; n != 99.0 {
		t.Errorf("new = %v, want at most 99", n)
	}

	id := uuid.NewString()
	for _, bad := range []string{
		"x", "_", "1_x", "x_" + id, "1", id, "-5_" + id, "9223372036854775807_" + id, "99999999999999999999_" + id, "1_" + id + "\x00",
	} {
		bia.wantError("GET", "/api/feed?cursor="+url.QueryEscape(bad), "", 422, "invalid_post")
		bia.wantError("GET", "/api/feed/new?since="+url.QueryEscape(bad), "", 422, "invalid_post")
	}
	for _, bad := range []string{"xx", "hr\x00", "\xff"} {
		bia.wantError("GET", "/api/feed?language="+url.QueryEscape(bad), "", 422, "invalid_post")
		bia.wantError("GET", "/api/feed/new?language="+url.QueryEscape(bad), "", 422, "invalid_post")
	}
}

func TestFeedShowsNoPrivateData(t *testing.T) {
	pool := testPool(t)
	emptyFeed(t, pool)
	base := newServer(t, pool, 1000)
	ana, _ := poster(t, pool, base, "Ana")
	bia, _ := poster(t, pool, base, "Bia")
	ana.do("PATCH", "/api/me/settings", `{"reason": "love", "daily_goal": 30}`, 200)
	var photo bytes.Buffer
	if err := jpeg.Encode(&photo, image.NewGray(image.Rect(0, 0, 256, 256)), nil); err != nil {
		t.Fatal(err)
	}
	req, _ := http.NewRequest("PUT", base+"/api/me/photo", bytes.NewReader(photo.Bytes()))
	req.Header.Set("Content-Type", "image/jpeg")
	res, err := ana.http.Do(req)
	if err != nil || res.StatusCode != 200 {
		t.Fatalf("photo: %v %v", err, res)
	}
	res.Body.Close()
	ana.do("POST", "/api/feed", newPost("Bok!"), 201)

	res, err = bia.http.Get(base + "/api/feed")
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	raw, _ := io.ReadAll(res.Body)
	if !strings.Contains(string(raw), "Bok!") {
		t.Fatalf("the post is missing: %s", raw)
	}
	for _, private := range []string{"photo", "email", "example.com", "reason", "daily_goal", "client_id"} {
		if strings.Contains(string(raw), private) {
			t.Errorf("the feed shows %q: %s", private, raw)
		}
	}
	newClient(t, base).wantError("GET", "/api/feed", "", 401, "unauthenticated")
}

func TestDeletePost(t *testing.T) {
	pool := testPool(t)
	emptyFeed(t, pool)
	base := newServer(t, pool, 1000)
	ana, _ := poster(t, pool, base, "Ana")
	bia, _ := poster(t, pool, base, "Bia")
	id := ana.do("POST", "/api/feed", newPost("Bok!"), 201)["id"].(string)

	bia.wantError("DELETE", "/api/posts/"+id, "", 404, "not_found")
	bia.wantError("DELETE", "/api/posts/x", "", 404, "not_found")
	if ids := feedIDs(bia, ""); len(ids) != 1 {
		t.Errorf("feed = %v", ids)
	}
	ana.do("DELETE", "/api/posts/"+id, "", 204)
	ana.wantError("DELETE", "/api/posts/"+id, "", 404, "not_found")
	if a, b := feedIDs(ana, ""), feedIDs(bia, ""); len(a)+len(b) != 0 {
		t.Errorf("still there: %v, %v", a, b)
	}

	// Under review it can still be deleted; taken down it cannot.
	hidden := postBody(uuid.NewString(), "hidden", "hr", "chat")
	id = ana.do("POST", "/api/feed", hidden, 201)["id"].(string)
	exec(t, pool, "UPDATE posts SET status = 'hidden' WHERE id = $1", id)
	if got := postsOf(ana.do("GET", "/api/feed", "", 200)); len(got) != 1 || got[0]["hidden"] != true {
		t.Errorf("the author sees %v", got)
	}
	if ids := feedIDs(bia, ""); len(ids) != 0 {
		t.Errorf("a hidden post shows: %v", ids)
	}
	exec(t, pool, "UPDATE posts SET status = 'removed' WHERE id = $1", id)
	if ids := feedIDs(ana, ""); len(ids) != 0 {
		t.Errorf("a removed post shows: %v", ids)
	}
	ana.wantError("DELETE", "/api/posts/"+id, "", 404, "not_found")
	ana.wantError("POST", "/api/feed", hidden, 404, "not_found")
	exec(t, pool, "UPDATE posts SET status = 'hidden' WHERE id = $1", id)
	ana.do("DELETE", "/api/posts/"+id, "", 204)
}

// What a person cannot see is neither in the feed nor in the numbers.
func TestFeedVisibility(t *testing.T) {
	pool := testPool(t)
	emptyFeed(t, pool)
	base := newServer(t, pool, 1000)
	ana, anaID := poster(t, pool, base, "Ana")
	bia, biaID := poster(t, pool, base, "Bia")
	caio, caioID := poster(t, pool, base, "Caio")
	id := insertPost(t, pool, anaID, "Bok!", "hr", time.Now())
	exec(t, pool, "INSERT INTO post_likes (user_id, post_id) VALUES ($1, $3), ($2, $3)", biaID, caioID, id)
	reply := func(author, status string) string {
		t.Helper()
		var reply string
		if err := pool.QueryRow(t.Context(), `
			INSERT INTO posts (author_id, client_id, reply_to, language, topic, body, status)
			VALUES ($1, gen_random_uuid(), $2, 'hr', 'chat', 'Bok i tebi!', $3) RETURNING id::text`,
			author, id, status).Scan(&reply); err != nil {
			t.Fatal(err)
		}
		return reply
	}
	reply(biaID, "visible")
	ofCaio := reply(caioID, "visible")
	reply(caioID, "hidden")
	reply(caioID, "removed")

	check := func(c *client, name string, likes, replies float64, liked bool) {
		t.Helper()
		got := postsOf(c.do("GET", "/api/feed", "", 200))
		if len(got) != 1 || got[0]["likes"] != likes || got[0]["replies"] != replies || got[0]["liked"] != liked {
			t.Errorf("%s sees %v; want %v likes, %v replies, liked %v", name, got, likes, replies, liked)
		}
	}
	check(ana, "Ana", 2, 2, false)
	check(caio, "Caio", 2, 2, true)

	// Bia blocks Caio: neither counts for the other.
	bia.do("POST", "/api/friends/"+caioID+"/block", "", 204)
	check(bia, "Bia", 1, 1, true)
	check(caio, "Caio", 1, 1, true)
	check(ana, "Ana", 2, 2, false)

	// A reply that Ana reported no longer counts for her.
	exec(t, pool, "INSERT INTO post_reports (reporter_id, post_id, reason) VALUES ($1, $2, 'spam')", anaID, ofCaio)
	check(ana, "Ana", 2, 1, false)

	unseen := func(c *client, name string) {
		t.Helper()
		if ids := feedIDs(c, ""); len(ids) != 0 {
			t.Errorf("%s still sees %v", name, ids)
		}
		if n := c.do("GET", "/api/feed/new", "", 200)["count"]; n != 0.0 {
			t.Errorf("%s has %v new", name, n)
		}
	}
	exec(t, pool, "INSERT INTO post_reports (reporter_id, post_id, reason) VALUES ($1, $2, 'spam')", caioID, id)
	unseen(caio, "Caio")
	bia.do("POST", "/api/friends/"+anaID+"/block", "", 204)
	unseen(bia, "Bia")
	insertPost(t, pool, biaID, "Bok od Bije!", "hr", time.Now())
	if n := ana.do("GET", "/api/feed/new", "", 200)["count"]; n != 0.0 {
		t.Errorf("Ana has %v new from who blocked her", n)
	}
	check(ana, "Ana", 1, 0, false)
}

// The languages of the feed are the ones the app knows.
func TestFeedLanguages(t *testing.T) {
	pool := testPool(t)
	c, _ := poster(t, pool, newServer(t, pool, 1000), "Ana")
	rows, err := pool.Query(t.Context(), "SELECT code FROM languages")
	if err != nil {
		t.Fatal(err)
	}
	codes, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil || len(codes) != 7 {
		t.Fatalf("languages = %v, %v; want 7", codes, err)
	}
	for _, code := range codes {
		c.do("GET", "/api/feed?language="+code, "", 200)
	}
}

func replyBody(clientID, body string) string {
	b, _ := json.Marshal(map[string]any{"client_id": clientID, "body": body, "swearing": false})
	return string(b)
}

func newReply(body string) string {
	return replyBody(uuid.NewString(), body)
}

// postOf is the post and its first replies, as GET /api/posts/{id} answers.
func postOf(c *client, id string) (map[string]any, []string) {
	c.t.Helper()
	got := c.do("GET", "/api/posts/"+id, "", 200)
	ids := []string{}
	for _, r := range got["replies"].([]any) {
		ids = append(ids, r.(map[string]any)["id"].(string))
	}
	return got["post"].(map[string]any), ids
}

func TestLikes(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	ana, _ := poster(t, pool, base, "Ana")
	id := ana.do("POST", "/api/feed", newPost("Bok!"), 201)["id"].(string)
	like := "/api/posts/" + id + "/like"

	// Liking needs a handle, but not the accepted terms.
	bia := newClient(t, base)
	bia.do("POST", "/api/auth/signup", creds(newEmail(t, pool), "Senha-segura1"), 201)
	biaID := bia.do("GET", "/api/me", "", 200)["id"]
	bia.wantError("PUT", like, "", 422, "username_required")
	bia.wantError("DELETE", like, "", 422, "username_required")
	bia.do("PUT", "/api/me/username", fmt.Sprintf(`{"username": %q}`, handle("bia")), 200)

	check := func(method string, likes float64, liked bool) {
		t.Helper()
		if got := bia.do(method, like, "", 200); got["likes"] != likes || got["liked"] != liked || len(got) != 2 {
			t.Errorf("%s = %v, want %v likes, liked %v", method, got, likes, liked)
		}
	}
	check("PUT", 1, true)
	check("PUT", 1, true)
	if post, _ := postOf(ana, id); post["likes"] != 1.0 || post["liked"] != false {
		t.Errorf("Ana sees %v", post)
	}
	check("DELETE", 0, false)
	check("DELETE", 0, false)

	for _, path := range []string{"x", uuid.NewString()} {
		bia.wantError("PUT", "/api/posts/"+path+"/like", "", 404, "not_found")
		bia.wantError("DELETE", "/api/posts/"+path+"/like", "", 404, "not_found")
	}

	exec(t, pool, "INSERT INTO post_bans (user_id) VALUES ($1)", biaID)
	bia.wantError("PUT", like, "", 403, "feed_suspended")
	exec(t, pool, "DELETE FROM post_bans WHERE user_id = $1", biaID)

	// Under review or taken down, nobody likes it, the author included.
	for _, status := range []string{"hidden", "removed"} {
		exec(t, pool, "UPDATE posts SET status = $2 WHERE id = $1", id, status)
		ana.wantError("PUT", like, "", 404, "not_found")
		bia.wantError("PUT", like, "", 404, "not_found")
	}
	exec(t, pool, "UPDATE posts SET status = 'visible' WHERE id = $1", id)

	// Ana used 2 of her 60 likes a minute above.
	for range 58 {
		ana.do("PUT", like, "", 200)
	}
	ana.wantError("DELETE", like, "", 429, "rate_limited")
}

func TestReplies(t *testing.T) {
	pool := testPool(t)
	emptyFeed(t, pool)
	base := newServer(t, pool, 1000)
	ana, anaID := poster(t, pool, base, "Ana")
	bia, biaID := poster(t, pool, base, "Bia")
	id := ana.do("POST", "/api/feed", postBody(uuid.NewString(), "Bok!", "it", "slang"), 201)["id"].(string)
	replies := "/api/posts/" + id + "/replies"

	empty := ana.do("GET", "/api/posts/"+id, "", 200)
	if list, ok := empty["replies"].([]any); !ok || len(list) != 0 || empty["next"] != nil {
		t.Errorf("no replies yet = %v", empty)
	}

	clientID := uuid.NewString()
	first := bia.do("POST", replies, replyBody(clientID, "  Bok i tebi!  "), 201)
	if first["body"] != "Bok i tebi!" || first["language"] != "it" || first["topic"] != "slang" || first["mine"] != true {
		t.Errorf("reply = %v", first)
	}
	replyID := first["id"].(string)
	second := ana.do("POST", replies, newReply("Kako si?"), 201)["id"].(string)
	post, ids := postOf(ana, id)
	if post["replies"] != 2.0 || strings.Join(ids, " ") != replyID+" "+second {
		t.Errorf("post %v, replies %v", post, ids)
	}
	if ids := feedIDs(ana, ""); len(ids) != 1 || ids[0] != id {
		t.Errorf("feed = %v", ids)
	}
	if n := bia.do("GET", "/api/feed/new", "", 200)["count"]; n != 1.0 {
		t.Errorf("new = %v, want only the post", n)
	}
	if got, ids := postOf(ana, replyID); got["id"] != replyID || len(ids) != 0 {
		t.Errorf("a reply by its address = %v, %v", got, ids)
	}

	bia.wantError("POST", "/api/posts/"+replyID+"/replies", newReply("deeper"), 422, "invalid_post")
	bia.wantError("POST", replies, newReply("  "), 422, "invalid_post")
	bia.wantError("POST", replies, newReply(strings.Repeat("a", 281)), 422, "invalid_post")
	bia.wantError("POST", replies, newReply("bok I TEBI!"), 409, "repeated_post")
	bia.wantError("POST", "/api/feed", newPost("Bok i tebi!"), 409, "repeated_post")
	for _, path := range []string{"x", uuid.NewString()} {
		bia.wantError("POST", "/api/posts/"+path+"/replies", newReply("oi"), 404, "not_found")
		bia.wantError("GET", "/api/posts/"+path, "", 404, "not_found")
	}
	bia.wantError("GET", "/api/posts/"+id+"?cursor=x", "", 422, "invalid_post")

	// Writing needs the accepted terms.
	caio := newClient(t, base)
	person(t, caio, newEmail(t, pool), "Caio", handle("caio"))
	caio.wantError("POST", replies, newReply("oi"), 422, "feed_terms_required")

	// Posts do not count: 20 replies in ten minutes, resends aside.
	bia.do("POST", "/api/feed", newPost("a post of Bia"), 201)
	for i := range 19 {
		bia.do("POST", replies, newReply(fmt.Sprint("reply ", i)), 201)
	}
	bia.wantError("POST", replies, newReply("the 21st"), 429, "post_limit")
	if again := bia.do("POST", replies, replyBody(clientID, "Bok i tebi!"), 201); again["id"] != replyID {
		t.Errorf("sent twice: %v and %v", replyID, again["id"])
	}
	// And replies do not count towards the posts.
	for i := range 4 {
		bia.do("POST", "/api/feed", newPost(fmt.Sprint("post ", i)), 201)
	}
	exec(t, pool, "UPDATE posts SET created_at = created_at - interval '11 minutes' WHERE author_id = $1", biaID)
	bia.do("POST", replies, newReply("the 21st"), 201)

	// Under review: only the author opens it, and nobody replies.
	exec(t, pool, "UPDATE posts SET status = 'hidden' WHERE id = $1", id)
	if post, _ := postOf(ana, id); post["hidden"] != true {
		t.Errorf("the author sees %v", post)
	}
	bia.wantError("GET", "/api/posts/"+id, "", 404, "not_found")
	ana.wantError("POST", replies, newReply("my own"), 404, "not_found")
	bia.wantError("POST", replies, newReply("of another"), 404, "not_found")
	exec(t, pool, "UPDATE posts SET status = 'removed' WHERE id = $1", id)
	ana.wantError("GET", "/api/posts/"+id, "", 404, "not_found")
	ana.wantError("POST", replies, newReply("my own"), 404, "not_found")

	// Deleting the post takes the replies along.
	exec(t, pool, "UPDATE posts SET status = 'visible' WHERE id = $1", id)
	ana.do("DELETE", "/api/posts/"+id, "", 204)
	ana.wantError("GET", "/api/posts/"+replyID, "", 404, "not_found")
	var rows int
	if err := pool.QueryRow(t.Context(), "SELECT count(*) FROM posts WHERE reply_to IS NOT NULL AND author_id IN ($1, $2)",
		anaID, biaID).Scan(&rows); err != nil || rows != 0 {
		t.Errorf("%d replies left, %v", rows, err)
	}
}

// Under a visible post, the list and the count leave out the same replies.
func TestUnseenReplies(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	ana, anaID := poster(t, pool, base, "Ana")
	bia, biaID := poster(t, pool, base, "Bia")
	caio, _ := poster(t, pool, base, "Caio")
	id := insertPost(t, pool, anaID, "Bok!", "hr", time.Now())
	reply := func(body string) string {
		t.Helper()
		return caio.do("POST", "/api/posts/"+id+"/replies", newReply(body), 201)["id"].(string)
	}
	seen, hidden, removed, reported := reply("seen"), reply("hidden"), reply("removed"), reply("reported")
	exec(t, pool, "UPDATE posts SET status = 'hidden' WHERE id = $1", hidden)
	exec(t, pool, "UPDATE posts SET status = 'removed' WHERE id = $1", removed)
	exec(t, pool, "INSERT INTO post_reports (reporter_id, post_id, reason) VALUES ($1, $2, 'spam')", biaID, reported)

	for _, reader := range []struct {
		c    *client
		name string
		want []string
	}{
		{bia, "Bia", []string{seen}},
		{ana, "Ana", []string{seen, reported}},
	} {
		post, ids := postOf(reader.c, id)
		if strings.Join(ids, " ") != strings.Join(reader.want, " ") || post["replies"] != float64(len(reader.want)) {
			t.Errorf("%s: replies %v, count %v; want %v", reader.name, ids, post["replies"], reader.want)
		}
	}
}

// A reply is only there for who can see the post it answers.
func TestReplyFollowsItsPost(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	ana, anaID := poster(t, pool, base, "Ana")
	bia, biaID := poster(t, pool, base, "Bia")
	caio, _ := poster(t, pool, base, "Caio")

	thread := func(body string) (string, string) {
		t.Helper()
		id := ana.do("POST", "/api/feed", newPost(body), 201)["id"].(string)
		return id, caio.do("POST", "/api/posts/"+id+"/replies", newReply("to "+body), 201)["id"].(string)
	}
	gone := func(c *client, reply string) {
		t.Helper()
		c.wantError("GET", "/api/posts/"+reply, "", 404, "not_found")
		c.wantError("PUT", "/api/posts/"+reply+"/like", "", 404, "not_found")
		c.wantError("DELETE", "/api/posts/"+reply+"/like", "", 404, "not_found")
		c.wantError("POST", "/api/posts/"+reply+"/replies", newReply("deeper"), 404, "not_found")
	}

	id, reply := thread("under review")
	exec(t, pool, "UPDATE posts SET status = 'hidden' WHERE id = $1", id)
	gone(bia, reply)
	gone(caio, reply)
	if _, ids := postOf(ana, id); len(ids) != 1 || ids[0] != reply {
		t.Errorf("the author sees replies %v", ids)
	}
	postOf(ana, reply)

	exec(t, pool, "UPDATE posts SET status = 'removed' WHERE id = $1", id)
	gone(ana, reply)
	gone(bia, reply)

	id, reply = thread("reported")
	exec(t, pool, "INSERT INTO post_reports (reporter_id, post_id, reason) VALUES ($1, $2, 'spam')", biaID, id)
	gone(bia, reply)
	postOf(ana, reply)

	_, reply = thread("blocked by the reader")
	bia.do("POST", "/api/friends/"+anaID+"/block", "", 204)
	gone(bia, reply)
	postOf(caio, reply)

	// And the other way around: the author of the post blocked the reader.
	dora, doraID := poster(t, pool, base, "Dora")
	ana.do("POST", "/api/friends/"+doraID+"/block", "", 204)
	gone(dora, reply)
}

// Waiting for the lock of the person must not leave a post with an old time.
func TestPostTimeAfterWaiting(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	ana, anaID := poster(t, pool, base, "Ana")
	parent := ana.do("POST", "/api/feed", newPost("Bok!"), 201)["id"].(string)

	replies := "/api/posts/" + parent + "/replies"
	for path, body := range map[string]string{"/api/feed": newPost("after waiting"), replies: newReply("after waiting too")} {
		tx := hold(t, pool, "SELECT 1 FROM user_settings WHERE user_id = $1 FOR UPDATE", anaID)
		done := make(chan string)
		go func() {
			res, err := ana.http.Post(base+path, "application/json", strings.NewReader(body))
			if err != nil {
				t.Error(err)
				done <- ""
				return
			}
			defer res.Body.Close()
			var got struct{ ID string }
			if err := json.NewDecoder(res.Body).Decode(&got); err != nil {
				t.Error(err)
			}
			done <- got.ID
		}()
		waitForLocks(t, tx, 1)
		var released time.Time
		if err := tx.QueryRow(t.Context(), "SELECT clock_timestamp()").Scan(&released); err != nil {
			t.Fatal(err)
		}
		release(t, tx)
		var created time.Time
		if err := pool.QueryRow(t.Context(), "SELECT created_at FROM posts WHERE id = $1", <-done).Scan(&created); err != nil {
			t.Fatal(err)
		}
		if created.Before(released) {
			t.Errorf("%s: created %v before the lock was released at %v", path, created, released)
		}
	}
}

// The suspension may arrive while the post waits for the lock of the person.
func TestSuspendedWhileWaiting(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	ana, anaID := poster(t, pool, base, "Ana")
	parent := ana.do("POST", "/api/feed", newPost("Bok!"), 201)["id"].(string)

	for path, body := range map[string]string{
		"/api/feed":                         newPost("too late"),
		"/api/posts/" + parent + "/replies": newReply("too late too"),
	} {
		exec(t, pool, "DELETE FROM post_bans WHERE user_id = $1", anaID)
		tx := hold(t, pool, "SELECT 1 FROM user_settings WHERE user_id = $1 FOR UPDATE", anaID)
		status := make(chan int, 1)
		go func() { status <- send(ana, "POST", path, body) }()
		waitForLocks(t, tx, 1)
		if _, err := tx.Exec(t.Context(), "INSERT INTO post_bans (user_id) VALUES ($1)", anaID); err != nil {
			t.Fatal(err)
		}
		release(t, tx)
		if got := <-status; got != 403 {
			t.Errorf("%s: status %d, want 403", path, got)
		}
	}
}

func TestReplyPages(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	ana, anaID := poster(t, pool, base, "Ana")
	id := insertPost(t, pool, anaID, "Bok!", "hr", time.Now().Add(-2*time.Hour))
	// Some at the very same time, where only the id tells them apart.
	exec(t, pool, `INSERT INTO posts (author_id, client_id, reply_to, language, topic, body, created_at)
		SELECT $1, gen_random_uuid(), $2, 'hr', 'chat', 'reply ' || n, date_trunc('second', now()) - interval '1 hour' + (n / 3) * interval '1 second'
		FROM generate_series(1, 55) n`, anaID, id)
	rows, err := pool.Query(t.Context(), "SELECT id::text FROM posts WHERE reply_to = $1 ORDER BY created_at, id", id)
	if err != nil {
		t.Fatal(err)
	}
	all, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		t.Fatal(err)
	}

	first := ana.do("GET", "/api/posts/"+id, "", 200)
	if len(first["replies"].([]any)) != 50 || first["next"] == nil {
		t.Fatalf("first page = %v", first)
	}
	second := ana.do("GET", "/api/posts/"+id+"?cursor="+url.QueryEscape(first["next"].(string)), "", 200)
	got := []string{}
	for _, r := range append(first["replies"].([]any), second["replies"].([]any)...) {
		got = append(got, r.(map[string]any)["id"].(string))
	}
	if strings.Join(got, " ") != strings.Join(all, " ") || second["next"] != nil {
		t.Errorf("both pages = %v\nwant %v; next %v", got, all, second["next"])
	}
}

func TestBlockHidesBothWays(t *testing.T) {
	pool := testPool(t)
	emptyFeed(t, pool)
	base := newServer(t, pool, 1000)
	ana, anaID := poster(t, pool, base, "Ana")
	bia, _ := poster(t, pool, base, "Bia")
	caio, _ := poster(t, pool, base, "Caio")
	ofAna := ana.do("POST", "/api/feed", newPost("Bok od Ane!"), 201)["id"].(string)
	ofBia := bia.do("POST", "/api/feed", newPost("Bok od Bije!"), 201)["id"].(string)
	ana.do("PUT", "/api/posts/"+ofBia+"/like", "", 200)
	bia.do("PUT", "/api/posts/"+ofAna+"/like", "", 200)
	anaToBia := ana.do("POST", "/api/posts/"+ofBia+"/replies", newReply("Ana to Bia"), 201)["id"].(string)
	biaToAna := bia.do("POST", "/api/posts/"+ofAna+"/replies", newReply("Bia to Ana"), 201)["id"].(string)

	bia.do("POST", "/api/friends/"+anaID+"/block", "", 204)

	for _, side := range []struct {
		c                            *client
		name, own, other, otherReply string
	}{
		{ana, "Ana", ofAna, ofBia, biaToAna},
		{bia, "Bia", ofBia, ofAna, anaToBia},
	} {
		c := side.c
		c.wantError("GET", "/api/posts/"+side.other, "", 404, "not_found")
		c.wantError("GET", "/api/posts/"+side.otherReply, "", 404, "not_found")
		c.wantError("PUT", "/api/posts/"+side.other+"/like", "", 404, "not_found")
		c.wantError("POST", "/api/posts/"+side.other+"/replies", newReply("again"), 404, "not_found")
		if ids := feedIDs(c, ""); len(ids) != 1 || ids[0] != side.own {
			t.Errorf("%s: feed = %v", side.name, ids)
		}
		if n := c.do("GET", "/api/feed/new", "", 200)["count"]; n != 0.0 {
			t.Errorf("%s: %v new", side.name, n)
		}
		post, ids := postOf(c, side.own)
		if len(ids) != 0 || post["likes"] != 0.0 || post["replies"] != 0.0 {
			t.Errorf("%s: post %v, replies %v", side.name, post, ids)
		}
	}

	// Someone else still sees everything.
	if ids := feedIDs(caio, ""); len(ids) != 2 {
		t.Errorf("Caio: feed = %v", ids)
	}
	for id, reply := range map[string]string{ofAna: biaToAna, ofBia: anaToBia} {
		post, ids := postOf(caio, id)
		if post["likes"] != 1.0 || post["replies"] != 1.0 || len(ids) != 1 || ids[0] != reply {
			t.Errorf("Caio: post %v, replies %v", post, ids)
		}
	}
}
