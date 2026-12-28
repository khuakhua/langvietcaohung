-- B2B Partner Portal + CRM + Change Request Workflow (v2)

-- 1. Doi tac B2B (moi cong ty du lich 1 ho so rieng)
create table if not exists partners (
  id bigserial primary key,
  code text unique not null,              -- VD: CAT_KHANG, PHI_HOANH, KHA_LAC
  name text not null,                     -- VD: Cong ty Cat Khang
  contact_name text,
  phone text,
  commission_rate numeric(5,2) default 0, -- Hoa hong % (neu co)
  default_cost_twd int default 145,       -- Gia von uoc tinh / khach (TWD)
  tier text default 'STANDARD',           -- STANDARD | SILVER | GOLD | VIP
  note text,
  created_at timestamptz not null default now()
);

-- 2. Tai khoan rieng cho tung cong ty (khong cho tu sua truc tiep don da chot)
create table if not exists partner_users (
  id bigserial primary key,
  partner_id bigint not null references partners(id) on delete cascade,
  username text unique not null,
  password_hash text not null,
  role text not null default 'PARTNER_VIEW_REQUEST',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Bo sung khoa ngoai & chi phi vao bang bookings hien co
alter table bookings
  add column if not exists partner_id bigint references partners(id),
  add column if not exists cost_per_guest_twd int default 145,
  add column if not exists locked_for_partner boolean not null default true;

-- 4. Phieu Yeu Cau Chinh Sua (Change Request Workflow)
create table if not exists change_requests (
  id bigserial primary key,
  cr_code text unique not null,           -- VD: CR2612-001
  booking_code text not null references bookings(code) on delete cascade,
  partner_id bigint not null references partners(id),
  requested_by text not null,
  reason text not null,
  payload_diff jsonb not null,
  status text not null default 'PENDING', -- PENDING | APPROVED | REJECTED
  admin_note text,
  reviewed_by text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
