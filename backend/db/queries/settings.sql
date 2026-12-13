-- name: GetSettings :one
SELECT * FROM user_settings WHERE user_id = $1;

-- name: UpdateSettings :one
UPDATE user_settings SET
    language_code  = coalesce(sqlc.narg(language_code), language_code),
    new_per_day    = coalesce(sqlc.narg(new_per_day), new_per_day),
    show_profanity = coalesce(sqlc.narg(show_profanity), show_profanity),
    auto_speak     = coalesce(sqlc.narg(auto_speak), auto_speak),
    speech_rate    = coalesce(sqlc.narg(speech_rate), speech_rate),
    theme          = coalesce(sqlc.narg(theme), theme)
WHERE user_id = sqlc.arg(user_id)
RETURNING *;

-- name: LanguageExists :one
SELECT EXISTS (SELECT 1 FROM languages WHERE code = $1);
