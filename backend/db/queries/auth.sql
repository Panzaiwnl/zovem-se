-- name: CreateUser :one
INSERT INTO users (email, password_hash) VALUES ($1, $2)
RETURNING *;

-- name: CreateUserSettings :exec
INSERT INTO user_settings (user_id, course_code, username, username_changed_at)
VALUES ($1, $2, $3, $4);

-- name: GetUserByEmail :one
SELECT * FROM users WHERE lower(email) = lower(sqlc.arg(email));

-- name: CreateSession :execrows
-- Makes none if the password changed since it was checked. The lock makes a
-- change of password wait, and then it finds this session to end.
INSERT INTO sessions (token_hash, user_id, expires_at)
SELECT sqlc.arg(token_hash)::bytea, u.id, sqlc.arg(expires_at)::timestamptz
FROM (
    SELECT id FROM users
    WHERE id = sqlc.arg(user_id) AND password_hash = sqlc.arg(password_hash)
    FOR SHARE
) u;

-- name: GetUserBySession :one
SELECT u.* FROM sessions s
JOIN users u ON u.id = s.user_id
WHERE s.token_hash = $1 AND s.expires_at > now();

-- name: DeleteSession :exec
DELETE FROM sessions WHERE token_hash = $1;

-- name: DeleteExpiredSessions :exec
DELETE FROM sessions WHERE user_id = $1 AND expires_at <= now();

-- name: DeleteOtherSessions :exec
DELETE FROM sessions WHERE user_id = sqlc.arg(user_id) AND token_hash <> sqlc.arg(keep)::bytea;

-- name: ReplacePassword :execrows
-- Only if it is still the one that was checked.
UPDATE users SET password_hash = sqlc.arg(new_hash)
WHERE id = sqlc.arg(user_id) AND password_hash = sqlc.arg(old_hash);

-- name: AddAttempt :one
INSERT INTO auth_attempts (kind, account_key, client_key) VALUES ($1, $2, $3)
RETURNING id;

-- name: CountAttempts :one
SELECT
    (SELECT count(*) FROM auth_attempts a
     WHERE a.kind = sqlc.arg(kind) AND a.account_key = sqlc.arg(account_key) AND a.created_at > sqlc.arg(since)) AS account,
    (SELECT count(*) FROM auth_attempts c
     WHERE c.kind = sqlc.arg(kind) AND c.client_key = sqlc.arg(client_key) AND c.created_at > sqlc.arg(since)) AS client;

-- name: DeleteAttempt :exec
DELETE FROM auth_attempts WHERE id = $1;

-- name: DeleteClientAttempts :exec
DELETE FROM auth_attempts WHERE kind = 'login' AND client_key = $1;

-- name: DeleteAccountAttempts :exec
DELETE FROM auth_attempts WHERE kind = 'login' AND account_key = $1;

-- name: DeleteOldAttempts :exec
-- Some at a time, because who logs in waits for it: an attack may leave many.
DELETE FROM auth_attempts WHERE id IN (
    SELECT old.id FROM auth_attempts old
    WHERE old.created_at < now() - interval '1 day'
    LIMIT 500 FOR UPDATE SKIP LOCKED
);

-- name: CreatePasswordReset :execrows
-- Makes none if the email was corrected since: the link would go to the old one.
INSERT INTO password_resets (token_hash, user_id, expires_at)
SELECT sqlc.arg(token_hash)::bytea, u.id, sqlc.arg(expires_at)::timestamptz
FROM (
    SELECT id FROM users
    WHERE id = sqlc.arg(user_id) AND email = sqlc.arg(email)
    FOR SHARE
) u;

-- name: GetPasswordReset :one
SELECT u.* FROM password_resets p
JOIN users u ON u.id = p.user_id
WHERE p.token_hash = $1 AND p.expires_at > now();

-- name: DeletePasswordResets :exec
DELETE FROM password_resets WHERE user_id = $1;

-- name: DeleteExpiredResets :exec
DELETE FROM password_resets WHERE user_id = $1 AND expires_at <= now();

-- name: DeleteSpentEmailCode :exec
DELETE FROM email_codes WHERE user_id = $1 AND (tries_left <= 0 OR expires_at <= now());

-- name: StartEmailCode :one
-- Asked for again while it works, the code stays the same: the emails may
-- arrive late or out of order.
INSERT INTO email_codes (user_id, nonce, tries_left, expires_at) VALUES ($1, $2, $3, $4)
ON CONFLICT (user_id) DO UPDATE SET expires_at = excluded.expires_at
RETURNING nonce;

-- name: HasEmailCode :one
SELECT EXISTS (SELECT 1 FROM email_codes WHERE user_id = $1 AND tries_left > 0 AND expires_at > now());

-- name: TryEmailCode :one
UPDATE email_codes SET tries_left = tries_left - 1
WHERE user_id = $1 AND tries_left > 0 AND expires_at > now()
RETURNING nonce;

-- name: DeleteEmailCode :exec
DELETE FROM email_codes WHERE user_id = $1;

-- name: ConfirmEmail :one
-- Only the one that got the email, and not one written in its place since.
UPDATE users SET email_confirmed_at = coalesce(email_confirmed_at, now())
WHERE id = $1 AND email = $2
RETURNING *;

-- name: ReplaceEmail :one
UPDATE users SET email = $2 WHERE id = $1 AND email_confirmed_at IS NULL
RETURNING *;
