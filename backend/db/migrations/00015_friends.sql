-- +goose Up
-- Unique public handle for finding friends without sharing email addresses.
-- Once chosen, it can only be changed every 30 days.
ALTER TABLE user_settings
    ADD COLUMN username            text UNIQUE CHECK (username ~ '^[a-z0-9_]{3,20}$'),
    ADD COLUMN username_changed_at timestamptz;

-- Friendships between two accounts. user_a < user_b keeps one row per pair.
-- status: pending (waiting for the other person), accepted, or blocked.
CREATE TABLE friendships (
    user_a       uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    user_b       uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    requester_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    status       text NOT NULL CHECK (status IN ('pending', 'accepted', 'blocked')),
    blocked_by   uuid REFERENCES users (id) ON DELETE CASCADE,
    created_at   timestamptz NOT NULL DEFAULT now(),
    updated_at   timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_a, user_b),
    CHECK (user_a < user_b),
    CHECK (requester_id IN (user_a, user_b)),
    CHECK ((status = 'blocked') = (blocked_by IS NOT NULL)),
    CHECK (blocked_by IS NULL OR blocked_by IN (user_a, user_b))
);

CREATE INDEX friendships_user_b_idx ON friendships (user_b);
ALTER TABLE friendships ENABLE ROW LEVEL SECURITY;

-- +goose Down
DROP TABLE friendships;
ALTER TABLE user_settings
    DROP COLUMN username_changed_at,
    DROP COLUMN username;
