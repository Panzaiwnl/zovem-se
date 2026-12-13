-- +goose Up
-- A phrase takes around 10 kB, so the audio lives here instead of on a disk
-- that servers may lose on every deploy. Nothing has used this table yet.
ALTER TABLE tts_cache DROP COLUMN audio_path, ADD COLUMN audio bytea NOT NULL;

-- +goose Down
DELETE FROM tts_cache;
ALTER TABLE tts_cache DROP COLUMN audio, ADD COLUMN audio_path text NOT NULL;
