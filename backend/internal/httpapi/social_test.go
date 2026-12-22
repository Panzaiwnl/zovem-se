package httpapi_test

import (
	"bytes"
	"fmt"
	"image"
	"image/jpeg"
	"io"
	"net/http"
	"strings"
	"testing"

	"github.com/google/uuid"
)

// person signs up, takes a display name and a handle, and returns its id.
func person(t *testing.T, c *client, email, name, handle string) string {
	t.Helper()
	c.do("POST", "/api/auth/signup", creds(email, "Senha-segura1"), 201)
	c.do("PATCH", "/api/me/settings", fmt.Sprintf(`{"display_name": %q, "avatar": "kat"}`, name), 200)
	c.do("PUT", "/api/me/username", fmt.Sprintf(`{"username": %q}`, handle), 200)
	return c.do("GET", "/api/me", "", 200)["id"].(string)
}

// handle is unique for each run, so that tests never share one.
func handle(prefix string) string {
	return prefix + "_" + strings.ReplaceAll(uuid.NewString(), "-", "")[:10]
}

func friendsOf(c *client) map[string][]map[string]any {
	out := map[string][]map[string]any{}
	for kind, list := range c.do("GET", "/api/friends", "", 200) {
		for _, item := range list.([]any) {
			out[kind] = append(out[kind], item.(map[string]any))
		}
	}
	return out
}

func status(t *testing.T, c *client, method, path string) int {
	t.Helper()
	req, err := http.NewRequest(method, c.base+path, nil)
	if err != nil {
		t.Fatal(err)
	}
	res, err := c.http.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	_, _ = io.Copy(io.Discard, res.Body)
	return res.StatusCode
}

func TestUsername(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	ana := newClient(t, base)
	taken := handle("ana")
	person(t, ana, newEmail(t, pool), "Ana", taken)

	bia := newClient(t, base)
	bia.do("POST", "/api/auth/signup", creds(newEmail(t, pool), "Senha-segura1"), 201)
	bia.wantError("PUT", "/api/me/username", `{"username": "a"}`, 422, "invalid_username")
	bia.wantError("PUT", "/api/me/username", `{"username": "admin"}`, 422, "username_reserved")
	newClient(t, base).wantError("POST", "/api/auth/signup",
		fmt.Sprintf(`{"email": %q, "password": "Senha-segura1", "username": "zovemse"}`, newEmail(t, pool)), 422, "username_reserved")
	bia.wantError("PUT", "/api/me/username", fmt.Sprintf(`{"username": "@%s"}`, strings.ToUpper(taken)), 409, "username_taken")

	mine := handle("bia")
	got := bia.do("PUT", "/api/me/username", fmt.Sprintf(`{"username": "@%s"}`, mine), 200)
	if got["username"] != mine {
		t.Errorf("username = %v, want %s", got["username"], mine)
	}
	// The same one again changes nothing; another one has to wait 30 days.
	bia.do("PUT", "/api/me/username", fmt.Sprintf(`{"username": %q}`, mine), 200)
	bia.wantError("PUT", "/api/me/username", fmt.Sprintf(`{"username": %q}`, handle("bia")), 422, "username_cooldown")
}

func TestFriendsAndMessages(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	ana, bia, caio := newClient(t, base), newClient(t, base), newClient(t, base)
	anaHandle, biaHandle := handle("ana"), handle("bia")
	anaID := person(t, ana, newEmail(t, pool), "Ana", anaHandle)
	biaID := person(t, bia, newEmail(t, pool), "Bia", biaHandle)
	caioID := person(t, caio, newEmail(t, pool), "Caio", handle("caio"))

	ana.wantError("POST", "/api/friends/requests", fmt.Sprintf(`{"username": %q}`, anaHandle), 422, "cannot_add_self")
	ana.wantError("POST", "/api/friends/requests", `{"username": "ninguem_aqui_xyz"}`, 404, "user_not_found")
	ana.wantError("POST", "/api/friends/requests", `{"username": "admin"}`, 404, "user_not_found")
	ana.do("POST", "/api/friends/requests", fmt.Sprintf(`{"username": %q}`, biaHandle), 201)
	ana.wantError("POST", "/api/friends/requests", fmt.Sprintf(`{"username": %q}`, biaHandle), 409, "request_already_sent")

	// Until Bia accepts, Ana only sees the handle she typed; Bia sees who asks.
	out := friendsOf(ana)["outgoing"]
	if len(out) != 1 || out[0]["username"] != biaHandle || out[0]["display_name"] != "" || out[0]["avatar"] != "" {
		t.Errorf("outgoing shows more than the handle: %v", out)
	}
	in := friendsOf(bia)["incoming"]
	if len(in) != 1 || in[0]["id"] != anaID || in[0]["display_name"] != "Ana" {
		t.Errorf("incoming = %v", in)
	}

	// Nobody talks before the request is accepted, and only Bia can accept it.
	ana.wantError("POST", "/api/messages/"+biaID, `{"body": "oi"}`, 404, "not_found")
	ana.wantError("POST", "/api/friends/"+biaID+"/accept", "", 404, "not_found")
	caio.wantError("POST", "/api/friends/"+anaID+"/accept", "", 404, "not_found")
	bia.do("POST", "/api/friends/"+anaID+"/accept", "", 204)
	if got := friendsOf(ana)["friends"]; len(got) != 1 || got[0]["display_name"] != "Bia" {
		t.Errorf("friends = %v", got)
	}

	// Sending twice with the same client id keeps one message.
	clientID := uuid.NewString()
	first := ana.do("POST", "/api/messages/"+biaID, fmt.Sprintf(`{"client_id": %q, "body": "  Bok!  "}`, clientID), 201)
	again := ana.do("POST", "/api/messages/"+biaID, fmt.Sprintf(`{"client_id": %q, "body": "Bok!"}`, clientID), 201)
	if first["id"] != again["id"] || first["body"] != "Bok!" {
		t.Errorf("first %v, again %v", first, again)
	}
	ana.wantError("POST", "/api/messages/"+biaID, `{"body": "   "}`, 422, "invalid_message")
	ana.wantError("POST", "/api/messages/"+biaID, fmt.Sprintf(`{"body": %q}`, strings.Repeat("a", 1001)), 422, "invalid_message")

	if got := friendsOf(bia)["friends"]; len(got) != 1 || got[0]["unread"] != 1.0 {
		t.Errorf("unread = %v", got)
	}
	if got := bia.do("GET", "/api/messages/"+anaID, "", 200)["messages"].([]any); len(got) != 1 {
		t.Errorf("messages = %v", got)
	}

	// The older ones come before a message of this chat, and only of this one.
	second := bia.do("POST", "/api/messages/"+anaID, `{"body": "Kak si?"}`, 201)
	third := ana.do("POST", "/api/messages/"+biaID, `{"body": "Super!"}`, 201)
	older := ana.do("GET", "/api/messages/"+biaID+"?before="+third["id"].(string), "", 200)
	if got := older["messages"].([]any); len(got) != 2 || older["more"] != false ||
		got[0].(map[string]any)["id"] != first["id"] || got[1].(map[string]any)["id"] != second["id"] {
		t.Errorf("before the last one = %v", older)
	}
	for _, before := range []any{first["id"], uuid.NewString()} {
		if got := ana.do("GET", fmt.Sprintf("/api/messages/%s?before=%s", biaID, before), "", 200)["messages"].([]any); len(got) != 0 {
			t.Errorf("before %v = %v", before, got)
		}
	}
	ana.wantError("GET", "/api/messages/"+biaID+"?before=x", "", 404, "not_found")
	caio.wantError("GET", "/api/messages/"+biaID+"?before="+third["id"].(string), "", 404, "not_found")
	bia.do("POST", "/api/messages/"+anaID+"/read", "", 204)
	if got := friendsOf(bia)["friends"]; got[0]["unread"] != nil {
		t.Errorf("still unread: %v", got)
	}

	// Someone outside the friendship sees nothing of it.
	caio.wantError("GET", "/api/messages/"+anaID, "", 404, "not_found")
	caio.wantError("POST", "/api/messages/"+biaID, `{"body": "oi"}`, 404, "not_found")
	caio.wantError("GET", "/api/messages/"+caioID, "", 404, "not_found")

	// Bia's photo goes to her friend Ana, and not to Caio.
	var photo bytes.Buffer
	if err := jpeg.Encode(&photo, image.NewGray(image.Rect(0, 0, 256, 256)), nil); err != nil {
		t.Fatal(err)
	}
	req, _ := http.NewRequest("PUT", base+"/api/me/photo", bytes.NewReader(photo.Bytes()))
	req.Header.Set("Content-Type", "image/jpeg")
	res, err := bia.http.Do(req)
	if err != nil || res.StatusCode != 200 {
		t.Fatalf("photo: %v %v", err, res)
	}
	res.Body.Close()
	if got := status(t, ana, "GET", "/api/users/"+biaID+"/photo"); got != 200 {
		t.Errorf("friend photo: status %d", got)
	}
	if got := status(t, caio, "GET", "/api/users/"+biaID+"/photo"); got != 404 {
		t.Errorf("stranger photo: status %d", got)
	}

	// Once Bia blocks Ana, for Ana she is gone, and nothing says why.
	bia.do("POST", "/api/friends/"+anaID+"/block", "", 204)
	if got := friendsOf(ana); len(got["friends"])+len(got["blocked"])+len(got["incoming"])+len(got["outgoing"]) != 0 {
		t.Errorf("Ana still sees Bia: %v", got)
	}
	ana.wantError("POST", "/api/messages/"+biaID, `{"body": "oi"}`, 404, "not_found")
	ana.wantError("POST", "/api/friends/requests", fmt.Sprintf(`{"username": %q}`, biaHandle), 404, "user_not_found")
	if got := status(t, ana, "GET", "/api/users/"+biaID+"/photo"); got != 404 {
		t.Errorf("blocked photo: status %d", got)
	}
	// Ana can neither undo Bia's block nor turn it into her own.
	ana.do("POST", "/api/friends/"+biaID+"/block", "", 204)
	ana.do("DELETE", "/api/friends/"+biaID, "", 204)
	if got := friendsOf(bia)["blocked"]; len(got) != 1 || got[0]["id"] != anaID {
		t.Errorf("blocked = %v", got)
	}
	// Only Bia lifts it.
	bia.do("DELETE", "/api/friends/"+anaID, "", 204)
	if got := friendsOf(bia); len(got["blocked"]) != 0 {
		t.Errorf("still blocked: %v", got)
	}
}

// Blocking a stranger by id must not reveal anything about them, the course
// included: the blocker only sees the handle, as for a pending request.
func TestBlockedStrangerShowsNoCourse(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	ana := newClient(t, base)
	person(t, ana, newEmail(t, pool), "Ana", handle("ana"))

	caio := newClient(t, base)
	caioID := person(t, caio, newEmail(t, pool), "Caio", handle("caio"))
	ana.do("POST", "/api/friends/"+caioID+"/block", "", 204)

	blocked := friendsOf(ana)["blocked"]
	if len(blocked) != 1 || blocked[0]["id"] != caioID {
		t.Fatalf("blocked = %v, want Caio", blocked)
	}
	if got := blocked[0]["course_code"]; got != "" {
		t.Errorf("blocked stranger course_code = %q, want empty", got)
	}
}
