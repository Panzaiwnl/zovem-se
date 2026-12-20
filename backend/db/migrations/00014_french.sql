-- +goose Up
-- French, as spoken in Marseille, and the face of Rémy for the profile. The
-- courses and their cards come from db/content.
INSERT INTO languages (code, name, tts_voice) VALUES ('fr-FR', 'Français', 'fr-FR-HenriNeural')
ON CONFLICT (code) DO NOTHING;
ALTER TABLE user_settings DROP CONSTRAINT user_settings_avatar_check;
ALTER TABLE user_settings ADD CONSTRAINT user_settings_avatar_check
    CHECK (avatar IN ('', 'julian', 'kat', 'maggie', 'facundo', 'archie', 'kimiko', 'remy'));

-- +goose Down
UPDATE user_settings SET avatar = '' WHERE avatar = 'remy';
ALTER TABLE user_settings DROP CONSTRAINT user_settings_avatar_check;
ALTER TABLE user_settings ADD CONSTRAINT user_settings_avatar_check
    CHECK (avatar IN ('', 'julian', 'kat', 'maggie', 'facundo', 'archie', 'kimiko'));
UPDATE user_settings SET course_code = 'pt-hr' WHERE course_code IN ('pt-fr', 'fr-pt');
DELETE FROM decks WHERE course_code IN ('pt-fr', 'fr-pt');
DELETE FROM courses WHERE code IN ('pt-fr', 'fr-pt');
DELETE FROM languages WHERE code = 'fr-FR';
