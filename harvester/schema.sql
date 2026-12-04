-- Separate D1 database; never apply to COUNTER's SQLite storage.
CREATE TABLE IF NOT EXISTS review_queue (
 id TEXT PRIMARY KEY CHECK(length(id)=11),
 channel_id TEXT NOT NULL,
 title TEXT NOT NULL,
 published_at TEXT NOT NULL,
 checked_at TEXT NOT NULL,
 review_status TEXT NOT NULL DEFAULT 'pending' CHECK(review_status IN ('pending','approved','rejected'))
);
CREATE INDEX IF NOT EXISTS review_queue_status ON review_queue(review_status,checked_at);
