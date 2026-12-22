-- name: GetStudyContext :one
SELECT sqlc.embed(st), c.target_language,
    coalesce((SELECT new_seen FROM daily_counters dc WHERE dc.user_id = st.user_id AND dc.day = sqlc.arg(day)), 0)::int AS new_seen
FROM user_settings st
JOIN courses c ON c.code = st.course_code
WHERE st.user_id = sqlc.arg(user_id);

-- name: ListDueCards :many
SELECT sqlc.embed(k), sqlc.embed(s)
FROM reviews_state s
JOIN cards k ON k.id = s.card_id
JOIN decks d ON d.id = k.deck_id
WHERE s.user_id = sqlc.arg(user_id) AND s.due_at <= sqlc.arg(now)
    AND d.course_code = sqlc.arg(course_code) AND (d.owner_id IS NULL OR d.owner_id = sqlc.arg(user_id))
    AND (sqlc.narg(deck_id)::uuid IS NULL OR d.id = sqlc.narg(deck_id))
    AND (k.profanity_level < 2 OR sqlc.arg(show_profanity)::bool)
ORDER BY s.due_at, k.id;

-- name: ListNewCards :many
SELECT sqlc.embed(k), EXISTS (
    SELECT 1 FROM deck_unlocks u
    WHERE u.user_id = sqlc.arg(user_id) AND u.deck_id = d.id AND u.day = sqlc.arg(day)
) AS unlocked
FROM cards k
JOIN decks d ON d.id = k.deck_id
WHERE NOT EXISTS (SELECT 1 FROM reviews_state s WHERE s.user_id = sqlc.arg(user_id) AND s.card_id = k.id)
    AND d.course_code = sqlc.arg(course_code) AND (d.owner_id IS NULL OR d.owner_id = sqlc.arg(user_id))
    AND (sqlc.narg(deck_id)::uuid IS NULL OR d.id = sqlc.narg(deck_id))
    -- New official cards wait for the lesson of their deck.
    AND (d.owner_id IS NOT NULL OR EXISTS (
        SELECT 1 FROM lesson_completions lc WHERE lc.user_id = sqlc.arg(user_id) AND lc.deck_id = d.id
    ))
    AND (k.profanity_level < 2 OR sqlc.arg(show_profanity)::bool)
ORDER BY (d.owner_id IS NULL), d.position, d.created_at, k.position, k.id;

-- name: GetNextDue :one
SELECT s.due_at
FROM reviews_state s
JOIN cards k ON k.id = s.card_id
JOIN decks d ON d.id = k.deck_id
WHERE s.user_id = sqlc.arg(user_id) AND s.due_at > sqlc.arg(now)
    AND d.course_code = sqlc.arg(course_code) AND (d.owner_id IS NULL OR d.owner_id = sqlc.arg(user_id))
    AND (sqlc.narg(deck_id)::uuid IS NULL OR d.id = sqlc.narg(deck_id))
    AND (k.profanity_level < 2 OR sqlc.arg(show_profanity)::bool)
ORDER BY s.due_at
LIMIT 1;

-- name: LockUser :exec
-- Makes study changes of one user wait for each other.
SELECT user_id FROM user_settings WHERE user_id = $1 FOR UPDATE;

-- name: ListKnownAnswers :many
SELECT client_id FROM review_log
WHERE user_id = sqlc.arg(user_id) AND client_id = ANY (sqlc.arg(client_ids)::uuid[]);

-- name: ListCardStates :many
SELECT k.id AS card_id, k.deck_id, s."interval", s.ease, s.reps, s.due_at, s.first_seen_at
FROM cards k
JOIN decks d ON d.id = k.deck_id
LEFT JOIN reviews_state s ON s.card_id = k.id AND s.user_id = sqlc.arg(user_id)
WHERE k.id = ANY (sqlc.arg(card_ids)::uuid[]) AND (d.owner_id IS NULL OR d.owner_id = sqlc.arg(user_id));

-- name: ListUnlocks :many
SELECT deck_id, day FROM deck_unlocks
WHERE user_id = sqlc.arg(user_id) AND deck_id = ANY (sqlc.arg(deck_ids)::uuid[]);

-- name: ForgetCardsFirstSeenBetween :exec
-- Cards that were new when first answered in the period become new again.
DELETE FROM reviews_state s USING (
    SELECT DISTINCT ON (card_id) card_id, state_before FROM review_log l
    WHERE l.user_id = sqlc.arg(user_id) AND l.reviewed_at >= sqlc.arg(since) AND l.reviewed_at < sqlc.arg(until)
    ORDER BY card_id, reviewed_at, id
) f
WHERE s.user_id = sqlc.arg(user_id) AND s.card_id = f.card_id AND f.state_before IS NULL;

-- name: RestoreCardsAnsweredBetween :exec
UPDATE reviews_state s SET
    "interval"    = (f.state_before ->> 'interval')::float8,
    ease          = (f.state_before ->> 'ease')::float8,
    reps          = (f.state_before ->> 'reps')::int,
    due_at        = (f.state_before ->> 'due_at')::timestamptz,
    first_seen_at = (f.state_before ->> 'first_seen_at')::timestamptz,
    updated_at    = now()
FROM (
    SELECT DISTINCT ON (card_id) card_id, state_before FROM review_log l
    WHERE l.user_id = sqlc.arg(user_id) AND l.reviewed_at >= sqlc.arg(since) AND l.reviewed_at < sqlc.arg(until)
    ORDER BY card_id, reviewed_at, id
) f
WHERE s.user_id = sqlc.arg(user_id) AND s.card_id = f.card_id AND f.state_before IS NOT NULL;

-- name: DeleteAnswersBetween :exec
DELETE FROM review_log
WHERE user_id = sqlc.arg(user_id) AND reviewed_at >= sqlc.arg(since) AND reviewed_at < sqlc.arg(until);

-- name: DeleteDeckAnswersBetween :exec
DELETE FROM review_log l USING cards k
WHERE l.user_id = sqlc.arg(user_id) AND l.reviewed_at >= sqlc.arg(since) AND l.reviewed_at < sqlc.arg(until)
    AND k.id = l.card_id AND k.deck_id = sqlc.arg(deck_id);

-- name: DeleteDailyCounter :exec
DELETE FROM daily_counters WHERE user_id = $1 AND day = $2;

-- name: ForgetDeck :exec
DELETE FROM reviews_state s USING cards k
WHERE s.user_id = sqlc.arg(user_id) AND k.id = s.card_id AND k.deck_id = sqlc.arg(deck_id);

-- name: CompleteLesson :exec
INSERT INTO lesson_completions (user_id, deck_id) VALUES ($1, $2) ON CONFLICT DO NOTHING;

-- name: UnlockDeck :exec
INSERT INTO deck_unlocks (user_id, deck_id, day) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING;

-- name: ListStudyDays :many
-- Calendar days with at least one answer or finished round, latest first, and
-- how many cards and questions were answered in each.
SELECT day, sum(answers)::bigint AS answers
FROM (
    SELECT (reviewed_at AT TIME ZONE sqlc.arg(time_zone)::text)::date AS day, 1 AS answers
    FROM review_log WHERE review_log.user_id = sqlc.arg(user_id)
    UNION ALL
    SELECT (finished_at AT TIME ZONE sqlc.arg(time_zone)::text)::date, questions
    FROM practice_rounds WHERE practice_rounds.user_id = sqlc.arg(user_id)
) done
GROUP BY day
ORDER BY day DESC;

-- name: SaveRound :exec
INSERT INTO practice_rounds (user_id, client_id, questions, right_answers, best_run, finished_at)
VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT DO NOTHING;

-- name: SumRoundsSince :one
-- The rounds finished since a moment, their questions and the longest run of right answers.
SELECT count(*) AS rounds,
    coalesce(sum(questions), 0)::bigint AS questions,
    coalesce(sum(right_answers), 0)::bigint AS right_answers,
    coalesce(max(best_run), 0)::int AS best_run
FROM practice_rounds
WHERE user_id = sqlc.arg(user_id) AND finished_at >= sqlc.arg(since);

-- name: CountAnswersBetween :one
SELECT count(*) AS answers, count(*) FILTER (WHERE grade > 1) AS right_answers
FROM review_log
WHERE user_id = sqlc.arg(user_id) AND reviewed_at >= sqlc.arg(since) AND reviewed_at < sqlc.arg(until);

-- name: StudyTotals :one
-- Every answer ever, the right ones, and the cards known for three weeks or more.
SELECT
    (SELECT count(*) FROM review_log l WHERE l.user_id = $1) AS answers,
    (SELECT count(*) FROM review_log l WHERE l.user_id = $1 AND l.grade > 1) AS right_answers,
    (SELECT count(*) FROM reviews_state s WHERE s.user_id = $1 AND s."interval" >= 21) AS known_cards;

-- name: ListMistakes :many
-- Cards of a course answered wrong since a moment, the most missed first.
SELECT k.* FROM cards k
JOIN decks d ON d.id = k.deck_id
JOIN (
    SELECT card_id, count(*) AS misses, max(reviewed_at) AS last_miss FROM review_log
    WHERE user_id = sqlc.arg(user_id) AND grade = 1 AND reviewed_at >= sqlc.arg(since)
    GROUP BY card_id
) m ON m.card_id = k.id
WHERE d.course_code = sqlc.arg(course_code)
  AND (d.owner_id IS NULL OR d.owner_id = sqlc.arg(user_id))
  AND (k.profanity_level < 2 OR sqlc.arg(show_profanity)::bool)
ORDER BY m.misses DESC, m.last_miss DESC, k.id
LIMIT 20;
