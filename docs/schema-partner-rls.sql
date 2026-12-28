-- 越村 Viet Village — Partner Auth + Isolated DB + RLS (PostgreSQL / Supabase)
create extension if not exists pgcrypto;

create table if not exists partners (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  contact_name text,
  phone text,
  commission_rate numeric(5,2) not null default 0,
  default_cost_twd int not null default 145,
  tier text not null default 'STANDARD',
  note text,
  created_at timestamptz not null default now()
);

create table if not exists partner_accounts (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references partners(id) on delete cascade,
  email text unique not null,
  password_hash text not null,
  role text not null default 'PARTNER_ADMIN', -- PARTNER_ADMIN | PARTNER_VIEW_REQUEST
  status text not null default 'PENDING_APPROVAL', -- PENDING_APPROVAL | ACTIVE | SUSPENDED
  created_at timestamptz not null default now(),
  last_login_at timestamptz
);

create table if not exists partner_sessions (
  token_hash text primary key,
  account_id uuid not null references partner_accounts(id) on delete cascade,
  partner_id uuid not null references partners(id) on delete cascade,
  role text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  partner_id uuid not null references partners(id) on delete restrict,
  booking_date date not null,
  slot text not null,
  eta text,
  etd text,
  tour_time text,
  guide_name text,
  phone text,
  guests int not null check (guests >= 10),
  price_twd int not null check (price_twd >= 100),
  cost_per_guest_twd int not null default 145,
  total_twd int not null,
  deposit_twd int not null,
  wallet text not null default 'LINE Pay (TW)',
  payment_status text not null default 'PENDING',
  locked_for_partner boolean not null default true,
  note text,
  attach_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists change_requests (
  id uuid primary key default gen_random_uuid(),
  cr_code text unique not null,
  booking_id uuid not null references bookings(id) on delete cascade,
  partner_id uuid not null references partners(id) on delete cascade,
  requested_by text not null,
  reason text not null,
  payload_diff jsonb not null,
  status text not null default 'PENDING', -- PENDING | APPROVED | REJECTED
  admin_note text,
  reviewed_by text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists audit_logs (
  id bigserial primary key,
  actor_type text not null, -- ADMIN | PARTNER | SYSTEM
  actor_id text not null,
  partner_id uuid,
  booking_code text,
  action text not null,
  detail jsonb,
  created_at timestamptz not null default now()
);

-- Row-Level Security (enforce tenant isolation at DB layer)
alter table bookings enable row level security;
alter table change_requests enable row level security;

create policy if not exists bookings_partner_isolation
  on bookings
  for select
  using (partner_id::text = current_setting('app.current_partner_id', true));

create policy if not exists cr_partner_isolation
  on change_requests
  for select
  using (partner_id::text = current_setting('app.current_partner_id', true));
