-- +goose Up
-- Italian as spoken in Turin. The courses and their cards come from
-- db/content. Azure has no voice set up for it, so browsers read it.
INSERT INTO languages (code, name, tts_voice) VALUES ('it', 'Italiano', 'it-IT-ElsaNeural')
ON CONFLICT (code) DO NOTHING;

-- +goose Down
UPDATE user_settings SET course_code = 'pt-hr' WHERE course_code IN ('pt-it', 'it-pt');
DELETE FROM decks WHERE course_code IN ('pt-it', 'it-pt');
DELETE FROM courses WHERE code IN ('pt-it', 'it-pt');
DELETE FROM languages WHERE code = 'it';
