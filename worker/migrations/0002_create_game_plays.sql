-- GameZipper play tracking for the trending/recommendation algorithm.
-- One row per (slug, day). plays = total game_play events; uniq_sessions = distinct session_id that day.
-- No raw IPs; session_id is a client-generated random UUID (not a tracking cookie of personal data).

CREATE TABLE IF NOT EXISTS game_plays (
  slug TEXT NOT NULL,
  day TEXT NOT NULL,              -- YYYY-MM-DD (UTC)
  plays INTEGER NOT NULL DEFAULT 0 CHECK (plays >= 0),
  uniq_sessions INTEGER NOT NULL DEFAULT 0 CHECK (uniq_sessions >= 0),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (slug, day)
);

CREATE TABLE IF NOT EXISTS game_play_sessions (
  slug TEXT NOT NULL,
  day TEXT NOT NULL,
  session_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (slug, day, session_id)
);

CREATE INDEX IF NOT EXISTS idx_game_plays_day ON game_plays(day);
