-- ============================================================================
-- Portfolio CMS — Complete Supabase Setup Script
-- Run this once in your Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Singleton settings table (about/CV, coding_stats, achievement_metrics)
create table if not exists public.portfolio_settings (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2. Projects table
create table if not exists public.portfolio_projects (
  id bigint generated always as identity primary key,
  sort_order int not null default 0,
  slug text unique not null,
  title text not null,
  category text not null default '',
  subtitle text not null default '',
  image text not null default '',
  problem text not null default '',
  solution text not null default '',
  challenges text not null default '',
  features jsonb not null default '[]'::jsonb,
  tech_stack jsonb not null default '[]'::jsonb,
  architecture text not null default '',
  github_url text not null default '',
  demo_url text not null default '',
  video_url text not null default '',
  gallery jsonb not null default '[]'::jsonb,
  is_mobile_only boolean not null default false,
  mobile_images jsonb not null default '[]'::jsonb,
  is_laptop_mockup_image boolean not null default false,
  mockup_image text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Experience timeline table
create table if not exists public.portfolio_experiences (
  id bigint generated always as identity primary key,
  sort_order int not null default 0,
  type text not null default 'exp',
  date text not null default '',
  title text not null default '',
  subtitle text not null default '',
  details jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Achievements / Accolades table
create table if not exists public.portfolio_achievements (
  id bigint generated always as identity primary key,
  sort_order int not null default 0,
  code text not null default '01',
  badge text not null default '',
  title text not null default '',
  subtitle text not null default '',
  description text not null default '',
  accent_hex text not null default '#f59e0b',
  secondary_hex text not null default '#f4f1ea',
  dither_image text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Currently Building / Lab Logs table
create table if not exists public.portfolio_building (
  id bigint generated always as identity primary key,
  sort_order int not null default 0,
  title text not null default '',
  tag text not null default '',
  status text not null default 'active',
  status_text text not null default 'TRAINING MODEL',
  description text not null default '',
  code_snippet text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- Enable Row Level Security (Public Read, Admin-Only Write)
-- Note: Also turn OFF "Allow new users to sign up" in Supabase Auth Settings
-- after creating your single admin account so only you can authenticate.
-- ============================================================================
alter table public.portfolio_settings enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.portfolio_experiences enable row level security;
alter table public.portfolio_achievements enable row level security;
alter table public.portfolio_building enable row level security;

-- Create RLS policies idempotently if they do not already exist
do $$
declare
  tbl text;
  read_pol text;
  write_pol text;
begin
  foreach tbl in array array[
    'portfolio_settings',
    'portfolio_projects',
    'portfolio_experiences',
    'portfolio_achievements',
    'portfolio_building'
  ] loop
    read_pol := format('Public read %s', tbl);
    write_pol := format('Admin write %s', tbl);

    if not exists (
      select 1 from pg_policies
      where schemaname = 'public' and tablename = tbl and policyname = read_pol
    ) then
      execute format('create policy %I on public.%I for select using (true)', read_pol, tbl);
    end if;

    if not exists (
      select 1 from pg_policies
      where schemaname = 'public' and tablename = tbl and policyname = write_pol
    ) then
      execute format('create policy %I on public.%I for all to authenticated using (true) with check (true)', write_pol, tbl);
    end if;
  end loop;
end $$;

-- ============================================================================
-- Enable Realtime Replication for Live Portfolio Updates
-- ============================================================================
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'portfolio_settings',
    'portfolio_projects',
    'portfolio_experiences',
    'portfolio_achievements',
    'portfolio_building'
  ] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = tbl
    ) then
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    end if;
  end loop;
end $$;

-- ============================================================================
-- Storage Bucket for CV PDFs, Project Screenshots, & Achievement Visuals
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('portfolio-assets', 'portfolio-assets', true)
on conflict (id) do update set public = true;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'Public view portfolio-assets'
  ) then
    create policy "Public view portfolio-assets"
      on storage.objects for select
      using (bucket_id = 'portfolio-assets');
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'Admin upload portfolio-assets'
  ) then
    create policy "Admin upload portfolio-assets"
      on storage.objects for insert to authenticated
      with check (bucket_id = 'portfolio-assets');
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'Admin update portfolio-assets'
  ) then
    create policy "Admin update portfolio-assets"
      on storage.objects for update to authenticated
      using (bucket_id = 'portfolio-assets');
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'Admin delete portfolio-assets'
  ) then
    create policy "Admin delete portfolio-assets"
      on storage.objects for delete to authenticated
      using (bucket_id = 'portfolio-assets');
  end if;
end $$;

-- ============================================================================
-- Initialize Achievements Metrics to Zero (ready for your real data)
-- ============================================================================
insert into public.portfolio_settings (id, data)
values (
  'achievement_metrics',
  '{
    "metrics": [
      { "id": "M—01", "value": 0, "suffix": "+", "label": "Hackathon Victories", "telemetry": "WIN_RATE // READY", "barWidth": "0%", "accentHex": "#f59e0b" },
      { "id": "M—02", "value": 0, "suffix": "+", "label": "LeetCode Solved", "telemetry": "ALGO_TRACK // READY", "barWidth": "0%", "accentHex": "#e2e8f0" },
      { "id": "M—03", "value": 0, "suffix": "+", "label": "GitHub Contributions", "telemetry": "COMMIT_LOG // READY", "barWidth": "0%", "accentHex": "#34d399" },
      { "id": "M—04", "value": 0, "suffix": "", "label": "Research Papers", "telemetry": "CV_SYSTEMS // READY", "barWidth": "0%", "accentHex": "#f4f1ea" }
    ]
  }'::jsonb
)
on conflict (id) do nothing;
