-- Squad Arcade database setup. Paste all of this into Supabase: SQL Editor -> New query -> Run.
-- Safe to run more than once.

create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  username text unique,
  display_name text not null,
  pass_hash text,
  google_id text unique,
  created_at timestamptz default now()
);

create table if not exists far_out_daily (
  day date not null,
  user_id uuid not null references profiles(id) on delete cascade,
  name text,
  score int not null,
  answers jsonb,
  created_at timestamptz default now(),
  primary key (day, user_id)
);

create table if not exists far_out_best (
  user_id uuid primary key references profiles(id) on delete cascade,
  name text,
  best int not null default 0,
  updated_at timestamptz default now()
);

-- Answers players typed that weren't on the list. Check this to find good answers to add.
create table if not exists far_out_missed (
  id bigint generated always as identity primary key,
  prompt text,
  answer text,
  created_at timestamptz default now()
);

-- Lock the tables so only the game server (with the secret key) can read or change them.
alter table profiles enable row level security;
alter table far_out_daily enable row level security;
alter table far_out_best enable row level security;
alter table far_out_missed enable row level security;
