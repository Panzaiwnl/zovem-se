-- name: GetProfile :one
-- A person as the others see them. Nobody comes back when either blocked the
-- other, the same as for a handle that does not exist.
SELECT
    st.user_id, coalesce(st.username, '')::text AS username,
    st.display_name, st.avatar, st.avatar_color, st.avatar_photo, st.course_code,
    st.country, st.bio, st.languages, st.interests,
    u.created_at,
    coalesce(f.status, '')::text AS friendship,
    coalesce(f.requester_id = sqlc.arg(viewer_id)::uuid, false)::bool AS asked_by_viewer
FROM user_settings st
JOIN users u ON u.id = st.user_id
LEFT JOIN friendships f
    ON f.user_a = least(sqlc.arg(viewer_id)::uuid, st.user_id)
   AND f.user_b = greatest(sqlc.arg(viewer_id)::uuid, st.user_id)
WHERE st.username = sqlc.arg(username)::text
  AND f.status IS DISTINCT FROM 'blocked';
