CREATE INDEX IF NOT EXISTS shipment_reference_date ON shipment_updates(reference, created_at);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS records_status_date ON records(status, created_at);
