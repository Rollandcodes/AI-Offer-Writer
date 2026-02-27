-- Users table (synced from Whop)
create table public.users (
  id uuid primary key default gen_random_uuid(),
  whop_user_id text unique not null,
  email text,
  plan text default 'free' check (plan in ('free', 'creator', 'agency')),
  credits_used integer default 0,
  credits_limit integer default 5,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Generations history
create table public.generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  input jsonb not null,
  output jsonb not null,
  created_at timestamptz default now()
);

-- RLS Policies
alter table public.users enable row level security;
alter table public.generations enable row level security;

create policy "Users can read own data"
  on public.users for select
  using (whop_user_id = current_setting('app.current_user_id', true));

create policy "Users can read own generations"
  on public.generations for select
  using (user_id = (
    select id from public.users 
    where whop_user_id = current_setting('app.current_user_id', true)
  ));

-- Function to update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger users_updated_at
  before update on public.users
  for each row execute function update_updated_at();

-- Indexes
create index idx_users_whop_user_id on public.users(whop_user_id);
create index idx_generations_user_id on public.generations(user_id);
create index idx_generations_created_at on public.generations(created_at desc);
