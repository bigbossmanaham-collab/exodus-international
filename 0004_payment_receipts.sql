-- Add only; existing requests, shipment history and authentication remain intact.
CREATE TABLE IF NOT EXISTS order_invoices (
 reference TEXT PRIMARY KEY REFERENCES records(reference),
 amount_minor INTEGER NOT NULL CHECK(amount_minor > 0 AND amount_minor <= 999999999999),
 currency TEXT NOT NULL CHECK(currency IN ('PKR','USD','GBP','EUR','GHS')),
 method TEXT NOT NULL CHECK(method IN ('hosted','bank')),
 provider TEXT NOT NULL DEFAULT '',
 payment_url TEXT NOT NULL DEFAULT '',
 updated_at TEXT NOT NULL,
 verified_at TEXT NOT NULL DEFAULT '',
 payment_reference TEXT NOT NULL DEFAULT ''
);
CREATE UNIQUE INDEX IF NOT EXISTS invoice_settlement_reference_idx ON order_invoices(payment_reference) WHERE payment_reference <> '';
CREATE TABLE IF NOT EXISTS order_receipts (
 reference TEXT PRIMARY KEY REFERENCES records(reference),
 condition TEXT NOT NULL CHECK(condition IN ('safe','issue')),
 details TEXT NOT NULL DEFAULT '',
 received_at TEXT NOT NULL,
 confirmed_by TEXT NOT NULL
);
