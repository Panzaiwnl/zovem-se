-- name: EnsureOwnDeck :one
-- The deck with the cards a user wrote for a course, made on the first one.
INSERT INTO decks (course_code, owner_id, name, slug)
VALUES (sqlc.arg(course_code), sqlc.arg(user_id)::uuid, sqlc.arg(name), 'own')
ON CONFLICT (owner_id, course_code, slug) WHERE owner_id IS NOT NULL DO UPDATE SET name = excluded.name
RETURNING id;

-- name: CreateCard :one
INSERT INTO cards (deck_id, front, pronunciation, translation, cultural_note, register, position)
VALUES ($1, $2, $3, $4, $5, $6, (SELECT coalesce(max(k.position), 0) + 1 FROM cards k WHERE k.deck_id = $1))
RETURNING *;

-- name: UpdateOwnCard :one
UPDATE cards k SET
    front         = sqlc.arg(front),
    pronunciation = sqlc.arg(pronunciation),
    translation   = sqlc.arg(translation),
    cultural_note = sqlc.narg(cultural_note),
    register      = sqlc.arg(register),
    updated_at    = now()
FROM decks d
WHERE k.id = sqlc.arg(id) AND d.id = k.deck_id AND d.owner_id = sqlc.arg(user_id)::uuid
RETURNING k.*;

-- name: DeleteOwnCard :execrows
DELETE FROM cards k USING decks d
WHERE k.id = sqlc.arg(id) AND d.id = k.deck_id AND d.owner_id = sqlc.arg(user_id)::uuid;

-- name: CountOwnCards :one
SELECT count(*) FROM cards k JOIN decks d ON d.id = k.deck_id
WHERE d.owner_id = sqlc.arg(user_id)::uuid;
