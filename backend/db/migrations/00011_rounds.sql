-- +goose Up
-- Rounds of exercises the user finished: a part of a lesson or a practice.
-- They never grade the cards, but count for the days in a row, the experience
-- points, the goal of the day and the quests. The client makes the id, so that
-- sending one again does not count twice.
CREATE TABLE practice_rounds (
    user_id       uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    client_id     uuid NOT NULL,
    questions     int NOT NULL CHECK (questions >= 0),
    right_answers int NOT NULL CHECK (right_answers BETWEEN 0 AND questions),
    best_run      int NOT NULL CHECK (best_run BETWEEN 0 AND right_answers),
    finished_at   timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, client_id)
);
CREATE INDEX practice_rounds_user_finished_idx ON practice_rounds (user_id, finished_at);
ALTER TABLE practice_rounds ENABLE ROW LEVEL SECURITY;

-- +goose Down
DROP TABLE practice_rounds;
