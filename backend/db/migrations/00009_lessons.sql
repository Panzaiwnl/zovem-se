-- +goose Up
-- Lessons (the episode and the exercises of a deck) the user finished. The
-- official cards of a deck only come up to be reviewed after its lesson.
CREATE TABLE lesson_completions (
    user_id      uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    deck_id      uuid NOT NULL REFERENCES decks (id) ON DELETE CASCADE,
    completed_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, deck_id)
);
CREATE INDEX lesson_completions_deck_idx ON lesson_completions (deck_id);
ALTER TABLE lesson_completions ENABLE ROW LEVEL SECURITY;

-- +goose Down
DROP TABLE lesson_completions;
