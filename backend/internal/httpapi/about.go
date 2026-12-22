package httpapi

import (
	"encoding/json"
	"net/http"
	"slices"
	"strings"

	"github.com/google/uuid"

	"zovemse/backend/internal/store"
)

// What people tell about themselves. The same lists are in
// features/profile/about.ts, and the interests also in 00018_about.sql.

const (
	maxBioLength = 160
	maxLanguages = 10
	maxInterests = 5
)

var (
	countries = strings.Fields(`
		AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ
		CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR
		GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM JO JP
		KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS
		MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA
		RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR
		TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW`)
	spokenLanguages = strings.Fields(`
		af am ar az be bg bn bs ca cs cy da de el en eo es et eu fa fi fil fr ga gl gn gu ha he hi hr ht hu hy
		id ig is it ja ka kea kk km kn ko ku ky la lb ln lo lt lv mg mi mk ml mn mr ms mt my ne nl no pa pl ps pt qu
		ro ru sk sl sm so sq sr sv sw ta te th ti tr uk ur uz vi wo xh yi yo zh zu`)
	languageLevels = strings.Fields(`beginner basic intermediate advanced fluent native`)
	interests      = strings.Fields(`
		travel music football sports cooking movies games books
		art photography technology nature animals history dance fashion`)
)

type spokenLanguage struct {
	Code  string `json:"code"`
	Level string `json:"level"`
}

// aboutResponse goes in the settings and in the public profile.
type aboutResponse struct {
	Country   string           `json:"country"`
	Bio       string           `json:"bio"`
	Languages []spokenLanguage `json:"languages"`
	Interests []string         `json:"interests"`
}

func newAboutResponse(country, bio string, languages []byte, interests []string) aboutResponse {
	out := aboutResponse{Country: country, Bio: bio, Languages: []spokenLanguage{}, Interests: interests}
	// Only patchSettings writes the list. One that cannot be read shows as empty.
	if err := json.Unmarshal(languages, &out.Languages); err != nil || out.Languages == nil {
		out.Languages = []spokenLanguage{}
	}
	if out.Interests == nil {
		out.Interests = []string{}
	}
	return out
}

// cleanBio puts the text in one line. Empty takes it back.
func cleanBio(raw string) (string, bool) {
	bio := strings.Join(strings.Fields(raw), " ")
	if bio == "" {
		return "", true
	}
	return cleanText(bio, maxBioLength)
}

func validLanguages(list []spokenLanguage) bool {
	seen := map[string]bool{}
	for _, l := range list {
		if seen[l.Code] || !slices.Contains(spokenLanguages, l.Code) || !slices.Contains(languageLevels, l.Level) {
			return false
		}
		seen[l.Code] = true
	}
	return len(list) <= maxLanguages
}

func validInterests(list []string) bool {
	seen := map[string]bool{}
	for _, one := range list {
		if seen[one] || !slices.Contains(interests, one) {
			return false
		}
		seen[one] = true
	}
	return len(list) <= maxInterests
}

// mayWrite keeps who is suspended from putting a new name or bio before
// everyone. Taking them back, or saving what is already there, is fine.
func (s *server) mayWrite(w http.ResponseWriter, r *http.Request, name, bio *string) bool {
	if (name == nil || *name == "") && (bio == nil || *bio == "") {
		return true
	}
	userID := currentUser(r).ID
	p, err := s.q.GetPoster(r.Context(), userID)
	if err != nil {
		internalError(w, r, err)
		return false
	}
	if !p.Suspended {
		return true
	}
	now, err := s.q.GetSettings(r.Context(), userID)
	if err != nil {
		internalError(w, r, err)
		return false
	}
	changes := func(v *string, old string) bool { return v != nil && *v != "" && *v != old }
	if changes(name, now.DisplayName) || changes(bio, now.Bio) {
		writeError(w, http.StatusForbidden, "profile_suspended", "Sua conta está suspensa e não pode mudar o nome nem a bio.")
		return false
	}
	return true
}

// reportProfile is for the bio and the name. The profile stays as it is until
// a moderator decides.
func (s *server) reportProfile(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Reason string `json:"reason"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	if !slices.Contains(reportReasons, in.Reason) {
		writeInvalidReport(w, "Escolha o motivo da denúncia.")
		return
	}
	p, ok := s.visibleProfile(w, r)
	if !ok {
		return
	}
	viewer := currentUser(r).ID
	if p.UserID == viewer {
		writeInvalidReport(w, "Não dá para denunciar o próprio perfil.")
		return
	}
	err := s.q.ReportProfile(r.Context(), store.ReportProfileParams{ReporterID: viewer, UserID: p.UserID, Reason: in.Reason})
	if err != nil {
		internalError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// profileCaseResponse is a profile with open reports.
type profileCaseResponse struct {
	ID          uuid.UUID       `json:"id"`
	Username    string          `json:"username"`
	DisplayName string          `json:"display_name"`
	Bio         string          `json:"bio"`
	Suspended   bool            `json:"suspended"`
	Reasons     reasonsResponse `json:"reasons"`
	Reports     int32           `json:"reports"`
}

func newProfileCases(rows []store.ListProfileCasesRow) []profileCaseResponse {
	out := make([]profileCaseResponse, len(rows))
	for i, c := range rows {
		out[i] = profileCaseResponse{
			ID: c.UserID, Username: c.Username, DisplayName: c.DisplayName, Bio: c.Bio, Suspended: c.Suspended,
			Reasons: reasonsResponse{Spam: c.Spam, Abuse: c.Abuse, Sexual: c.Sexual, Other: c.Other},
			Reports: c.Reports,
		}
	}
	return out
}

// reviewProfile keeps the bio or erases it, and closes the open reports.
func (s *server) reviewProfile(w http.ResponseWriter, r *http.Request) {
	id, ok := postID(w, r)
	if !ok {
		return
	}
	in, ok := readDecision(w, r)
	if !ok {
		return
	}
	tx, err := s.pool.Begin(r.Context())
	if err != nil {
		internalError(w, r, err)
		return
	}
	defer func() { _ = tx.Rollback(r.Context()) }()
	q := s.q.WithTx(tx)
	resolved, err := q.ResolveProfileReports(r.Context(), id)
	if err == nil && resolved == 0 {
		writeNotFound(w)
		return
	}
	if err == nil && in.Action == "remove" {
		err = q.ClearBio(r.Context(), id)
	}
	if err == nil && in.Suspend != "" {
		err = q.SuspendPerson(r.Context(), store.SuspendPersonParams{UserID: id, Forever: in.Suspend == "forever"})
	}
	if err == nil {
		err = tx.Commit(r.Context())
	}
	if err != nil {
		internalError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
