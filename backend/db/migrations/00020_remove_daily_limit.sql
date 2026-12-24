-- +goose Up
DROP TABLE IF EXISTS deck_unlocks;
DROP TABLE IF EXISTS daily_counters;
ALTER TABLE user_settings DROP COLUMN IF EXISTS new_per_day;

-- +goose Down
ALTER TABLE user_settings
    ADD COLUMN new_per_day integer NOT NULL DEFAULT 20 CHECK (new_per_day BETWEEN 0 AND 500);

CREATE TABLE daily_counters (
    user_id  uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    day      date NOT NULL,
    new_seen integer NOT NULL DEFAULT 0 CHECK (new_seen >= 0),
    PRIMARY KEY (user_id, day)
);
ALTER TABLE daily_counters ENABLE ROW LEVEL SECURITY;

CREATE TABLE deck_unlocks (
    user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    deck_id uuid NOT NULL REFERENCES decks (id) ON DELETE CASCADE,
    day     date NOT NULL,
    PRIMARY KEY (user_id, deck_id, day)
);
CREATE INDEX deck_unlocks_deck_idx ON deck_unlocks (deck_id);
ALTER TABLE deck_unlocks ENABLE ROW LEVEL SECURITY;
