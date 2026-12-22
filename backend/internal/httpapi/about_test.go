package httpapi_test

import (
	"reflect"
	"strings"
	"testing"

	"github.com/jackc/pgx/v5/pgxpool"
)

func profileCases(c *client) []map[string]any {
	var out []map[string]any
	for _, one := range c.do("GET", "/api/moderation", "", 200)["profiles"].([]any) {
		out = append(out, one.(map[string]any))
	}
	return out
}

func emptyProfileReports(t *testing.T, pool *pgxpool.Pool) {
	t.Helper()
	exec(t, pool, "DELETE FROM profile_reports")
}

func TestAbout(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	ana, bia := newClient(t, base), newClient(t, base)
	biaHandle := handle("bia")
	person(t, ana, newEmail(t, pool), "Ana", handle("ana"))
	person(t, bia, newEmail(t, pool), "Bia", biaHandle)

	check := func(country, bio string, languages, interests []any) {
		t.Helper()
		for from, got := range map[string]map[string]any{
			"profile":  ana.do("GET", "/api/profiles/"+biaHandle, "", 200),
			"settings": bia.do("GET", "/api/me", "", 200)["settings"].(map[string]any),
		} {
			if got["country"] != country || got["bio"] != bio || !reflect.DeepEqual(got["languages"], languages) || !reflect.DeepEqual(got["interests"], interests) {
				t.Errorf("%s = %v, %v, %v, %v", from, got["country"], got["bio"], got["languages"], got["interests"])
			}
		}
	}
	check("", "", []any{}, []any{})
	bia.do("PATCH", "/api/me/settings", `{"country": "BR", "bio": " Viagens\n e  café ☕ ",
		"languages": [{"code": "pt", "level": "native"}, {"code": "hr", "level": "beginner"}], "interests": ["music", "travel"]}`, 200)
	languages := []any{map[string]any{"code": "pt", "level": "native"}, map[string]any{"code": "hr", "level": "beginner"}}
	check("BR", "Viagens e café ☕", languages, []any{"music", "travel"})
	bia.do("PATCH", "/api/me/settings", `{"theme": "dark"}`, 200)
	check("BR", "Viagens e café ☕", languages, []any{"music", "travel"})

	for _, body := range []string{
		`{"country": "br"}`, `{"country": "ZZ"}`,
		`{"languages": [{"code": "xx", "level": "native"}]}`, `{"languages": [{"code": "pt", "level": "best"}]}`,
		`{"languages": [{"code": "pt", "level": "native"}, {"code": "pt", "level": "basic"}]}`,
		`{"languages": [` + strings.TrimSuffix(strings.Repeat(`{"code": "pt", "level": "native"},`, 11), ",") + `]}`,
		`{"interests": ["money"]}`, `{"interests": ["art", "art"]}`,
		`{"interests": ["travel", "music", "football", "sports", "cooking", "movies"]}`,
	} {
		bia.wantError("PATCH", "/api/me/settings", body, 422, "invalid_profile")
	}
	bia.do("PATCH", "/api/me/settings", `{"bio": "`+strings.Repeat("ã", 160)+`"}`, 200)
	bia.wantError("PATCH", "/api/me/settings", `{"bio": "`+strings.Repeat("a", 161)+`"}`, 422, "invalid_bio")
	bia.wantError("PATCH", "/api/me/settings", `{"bio": "a\u202eb"}`, 422, "invalid_bio")

	bia.do("PATCH", "/api/me/settings", `{"country": "", "bio": "", "languages": [], "interests": []}`, 200)
	check("", "", []any{}, []any{})
}

func TestReportedProfile(t *testing.T) {
	pool := testPool(t)
	base := newServer(t, pool, 1000)
	emptyProfileReports(t, pool)
	mod, _ := moderator(t, pool, base)
	ana, bia, caio := newClient(t, base), newClient(t, base), newClient(t, base)
	biaHandle := handle("bia")
	person(t, ana, newEmail(t, pool), "Ana", handle("ana"))
	biaID := person(t, bia, newEmail(t, pool), "Bia", biaHandle)
	person(t, caio, newEmail(t, pool), "Caio", handle("caio"))
	bia.do("PATCH", "/api/me/settings", `{"bio": "compre aqui"}`, 200)

	address, decide := "/api/profiles/"+biaHandle+"/report", "/api/moderation/profiles/"+biaID
	ana.wantError("POST", address, `{"reason": "x"}`, 422, "invalid_report")
	bia.wantError("POST", address, `{"reason": "spam"}`, 422, "invalid_report")
	ana.wantError("POST", "/api/profiles/"+handle("no")+"/report", `{"reason": "spam"}`, 404, "not_found")
	ana.do("POST", address, `{"reason": "spam"}`, 204)
	ana.do("POST", address, `{"reason": "abuse"}`, 204)
	caio.do("POST", address, `{"reason": "abuse"}`, 204)

	ana.wantError("POST", decide, `{"action": "remove"}`, 404, "not_found")
	cases := profileCases(mod)
	if len(cases) != 1 {
		t.Fatalf("cases = %v", cases)
	}
	one := cases[0]
	reasons := one["reasons"].(map[string]any)
	if one["id"] != biaID || one["username"] != biaHandle || one["bio"] != "compre aqui" || one["reports"] != 2.0 ||
		reasons["spam"] != 1.0 || reasons["abuse"] != 1.0 || one["suspended"] != false {
		t.Errorf("case = %v", one)
	}

	bioNow := func() any { return ana.do("GET", "/api/profiles/"+biaHandle, "", 200)["bio"] }
	mod.wantError("POST", decide, `{"action": "keep", "suspend": "week"}`, 422, "invalid_action")
	mod.do("POST", decide, `{"action": "keep"}`, 204)
	if len(profileCases(mod)) != 0 || bioNow() != "compre aqui" {
		t.Errorf("after keeping: %v, %v", profileCases(mod), bioNow())
	}
	mod.wantError("POST", decide, `{"action": "keep"}`, 404, "not_found")

	// Reported again, as the bio may have changed.
	ana.do("POST", address, `{"reason": "spam"}`, 204)
	mod.do("POST", decide, `{"action": "remove", "suspend": "week"}`, 204)
	if len(profileCases(mod)) != 0 || bioNow() != "" {
		t.Errorf("after erasing: %v, %v", profileCases(mod), bioNow())
	}

	// Suspended, only what others read stays closed.
	bia.wantError("PATCH", "/api/me/settings", `{"bio": "de novo"}`, 403, "profile_suspended")
	bia.wantError("PATCH", "/api/me/settings", `{"display_name": "Outra"}`, 403, "profile_suspended")
	bia.do("PATCH", "/api/me/settings", `{"display_name": "Bia", "bio": "", "country": "HR", "theme": "dark"}`, 200)
	bia.do("PATCH", "/api/me/settings", `{"display_name": ""}`, 200)

	ana.do("POST", "/api/friends/"+biaID+"/block", "", 204)
	ana.wantError("POST", address, `{"reason": "spam"}`, 404, "not_found")
}
