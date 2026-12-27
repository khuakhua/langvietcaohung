create table if not exists bookings (
  id bigserial primary key,
  code text unique not null,
  notify_code text not null,
  booking_date date not null,
  slot text not null,
  company text not null,
  guide_name text,
  phone text,
  line_id text,
  guests int not null check (guests >= 10),
  price_twd int not null check (price_twd >= 100),
  total_twd int not null,
  deposit_twd int not null,
  wallet text not null,
  payment_status text not null default 'PENDING',
  conflict_ack boolean not null default false,
  bank_tx_id text,
  paid_at timestamptz,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists audit_logs (
  id bigserial primary key,
  booking_code text not null,
  action text not null,
  actor text not null default 'admin',
  detail jsonb,
  created_at timestamptz not null default now()
);
