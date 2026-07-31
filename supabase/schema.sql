-- ══════════════════════════════════════════════════════════
-- JobFlow Tracker — Supabase Schema
-- Run this in the Supabase Dashboard → SQL Editor
--
-- Mirrors the JobApplication type in src/lib/types.ts and the
-- DbRow mapping in src/lib/db.ts (snake_case columns ↔ camelCase app).
-- ══════════════════════════════════════════════════════════

-- 1. Create the applications table
create table if not exists public.applications (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users(id) on delete cascade,

  -- Core fields
  job_title     text not null,
  company       text not null,
  company_logo  text,
  source        text not null default '',
  link          text not null default '',
  location      text not null default '',
  work_type     text not null default 'Remote'
                  check (work_type in ('Remote', 'Hybrid', 'On-site')),
  employment_type text not null default 'Full-time'
                  check (employment_type in (
                    'Full-time', 'Part-time', 'Contract',
                    'Internship', 'Freelance', 'Temporary'
                  )),
  seniority     text
                  check (seniority in (
                    'Intern', 'Junior', 'Mid-level', 'Senior',
                    'Lead', 'Manager', 'Director'
                  )),
  salary_min    numeric,
  salary_max    numeric,
  currency      text not null default 'IDR'
                  check (currency in ('IDR', 'USD', 'SGD', 'EUR', 'GBP')),
  priority      text not null default 'Medium'
                  check (priority in ('High', 'Medium', 'Low')),
  description   text not null default '',
  notes         text not null default '',
  tags          jsonb not null default '[]'::jsonb,

  status        text not null default 'Wishlist'
                  check (status in (
                    'Wishlist', 'Applied', 'HR Screening', 'Assessment',
                    'Interview', 'Final Interview', 'Offer',
                    'Accepted', 'Rejected', 'Ghosted'
                  )),
  applied_date  date not null default current_date,
  next_follow_up date,
  history       jsonb not null default '[]'::jsonb,

  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  -- AI enhanced fields
  ai_summary                text,
  key_requirements          jsonb,
  skills_needed             jsonb,
  match_score               integer,
  strengths                 jsonb,
  missing_skills            jsonb,
  status_probability        text,
  follow_up_recommendation  text,

  -- Conditional / status-specific fields
  rejection_reason    text,
  offered_salary      numeric,
  offer_deadline      date,
  negotiation_notes   text,
  interview_date      date,
  interviewer         text,
  meeting_link        text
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

-- 2b. Stamp owner on insert (from the authenticated user)
create or replace function public.set_applications_user_id()
returns trigger as $$
begin
  new.user_id = auth.uid();
  return new;
end;
$$ language plpgsql;

drop trigger if exists applications_user_id on public.applications;

create trigger applications_user_id
  before insert on public.applications
  for each row execute function public.set_applications_user_id();

-- 3. Enable Row Level Security
alter table public.applications enable row level security;

-- 4. Per-user policies (each user sees/edits only their own rows)
drop policy if exists "Allow all for anon" on public.applications;

create policy "Users can view own applications"
  on public.applications
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert own applications"
  on public.applications
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own applications"
  on public.applications
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own applications"
  on public.applications
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- 5. Index for fast status lookups
create index if not exists idx_applications_status
  on public.applications (status);

-- 6. Index for sorting by date
create index if not exists idx_applications_applied_date
  on public.applications (applied_date desc);

-- ══════════════════════════════════════════════════════════
-- Done! The app is now ready to read/write from this table.
-- ══════════════════════════════════════════════════════════
