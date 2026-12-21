-- +goose Up
-- Direct messages between accepted friends.
CREATE TABLE messages (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    recipient_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    client_id    uuid NOT NULL,
    body         text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 1000),
    created_at   timestamptz NOT NULL DEFAULT now(),
    read_at      timestamptz,
    CHECK (sender_id <> recipient_id),
    UNIQUE (sender_id, client_id)
);

CREATE INDEX messages_pair_created_idx
    ON messages (least(sender_id, recipient_id), greatest(sender_id, recipient_id), created_at DESC);
CREATE INDEX messages_unread_idx
    ON messages (recipient_id, sender_id) WHERE read_at IS NULL;

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- +goose Down
DROP TABLE messages;
