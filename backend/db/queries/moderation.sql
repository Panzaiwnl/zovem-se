-- name: LockPostForReview :one
-- Reports and decisions about one post wait for each other. Likes and replies
-- to it do not wait.
SELECT id FROM posts WHERE id = $1 FOR NO KEY UPDATE;

-- name: HasReported :one
SELECT EXISTS (SELECT 1 FROM post_reports WHERE reporter_id = $1 AND post_id = $2);

-- name: ReportPost :exec
INSERT INTO post_reports (reporter_id, post_id, reason) VALUES ($1, $2, $3);

-- name: HideReportedPost :exec
-- Hides the post once enough people reported it, unless a moderator already
-- decided to keep it. Accounts from the last 24 hours do not count.
UPDATE posts p SET status = 'hidden'
WHERE p.id = sqlc.arg(id) AND p.status = 'visible' AND p.reviewed_at IS NULL
  AND (SELECT count(*) FROM post_reports pr
       JOIN users u ON u.id = pr.reporter_id
       WHERE pr.post_id = p.id AND pr.resolved_at IS NULL
         AND u.created_at < now() - interval '24 hours') >= sqlc.arg(min_reports)::int;

-- name: IsModerator :one
SELECT EXISTS (SELECT 1 FROM moderators WHERE user_id = $1);

-- name: ListCases :many
-- The posts and replies with open reports, the most reported first. Unlike in
-- feed.sql, the post shows whatever its status, blocks or own report. Its
-- numbers are counted as in ListFeed.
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
        WHERE l.post_id = p.id AND l.user_id = sqlc.arg(viewer_id)::uuid) AS liked,
    EXISTS (
        SELECT 1 FROM post_bans b
        WHERE b.user_id = p.author_id AND (b.until IS NULL OR b.until > now())) AS suspended,
    o.reports, o.spam, o.abuse, o.sexual, o.other
FROM (
    SELECT
        post_id,
        min(created_at) AS first_at,
        count(*)::int AS reports,
        (count(*) FILTER (WHERE reason = 'spam'))::int AS spam,
        (count(*) FILTER (WHERE reason = 'abuse'))::int AS abuse,
        (count(*) FILTER (WHERE reason = 'sexual'))::int AS sexual,
        (count(*) FILTER (WHERE reason = 'other'))::int AS other
    FROM post_reports
    WHERE resolved_at IS NULL
    GROUP BY post_id
) o
JOIN posts p ON p.id = o.post_id
JOIN user_settings st ON st.user_id = p.author_id
ORDER BY o.reports DESC, o.first_at, p.id
LIMIT sqlc.arg(max_rows)::int;

-- name: ResolveReports :execrows
UPDATE post_reports SET resolved_at = now() WHERE post_id = $1 AND resolved_at IS NULL;

-- name: ReviewPost :exec
UPDATE posts SET status = $2, reviewed_at = now() WHERE id = $1;

-- name: SuspendAuthor :exec
-- For a week or for good. Never shortens a suspension.
INSERT INTO post_bans (user_id, until)
SELECT p.author_id, CASE WHEN sqlc.arg(forever)::bool THEN NULL ELSE now() + interval '7 days' END
FROM posts p WHERE p.id = sqlc.arg(post_id)
ON CONFLICT (user_id) DO UPDATE SET until =
    CASE WHEN post_bans.until IS NULL OR excluded.until IS NULL THEN NULL
         ELSE greatest(post_bans.until, excluded.until) END;

-- name: ReportProfile :exec
-- An open report stays as it is. A closed one opens again.
INSERT INTO profile_reports (reporter_id, user_id, reason) VALUES ($1, $2, $3)
ON CONFLICT (reporter_id, user_id) DO UPDATE
    SET reason = excluded.reason, created_at = now(), resolved_at = NULL
    WHERE profile_reports.resolved_at IS NOT NULL;

-- name: ListProfileCases :many
-- The profiles with open reports, the most reported first, as they are now.
SELECT
    st.user_id, coalesce(st.username, '')::text AS username, st.display_name, st.bio,
    EXISTS (
        SELECT 1 FROM post_bans b
        WHERE b.user_id = st.user_id AND (b.until IS NULL OR b.until > now())) AS suspended,
    o.reports, o.spam, o.abuse, o.sexual, o.other
FROM (
    SELECT
        user_id,
        min(created_at) AS first_at,
        count(*)::int AS reports,
        (count(*) FILTER (WHERE reason = 'spam'))::int AS spam,
        (count(*) FILTER (WHERE reason = 'abuse'))::int AS abuse,
        (count(*) FILTER (WHERE reason = 'sexual'))::int AS sexual,
        (count(*) FILTER (WHERE reason = 'other'))::int AS other
    FROM profile_reports
    WHERE resolved_at IS NULL
    GROUP BY user_id
) o
JOIN user_settings st ON st.user_id = o.user_id
ORDER BY o.reports DESC, o.first_at, st.user_id
LIMIT sqlc.arg(max_rows)::int;

-- name: ResolveProfileReports :execrows
UPDATE profile_reports SET resolved_at = now() WHERE user_id = $1 AND resolved_at IS NULL;

-- name: ClearBio :exec
UPDATE user_settings SET bio = '' WHERE user_id = $1;

-- name: SuspendPerson :exec
-- The same as SuspendAuthor, for who has no post in the case.
INSERT INTO post_bans (user_id, until)
VALUES (sqlc.arg(user_id), CASE WHEN sqlc.arg(forever)::bool THEN NULL ELSE now() + interval '7 days' END)
ON CONFLICT (user_id) DO UPDATE SET until =
    CASE WHEN post_bans.until IS NULL OR excluded.until IS NULL THEN NULL
         ELSE greatest(post_bans.until, excluded.until) END;
