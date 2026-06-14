-- ============================================================
-- EcoTrack AI — Supabase Database Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- ----------------------------
-- PROFILES TABLE
-- ----------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  email text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- ----------------------------
-- CARBON ENTRIES TABLE
-- ----------------------------
create table if not exists public.carbon_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  transport_type text not null check (transport_type in ('bike','car','bus','train','walking')),
  distance numeric not null default 0,
  electricity numeric not null default 0,
  diet text not null check (diet in ('vegetarian','mixed','non-vegetarian')),
  shopping numeric not null default 0,
  waste numeric not null default 0,
  transport_emission numeric not null default 0,
  electricity_emission numeric not null default 0,
  diet_emission numeric not null default 0,
  shopping_emission numeric not null default 0,
  waste_emission numeric not null default 0,
  total_emission numeric not null default 0,
  created_at timestamptz default now()
);

alter table public.carbon_entries enable row level security;

create policy "Users can view own entries"
  on public.carbon_entries for select
  using (auth.uid() = user_id);

create policy "Users can insert own entries"
  on public.carbon_entries for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own entries"
  on public.carbon_entries for delete
  using (auth.uid() = user_id);

create index if not exists carbon_entries_user_id_idx on public.carbon_entries(user_id);
create index if not exists carbon_entries_created_at_idx on public.carbon_entries(created_at);

-- ----------------------------
-- GOALS TABLE
-- ----------------------------
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  target_percentage numeric not null check (target_percentage > 0 and target_percentage <= 100),
  created_at timestamptz default now()
);

alter table public.goals enable row level security;

create policy "Users can view own goals"
  on public.goals for select
  using (auth.uid() = user_id);

create policy "Users can insert own goals"
  on public.goals for insert
  with check (auth.uid() = user_id);

create index if not exists goals_user_id_idx on public.goals(user_id);

-- ----------------------------
-- CHALLENGES TABLE
-- ----------------------------
create table if not exists public.challenges (
  id text primary key,
  title text not null,
  points integer not null default 10
);

alter table public.challenges enable row level security;

create policy "Anyone can view challenges"
  on public.challenges for select
  using (true);

create policy "Authenticated users can insert challenges"
  on public.challenges for insert
  with check (auth.role() = 'authenticated');

-- Seed default challenges
insert into public.challenges (id, title, points) values
  ('no-car-day', 'No Car Day', 10),
  ('plant-based-meal', 'Plant-Based Meal Day', 10),
  ('energy-saving-week', 'Energy Saving Week', 10),
  ('recycling-challenge', 'Recycling Challenge', 10),
  ('public-transport', 'Public Transport Challenge', 10),
  ('zero-waste-day', 'Zero Waste Day', 10)
on conflict (id) do nothing;

-- ----------------------------
-- CHALLENGE COMPLETIONS TABLE
-- ----------------------------
create table if not exists public.challenge_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  challenge_id text references public.challenges(id) on delete cascade not null,
  completed_at timestamptz default now(),
  unique(user_id, challenge_id)
);

alter table public.challenge_completions enable row level security;

create policy "Users can view own completions"
  on public.challenge_completions for select
  using (auth.uid() = user_id);

create policy "Users can insert own completions"
  on public.challenge_completions for insert
  with check (auth.uid() = user_id);

create index if not exists challenge_completions_user_id_idx on public.challenge_completions(user_id);

-- ----------------------------
-- AUTO-CREATE PROFILE ON SIGNUP (trigger)
-- ----------------------------
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', ''), new.email)
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
