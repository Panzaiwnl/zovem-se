-- +goose Up
-- A course teaches one language to speakers of another: 'pt-hr' is Croatian
-- for Brazilians, 'hr-pt' is Portuguese for Croatians.
CREATE TABLE courses (
    code            text PRIMARY KEY,
    base_language   text NOT NULL REFERENCES languages (code),
    target_language text NOT NULL REFERENCES languages (code),
    name            text NOT NULL, -- written in the base language
    place           text NOT NULL, -- whose local speech it teaches
    sample_front    text NOT NULL DEFAULT '', -- card shown as a preview
    position        integer NOT NULL DEFAULT 0
);
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;

-- Language names are written in the language itself.
UPDATE languages SET name = 'Hrvatski' WHERE code = 'hr';
INSERT INTO languages (code, name, tts_voice) VALUES
    ('pt-BR', 'Português', 'pt-BR-FranciscaNeural'),
    ('es-AR', 'Español', 'es-AR-ElenaNeural');

-- The other courses, and every official card, come from db/content.
INSERT INTO courses (code, base_language, target_language, name, place, position)
VALUES ('pt-hr', 'pt-BR', 'hr', 'Croata', 'Zagreb e litoral', 1);

ALTER TABLE decks ADD COLUMN course_code text REFERENCES courses (code);
UPDATE decks SET course_code = 'pt-hr';
ALTER TABLE decks ALTER COLUMN course_code SET NOT NULL;
DROP INDEX decks_official_slug_key;
DROP INDEX decks_owner_slug_key;
ALTER TABLE decks DROP COLUMN language_code;
CREATE UNIQUE INDEX decks_official_slug_key ON decks (course_code, slug) WHERE owner_id IS NULL;
CREATE UNIQUE INDEX decks_owner_slug_key ON decks (owner_id, course_code, slug) WHERE owner_id IS NOT NULL;

ALTER TABLE user_settings ADD COLUMN course_code text NOT NULL DEFAULT 'pt-hr' REFERENCES courses (code);
ALTER TABLE user_settings DROP COLUMN language_code;

-- +goose Down
ALTER TABLE user_settings ADD COLUMN language_code text NOT NULL DEFAULT 'hr' REFERENCES languages (code);
ALTER TABLE user_settings DROP COLUMN course_code;

DELETE FROM decks WHERE course_code <> 'pt-hr';
DROP INDEX decks_official_slug_key;
DROP INDEX decks_owner_slug_key;
ALTER TABLE decks ADD COLUMN language_code text NOT NULL DEFAULT 'hr' REFERENCES languages (code);
ALTER TABLE decks ALTER COLUMN language_code DROP DEFAULT;
ALTER TABLE decks DROP COLUMN course_code;
CREATE UNIQUE INDEX decks_official_slug_key ON decks (language_code, slug) WHERE owner_id IS NULL;
CREATE UNIQUE INDEX decks_owner_slug_key ON decks (owner_id, language_code, slug) WHERE owner_id IS NOT NULL;

DROP TABLE courses;
DELETE FROM languages WHERE code IN ('pt-BR', 'es-AR');
UPDATE languages SET name = 'Croata' WHERE code = 'hr';
