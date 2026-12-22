package httpapi

import (
	"errors"
	"net/http"
	"time"
	_ "time/tzdata" // servers may come without a time zone database

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"

	"zovemse/backend/internal/review"
	"zovemse/backend/internal/srs"
)

const (
	timeZoneHeader  = "X-Time-Zone"
	defaultTimeZone = "America/Sao_Paulo"
	maxAnswers      = 500
	maxQuestions    = 200
)

// userNow is the current time in the user's time zone, sent by the frontend.
// It decides when the user's day starts.
func userNow(r *http.Request) time.Time {
	name := r.Header.Get(timeZoneHeader)
	if name == "" || name == "Local" {
		name = defaultTimeZone
	}
	loc, err := time.LoadLocation(name)
	if err != nil {
		if loc, err = time.LoadLocation(defaultTimeZone); err != nil {
			loc = time.UTC
		}
	}
	return time.Now().In(loc)
}

type studyCardResponse struct {
	cardResponse
	New bool `json:"new"`
	// Delays has how many seconds each grade puts the card off, in order.
	Delays []int64 `json:"delays"`
}

type reviewResultResponse struct {
	CardID uuid.UUID `json:"card_id"`
	srs.State
	Delays []int64 `json:"delays"`
}

func seconds(delays [len(srs.Grades)]time.Duration) []int64 {
	out := make([]int64, len(delays))
	for i, d := range delays {
		out[i] = int64(d / time.Second)
	}
	return out
}

func (s *server) studyError(w http.ResponseWriter, r *http.Request, err error) {
	switch {
	case errors.Is(err, review.ErrDeckNotFound):
		writeDeckNotFound(w)
	case errors.Is(err, review.ErrCardNotFound):
		writeCardNotFound(w)
	case errors.Is(err, review.ErrInvalidGrade):
		writeError(w, http.StatusUnprocessableEntity, "invalid_grade", "A nota precisa ser de 1 a 4.")
	default:
		internalError(w, r, err)
	}
}

func (s *server) studyQueue(w http.ResponseWriter, r *http.Request) {
	var deck *uuid.UUID
	if v := r.URL.Query().Get("deck"); v != "" && v != "all" {
		id, err := uuid.Parse(v)
		if err != nil {
			writeDeckNotFound(w)
			return
		}
		deck = &id
	}
	queue, err := s.review.Queue(r.Context(), currentUser(r).ID, deck, userNow(r))
	if err != nil {
		s.studyError(w, r, err)
		return
	}
	cards := make([]studyCardResponse, len(queue.Items))
	for i, item := range queue.Items {
		cards[i] = studyCardResponse{cardResponse: newCardResponse(item.Card), New: item.New, Delays: seconds(item.Delays)}
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"target_language": queue.TargetLanguage,
		"cards":           cards,
		"next_due_at":     queue.NextDue,
	})
}

func (s *server) studyPreview(w http.ResponseWriter, r *http.Request) {
	id, err := uuid.Parse(chi.URLParam(r, "cardID"))
	if err != nil {
		s.studyError(w, r, review.ErrCardNotFound)
		return
	}
	delays, err := s.review.Delays(r.Context(), currentUser(r).ID, id, userNow(r))
	if err != nil {
		s.studyError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"delays": seconds(delays)})
}

// submitReviews takes one or many answers. Sending one again is harmless.
func (s *server) submitReviews(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Reviews []struct {
			ID         uuid.UUID `json:"id"`
			CardID     uuid.UUID `json:"card_id"`
			Grade      srs.Grade `json:"grade"`
			ClientTime time.Time `json:"client_time"`
		} `json:"reviews"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	if len(in.Reviews) == 0 || len(in.Reviews) > maxAnswers {
		writeError(w, http.StatusUnprocessableEntity, "invalid_reviews", "Envie de 1 a 500 respostas por vez.")
		return
	}
	now := userNow(r)
	answers := make([]review.Answer, len(in.Reviews))
	for i, a := range in.Reviews {
		if a.ID == uuid.Nil || a.CardID == uuid.Nil {
			writeError(w, http.StatusUnprocessableEntity, "invalid_reviews", "Cada resposta precisa de um id e de uma ficha.")
			return
		}
		if a.ClientTime.IsZero() {
			a.ClientTime = now
		}
		answers[i] = review.Answer{ID: a.ID, CardID: a.CardID, Grade: a.Grade, At: a.ClientTime}
	}
	results, err := s.review.Submit(r.Context(), currentUser(r).ID, answers, now)
	if err != nil {
		s.studyError(w, r, err)
		return
	}
	out := make([]reviewResultResponse, len(results))
	for i, res := range results {
		out[i] = reviewResultResponse{CardID: res.CardID, State: res.State, Delays: seconds(res.Delays)}
	}
	writeJSON(w, http.StatusOK, map[string]any{"results": out})
}

func (s *server) resetToday(w http.ResponseWriter, r *http.Request) {
	if err := s.review.ResetToday(r.Context(), currentUser(r).ID, userNow(r)); err != nil {
		s.studyError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) resetDeck(w http.ResponseWriter, r *http.Request) {
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeDeckNotFound(w)
		return
	}
	if err := s.review.ResetDeck(r.Context(), currentUser(r).ID, id, userNow(r)); err != nil {
		s.studyError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// completeLesson is called at the end of the exercises of a deck.
func (s *server) completeLesson(w http.ResponseWriter, r *http.Request) {
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeDeckNotFound(w)
		return
	}
	if err := s.review.CompleteLesson(r.Context(), currentUser(r).ID, id); err != nil {
		s.studyError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// saveRound is called at the end of a round of exercises. Sending one again is harmless.
func (s *server) saveRound(w http.ResponseWriter, r *http.Request) {
	var in struct {
		ID        uuid.UUID `json:"id"`
		Questions int32     `json:"questions"`
		Right     int32     `json:"right"`
		BestRun   int32     `json:"best_run"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	if in.ID == uuid.Nil || in.Questions < 0 || in.Questions > maxQuestions ||
		in.Right < 0 || in.Right > in.Questions || in.BestRun < 0 || in.BestRun > in.Right {
		writeError(w, http.StatusUnprocessableEntity, "invalid_round", "Os números destes exercícios não batem.")
		return
	}
	round := review.Round{ID: in.ID, Questions: in.Questions, Right: in.Right, BestRun: in.BestRun}
	if err := s.review.SaveRound(r.Context(), currentUser(r).ID, round, userNow(r)); err != nil {
		s.studyError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// studyStats has the streak, the answers and the exercises of the day.
func (s *server) studyStats(w http.ResponseWriter, r *http.Request) {
	stats, err := s.review.Stats(r.Context(), currentUser(r).ID, userNow(r))
	if err != nil {
		s.studyError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"streak":        stats.Streak,
		"studied_today": stats.StudiedToday,
		"answers_today": stats.AnswersToday,
		"right_today":   stats.RightToday,
		"total_answers": stats.TotalAnswers,
		"total_right":   stats.TotalRight,
		"known_cards":   stats.KnownCards,
		"days_studied":  stats.DaysStudied,
		"best_streak":   stats.BestStreak,
		"best_day":      stats.BestDay,

		"rounds_today":          stats.Today.Count,
		"round_questions_today": stats.Today.Questions,
		"best_run_today":        stats.Today.BestRun,
		"total_rounds":          stats.Ever.Count,
		"total_round_questions": stats.Ever.Questions,
		"total_round_right":     stats.Ever.Right,
	})
}

// studyMistakes lists the cards of a course answered wrong lately, to practise
// them again. It uses ?course=, or the course in the user's settings.
func (s *server) studyMistakes(w http.ResponseWriter, r *http.Request) {
	user := currentUser(r)
	settings, err := s.q.GetSettings(r.Context(), user.ID)
	if err != nil {
		internalError(w, r, err)
		return
	}
	course := settings.CourseCode
	if wanted := r.URL.Query().Get("course"); wanted != "" && wanted != course {
		ok, err := s.q.CourseExists(r.Context(), wanted)
		if err != nil {
			internalError(w, r, err)
			return
		}
		if !ok {
			writeUnknownCourse(w)
			return
		}
		course = wanted
	}
	cards, err := s.review.Mistakes(r.Context(), user.ID, course, settings.ShowProfanity, time.Now())
	if err != nil {
		internalError(w, r, err)
		return
	}
	visible := make([]cardResponse, 0, len(cards))
	for _, c := range cards {
		visible = append(visible, newCardResponse(c))
	}
	writeJSON(w, http.StatusOK, map[string]any{"cards": visible})
}
