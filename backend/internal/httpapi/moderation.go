package httpapi

import (
	"context"
	"errors"
	"net/http"
	"slices"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"

	"zovemse/backend/internal/auth"
	"zovemse/backend/internal/store"
)

const (
	reportRateLimit = 10
	// reportsToHide is how many people take a post down until it is reviewed.
	reportsToHide = 3
	maxCases      = 50
)

var reportReasons = []string{"spam", "abuse", "sexual", "other"}

func writeInvalidReport(w http.ResponseWriter, message string) {
	writeError(w, http.StatusUnprocessableEntity, "invalid_report", message)
}

// reportPost is for posts and replies. Who reported one stops seeing it.
func (s *server) reportPost(w http.ResponseWriter, r *http.Request) {
	id, ok := postID(w, r)
	if !ok {
		return
	}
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
	userID := currentUser(r).ID

	tx, err := s.pool.Begin(r.Context())
	if err != nil {
		internalError(w, r, err)
		return
	}
	defer func() { _ = tx.Rollback(r.Context()) }()
	q := s.q.WithTx(tx)
	if !lockPostForReview(w, r, q, id) {
		return
	}
	reported, err := q.HasReported(r.Context(), store.HasReportedParams{ReporterID: userID, PostID: id})
	if err != nil {
		internalError(w, r, err)
		return
	}
	if reported {
		w.WriteHeader(http.StatusNoContent)
		return
	}
	post, ok := visiblePost(w, r, q, id, userID)
	if !ok {
		return
	}
	if post.AuthorID == userID {
		writeInvalidReport(w, "Não dá para denunciar a própria publicação.")
		return
	}
	err = q.ReportPost(r.Context(), store.ReportPostParams{ReporterID: userID, PostID: id, Reason: in.Reason})
	if err == nil {
		err = q.HideReportedPost(r.Context(), store.HideReportedPostParams{ID: id, MinReports: reportsToHide})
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

// lockPostForReview writes the response itself when it fails.
func lockPostForReview(w http.ResponseWriter, r *http.Request, q *store.Queries, id uuid.UUID) bool {
	_, err := q.LockPostForReview(r.Context(), id)
	switch {
	case errors.Is(err, pgx.ErrNoRows):
		writePostNotFound(w)
	case err != nil:
		internalError(w, r, err)
	default:
		return true
	}
	return false
}

// requireModerator makes the moderation look like an unknown address to
// everybody else, also without a session. So it takes the place of requireUser.
func (s *server) requireModerator(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		user, err := s.auth.Authenticate(r.Context(), sessionToken(r))
		if errors.Is(err, auth.ErrNoSession) {
			writeNotFound(w)
			return
		}
		if err != nil {
			internalError(w, r, err)
			return
		}
		ok, err := s.q.IsModerator(r.Context(), user.ID)
		if err != nil {
			internalError(w, r, err)
			return
		}
		if !ok {
			writeNotFound(w)
			return
		}
		next.ServeHTTP(w, r.WithContext(context.WithValue(r.Context(), userKey{}, user)))
	})
}

type casesResponse struct {
	Cases    []caseResponse        `json:"cases"`
	Profiles []profileCaseResponse `json:"profiles"`
}

// caseResponse is a post or a reply with open reports, the only ones counted.
type caseResponse struct {
	Post   postResponse `json:"post"`
	Status string       `json:"status"`
	// Suspended is about the author.
	Suspended bool            `json:"suspended"`
	Reasons   reasonsResponse `json:"reasons"`
	Reports   int32           `json:"reports"`
}

type reasonsResponse struct {
	Spam   int32 `json:"spam"`
	Abuse  int32 `json:"abuse"`
	Sexual int32 `json:"sexual"`
	Other  int32 `json:"other"`
}

func (s *server) listCases(w http.ResponseWriter, r *http.Request) {
	userID := currentUser(r).ID
	rows, err := s.q.ListCases(r.Context(), store.ListCasesParams{ViewerID: userID, MaxRows: maxCases})
	if err != nil {
		internalError(w, r, err)
		return
	}
	profiles, err := s.q.ListProfileCases(r.Context(), maxCases)
	if err != nil {
		internalError(w, r, err)
		return
	}
	out := casesResponse{Cases: make([]caseResponse, len(rows)), Profiles: newProfileCases(profiles)}
	for i, c := range rows {
		out.Cases[i] = caseResponse{
			Post: newPostResponse(store.GetPostRow{
				ID:          c.ID,
				Body:        c.Body,
				Language:    c.Language,
				Topic:       c.Topic,
				Swearing:    c.Swearing,
				Status:      c.Status,
				CreatedAt:   c.CreatedAt,
				AuthorID:    c.AuthorID,
				Username:    c.Username,
				DisplayName: c.DisplayName,
				Avatar:      c.Avatar,
				AvatarColor: c.AvatarColor,
				Likes:       c.Likes,
				Replies:     c.Replies,
				Liked:       c.Liked,
			}, userID),
			Status:    c.Status,
			Suspended: c.Suspended,
			Reasons:   reasonsResponse{Spam: c.Spam, Abuse: c.Abuse, Sexual: c.Sexual, Other: c.Other},
			Reports:   c.Reports,
		}
	}
	writeJSON(w, http.StatusOK, out)
}

type decision struct {
	// Action is keep or remove.
	Action string `json:"action"`
	// Suspend is empty, week or forever, and only comes with remove.
	Suspend string `json:"suspend"`
}

// readDecision writes the response itself when it fails.
func readDecision(w http.ResponseWriter, r *http.Request) (in decision, ok bool) {
	if !readJSON(w, r, &in) {
		return in, false
	}
	if in.Action == "keep" && in.Suspend == "" ||
		in.Action == "remove" && slices.Contains([]string{"", "week", "forever"}, in.Suspend) {
		return in, true
	}
	writeError(w, http.StatusUnprocessableEntity, "invalid_action", "Escolha uma das ações da moderação.")
	return in, false
}

// reviewCase keeps the post up or takes it down, and closes its open reports.
// Without any there is no case.
func (s *server) reviewCase(w http.ResponseWriter, r *http.Request) {
	id, ok := postID(w, r)
	if !ok {
		return
	}
	in, ok := readDecision(w, r)
	if !ok {
		return
	}
	status := "visible"
	if in.Action == "remove" {
		status = "removed"
	}

	tx, err := s.pool.Begin(r.Context())
	if err != nil {
		internalError(w, r, err)
		return
	}
	defer func() { _ = tx.Rollback(r.Context()) }()
	q := s.q.WithTx(tx)
	if !lockPostForReview(w, r, q, id) {
		return
	}
	resolved, err := q.ResolveReports(r.Context(), id)
	if err != nil {
		internalError(w, r, err)
		return
	}
	if resolved == 0 {
		writePostNotFound(w)
		return
	}
	err = q.ReviewPost(r.Context(), store.ReviewPostParams{ID: id, Status: status})
	if err == nil && in.Suspend != "" {
		err = q.SuspendAuthor(r.Context(), store.SuspendAuthorParams{PostID: id, Forever: in.Suspend == "forever"})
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
