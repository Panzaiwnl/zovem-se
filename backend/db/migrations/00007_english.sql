-- +goose Up
-- English as spoken in London. The courses and their cards come from
-- db/content.
INSERT INTO languages (code, name, tts_voice) VALUES ('en-GB', 'English', 'en-GB-RyanNeural')
ON CONFLICT (code) DO NOTHING;

-- +goose Down
UPDATE user_settings SET course_code = 'pt-hr' WHERE course_code IN ('pt-en', 'en-pt');
DELETE FROM decks WHERE course_code IN ('pt-en', 'en-pt');
DELETE FROM courses WHERE code IN ('pt-en', 'en-pt');
DELETE FROM languages WHERE code = 'en-GB';
