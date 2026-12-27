-- Where the link for a new password goes. Set by the person, and only after they open a link sent to it.
ALTER TABLE internal_users ADD COLUMN reset_email TEXT;
-- One-time links. Only the hash is kept. purpose is 'password' or 'email'; value is the address to confirm.
CREATE TABLE IF NOT EXISTS internal_links (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  purpose TEXT NOT NULL,
  value TEXT,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_internal_links_user ON internal_links(user_id);
