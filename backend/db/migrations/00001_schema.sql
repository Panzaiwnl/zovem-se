-- +goose Up
CREATE TABLE languages (
    code      text PRIMARY KEY,
    name      text NOT NULL,
    tts_voice text NOT NULL
);

CREATE TABLE users (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email         text NOT NULL,
    password_hash text NOT NULL,
    created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX users_email_key ON users (lower(email));

-- Only a keyed hash of the session token is stored, never the token itself.
CREATE TABLE sessions (
    token_hash bytea PRIMARY KEY,
    user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL
);
CREATE INDEX sessions_user_id_idx ON sessions (user_id);

CREATE TABLE user_settings (
    user_id        uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    language_code  text NOT NULL DEFAULT 'hr' REFERENCES languages (code),
    new_per_day    integer NOT NULL DEFAULT 20 CHECK (new_per_day BETWEEN 0 AND 500),
    show_profanity boolean NOT NULL DEFAULT false,
    auto_speak     boolean NOT NULL DEFAULT true,
    speech_rate    double precision NOT NULL DEFAULT 1.0 CHECK (speech_rate BETWEEN 0.5 AND 1.5),
    theme          text NOT NULL DEFAULT 'system' CHECK (theme IN ('system', 'light', 'dark'))
);

-- owner_id IS NULL marks an official deck.
CREATE TABLE decks (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    language_code text NOT NULL REFERENCES languages (code),
    owner_id      uuid REFERENCES users (id) ON DELETE CASCADE,
    name          text NOT NULL,
    slug          text NOT NULL,
    situation     text NOT NULL DEFAULT '',
    position      integer NOT NULL DEFAULT 0,
    created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX decks_official_slug_key ON decks (language_code, slug) WHERE owner_id IS NULL;
CREATE UNIQUE INDEX decks_owner_slug_key ON decks (owner_id, language_code, slug) WHERE owner_id IS NOT NULL;

CREATE TABLE cards (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    deck_id           uuid NOT NULL REFERENCES decks (id) ON DELETE CASCADE,
    front             text NOT NULL,
    pronunciation     text NOT NULL DEFAULT '',
    translation       text NOT NULL,
    street_equivalent text,
    cultural_note     text,
    register          text NOT NULL DEFAULT 'neutro' CHECK (register IN ('rua', 'neutro', 'formal')),
    -- Free text: each language brings its own regions, so new ones need no schema change.
    region            text NOT NULL DEFAULT 'padrao',
    profanity_level   smallint NOT NULL DEFAULT 0 CHECK (profanity_level BETWEEN 0 AND 3),
    speak_text        text,
    native_reviewed   boolean NOT NULL DEFAULT false,
    position          integer NOT NULL DEFAULT 0,
    updated_at        timestamptz NOT NULL DEFAULT now()
);
-- Importing matches existing cards case-insensitively.
CREATE UNIQUE INDEX cards_deck_front_key ON cards (deck_id, lower(front));
CREATE INDEX cards_deck_position_idx ON cards (deck_id, position);

CREATE TABLE reviews_state (
    user_id       uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    card_id       uuid NOT NULL REFERENCES cards (id) ON DELETE CASCADE,
    "interval"    double precision NOT NULL DEFAULT 0 CHECK ("interval" >= 0),
    ease          double precision NOT NULL DEFAULT 2.5 CHECK (ease >= 1.3),
    reps          integer NOT NULL DEFAULT 0 CHECK (reps >= 0),
    due_at        timestamptz NOT NULL,
    first_seen_at timestamptz NOT NULL,
    updated_at    timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, card_id)
);
CREATE INDEX reviews_state_due_idx ON reviews_state (user_id, due_at);
CREATE INDEX reviews_state_card_idx ON reviews_state (card_id);

-- state_before is NULL when the card was new at the time of the answer.
CREATE TABLE review_log (
    id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id      uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    card_id      uuid NOT NULL REFERENCES cards (id) ON DELETE CASCADE,
    grade        smallint NOT NULL CHECK (grade BETWEEN 1 AND 4),
    reviewed_at  timestamptz NOT NULL,
    state_before jsonb
);
CREATE INDEX review_log_user_time_idx ON review_log (user_id, reviewed_at);
CREATE INDEX review_log_card_idx ON review_log (card_id);

CREATE TABLE daily_counters (
    user_id  uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    day      date NOT NULL,
    new_seen integer NOT NULL DEFAULT 0 CHECK (new_seen >= 0),
    PRIMARY KEY (user_id, day)
);

CREATE TABLE tts_cache (
    text_hash  text NOT NULL,
    voice      text NOT NULL,
    rate       double precision NOT NULL,
    audio_path text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (text_hash, voice, rate)
);

-- Supabase exposes the public schema through its HTTP API. RLS without any
-- policy closes that door; the backend connects as the table owner and is
-- not affected. Every new table must do the same (a test enforces it).
ALTER TABLE goose_db_version ENABLE ROW LEVEL SECURITY;
ALTER TABLE languages        ENABLE ROW LEVEL SECURITY;
ALTER TABLE users            ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions         ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings    ENABLE ROW LEVEL SECURITY;
ALTER TABLE decks            ENABLE ROW LEVEL SECURITY;
ALTER TABLE cards            ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews_state    ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_log       ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_counters   ENABLE ROW LEVEL SECURITY;
ALTER TABLE tts_cache        ENABLE ROW LEVEL SECURITY;

-- +goose Down
DROP TABLE tts_cache, daily_counters, review_log, reviews_state, cards, decks, user_settings, sessions, users, languages;
