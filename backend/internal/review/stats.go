package review

import (
	"context"
	"time"

	"github.com/google/uuid"

	"zovemse/backend/internal/store"
)

// Stats sums up how the user has been studying, in every course.
type Stats struct {
	// Streak counts the days in a row with at least one answer. It lasts
	// until the end of the day after the last one.
	Streak       int
	StudiedToday bool
	// AnswersToday includes the cards answered more than once.
	AnswersToday int64
	RightToday   int64
}

func (s *Service) Stats(ctx context.Context, user uuid.UUID, now time.Time) (Stats, error) {
	rows, err := s.q.ListStudyDays(ctx, store.ListStudyDaysParams{UserID: user, TimeZone: now.Location().String()})
	if err != nil {
		return Stats{}, err
	}
	days := make([]time.Time, len(rows))
	for i, row := range rows {
		days[i] = row.Time
	}
	since, until := dayBounds(now)
	today, err := s.q.CountAnswersBetween(ctx, store.CountAnswersBetweenParams{UserID: user, Since: since, Until: until})
	if err != nil {
		return Stats{}, err
	}
	return Stats{
		Streak:       streak(days, dayOf(now).Time),
		StudiedToday: today.Answers > 0,
		AnswersToday: today.Answers,
		RightToday:   today.RightAnswers,
	}, nil
}

// streak counts the days in a row that end today or yesterday. Days come
// latest first, and all of them are midnights in UTC.
func streak(days []time.Time, today time.Time) int {
	if len(days) == 0 || days[0].Before(today.AddDate(0, 0, -1)) {
		return 0
	}
	n := 1
	for n < len(days) && days[n].Equal(days[n-1].AddDate(0, 0, -1)) {
		n++
	}
	return n
}
