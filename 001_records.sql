-- Apply in a Supabase project controlled by EXODUS, then configure server-side secrets.
create table if not exists public.records (
 reference text primary key, kind text not null check(kind in ('quote','order','partner')), name text not null,
 email text not null, company text not null, country text not null, division text not null default '',
 product text not null default '', quantity text not null default '', category text not null default '',
 website text not null default '', message text not null, status text not null default 'Request received',
 eta text not null default '', carrier text not null default '', note text not null default '',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists records_email_idx on public.records(email);
create table if not exists public.shipment_updates(
 id text primary key, reference text not null references public.records(reference), status text not null,
 eta text not null default '', carrier text not null default '', note text not null default '',
 created_at timestamptz not null default now()
);
alter table public.records enable row level security;
alter table public.shipment_updates enable row level security;
revoke all on public.records, public.shipment_updates from anon, authenticated;
-- Server uses service_role only; do not expose a service key to browser clients.
