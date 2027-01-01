CREATE TABLE IF NOT EXISTS gmail_tokens (id INTEGER PRIMARY KEY CHECK (id = 1), email TEXT NOT NULL, refresh_token TEXT NOT NULL, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS gmail_oauth_states (state TEXT PRIMARY KEY, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS gmail_sessions (token_hash TEXT PRIMARY KEY, expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS idx_gmail_oauth_states_expiry ON gmail_oauth_states(expires_at);
CREATE INDEX IF NOT EXISTS idx_gmail_sessions_expiry ON gmail_sessions(expires_at);
