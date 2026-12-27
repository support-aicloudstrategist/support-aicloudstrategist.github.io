-- One row per website event, so visits that arrive together are all counted.
CREATE TABLE IF NOT EXISTS site_events (
  id TEXT PRIMARY KEY,
  day TEXT NOT NULL,
  received_at TEXT NOT NULL,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  session TEXT NOT NULL,
  props TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_site_events_day ON site_events(day, received_at);
-- Which contact records exist, so two messages sent together are both listed.
CREATE TABLE IF NOT EXISTS contact_index (
  contact_id TEXT PRIMARY KEY,
  submitted_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contact_index_time ON contact_index(submitted_at DESC);
-- Wrong access keys per caller. The caller is stored as a keyed hash, never as an IP address.
CREATE TABLE IF NOT EXISTS login_failures (
  caller TEXT PRIMARY KEY,
  failures INTEGER NOT NULL,
  window_started INTEGER NOT NULL
);
