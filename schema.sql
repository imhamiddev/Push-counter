-- Idempotent: runs on every deploy via scripts/migrate.mjs. Statements are separated by "-- split" lines.
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  phone TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
-- split
-- Older databases had first_name and last_name: keep first_name as name, drop last_name.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'users' AND column_name = 'first_name') THEN
    ALTER TABLE users RENAME COLUMN first_name TO name;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'users' AND column_name = 'last_name') THEN
    ALTER TABLE users DROP COLUMN last_name;
  END IF;
END $$;
-- split
CREATE TABLE IF NOT EXISTS pushup_sessions (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  count INT NOT NULL CHECK (count > 0),
  duration_sec INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
-- split
CREATE INDEX IF NOT EXISTS sessions_created_idx ON pushup_sessions (created_at);
