-- +goose Up
-- Japanese, as spoken in Kyoto and Tokyo. The courses and their cards come
-- from db/content.
INSERT INTO languages (code, name, tts_voice) VALUES ('ja', '日本語', 'ja-JP-NanamiNeural')
ON CONFLICT (code) DO NOTHING;

-- +goose Down
UPDATE user_settings SET course_code = 'pt-hr' WHERE course_code IN ('pt-ja', 'hr-ja', 'ja-pt');
DELETE FROM decks WHERE course_code IN ('pt-ja', 'hr-ja', 'ja-pt');
DELETE FROM courses WHERE code IN ('pt-ja', 'hr-ja', 'ja-pt');
DELETE FROM languages WHERE code = 'ja';
