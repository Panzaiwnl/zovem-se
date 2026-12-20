-- +goose Up
-- How the person wants to be seen in the app. All of it is optional, and only
-- the person sees it. Empty text means not chosen yet. Without a daily goal,
-- the site uses the one kept on the device, from before this column existed.
ALTER TABLE user_settings
    ADD COLUMN display_name text NOT NULL DEFAULT '' CHECK (char_length(display_name) <= 40),
    ADD COLUMN avatar       text NOT NULL DEFAULT '' CHECK (avatar IN ('', 'julian', 'kat', 'maggie', 'facundo', 'archie', 'kimiko')),
    ADD COLUMN avatar_color text NOT NULL DEFAULT '' CHECK (avatar_color IN ('', 'green', 'blue', 'purple', 'red', 'orange', 'yellow')),
    ADD COLUMN reason       text NOT NULL DEFAULT '' CHECK (reason IN ('', 'travel', 'family', 'love', 'work', 'curiosity')),
    ADD COLUMN daily_goal   integer CHECK (daily_goal BETWEEN 1 AND 500);

-- +goose Down
ALTER TABLE user_settings
    DROP COLUMN display_name,
    DROP COLUMN avatar,
    DROP COLUMN avatar_color,
    DROP COLUMN reason,
    DROP COLUMN daily_goal;
