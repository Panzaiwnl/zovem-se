-- +goose Up
-- The photo of whoever prefers it to the face of a character. The site makes it
-- small before sending, so it fits here and needs no file storage. Only its
-- owner ever gets it. avatar_photo changes with each photo: it says that there
-- is one, and lets browsers know when theirs is old.
CREATE TABLE avatar_photos (
    user_id uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    jpeg    bytea NOT NULL CHECK (octet_length(jpeg) <= 200000)
);
ALTER TABLE avatar_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ADD COLUMN avatar_photo uuid;

-- +goose Down
ALTER TABLE user_settings DROP COLUMN avatar_photo;
DROP TABLE avatar_photos;
