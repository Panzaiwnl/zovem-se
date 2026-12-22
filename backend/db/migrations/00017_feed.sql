-- +goose Up
-- When the person agreed that everyone with an account sees what they publish.
ALTER TABLE user_settings ADD COLUMN feed_accepted_at timestamptz;

-- What people publish in the feed. A reply is a post with reply_to.
-- status: visible, hidden (reported, waiting for a moderator) or removed.
CREATE TABLE posts (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id   uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    client_id   uuid NOT NULL,
    reply_to    uuid REFERENCES posts (id) ON DELETE CASCADE,
    language    text NOT NULL REFERENCES languages (code),
    topic       text NOT NULL CHECK (topic IN ('slang', 'question', 'culture', 'chat')),
    swearing    boolean NOT NULL DEFAULT false,
    body        text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 280),
    status      text NOT NULL DEFAULT 'visible' CHECK (status IN ('visible', 'hidden', 'removed')),
    reviewed_at timestamptz,
    created_at  timestamptz NOT NULL DEFAULT now(),
    UNIQUE (author_id, client_id)
);

CREATE INDEX posts_feed_idx ON posts (created_at DESC, id DESC) WHERE reply_to IS NULL;
CREATE INDEX posts_language_idx ON posts (language, created_at DESC, id DESC) WHERE reply_to IS NULL;
CREATE INDEX posts_replies_idx ON posts (reply_to, created_at, id) WHERE reply_to IS NOT NULL;
CREATE INDEX posts_author_idx ON posts (author_id, created_at);

CREATE TABLE post_likes (
    user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    post_id    uuid NOT NULL REFERENCES posts (id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, post_id)
);

CREATE INDEX post_likes_post_idx ON post_likes (post_id);

CREATE TABLE post_reports (
    reporter_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    post_id     uuid NOT NULL REFERENCES posts (id) ON DELETE CASCADE,
    reason      text NOT NULL CHECK (reason IN ('spam', 'abuse', 'sexual', 'other')),
    created_at  timestamptz NOT NULL DEFAULT now(),
    resolved_at timestamptz,
    PRIMARY KEY (reporter_id, post_id)
);

CREATE INDEX post_reports_post_idx ON post_reports (post_id);
-- The cases of the moderation, among all the reports ever made.
CREATE INDEX post_reports_open_idx ON post_reports (post_id) WHERE resolved_at IS NULL;

-- Who may not publish, reply or like. Without until, for good.
CREATE TABLE post_bans (
    user_id    uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    until      timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Who reviews the reports. Filled in by hand, never by the app.
CREATE TABLE moderators (
    user_id uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE
);

ALTER TABLE posts        ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes   ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_bans    ENABLE ROW LEVEL SECURITY;
ALTER TABLE moderators   ENABLE ROW LEVEL SECURITY;

-- +goose Down
DROP TABLE moderators, post_bans, post_reports, post_likes, posts;
ALTER TABLE user_settings DROP COLUMN feed_accepted_at;
