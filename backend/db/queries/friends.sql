-- name: SetUsername :one
UPDATE user_settings
SET username = sqlc.arg(username),
    username_changed_at = sqlc.arg(changed_at)
WHERE user_id = sqlc.arg(user_id)
RETURNING *;

-- name: FindUserByUsername :one
SELECT user_id, username, display_name, avatar, avatar_color, avatar_photo, course_code
FROM user_settings
WHERE username = $1;

-- name: GetFriendship :one
SELECT * FROM friendships
WHERE user_a = $1 AND user_b = $2;

-- name: CreateFriendRequest :one
INSERT INTO friendships (user_a, user_b, requester_id, status)
VALUES ($1, $2, $3, 'pending')
RETURNING *;

-- name: AcceptFriendship :one
UPDATE friendships
SET status = 'accepted', updated_at = now()
WHERE user_a = $1 AND user_b = $2 AND status = 'pending' AND requester_id <> $3
RETURNING *;

-- name: DeleteFriendship :execrows
DELETE FROM friendships
WHERE user_a = $1 AND user_b = $2 AND (status <> 'blocked' OR blocked_by = $3);

-- name: BlockUser :one
INSERT INTO friendships (user_a, user_b, requester_id, status, blocked_by)
VALUES (sqlc.arg(user_a), sqlc.arg(user_b), sqlc.arg(actor_id), 'blocked', sqlc.arg(actor_id))
ON CONFLICT (user_a, user_b) DO UPDATE
SET status = 'blocked',
    blocked_by = sqlc.arg(actor_id),
    updated_at = now()
WHERE friendships.status <> 'blocked' OR friendships.blocked_by = sqlc.arg(actor_id)
RETURNING *;

-- name: ListFriendships :many
-- Returns accepted friends, pending requests (both ways) and users blocked by
-- this account. Never exposes rows where the other person blocked this user.
SELECT
    st.user_id,
    st.username,
    st.display_name,
    st.avatar,
    st.avatar_color,
    st.avatar_photo,
    st.course_code,
    f.status,
    f.requester_id,
    f.blocked_by,
    f.created_at,
    f.updated_at
FROM friendships f
JOIN user_settings st
  ON st.user_id = CASE WHEN f.user_a = sqlc.arg(user_id) THEN f.user_b ELSE f.user_a END
WHERE (f.user_a = sqlc.arg(user_id) OR f.user_b = sqlc.arg(user_id))
  AND (f.status <> 'blocked' OR f.blocked_by = sqlc.arg(user_id))
ORDER BY f.updated_at DESC, st.user_id;

-- name: AreFriends :one
SELECT EXISTS (
    SELECT 1 FROM friendships
    WHERE user_a = $1 AND user_b = $2 AND status = 'accepted'
) AS friends;
