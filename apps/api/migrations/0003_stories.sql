CREATE TABLE IF NOT EXISTS stories (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  child_id TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS stories_user ON stories(user_id);

-- Server-side cache of concept -> ARASAAC pictogram id (NULL = looked up, none found).
CREATE TABLE IF NOT EXISTS pictogram_cache (
  concept TEXT PRIMARY KEY,
  arasaac_id INTEGER
);
