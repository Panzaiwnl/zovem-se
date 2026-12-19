-- +goose Up
-- A private page for one account. Its words and photos live only here, never
-- in the code, which is public. They are tied to the account and not to an
-- email, so that nobody gets them by signing up with the address.
CREATE TABLE letters (
    user_id uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    body    jsonb NOT NULL
);
CREATE TABLE letter_photos (
    user_id  uuid NOT NULL REFERENCES letters (user_id) ON DELETE CASCADE,
    name     text NOT NULL,
    webp     bytea NOT NULL,
    PRIMARY KEY (user_id, name)
);
ALTER TABLE letters       ENABLE ROW LEVEL SECURITY;
ALTER TABLE letter_photos ENABLE ROW LEVEL SECURITY;

-- +goose Down
DROP TABLE letter_photos, letters;
