-- +goose Up
-- What people tell about themselves on the public profile, all of it optional.
-- languages is a list such as [{"code": "hr", "level": "native"}]. The codes
-- of countries and languages are checked in about.go.
ALTER TABLE user_settings
    ADD COLUMN country   text NOT NULL DEFAULT '' CHECK (country ~ '^([A-Z]{2})?$'),
    ADD COLUMN bio       text NOT NULL DEFAULT '' CHECK (char_length(bio) <= 160),
    ADD COLUMN languages jsonb NOT NULL DEFAULT '[]'
        CHECK (CASE WHEN jsonb_typeof(languages) = 'array' THEN jsonb_array_length(languages) <= 10 ELSE false END),
    ADD COLUMN interests text[] NOT NULL DEFAULT '{}'
        CHECK (cardinality(interests) <= 5 AND interests <@ ARRAY[
            'travel', 'music', 'football', 'sports', 'cooking', 'movies', 'games', 'books',
            'art', 'photography', 'technology', 'nature', 'animals', 'history', 'dance', 'fashion']);

-- The bio is free text that everyone sees, so it can be reported. After a
-- decision, the same person may report the profile again: the bio may be new.
CREATE TABLE profile_reports (
    reporter_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    user_id     uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    reason      text NOT NULL CHECK (reason IN ('spam', 'abuse', 'sexual', 'other')),
    created_at  timestamptz NOT NULL DEFAULT now(),
    resolved_at timestamptz,
    PRIMARY KEY (reporter_id, user_id)
);

CREATE INDEX profile_reports_open_idx ON profile_reports (user_id) WHERE resolved_at IS NULL;

ALTER TABLE profile_reports ENABLE ROW LEVEL SECURITY;

-- +goose Down
DROP TABLE profile_reports;
ALTER TABLE user_settings
    DROP COLUMN country,
    DROP COLUMN bio,
    DROP COLUMN languages,
    DROP COLUMN interests;
