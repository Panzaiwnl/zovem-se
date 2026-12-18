-- name: ListCourses :many
SELECT c.code, c.base_language, c.target_language, c.name, c.place, l.name AS base_language_name,
    (SELECT count(*) FROM cards k JOIN decks d ON d.id = k.deck_id
     WHERE d.course_code = c.code AND d.owner_id IS NULL) AS card_count
FROM courses c
JOIN languages l ON l.code = c.base_language
ORDER BY c.position;

-- name: ListSampleCards :many
SELECT DISTINCT ON (c.code) c.code AS course_code, sqlc.embed(k)
FROM courses c
JOIN decks d ON d.course_code = c.code AND d.owner_id IS NULL
JOIN cards k ON k.deck_id = d.id AND k.front = c.sample_front
ORDER BY c.code, d.position;

-- name: CourseExists :one
SELECT EXISTS (SELECT 1 FROM courses WHERE code = $1);

-- name: ListDecks :many
SELECT d.id, d.name, d.slug, d.situation, (d.owner_id IS NULL)::bool AS official,
    count(k.id) AS card_count,
    count(s.card_id) AS seen_count,
    count(s.card_id) FILTER (WHERE s.due_at <= sqlc.arg(now)) AS due_count,
    EXISTS (
        SELECT 1 FROM lesson_completions lc WHERE lc.user_id = sqlc.arg(user_id)::uuid AND lc.deck_id = d.id
    ) AS lesson_done
FROM decks d
LEFT JOIN cards k ON k.deck_id = d.id AND (k.profanity_level < 2 OR sqlc.arg(show_profanity)::bool)
LEFT JOIN reviews_state s ON s.card_id = k.id AND s.user_id = sqlc.arg(user_id)::uuid
WHERE d.course_code = sqlc.arg(course_code) AND (d.owner_id IS NULL OR d.owner_id = sqlc.arg(user_id)::uuid)
GROUP BY d.id
ORDER BY (d.owner_id IS NULL), d.position, d.created_at;

-- name: GetVisibleDeck :one
SELECT d.id, d.name, d.course_code, c.target_language, (d.owner_id IS NULL)::bool AS official FROM decks d
JOIN courses c ON c.code = d.course_code
WHERE d.id = sqlc.arg(id) AND (d.owner_id IS NULL OR d.owner_id = sqlc.arg(user_id)::uuid);

-- name: ListCards :many
SELECT * FROM cards WHERE deck_id = $1 ORDER BY position, id;
