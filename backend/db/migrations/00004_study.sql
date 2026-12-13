-- +goose Up
-- Chosen by the client for each answer, so that sending it twice is harmless.
ALTER TABLE review_log ADD COLUMN client_id uuid;
CREATE UNIQUE INDEX review_log_client_id_key ON review_log (user_id, client_id);

-- Decks whose daily limit of new cards was lifted, by restarting them.
CREATE TABLE deck_unlocks (
    user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    deck_id uuid NOT NULL REFERENCES decks (id) ON DELETE CASCADE,
    day     date NOT NULL,
    PRIMARY KEY (user_id, deck_id, day)
);
CREATE INDEX deck_unlocks_deck_idx ON deck_unlocks (deck_id);
ALTER TABLE deck_unlocks ENABLE ROW LEVEL SECURITY;

-- +goose Down
DROP TABLE deck_unlocks;
ALTER TABLE review_log DROP COLUMN client_id;
