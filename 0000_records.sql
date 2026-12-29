CREATE TABLE IF NOT EXISTS records (
 reference TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('quote','order','partner')), name TEXT NOT NULL,
 email TEXT NOT NULL, company TEXT NOT NULL, country TEXT NOT NULL, division TEXT NOT NULL DEFAULT '',
 product TEXT NOT NULL DEFAULT '', quantity TEXT NOT NULL DEFAULT '', category TEXT NOT NULL DEFAULT '',
 website TEXT NOT NULL DEFAULT '', message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Request received',
 eta TEXT NOT NULL DEFAULT '', carrier TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '',
 created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS record_email_idx ON records(email);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS shipment_updates (
 id TEXT PRIMARY KEY, reference TEXT NOT NULL REFERENCES records(reference), status TEXT NOT NULL,
 eta TEXT NOT NULL DEFAULT '', carrier TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS rate_limits (
 rate_key TEXT PRIMARY KEY, count INTEGER NOT NULL DEFAULT 0, window_start INTEGER NOT NULL
);
