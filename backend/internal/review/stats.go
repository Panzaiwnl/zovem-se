package review

import (
	"context"
	"time"

	"github.com/google/uuid"

	"zovemse/backend/internal/store"
)

// Stats sums up how the user has been studying, in every course.
type Stats struct {
	// Streak counts the days in a row with at least one answer or finished
	// round of exercises. It lasts until the end of the day after the last one.
	Streak       int
	StudiedToday bool
	// AnswersToday includes the cards answered more than once.
	AnswersToday int64
	RightToday   int64
	// Totals since the account was made, for experience points and badges.
	TotalAnswers int64
	TotalRight   int64
	// KnownCards were answered right for long enough to wait three weeks.
	KnownCards  int64
	DaysStudied int
	BestStreak  int
	// BestDay is the most answers in one day, in the cards and in the exercises.
	BestDay int64
	// Today and Ever sum up the rounds of exercises, which grade no cards.
	Today, Ever Rounds
}

// Rounds sums up finished rounds of exercises: parts of lessons and practice.
type Rounds struct {
	Count, Questions, Right int64
	// BestRun is the most questions answered right one after the other.
	BestRun int32
}

// Round is a round of exercises just finished. The client makes the ID, so
// that sending it again does not count twice.
type Round struct {
	ID                        uuid.UUID
	Questions, Right, BestRun int32
}

// SaveRound counts a finished round for the streak, the points and the quests.
func (s *Service) SaveRound(ctx context.Context, user uuid.UUID, round Round, now time.Time) error {
	return s.q.SaveRound(ctx, store.SaveRoundParams{
		UserID: user, ClientID: round.ID, Questions: round.Questions, RightAnswers: round.Right, BestRun: round.BestRun, FinishedAt: now,
	})
}

func (s *Service) roundsSince(ctx context.Context, user uuid.UUID, since time.Time) (Rounds, error) {
	row, err := s.q.SumRoundsSince(ctx, store.SumRoundsSinceParams{UserID: user, Since: since})
	return Rounds{Count: row.Rounds, Questions: row.Questions, Right: row.RightAnswers, BestRun: row.BestRun}, err
}

func (s *Service) Stats(ctx context.Context, user uuid.UUID, now time.Time) (Stats, error) {
	rows, err := s.q.ListStudyDays(ctx, store.ListStudyDaysParams{UserID: user, TimeZone: now.Location().String()})
	if err != nil {
		return Stats{}, err
	}
	days := make([]time.Time, len(rows))
	var bestDay int64
	for i, row := range rows {
		days[i] = row.Day.Time
		bestDay = max(bestDay, row.Answers)
	}
	since, until := dayBounds(now)
	today, err := s.q.CountAnswersBetween(ctx, store.CountAnswersBetweenParams{UserID: user, Since: since, Until: until})
	if err != nil {
		return Stats{}, err
	}
	totals, err := s.q.StudyTotals(ctx, user)
	if err != nil {
		return Stats{}, err
	}
	roundsToday, err := s.roundsSince(ctx, user, since)
	if err != nil {
		return Stats{}, err
	}
	roundsEver, err := s.roundsSince(ctx, user, time.Time{})
	if err != nil {
		return Stats{}, err
	}
	return Stats{
		Streak:       streak(days, dayOf(now).Time),
		StudiedToday: today.Answers > 0 || roundsToday.Count > 0,
		AnswersToday: today.Answers,
		RightToday:   today.RightAnswers,
		TotalAnswers: totals.Answers,
		TotalRight:   totals.RightAnswers,
		KnownCards:   totals.KnownCards,
		DaysStudied:  len(days),
		BestStreak:   bestStreak(days),
		BestDay:      bestDay,
		Today:        roundsToday,
		Ever:         roundsEver,
	}, nil
}

// bestStreak is the longest run of days in a row, at any time. Days come
// latest first, and all of them are midnights in UTC.
func bestStreak(days []time.Time) int {
	best, run := 0, 0
	for i, day := range days {
		if i > 0 && day.Equal(days[i-1].AddDate(0, 0, -1)) {
			run++
		} else {
			run = 1
		}
		best = max(best, run)
	}
	return best
}

// Mistakes are the cards of a course answered wrong in the last 30 days,
// the most missed first, to practise them again.
func (s *Service) Mistakes(ctx context.Context, user uuid.UUID, course string, showProfanity bool, now time.Time) ([]store.Card, error) {
	return s.q.ListMistakes(ctx, store.ListMistakesParams{
		UserID:        user,
		Since:         now.AddDate(0, 0, -30),
		CourseCode:    course,
		ShowProfanity: showProfanity,
	})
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
