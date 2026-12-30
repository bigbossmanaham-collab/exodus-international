-- Apply once to the existing D1 database before enabling structured shipment tracking.
ALTER TABLE records ADD COLUMN tracking_number TEXT NOT NULL DEFAULT '';
ALTER TABLE records ADD COLUMN tracking_url TEXT NOT NULL DEFAULT '';
ALTER TABLE records ADD COLUMN dispatched_at TEXT NOT NULL DEFAULT '';
ALTER TABLE shipment_updates ADD COLUMN tracking_number TEXT NOT NULL DEFAULT '';
ALTER TABLE shipment_updates ADD COLUMN tracking_url TEXT NOT NULL DEFAULT '';
