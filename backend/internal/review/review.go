// Package review runs study sessions: what to show, what each answer does to
// a card, and how to take the day back.
package review

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"slices"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/sync/errgroup"

	"zovemse/backend/internal/srs"
	"zovemse/backend/internal/store"
)

// maxAnswerAge limits how far in the past an answer kept offline may be.
const maxAnswerAge = 30 * 24 * time.Hour

var (
	ErrDeckNotFound = errors.New("review: deck not found")
	ErrCardNotFound = errors.New("review: card not found")
	ErrInvalidGrade = errors.New("review: invalid grade")
)

type Service struct {
	pool *pgxpool.Pool
	q    *store.Queries
}

func NewService(pool *pgxpool.Pool) *Service {
	return &Service{pool: pool, q: store.New(pool)}
}

// Item is a card in the queue, with how long each grade would put it off.
type Item struct {
	Card   store.Card
	New    bool
	Delays [len(srs.Grades)]time.Duration
}

type Queue struct {
	TargetLanguage string
	Items          []Item
	// NextDue is when the next card already studied comes back, if any.
	NextDue *time.Time
}

// Queue returns today's session for the user's current course: overdue cards
// first, oldest first, then every new one. deck may be nil. New official cards
// come in only after the lesson of their deck: see CompleteLesson.
func (s *Service) Queue(ctx context.Context, user uuid.UUID, deck *uuid.UUID, now time.Time) (Queue, error) {
	if deck != nil {
		if err := s.checkDeck(ctx, user, *deck); err != nil {
			return Queue{}, err
		}
	}
	info, err := s.q.GetStudyContext(ctx, user)
	if err != nil {
		return Queue{}, err
	}
	settings := info.UserSetting

	var due []store.ListDueCardsRow
	var fresh []store.Card
	var nextDue *time.Time
	g, gctx := errgroup.WithContext(ctx)
	g.Go(func() (err error) {
		due, err = s.q.ListDueCards(gctx, store.ListDueCardsParams{
			UserID: user, Now: now, CourseCode: settings.CourseCode, DeckID: deck, ShowProfanity: settings.ShowProfanity,
		})
		return err
	})
	g.Go(func() (err error) {
		fresh, err = s.q.ListNewCards(gctx, store.ListNewCardsParams{
			UserID: user, CourseCode: settings.CourseCode, DeckID: deck, ShowProfanity: settings.ShowProfanity,
		})
		return err
	})
	g.Go(func() error {
		t, err := s.q.GetNextDue(gctx, store.GetNextDueParams{
			UserID: user, Now: now, CourseCode: settings.CourseCode, DeckID: deck, ShowProfanity: settings.ShowProfanity,
		})
		if errors.Is(err, pgx.ErrNoRows) {
			return nil
		}
		nextDue = &t
		return err
	})
	if err := g.Wait(); err != nil {
		return Queue{}, err
	}

	out := Queue{TargetLanguage: info.TargetLanguage, NextDue: nextDue, Items: make([]Item, 0, len(due)+len(fresh))}
	for _, row := range due {
		st := srs.State{Interval: row.ReviewsState.Interval, Ease: row.ReviewsState.Ease, Reps: int(row.ReviewsState.Reps)}
		out.Items = append(out.Items, Item{Card: row.Card, Delays: srs.Delays(st, now)})
	}
	for _, card := range fresh {
		out.Items = append(out.Items, Item{Card: card, New: true, Delays: srs.Delays(srs.New(now), now)})
	}
	return out, nil
}

// Delays returns how long each grade would put one card off.
func (s *Service) Delays(ctx context.Context, user, card uuid.UUID, now time.Time) ([len(srs.Grades)]time.Duration, error) {
	rows, err := s.q.ListCardStates(ctx, store.ListCardStatesParams{UserID: user, CardIds: []uuid.UUID{card}})
	if err != nil {
		return [len(srs.Grades)]time.Duration{}, err
	}
	if len(rows) == 0 {
		return [len(srs.Grades)]time.Duration{}, ErrCardNotFound
	}
	st, ok := savedState(rows[0])
	if !ok {
		return srs.Delays(srs.New(now), now), nil
	}
	return srs.Delays(st.State, now), nil
}

// Answer is a grade given to a card. ID is chosen by the client and makes it
// safe to send the same answer again after a connection problem.
type Answer struct {
	ID     uuid.UUID
	CardID uuid.UUID
	Grade  srs.Grade
	At     time.Time
}

// Result is the state of a card after the answers.
type Result struct {
	CardID uuid.UUID
	State  srs.State
	Delays [len(srs.Grades)]time.Duration
}

// cardState is what the log keeps to be able to undo an answer.
type cardState struct {
	srs.State
	FirstSeenAt time.Time `json:"first_seen_at"`
}

func savedState(row store.ListCardStatesRow) (cardState, bool) {
	if row.DueAt == nil {
		return cardState{}, false
	}
	return cardState{
		State:       srs.State{Interval: *row.Interval, Ease: *row.Ease, Reps: int(*row.Reps), DueAt: *row.DueAt},
		FirstSeenAt: *row.FirstSeenAt,
	}, true
}

// Submit records answers in the order they were given. Answers to cards that
// no longer exist are dropped, so that they never block an offline queue.
func (s *Service) Submit(ctx context.Context, user uuid.UUID, answers []Answer, now time.Time) ([]Result, error) {
	answers = slices.Clone(answers)
	ids := make([]uuid.UUID, len(answers))
	cards := make([]uuid.UUID, len(answers))
	for i := range answers {
		a := &answers[i]
		if !a.Grade.Valid() {
			return nil, ErrInvalidGrade
		}
		// Device clocks can be wrong. The day is always the user's.
		a.At = a.At.In(now.Location())
		if a.At.After(now) {
			a.At = now
		} else if oldest := now.Add(-maxAnswerAge); a.At.Before(oldest) {
			a.At = oldest
		}
		ids[i], cards[i] = a.ID, a.CardID
	}
	slices.SortStableFunc(answers, func(a, b Answer) int { return a.At.Compare(b.At) })

	var results []Result
	err := pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := s.q.WithTx(tx)
		if err := q.LockUser(ctx, user); err != nil {
			return err
		}
		known, err := q.ListKnownAnswers(ctx, store.ListKnownAnswersParams{UserID: user, ClientIds: ids})
		if err != nil {
			return err
		}
		done := make(map[uuid.UUID]bool, len(known))
		for _, id := range known {
			done[*id] = true
		}
		rows, err := q.ListCardStates(ctx, store.ListCardStatesParams{UserID: user, CardIds: cards})
		if err != nil {
			return err
		}
		states := make(map[uuid.UUID]*cardState, len(rows))
		exists := make(map[uuid.UUID]bool, len(rows))
		for _, row := range rows {
			exists[row.CardID] = true
			if st, ok := savedState(row); ok {
				states[row.CardID] = &st
			}
		}

		batch := &pgx.Batch{}
		for _, a := range answers {
			if !exists[a.CardID] || done[a.ID] {
				continue
			}
			done[a.ID] = true

			before := states[a.CardID]
			after := cardState{State: srs.New(a.At), FirstSeenAt: a.At}
			var logged []byte // NULL: the card was new
			if before != nil {
				after = *before
				if logged, err = json.Marshal(before); err != nil {
					return err
				}
			}
			if after.State, err = srs.Next(after.State, a.Grade, a.At); err != nil {
				return err
			}
			states[a.CardID] = &after

			batch.Queue(`
				INSERT INTO reviews_state (user_id, card_id, "interval", ease, reps, due_at, first_seen_at)
				VALUES ($1, $2, $3, $4, $5, $6, $7)
				ON CONFLICT (user_id, card_id) DO UPDATE SET
					"interval" = excluded."interval", ease = excluded.ease, reps = excluded.reps,
					due_at = excluded.due_at, updated_at = now()`,
				user, a.CardID, after.Interval, after.Ease, after.Reps, after.DueAt, after.FirstSeenAt)
			batch.Queue(`
				INSERT INTO review_log (user_id, card_id, grade, reviewed_at, state_before, client_id)
				VALUES ($1, $2, $3, $4, $5, $6)`, user, a.CardID, int16(a.Grade), a.At, logged, a.ID)
		}
		if batch.Len() > 0 {
			if err := tx.SendBatch(ctx, batch).Close(); err != nil {
				return fmt.Errorf("save answers: %w", err)
			}
		}

		results = results[:0]
		for _, row := range rows {
			if st := states[row.CardID]; st != nil {
				results = append(results, Result{CardID: row.CardID, State: st.State, Delays: srs.Delays(st.State, now)})
			}
		}
		return nil
	})
	return results, err
}

// ResetToday puts every card answered today, in any course, back to how it
// was before the first answer of the day.
func (s *Service) ResetToday(ctx context.Context, user uuid.UUID, now time.Time) error {
	since, until := dayBounds(now)
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := s.q.WithTx(tx)
		if err := q.LockUser(ctx, user); err != nil {
			return err
		}
		if err := q.RestoreCardsAnsweredBetween(ctx, store.RestoreCardsAnsweredBetweenParams{UserID: user, Since: since, Until: until}); err != nil {
			return err
		}
		if err := q.ForgetCardsFirstSeenBetween(ctx, store.ForgetCardsFirstSeenBetweenParams{UserID: user, Since: since, Until: until}); err != nil {
			return err
		}
		return q.DeleteAnswersBetween(ctx, store.DeleteAnswersBetweenParams{UserID: user, Since: since, Until: until})
	})
}

// ResetDeck makes every card of the deck new again.
func (s *Service) ResetDeck(ctx context.Context, user, deck uuid.UUID, now time.Time) error {
	if err := s.checkDeck(ctx, user, deck); err != nil {
		return err
	}
	since, until := dayBounds(now)
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := s.q.WithTx(tx)
		if err := q.LockUser(ctx, user); err != nil {
			return err
		}
		if err := q.ForgetDeck(ctx, store.ForgetDeckParams{UserID: user, DeckID: deck}); err != nil {
			return err
		}
		// Otherwise undoing the day would bring back what was just erased.
		return q.DeleteDeckAnswersBetween(ctx, store.DeleteDeckAnswersBetweenParams{UserID: user, DeckID: deck, Since: since, Until: until})
	})
}

// CompleteLesson records that the user finished the lesson of a deck (its
// episode and exercises), so its new cards join the daily review.
func (s *Service) CompleteLesson(ctx context.Context, user, deck uuid.UUID) error {
	if err := s.checkDeck(ctx, user, deck); err != nil {
		return err
	}
	return s.q.CompleteLesson(ctx, store.CompleteLessonParams{UserID: user, DeckID: deck})
}

func (s *Service) checkDeck(ctx context.Context, user, deck uuid.UUID) error {
	_, err := s.q.GetVisibleDeck(ctx, store.GetVisibleDeckParams{ID: deck, UserID: user})
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrDeckNotFound
	}
	return err
}

func dayOf(t time.Time) pgtype.Date {
	y, m, d := t.Date()
	return pgtype.Date{Time: time.Date(y, m, d, 0, 0, 0, 0, time.UTC), Valid: true}
}

func dayBounds(t time.Time) (since, until time.Time) {
	y, m, d := t.Date()
	return time.Date(y, m, d, 0, 0, 0, 0, t.Location()), time.Date(y, m, d+1, 0, 0, 0, 0, t.Location())
}
