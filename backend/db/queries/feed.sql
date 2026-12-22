-- Who sees a post p, the same in every query of this file:
--   it is visible, or hidden (under review) and their own;
--   neither person blocked the other;
--   they did not report it.
-- A reply also needs all this of the post it answers. The lists of posts have
-- no replies, and the replies are only listed after their post was found, so
-- only GetPost checks it.
-- Likes and replies of blocked people, and replies that are hidden, removed or
-- reported by the reader, do not count either.
-- It is repeated because a view or a function could be reached through the
-- public API of Supabase.

-- name: GetPoster :one
SELECT
    (st.username IS NOT NULL)::bool AS has_username,
    (st.feed_accepted_at IS NOT NULL)::bool AS accepted_terms,
    EXISTS (
        SELECT 1 FROM post_bans b
        WHERE b.user_id = st.user_id AND (b.until IS NULL OR b.until > now())) AS suspended
FROM user_settings st
WHERE st.user_id = $1;

-- name: AcceptFeedTerms :exec
UPDATE user_settings SET feed_accepted_at = coalesce(feed_accepted_at, now())
WHERE user_id = $1;

-- name: FindPostByClientID :one
SELECT id FROM posts WHERE author_id = $1 AND client_id = $2;

-- name: CountRecentPosts :one
-- Replies have a limit of their own.
SELECT
    count(*) FILTER (WHERE created_at > now() - interval '10 minutes') AS last_ten_minutes,
    count(*) AS last_day
FROM posts
WHERE author_id = $1 AND reply_to IS NULL AND created_at > now() - interval '24 hours';

-- name: ListRecentBodies :many
-- What the person wrote in the last 24 hours, posts and replies, with as many
-- letters as the new text. The case is compared in Go, because lower() depends
-- on the collation of the database.
SELECT body FROM posts
WHERE author_id = sqlc.arg(author_id)
  AND created_at > now() - interval '24 hours'
  AND char_length(body) = char_length(sqlc.arg(body)::text);

-- name: CountRecentReplies :one
SELECT count(*) FROM posts
WHERE author_id = $1 AND reply_to IS NOT NULL AND created_at > now() - interval '10 minutes';

-- name: CreatePost :one
-- now() is when the transaction began, which is before the wait for LockUser.
INSERT INTO posts (author_id, client_id, reply_to, language, topic, swearing, body, created_at)
VALUES ($1, $2, $3, $4, $5, $6, $7, clock_timestamp())
RETURNING id;

-- name: LockPost :one
-- Keeps the post from being deleted until the reply to it is saved.
SELECT reply_to FROM posts WHERE id = $1 FOR KEY SHARE;

-- name: LikePost :exec
INSERT INTO post_likes (user_id, post_id) VALUES ($1, $2)
ON CONFLICT DO NOTHING;

-- name: UnlikePost :exec
DELETE FROM post_likes WHERE user_id = $1 AND post_id = $2;

-- name: GetPost :one
-- The columns are the same as in ListFeed.
SELECT
    p.id, p.body, p.language, p.topic, p.swearing, p.status, p.created_at, p.author_id,
    coalesce(st.username, '')::text AS username,
    st.display_name, st.avatar, st.avatar_color,
    (SELECT count(*) FROM post_likes l
     WHERE l.post_id = p.id
       AND NOT EXISTS (
           SELECT 1 FROM friendships f
           WHERE f.user_a = least(sqlc.arg(viewer_id)::uuid, l.user_id)
             AND f.user_b = greatest(sqlc.arg(viewer_id)::uuid, l.user_id)
             AND f.status = 'blocked'))::int AS likes,
    (SELECT count(*) FROM posts r
     WHERE r.reply_to = p.id
       AND r.status = 'visible'
       AND NOT EXISTS (
           SELECT 1 FROM friendships f
           WHERE f.user_a = least(sqlc.arg(viewer_id)::uuid, r.author_id)
             AND f.user_b = greatest(sqlc.arg(viewer_id)::uuid, r.author_id)
             AND f.status = 'blocked')
       AND NOT EXISTS (
           SELECT 1 FROM post_reports pr
           WHERE pr.post_id = r.id AND pr.reporter_id = sqlc.arg(viewer_id)::uuid))::int AS replies,
    EXISTS (
        SELECT 1 FROM post_likes l
        WHERE l.post_id = p.id AND l.user_id = sqlc.arg(viewer_id)::uuid) AS liked
FROM posts p
JOIN user_settings st ON st.user_id = p.author_id
WHERE p.id = sqlc.arg(id)
  AND (p.status = 'visible' OR (p.status = 'hidden' AND p.author_id = sqlc.arg(viewer_id)::uuid))
  AND NOT EXISTS (
      SELECT 1 FROM friendships f
      WHERE f.user_a = least(sqlc.arg(viewer_id)::uuid, p.author_id)
        AND f.user_b = greatest(sqlc.arg(viewer_id)::uuid, p.author_id)
        AND f.status = 'blocked')
  AND NOT EXISTS (
      SELECT 1 FROM post_reports pr
      WHERE pr.post_id = p.id AND pr.reporter_id = sqlc.arg(viewer_id)::uuid)
  AND (p.reply_to IS NULL OR EXISTS (
      SELECT 1 FROM posts parent
      WHERE parent.id = p.reply_to
        AND (parent.status = 'visible'
             OR (parent.status = 'hidden' AND parent.author_id = sqlc.arg(viewer_id)::uuid))
        AND NOT EXISTS (
            SELECT 1 FROM friendships f
            WHERE f.user_a = least(sqlc.arg(viewer_id)::uuid, parent.author_id)
              AND f.user_b = greatest(sqlc.arg(viewer_id)::uuid, parent.author_id)
              AND f.status = 'blocked')
        AND NOT EXISTS (
            SELECT 1 FROM post_reports pr
            WHERE pr.post_id = parent.id AND pr.reporter_id = sqlc.arg(viewer_id)::uuid)));

-- name: ListFeed :many
-- The newest first, starting right after the post of the cursor. With an
-- author, only what that person posted.
SELECT
    p.id, p.body, p.language, p.topic, p.swearing, p.status, p.created_at, p.author_id,
    coalesce(st.username, '')::text AS username,
    st.display_name, st.avatar, st.avatar_color,
    (SELECT count(*) FROM post_likes l
     WHERE l.post_id = p.id
       AND NOT EXISTS (
           SELECT 1 FROM friendships f
           WHERE f.user_a = least(sqlc.arg(viewer_id)::uuid, l.user_id)
             AND f.user_b = greatest(sqlc.arg(viewer_id)::uuid, l.user_id)
             AND f.status = 'blocked'))::int AS likes,
    (SELECT count(*) FROM posts r
     WHERE r.reply_to = p.id
       AND r.status = 'visible'
       AND NOT EXISTS (
           SELECT 1 FROM friendships f
           WHERE f.user_a = least(sqlc.arg(viewer_id)::uuid, r.author_id)
             AND f.user_b = greatest(sqlc.arg(viewer_id)::uuid, r.author_id)
             AND f.status = 'blocked')
       AND NOT EXISTS (
           SELECT 1 FROM post_reports pr
           WHERE pr.post_id = r.id AND pr.reporter_id = sqlc.arg(viewer_id)::uuid))::int AS replies,
    EXISTS (
        SELECT 1 FROM post_likes l
        WHERE l.post_id = p.id AND l.user_id = sqlc.arg(viewer_id)::uuid) AS liked
FROM posts p
JOIN user_settings st ON st.user_id = p.author_id
WHERE p.reply_to IS NULL
  AND (sqlc.narg(language)::text IS NULL OR p.language = sqlc.narg(language))
  AND (sqlc.narg(author_id)::uuid IS NULL OR p.author_id = sqlc.narg(author_id)::uuid)
  AND (sqlc.narg(before_at)::timestamptz IS NULL
       OR (p.created_at, p.id) < (sqlc.narg(before_at)::timestamptz, sqlc.narg(before_id)::uuid))
  AND (p.status = 'visible' OR (p.status = 'hidden' AND p.author_id = sqlc.arg(viewer_id)::uuid))
  AND NOT EXISTS (
      SELECT 1 FROM friendships f
      WHERE f.user_a = least(sqlc.arg(viewer_id)::uuid, p.author_id)
        AND f.user_b = greatest(sqlc.arg(viewer_id)::uuid, p.author_id)
        AND f.status = 'blocked')
  AND NOT EXISTS (
      SELECT 1 FROM post_reports pr
      WHERE pr.post_id = p.id AND pr.reporter_id = sqlc.arg(viewer_id)::uuid)
ORDER BY p.created_at DESC, p.id DESC
LIMIT sqlc.arg(max_rows)::int;

-- name: ListReplies :many
-- The oldest first, starting right after the reply of the cursor. The columns
-- are the same as in ListFeed.
SELECT
    p.id, p.body, p.language, p.topic, p.swearing, p.status, p.created_at, p.author_id,
    coalesce(st.username, '')::text AS username,
    st.display_name, st.avatar, st.avatar_color,
    (SELECT count(*) FROM post_likes l
     WHERE l.post_id = p.id
       AND NOT EXISTS (
           SELECT 1 FROM friendships f
           WHERE f.user_a = least(sqlc.arg(viewer_id)::uuid, l.user_id)
             AND f.user_b = greatest(sqlc.arg(viewer_id)::uuid, l.user_id)
             AND f.status = 'blocked'))::int AS likes,
    (SELECT count(*) FROM posts r
     WHERE r.reply_to = p.id
       AND r.status = 'visible'
       AND NOT EXISTS (
           SELECT 1 FROM friendships f
           WHERE f.user_a = least(sqlc.arg(viewer_id)::uuid, r.author_id)
             AND f.user_b = greatest(sqlc.arg(viewer_id)::uuid, r.author_id)
             AND f.status = 'blocked')
       AND NOT EXISTS (
           SELECT 1 FROM post_reports pr
           WHERE pr.post_id = r.id AND pr.reporter_id = sqlc.arg(viewer_id)::uuid))::int AS replies,
    EXISTS (
        SELECT 1 FROM post_likes l
        WHERE l.post_id = p.id AND l.user_id = sqlc.arg(viewer_id)::uuid) AS liked
FROM posts p
JOIN user_settings st ON st.user_id = p.author_id
WHERE p.reply_to = sqlc.arg(post_id)::uuid
  AND (sqlc.narg(after_at)::timestamptz IS NULL
       OR (p.created_at, p.id) > (sqlc.narg(after_at)::timestamptz, sqlc.narg(after_id)::uuid))
  AND (p.status = 'visible' OR (p.status = 'hidden' AND p.author_id = sqlc.arg(viewer_id)::uuid))
  AND NOT EXISTS (
      SELECT 1 FROM friendships f
      WHERE f.user_a = least(sqlc.arg(viewer_id)::uuid, p.author_id)
        AND f.user_b = greatest(sqlc.arg(viewer_id)::uuid, p.author_id)
        AND f.status = 'blocked')
  AND NOT EXISTS (
      SELECT 1 FROM post_reports pr
      WHERE pr.post_id = p.id AND pr.reporter_id = sqlc.arg(viewer_id)::uuid)
ORDER BY p.created_at, p.id
LIMIT sqlc.arg(max_rows)::int;

-- name: CountNewPosts :one
-- How many posts of other people came after the cursor, up to max_count.
SELECT count(*)::int FROM (
    SELECT 1 FROM posts p
    WHERE p.reply_to IS NULL
      AND p.author_id <> sqlc.arg(viewer_id)::uuid
      AND (sqlc.narg(language)::text IS NULL OR p.language = sqlc.narg(language))
      AND (sqlc.narg(since_at)::timestamptz IS NULL
           OR (p.created_at, p.id) > (sqlc.narg(since_at)::timestamptz, sqlc.narg(since_id)::uuid))
      AND (p.status = 'visible' OR (p.status = 'hidden' AND p.author_id = sqlc.arg(viewer_id)::uuid))
      AND NOT EXISTS (
          SELECT 1 FROM friendships f
          WHERE f.user_a = least(sqlc.arg(viewer_id)::uuid, p.author_id)
            AND f.user_b = greatest(sqlc.arg(viewer_id)::uuid, p.author_id)
            AND f.status = 'blocked')
      AND NOT EXISTS (
          SELECT 1 FROM post_reports pr
          WHERE pr.post_id = p.id AND pr.reporter_id = sqlc.arg(viewer_id)::uuid)
    LIMIT sqlc.arg(max_count)::int
) newer;

-- name: DeletePost :execrows
DELETE FROM posts WHERE id = $1 AND author_id = $2 AND status <> 'removed';
