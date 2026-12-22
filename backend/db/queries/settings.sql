-- name: GetSettings :one
SELECT * FROM user_settings WHERE user_id = $1;

-- name: UpdateSettings :one
UPDATE user_settings SET
    course_code    = coalesce(sqlc.narg(course_code), course_code),
    new_per_day    = coalesce(sqlc.narg(new_per_day), new_per_day),
    show_profanity = coalesce(sqlc.narg(show_profanity), show_profanity),
    auto_speak     = coalesce(sqlc.narg(auto_speak), auto_speak),
    speech_rate    = coalesce(sqlc.narg(speech_rate), speech_rate),
    theme          = coalesce(sqlc.narg(theme), theme),
    display_name   = coalesce(sqlc.narg(display_name), display_name),
    avatar         = coalesce(sqlc.narg(avatar), avatar),
    avatar_color   = coalesce(sqlc.narg(avatar_color), avatar_color),
    reason         = coalesce(sqlc.narg(reason), reason),
    daily_goal     = coalesce(sqlc.narg(daily_goal), daily_goal),
    country        = coalesce(sqlc.narg(country), country),
    bio            = coalesce(sqlc.narg(bio), bio),
    languages      = coalesce(sqlc.narg(languages), languages),
    interests      = coalesce(sqlc.narg(interests)::text[], interests)
WHERE user_id = sqlc.arg(user_id)
RETURNING *;
