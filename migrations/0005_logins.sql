-- Each person signs in with their own login ID and password.
-- must_change = 1 means the password is a first one, made for them, and they still have to choose their own.
ALTER TABLE internal_users ADD COLUMN login_id TEXT;
ALTER TABLE internal_users ADD COLUMN password_hash TEXT;
ALTER TABLE internal_users ADD COLUMN must_change INTEGER NOT NULL DEFAULT 0;
-- 'ai' is a helper program. It has an access key instead of a password.
ALTER TABLE internal_users ADD COLUMN kind TEXT NOT NULL DEFAULT 'person';
CREATE UNIQUE INDEX IF NOT EXISTS idx_internal_users_login_id ON internal_users(login_id) WHERE login_id IS NOT NULL;
CREATE TABLE IF NOT EXISTS internal_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_internal_sessions_user ON internal_sessions(user_id);
