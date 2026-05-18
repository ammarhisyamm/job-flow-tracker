-- ══════════════════════════════════════════════════════════
-- JobFlow Tracker — Supabase Schema
-- Run this in the Supabase Dashboard → SQL Editor
-- ══════════════════════════════════════════════════════════

-- 1. Create the applications table
create table if not exists public.applications (
  id            uuid primary key default gen_random_uuid(),
  job_title     text not null,
  company       text not null,
  source        text not null default '',
  link          text not null default '',
  location      text not null default '',
  work_type     text not null default 'Remote'
                  check (work_type in ('Remote', 'Hybrid', 'On-site')),
  employment_type text not null default 'Full-time'
                  check (employment_type in ('Full-time', 'Part-time', 'Contract', 'Internship')),
  salary        text not null default '',
  description   text not null default '',
  notes         text not null default '',
  status        text not null default 'Saved'
                  check (status in (
                    'Saved', 'Applied', 'HR Screening',
                    'Interview', 'Technical Test',
                    'Offering', 'Rejected', 'Accepted'
                  )),
  applied_date  date not null default current_date,
  history       jsonb not null default '[]'::jsonb,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- 2. Auto-update updated_at on every row change
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists applications_updated_at on public.applications;

create trigger applications_updated_at
  before update on public.applications
  for each row execute function public.set_updated_at();

-- 3. Enable Row Level Security
alter table public.applications enable row level security;

-- 4. Policy: allow all operations (open access — no auth required)
--    Replace with auth-based policies later if you add login.
create policy "Allow all for anon"
  on public.applications
  for all
  to anon, authenticated
  using (true)
  with check (true);

-- 5. Index for fast status lookups
create index if not exists idx_applications_status
  on public.applications (status);

-- 6. Index for sorting by date
create index if not exists idx_applications_applied_date
  on public.applications (applied_date desc);

-- ══════════════════════════════════════════════════════════
-- Done! The app is now ready to read/write from this table.
-- ══════════════════════════════════════════════════════════
