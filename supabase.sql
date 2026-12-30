create table studio_forms (id text primary key, key_hash text not null, form jsonb not null, created_at timestamptz default now());
create table studio_responses (id bigserial primary key, form_id text not null references studio_forms(id) on delete cascade, response jsonb not null, created_at timestamptz default now());
create index on studio_responses (form_id);
-- Row level security with no policies: only the server's secret key can read or write.
alter table studio_forms enable row level security;
alter table studio_responses enable row level security;

-- Accounts are handled by Supabase Auth. These two tables hold each person's work and AI use.
create table studio_accounts (user_id uuid primary key references auth.users(id) on delete cascade, data jsonb not null, updated_at timestamptz default now());
create table studio_usage (id bigserial primary key, user_id uuid not null references auth.users(id) on delete cascade, day date not null);
create index on studio_usage (user_id, day);
alter table studio_accounts enable row level security;
alter table studio_usage enable row level security;
