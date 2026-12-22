-- +goose Up
-- Wrong passwords and emails asked for, counted here because each server on
-- Vercel has a memory of its own. The keys are HMACs: no email or IP is kept.
CREATE TABLE auth_attempts (
    id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    kind        text NOT NULL CHECK (kind IN ('login', 'email')),
    account_key bytea NOT NULL,
    client_key  bytea NOT NULL,
    created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX auth_attempts_account_idx ON auth_attempts (account_key, created_at);
CREATE INDEX auth_attempts_client_idx ON auth_attempts (client_key, created_at);
CREATE INDEX auth_attempts_created_idx ON auth_attempts (created_at);

-- Links sent by email to choose a new password. Only a keyed hash is kept.
CREATE TABLE password_resets (
    token_hash bytea PRIMARY KEY,
    user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL
);
CREATE INDEX password_resets_user_idx ON password_resets (user_id);

-- Empty until confirmed. It is only needed to reach the others, not to study.
ALTER TABLE users ADD COLUMN email_confirmed_at timestamptz;

-- The code that confirms an email is made from the nonce and from a secret
-- that is not in the database.
CREATE TABLE email_codes (
    user_id    uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    nonce      bytea NOT NULL,
    tries_left int NOT NULL,
    expires_at timestamptz NOT NULL
);

ALTER TABLE auth_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE password_resets ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_codes ENABLE ROW LEVEL SECURITY;

-- +goose Down
DROP TABLE email_codes;
ALTER TABLE users DROP COLUMN email_confirmed_at;
DROP TABLE password_resets;
DROP TABLE auth_attempts;
