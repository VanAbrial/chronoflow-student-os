-- CHRONOFLOW PostgreSQL Schema
create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  duration_minutes integer not null check (duration_minutes > 0),
  notes text,
  completed_at timestamptz not null default now()
);

create table if not exists public.study_tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subject text not null,
  priority text not null check (priority in ('low', 'medium', 'high')),
  due_date date,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.focus_sessions enable row level security;
alter table public.study_tasks enable row level security;

create index if not exists idx_focus_sessions_completed_at
  on public.focus_sessions (completed_at desc);