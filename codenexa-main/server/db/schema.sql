-- CodeNexa database schema (PostgreSQL). Safe to run more than once.
-- Each learner is one row. The whole record (progress, settings, push subscriptions) is kept as JSONB,
-- exactly the same shape the JSON file store used, so existing accounts import unchanged.
CREATE TABLE IF NOT EXISTS users (
  id              text PRIMARY KEY,
  email           text NOT NULL UNIQUE,
  username_lower  text NOT NULL UNIQUE,
  created_at      timestamptz NOT NULL DEFAULT now(),
  doc             jsonb NOT NULL
);
CREATE INDEX IF NOT EXISTS users_alarm_idx ON users ((doc #>> '{settings,alarm,enabled}'));
-- Password reset tokens: only a SHA-256 hash of each token is stored.
CREATE TABLE IF NOT EXISTS reset_tokens (
  hash        text PRIMARY KEY,
  user_id     text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at  timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS reset_tokens_user_idx ON reset_tokens (user_id);
