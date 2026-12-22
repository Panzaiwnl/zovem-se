package httpapi

import (
	"errors"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"

	"zovemse/backend/internal/review"
	"zovemse/backend/internal/store"
)

// profileRateLimit makes it slow to go through handles looking for people.
const profileRateLimit = 60

// profileResponse is what everyone with an account sees of a person. The
// email, the reason to learn, the goal and what was right or wrong stay out.
type profileResponse struct {
	ID          uuid.UUID `json:"id"`
	Username    string    `json:"username"`
	DisplayName string    `json:"display_name"`
	Avatar      string    `json:"avatar"`
	AvatarColor string    `json:"avatar_color"`
	// AvatarPhoto is only for accepted friends.
	AvatarPhoto *uuid.UUID `json:"avatar_photo"`
	CourseCode  string     `json:"course_code"`
	// Since is the month of the account, such as 2026-12.
	Since string `json:"since"`
	// Relation is self, none, friends, sent or received.
	Relation string `json:"relation"`

	Streak     int   `json:"streak"`
	BestStreak int   `json:"best_streak"`
	XP         int64 `json:"xp"`
	Answers    int64 `json:"total_answers"`
	KnownCards int64 `json:"known_cards"`
	aboutResponse
}

// xpOf is the same sum as in features/progress/progress.ts. It is made here so
// that how much someone gets wrong does not leave the server.
func xpOf(st review.Stats) int64 {
	points := func(answers, right int64) int64 { return 10*right + 2*(answers-right) }
	return points(st.TotalAnswers, st.TotalRight) + points(st.Ever.Questions, st.Ever.Right) + 10*st.Ever.Count
}

func relationOf(p store.GetProfileRow, viewer uuid.UUID) string {
	switch {
	case p.UserID == viewer:
		return "self"
	case p.Friendship == "accepted":
		return "friends"
	case p.Friendship == "pending" && p.AskedByViewer:
		return "sent"
	case p.Friendship == "pending":
		return "received"
	}
	return "none"
}

// visibleProfile finds the person of the address. On failure it has already
// written the response.
func (s *server) visibleProfile(w http.ResponseWriter, r *http.Request) (store.GetProfileRow, bool) {
	username, ok := cleanUsername(chi.URLParam(r, "username"))
	if !ok {
		writeNotFound(w)
		return store.GetProfileRow{}, false
	}
	p, err := s.q.GetProfile(r.Context(), store.GetProfileParams{ViewerID: currentUser(r).ID, Username: username})
	switch {
	case errors.Is(err, pgx.ErrNoRows):
		writeNotFound(w)
	case err != nil:
		internalError(w, r, err)
	default:
		return p, true
	}
	return store.GetProfileRow{}, false
}

func (s *server) getProfile(w http.ResponseWriter, r *http.Request) {
	p, ok := s.visibleProfile(w, r)
	if !ok {
		return
	}
	viewer := currentUser(r).ID
	// The days are counted in the time zone of who looks, as the other one is
	// not known. Around midnight, the streak may be a day apart.
	stats, err := s.review.Stats(r.Context(), p.UserID, userNow(r))
	if err != nil {
		internalError(w, r, err)
		return
	}
	out := profileResponse{
		ID:          p.UserID,
		Username:    p.Username,
		DisplayName: p.DisplayName,
		Avatar:      p.Avatar,
		AvatarColor: p.AvatarColor,
		CourseCode:  p.CourseCode,
		Since:       p.CreatedAt.Format("2006-01"),
		Relation:    relationOf(p, viewer),
		Streak:      stats.Streak,
		BestStreak:  stats.BestStreak,
		XP:          xpOf(stats),
		Answers:     stats.TotalAnswers,
		KnownCards:  stats.KnownCards,

		aboutResponse: newAboutResponse(p.Country, p.Bio, p.Languages, p.Interests),
	}
	if out.Relation == "friends" {
		out.AvatarPhoto = p.AvatarPhoto
	}
	writeJSON(w, http.StatusOK, out)
}
