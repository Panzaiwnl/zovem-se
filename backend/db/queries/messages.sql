-- name: ListMessages :many
SELECT id, sender_id, recipient_id, body, created_at, read_at
FROM (
    SELECT id, sender_id, recipient_id, body, created_at, read_at
    FROM messages
    WHERE (sender_id = sqlc.arg(user_id) AND recipient_id = sqlc.arg(friend_id))
       OR (sender_id = sqlc.arg(friend_id) AND recipient_id = sqlc.arg(user_id))
    ORDER BY created_at DESC, id DESC
    LIMIT sqlc.arg(max_rows)::int
) m
ORDER BY created_at ASC, id ASC;

-- name: ListOlderMessages :many
-- The messages of a conversation right before one of them, oldest first.
SELECT id, sender_id, recipient_id, body, created_at, read_at
FROM (
    SELECT m.id, m.sender_id, m.recipient_id, m.body, m.created_at, m.read_at
    FROM messages m
    JOIN messages b ON b.id = sqlc.arg(before)
    WHERE ((m.sender_id = sqlc.arg(user_id) AND m.recipient_id = sqlc.arg(friend_id))
        OR (m.sender_id = sqlc.arg(friend_id) AND m.recipient_id = sqlc.arg(user_id)))
      AND ((b.sender_id = sqlc.arg(user_id) AND b.recipient_id = sqlc.arg(friend_id))
        OR (b.sender_id = sqlc.arg(friend_id) AND b.recipient_id = sqlc.arg(user_id)))
      AND (m.created_at, m.id) < (b.created_at, b.id)
    ORDER BY m.created_at DESC, m.id DESC
    LIMIT sqlc.arg(max_rows)::int
) older
ORDER BY created_at ASC, id ASC;

-- name: CreateMessage :one
INSERT INTO messages (sender_id, recipient_id, client_id, body)
VALUES (sqlc.arg(sender_id), sqlc.arg(recipient_id), sqlc.arg(client_id), sqlc.arg(body))
ON CONFLICT (sender_id, client_id) DO UPDATE
SET body = messages.body
RETURNING id, sender_id, recipient_id, body, created_at, read_at;

-- name: MarkMessagesRead :exec
UPDATE messages
SET read_at = now()
WHERE recipient_id = sqlc.arg(user_id)
  AND sender_id = sqlc.arg(friend_id)
  AND read_at IS NULL;

-- name: CountUnreadBySender :many
SELECT sender_id, count(*)::int AS unread
FROM messages
WHERE recipient_id = $1 AND read_at IS NULL
GROUP BY sender_id;

-- name: ListLastMessages :many
SELECT DISTINCT ON (other_id)
    (CASE WHEN sender_id = sqlc.arg(user_id) THEN recipient_id ELSE sender_id END)::uuid AS other_id,
    body,
    created_at,
    sender_id
FROM messages
WHERE sender_id = sqlc.arg(user_id) OR recipient_id = sqlc.arg(user_id)
ORDER BY other_id, created_at DESC, id DESC;
