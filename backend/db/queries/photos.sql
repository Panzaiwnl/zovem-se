-- name: GetAvatarPhoto :one
SELECT p.jpeg, st.avatar_photo
FROM avatar_photos p
JOIN user_settings st ON st.user_id = p.user_id
WHERE p.user_id = $1;

-- name: SaveAvatarPhoto :one
WITH photo AS (
    INSERT INTO avatar_photos (user_id, jpeg) VALUES (sqlc.arg(user_id), sqlc.arg(jpeg))
    ON CONFLICT (user_id) DO UPDATE SET jpeg = excluded.jpeg
)
UPDATE user_settings SET avatar_photo = gen_random_uuid()
WHERE user_settings.user_id = sqlc.arg(user_id)
RETURNING *;

-- name: DeleteAvatarPhoto :one
WITH photo AS (
    DELETE FROM avatar_photos WHERE avatar_photos.user_id = $1
)
UPDATE user_settings SET avatar_photo = NULL
WHERE user_settings.user_id = $1
RETURNING *;
