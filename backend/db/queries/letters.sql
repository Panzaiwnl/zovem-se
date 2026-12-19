-- name: HasLetter :one
SELECT EXISTS (SELECT 1 FROM letters WHERE user_id = $1);

-- name: GetLetter :one
SELECT body FROM letters WHERE user_id = $1;

-- name: GetLetterPhoto :one
SELECT webp FROM letter_photos WHERE user_id = $1 AND name = $2;
