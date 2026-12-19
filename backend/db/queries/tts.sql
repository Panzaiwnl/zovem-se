-- name: GetSpokenCard :one
SELECT coalesce(k.speak_text, k.front) AS text, c.target_language, (d.owner_id IS NULL)::bool AS official
FROM cards k
JOIN decks d ON d.id = k.deck_id
JOIN courses c ON c.code = d.course_code
WHERE k.id = sqlc.arg(card_id) AND (d.owner_id IS NULL OR d.owner_id = sqlc.arg(user_id)::uuid);

-- name: GetCachedAudio :one
SELECT audio FROM tts_cache WHERE text_hash = $1 AND voice = $2 AND rate = $3;

-- name: SaveAudio :exec
INSERT INTO tts_cache (text_hash, voice, rate, audio) VALUES ($1, $2, $3, $4)
ON CONFLICT DO NOTHING;
